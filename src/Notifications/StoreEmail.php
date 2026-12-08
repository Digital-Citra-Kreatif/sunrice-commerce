<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Sunrice\Account\Mail\MailFrames;
use Sunrice\Admin\Media\Media;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Digital\Models\DownloadGrant;
use Sunrice\Commerce\Documents\Documents;
use Sunrice\Commerce\Features\Features;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\OrderStatus;
use Sunrice\Commerce\Payments\Methods\CashOnDelivery;
use Sunrice\Commerce\Payments\Methods\ManualMethod;
use Sunrice\Commerce\Payments\PaymentManager;
use Sunrice\Commerce\Promotions\FlashSales\FlashSale;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Support\MailText;
use Sunrice\Commerce\Support\MoneyFormatter;
use Sunrice\Commerce\Support\StoreTime;
use Throwable;

/**
 * One store email (ARCHITECTURE.md §19), queued, in the recipient's
 * language: the subject and heading from Settings → Emails (or the
 * defaults), the body from commerce::emails.store with the key's part,
 * the store's branding, and the email's attachments.
 */
class StoreEmail extends Notification implements ShouldQueue
{
    use Queueable, SerializesModels;

    /** The emails that end with the order summary (items and totals). */
    public const SUMMARY_KEYS = ['order_received', 'payment_received', 'order_completed', 'order_cancelled', 'quote_received', 'quote_ready', 'payment_link', 'order_updated',
        'staff_new_order', 'staff_new_quote', 'staff_order_cancelled', 'staff_paid_after_cancel', 'balance_reminder', 'staff_balance_overdue'];

    /** @param  array<string, mixed>  $context */
    public function __construct(
        public string $key,
        public ?Order $order = null,
        public ?Customer $customer = null,
        public ?Variant $variant = null,
        public array $context = [],
        public string $lang = 'id',
    ) {}

    /** @return array<int, string> */
    public function via(mixed $notifiable): array
    {
        return ['mail'];
    }

    /**
     * Checked again when the queue worker sends it (0.6.69): an email about a moment that has passed by
     * then (the worker was down) is dropped — a "sale starts now" reminder once the sale has ended or
     * was switched off, "your points expire on…" after they expired, "your balance is due" once it is
     * paid or overdue. Context `send_before` (ISO date) sets the moment for any email.
     */
    public function shouldSend(mixed $notifiable, string $channel): bool
    {
        $before = $this->context['send_before'] ?? null;
        if (is_string($before) && $before !== '' && ! now()->lt(Carbon::parse($before))) {
            return false;
        }
        if ($this->key === 'flash_sale_reminder' && isset($this->context['sale_id'])) {
            return FlashSale::query()->whereKey((int) $this->context['sale_id'])->running()->exists();
        }
        if ($this->key === 'balance_reminder' && $this->order !== null) {
            $order = $this->order->fresh();

            return $order !== null && $order->payment_status === OrderStatus::PARTIALLY_PAID
                && ($order->balance_due_at === null || now()->lt($order->balance_due_at));
        }

        return true;
    }

    public function toMail(mixed $notifiable): MailMessage
    {
        $data = $this->data();
        $settings = app(EmailSettings::class);
        $mail = (new MailMessage)
            ->subject($settings->text($this->key, 'subject', $this->lang, $data['replace']))
            ->markdown(app(Templates::class)->frameView(), $data)
            ->theme(app(Templates::class)->themeView());
        // A promotional email (points expiring soon) carries one-click unsubscribe headers, like marketing emails.
        if (is_string($unsubscribe = $this->context['unsubscribe_url'] ?? null)) {
            $mail->withSymfonyMessage(function ($message) use ($unsubscribe): void {
                $message->getHeaders()->addTextHeader('List-Unsubscribe', '<'.$unsubscribe.'>');
                $message->getHeaders()->addTextHeader('List-Unsubscribe-Post', 'List-Unsubscribe=One-Click');
            });
        }
        if (($copies = $settings->copies($this->key)) !== []) {
            $mail->bcc($copies);
        }
        $replyTo = app(StoreSettings::class)->get('general.email');
        if (is_string($replyTo) && $replyTo !== '' && str_starts_with($this->key, 'staff_') === false) {
            $mail->replyTo($replyTo, commerce_store_name());
        }

        return $this->attach($mail, $settings->attachments($this->key));
    }

    /** @return array<string, mixed> what the views receive */
    public function data(): array
    {
        $settings = app(EmailSettings::class);
        $replace = [
            'store' => commerce_store_name(),
            'number' => $this->order?->displayNumber() ?? '',
            'name' => $this->order->customer_name ?? $this->customer?->realName() ?? '',
            'product' => $this->context['product'] ?? '',
            // A flash sale reminder (0.6.43): the sale and when it ends.
            'sale' => $this->context['sale'] ?? '',
            'ends' => $this->context['ends'] ?? '',
            // An order paid with a deposit: the balance and when it is due.
            'balance' => $this->order !== null ? app(MoneyFormatter::class)->format($this->order->balanceDue()) : '',
            'due_date' => StoreTime::date($this->order?->balance_due_at, 'j F Y', $this->lang),
            // Loyalty emails: the points, their expiry date and the balance.
            'points' => isset($this->context['points']) ? number_format((int) $this->context['points'], 0, ',', '.') : '',
            'date' => isset($this->context['date']) ? StoreTime::date((string) $this->context['date'], 'j F Y', $this->lang) : '',
            'balance_points' => isset($this->context['balance']) ? number_format((int) $this->context['balance'], 0, ',', '.') : '',
            // A campaign that was not sent (0.6.69): its name and when it was due.
            'campaign' => $this->context['campaign'] ?? '',
            'due' => $this->context['due'] ?? '',
        ];

        return [
            'key' => $this->key,
            'lang' => $this->lang,
            'order' => $this->order,
            'customer' => $this->customer,
            'variant' => $this->variant,
            'context' => $this->context,
            'replace' => $replace,
            // Markdown in the email: the values (a shopper's name…) can't add links or formatting (MailText).
            'heading' => MailText::fill(fn (array $values): string => $settings->text($this->key, 'heading', $this->lang, $values), $replace),
            'intro' => MailText::fill(fn (array $values): string => $settings->text($this->key, 'intro', $this->lang, $values), $replace),
            'action' => $this->action($settings, $replace),
            'store' => ['name' => commerce_store_name(), 'url' => url('/'), 'logo' => self::logoUrl()],
            'brand' => self::brandColor(),
            'body' => app(Templates::class)->bodyView($this->key),
            // The shared frame (0.6.110): logo, color, footer; the inbox preview line; whether a frame of the site's own
            // (an override of emails/store, Commerce::emailTemplate()) needs the old mail theme (Templates::legacyFrame()).
            'mailFrame' => app(MailFrames::class)->frame($this->lang),
            'preheader' => MailText::plain(MailText::fill(fn (array $values): string => $settings->text($this->key, 'intro', $this->lang, $values), $replace)),
            'legacyFrame' => app(Templates::class)->legacyFrame(),
        ];
    }

    /** The store logo's absolute URL (Settings → Store → General → Logo), or null. */
    public static function logoUrl(): ?string
    {
        $logo = app(StoreSettings::class)->get('general.logo');
        $id = is_array($logo) ? ($logo[0] ?? null) : $logo;
        $asset = $id !== null ? Media::query()->find($id) : null;
        if ($asset === null) {
            return null;
        }
        $url = $asset->url();

        return str_starts_with($url, 'http') ? $url : url($url);
    }

    /** The store's brand color (#rrggbb), or null for the mail theme's own. */
    public static function brandColor(): ?string
    {
        $color = app(StoreSettings::class)->get('general.brand_color');

        return is_string($color) && preg_match('/^#[0-9a-fA-F]{6}$/', $color) === 1 ? $color : null;
    }

    /**
     * The button: the order or quote page, the pay page, the confirm page, the admin order…
     *
     * @param  array<string, string>  $replace
     * @return array{label: string, url: string}|null
     */
    protected function action(EmailSettings $settings, array $replace): ?array
    {
        $label = $settings->text($this->key, 'action', $this->lang, $replace);
        $url = $this->context['url'] ?? match (true) {
            str_starts_with($this->key, 'staff_') && $this->order !== null => route('sunrice.admin.commerce.orders.show', $this->order),
            $this->key === 'staff_payment_confirmation' => route('sunrice.admin.commerce.confirmations'),
            // Gift cards are redeemed in My Account → Points (signing in first, when needed).
            in_array($this->key, ['gift_card_issued', 'gift_card_received', 'points_earned', 'points_expiring'], true) => commerce_url('commerce.account.points', [], $this->lang),
            $this->order?->isQuote() === true => commerce_url('commerce.account.quotes', [], $this->lang),
            $this->order !== null => commerce_url('commerce.account.orders.show', ['order' => $this->order->id], $this->lang),
            default => null,
        };

        return $label !== '' && is_string($url) ? ['label' => $label, 'url' => $url] : null;
    }

    /** @param  array<int, string>  $kinds */
    protected function attach(MailMessage $mail, array $kinds): MailMessage
    {
        if ($this->order === null) {
            return $mail;
        }
        $documents = app(Features::class)->active('documents');
        // The invoice to pay is the invoice, while the customer still has to transfer (it lists the accounts).
        $kinds = array_values(array_unique(array_filter(array_map(fn (string $kind) => $kind !== 'invoice_to_pay' ? $kind : ($this->awaitsManualPayment() ? 'invoice' : null), $kinds))));
        foreach ($kinds as $kind) {
            try {
                if ($documents && in_array($kind, ['invoice', 'packing_slip', 'quotation'], true)) {
                    $mail->attachData(app(Documents::class)->pdf($this->order, $kind), str_replace('/', '-', $this->order->displayNumber()).'-'.$kind.'.pdf', ['mime' => 'application/pdf']);
                }
                if ($kind === 'downloads') {
                    foreach ($this->attachableDownloads() as $grant) {
                        $mail->attachData((string) Storage::disk((string) $grant->file->disk)->get((string) $grant->file->path), (string) ($grant->file->filename ?? basename((string) $grant->file->path)),
                            array_filter(['mime' => $grant->file->mime_type]));
                    }
                }
            } catch (Throwable $e) {
                report($e);
            }
        }

        return $mail;
    }

    /** Unpaid, to be paid by transfer, QRIS or another manual method (not cash on delivery). */
    protected function awaitsManualPayment(): bool
    {
        if ($this->order === null || ! in_array($this->order->payment_status, ['unpaid', 'awaiting_confirmation'], true) || $this->order->payment_method === null) {
            return false;
        }
        $method = app(PaymentManager::class)->get($this->order->payment_method);

        return $method instanceof ManualMethod && ! $method instanceof CashOnDelivery;
    }

    /**
     * Download files small enough to attach, for products delivered as attachments.
     *
     * @return array<int, DownloadGrant>
     */
    public function attachableDownloads(): array
    {
        $limit = (int) config('commerce.downloads.attachment_max_mb', 10) * 1024 * 1024;
        $out = [];
        foreach ((array) ($this->context['grants'] ?? []) as $grant) {
            if (! $grant instanceof DownloadGrant || $grant->file->type !== 'file' || $grant->file->path === null) {
                continue;
            }
            if (in_array('attachment', DeliveryModes::for($grant), true) && (int) $grant->file->size > 0 && (int) $grant->file->size <= $limit) {
                $out[] = $grant;
            }
        }

        return $out;
    }
}
