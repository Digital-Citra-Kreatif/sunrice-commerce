<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\HtmlString;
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
use Sunrice\Commerce\Payments\Models\Payment;
use Sunrice\Commerce\Payments\PaymentManager;
use Sunrice\Commerce\Promotions\FlashSales\FlashSale;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Support\MailText;
use Sunrice\Commerce\Support\MoneyFormatter;
use Sunrice\Commerce\Support\StoreTime;
use Sunrice\Notifications\RichText;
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

    /** The customer emails that end with where the order goes (0.6.130, emails.parts.delivery: the address, the method, the estimate). */
    public const DELIVERY_KEYS = ['order_received', 'payment_received', 'order_updated', 'payment_link'];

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
            ->subject($this->overrides['subject'] ?? $settings->text($this->key, 'subject', $this->lang, $data['replace'], $data['states']))
            ->markdown(app(Templates::class)->frameView(), $data)
            ->theme(app(Templates::class)->themeView());
        // A promotional email (points expiring soon) carries one-click unsubscribe headers, like marketing emails.
        if (is_string($unsubscribe = $this->context['unsubscribe_url'] ?? null)) {
            $mail->withSymfonyMessage(function ($message) use ($unsubscribe): void {
                $message->getHeaders()->addTextHeader('List-Unsubscribe', '<'.$unsubscribe.'>');
                $message->getHeaders()->addTextHeader('List-Unsubscribe-Post', 'List-Unsubscribe=One-Click');
            });
        }
        $copies = $settings->copies($this->key);
        if ($notifiable instanceof AnonymousNotifiable) {
            $copies = array_diff($copies, [(string) $notifiable->routeNotificationFor('mail')]);
        }
        if ($copies !== []) {
            $mail->bcc($copies);
        }
        $replyTo = app(StoreSettings::class)->get('general.email');
        if (is_string($replyTo) && $replyTo !== '' && str_starts_with($this->key, 'staff_') === false) {
            $mail->replyTo($replyTo, commerce_store_name());
        }

        return $this->attach($mail, $this->files ?? $settings->attachments($this->key));
    }

    /** @return array<string,mixed> */
    public function replacements(?StockFacts $stock = null): array
    {
        $money = app(MoneyFormatter::class);
        $payment = $this->pendingPayment();
        $instructions = (array) ($payment->instructions ?? []);
        $shipment = $this->context['shipment'] ?? null;
        $card = $this->context['gift_card'] ?? null;

        return [
            'store' => commerce_store_name(),
            'number' => $this->order?->displayNumber() ?? '',
            'name' => $this->order->customer_name ?? $this->customer?->realName() ?? '',
            'first_name' => $this->firstName() ?? '',
            'product' => (string) ($this->context['product'] ?? $stock->title ?? ''),
            // A flash sale reminder (0.6.43): the sale and when it ends.
            'sale' => $this->context['sale'] ?? '',
            'ends' => $this->context['ends'] ?? '',
            // An order paid with a deposit: the balance and when it is due.
            'balance' => $this->order !== null ? $money->format($this->order->balanceDue()) : '',
            'due_date' => StoreTime::date($this->order?->balance_due_at, 'j F Y', $this->lang),
            // Loyalty emails: the points, their expiry date and the balance.
            'points' => isset($this->context['points']) ? number_format((int) $this->context['points'], 0, ',', '.') : '',
            'date' => isset($this->context['date']) ? StoreTime::date((string) $this->context['date'], 'j F Y', $this->lang) : '',
            'balance_points' => isset($this->context['balance']) ? number_format((int) $this->context['balance'], 0, ',', '.') : '',
            // A campaign that was not sent (0.6.69): its name and when it was due.
            'campaign' => $this->context['campaign'] ?? '',
            'due' => $this->context['due'] ?? '',
            // 0.6.130: the facts the texts can name.
            'total' => $this->order !== null && ! $this->order->awaitsPrices() ? $money->format($this->order->total) : '',
            'amount' => $payment !== null ? $money->format((int) ($instructions['amount'] ?? $payment->amount)) : '',
            'deadline' => $payment?->expires_at !== null ? commerce_time($payment->expires_at, 'j F Y, H:i', locale: $this->lang) : '',
            'courier' => $shipment !== null ? trim(($shipment->courier_name ?? $shipment->courier ?? '').' '.($shipment->service ?? '')) : '',
            'tracking' => (string) ($shipment->tracking_number ?? ''),
            'refund' => isset($this->context['refund']) ? $money->format((int) $this->context['refund']->amount) : '',
            'from' => (string) ($this->context['from'] ?? ''),
            'value' => $card !== null ? $money->format((int) $card->value) : '',
            'location' => (string) ($this->order?->meta('pickup.name') ?? ''),
            'return' => (string) ($this->context['return'] ?? ''),
            'quantity' => $stock !== null ? (string) $stock->quantity : (isset($this->context['quantity']) ? (string) (int) $this->context['quantity'] : ''),
            'who' => $this->key === 'staff_order_cancelled' ? (string) __('commerce::emails.staff_order_cancelled.by.'.$this->cancelledBy(), [], $this->lang) : '',
            'sender' => (string) ($this->context['confirmation']->sender_name ?? ''),
        ];
    }

    /** @var array<string,string|HtmlString> */
    private array $overrides = [];

    /** @var list<string>|null */
    private ?array $files = null;

    /**
     * @param  array<string,string>  $copy
     * @param  array<string,mixed>  $values
     * @param  list<string>|null  $files
     */
    public function applyRule(array $copy, array $values, ?array $files): void
    {
        $this->files = $files;
        $tags = [];
        foreach ($values as $name => $value) {
            $tags['{'.$name.'}'] = is_bool($value) ? ($value ? ($this->lang === 'id' ? 'Ya' : 'Yes') : ($this->lang === 'id' ? 'Tidak' : 'No')) : (string) $value;
        }
        foreach ($copy as $part => $text) {
            $line = strtr($text, $tags);
            $this->overrides[$part] = match ($part) {
                'body' => MailText::rich(strtr(RichText::clean($text), array_map('e', $tags))),
                'heading' => MailText::escape($line),
                default => trim((string) preg_replace('/[\x00-\x1f\x7f]+/', ' ', $line)),
            };
        }
    }

    /** @return array<string, mixed> what the views receive */
    public function data(): array
    {
        $settings = app(EmailSettings::class);
        $states = $this->states();
        $staff = $this->isStaff();
        $stock = in_array($this->key, ['staff_low_stock', 'staff_out_of_stock'], true) && $this->variant !== null
            ? StockFacts::for($this->variant, $this->context, $this->lang, pace: $this->key === 'staff_low_stock') : null;
        $payment = $this->pendingPayment();
        $instructions = (array) ($payment->instructions ?? []);
        $replace = $this->replacements($stock);
        $text = fn (string $part): \Closure => fn (array $values): string => $settings->text($this->key, $part, $this->lang, $values, $states);
        $intro = MailText::fill($text('intro'), $replace);
        $preheader = MailText::fill($text('preheader'), $replace);

        return [
            'key' => $this->key,
            'lang' => $this->lang,
            'order' => $this->order,
            'customer' => $this->customer,
            'variant' => $this->variant,
            'context' => $this->context,
            'replace' => $replace,
            'states' => $states,
            'staff' => $staff,
            'stock' => $stock,
            'payment' => $payment,
            // Markdown in the email: the values (a shopper's name…) can't add links or formatting (MailText).
            'heading' => $this->overrides['heading'] ?? MailText::fill($text('heading'), $replace),
            'greeting' => $staff ? null : $this->greeting(),
            'intro' => $this->overrides['body'] ?? $intro,
            'action' => $this->action($settings, $replace, $states, $stock, $instructions),
            'secondary' => $this->secondary($settings, $replace, $states, $stock, $instructions),
            'help' => $staff ? null : self::help($this->lang),
            'store' => ['name' => commerce_store_name(), 'url' => url('/'), 'logo' => self::logoUrl()],
            'brand' => self::brandColor(),
            'body' => app(Templates::class)->bodyView($this->key),
            // The shared frame (0.6.113): logo, color, footer; the inbox preview line (0.6.130: its own text, adding the
            // next fact; else the opening line); whether a frame of the site's own (an override of emails/store,
            // Commerce::emailTemplate()) needs the old mail theme (Templates::legacyFrame()).
            'mailFrame' => app(MailFrames::class)->frame($this->lang),
            'preheader' => $this->overrides['preheader'] ?? MailText::plain((string) $preheader !== '' ? $preheader : $intro),
            'legacyFrame' => app(Templates::class)->legacyFrame(),
        ];
    }

    /**
     * Which version of the default texts fits (0.6.130), closest first: an order still to be paid by transfer
     * (`to_pay`), paid (`paid`, `paid_pickup`), a shipment with a tracking link (`tracked`), a gift card with its
     * sender's name (`from`), a sold-out variant shoppers can still order (`backorder`)…
     *
     * @return list<string>
     */
    public function states(): array
    {
        $order = $this->order;
        $paid = $order !== null && $order->payment_status === OrderStatus::PAID;
        $pickup = $order?->isPickup() === true;

        return match ($this->key) {
            'order_received', 'staff_new_order' => match (true) {
                $paid => $pickup ? ['paid_pickup', 'paid'] : ['paid'],
                $this->pendingPayment() !== null => ['to_pay'],
                default => [],
            },
            'payment_received' => $order !== null && $order->balanceDue() > 0 ? ['deposit'] : ($pickup ? ['pickup'] : []),
            'order_shipped' => filled($this->context['shipment']->tracking_url ?? null) ? ['tracked'] : [],
            'gift_card_received' => filled($this->context['from'] ?? null) ? ['from'] : [],
            'staff_out_of_stock' => $this->variant !== null && $this->variant->backorders !== 'no' ? ['backorder'] : [],
            'order_cancelled' => $order !== null && ! in_array($order->payment_status, ['unpaid', 'payment_failed'], true) ? ['paid'] : [],
            default => [],
        };
    }

    /** A staff email (the team's, in the store's language): no greeting, no help line. */
    public function isStaff(): bool
    {
        return app(Emails::class)->get($this->key)?->audience === 'staff' || str_starts_with($this->key, 'staff_');
    }

    /**
     * The reader's first name, or null: a gift card's recipient, else the order's customer, else the account's real
     * name (never the first part of the email address, Customer::realName()).
     */
    public function firstName(): ?string
    {
        $card = $this->context['gift_card'] ?? null;
        $full = $this->key === 'gift_card_received'
            ? (is_object($card) ? (string) ($card->recipient_name ?? '') : '')
            : (string) ($this->order->customer_name ?? $this->customer?->realName() ?? '');
        $full = trim((string) preg_replace('/\s+/u', ' ', $full));
        if ($full === '' || str_contains($full, '@')) {
            return null;
        }
        $first = explode(' ', $full)[0];
        // "PT Maju Jaya", "CV Abadi": a company keeps its whole name.
        if (mb_strlen($first) <= 3 && mb_strtoupper($first) === $first && str_contains($full, ' ')) {
            return $full;
        }

        return $first;
    }

    /** "Hi Budi," or "Hi there,". */
    protected function greeting(): HtmlString|string
    {
        $name = $this->firstName();

        return $name !== null
            ? MailText::fill(fn (array $v): string => (string) __('commerce::emails.greeting.named', $v, $this->lang), ['name' => $name])
            : (string) __('commerce::emails.greeting.anonymous', [], $this->lang);
    }

    /**
     * "Questions? Just reply to this email or WhatsApp us at +62 …": the store's WhatsApp number (a link) and its email
     * as the reply-to (Settings → Store → General), as Markdown; null without either.
     */
    public static function help(string $lang): ?string
    {
        $reply = trim((string) (is_scalar($email = app(StoreSettings::class)->get('general.email')) ? $email : '')) !== '';
        $whatsapp = StoreMailFrame::whatsapp();
        $link = $whatsapp !== null ? '['.commerce_mail_text($whatsapp['label']).']('.$whatsapp['url'].')' : null;
        $key = match (true) {
            $reply && $link !== null => 'both',
            $reply => 'reply',
            $link !== null => 'whatsapp',
            default => null,
        };

        return $key !== null ? (string) __('commerce::emails.help.'.$key, ['whatsapp' => $link ?? ''], $lang) : null;
    }

    /** customer | store | automatic: who cancelled the order (staff_order_cancelled, from the event's actor). */
    protected function cancelledBy(): string
    {
        return match ((string) ($this->context['by'] ?? '')) {
            'customer', 'storefront' => 'customer',
            'admin', 'ai' => 'store',
            default => 'automatic',
        };
    }

    /** The payment the customer still has to make (order received, staff new order), or null. */
    public function pendingPayment(): ?Payment
    {
        if ($this->pendingPayment !== false) {
            return $this->pendingPayment;
        }
        $payment = null;
        if ($this->order !== null && in_array($this->key, ['order_received', 'staff_new_order'], true)
            && in_array($this->order->payment_status, ['unpaid', 'awaiting_confirmation'], true)) {
            $payment = $this->order->payments()->where('status', 'pending')->latest('id')->first();
            $payment = $payment !== null && $payment->instructions ? $payment : null;
        }

        return $this->pendingPayment = $payment;
    }

    /** @var Payment|false|null false: not looked up yet */
    protected Payment|false|null $pendingPayment = false;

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
     * The button: the order or quote page, the pay page, the confirm page, the admin order, a shipment's tracking
     * page, a product's editor…
     *
     * @param  array<string, string>  $replace
     * @param  list<string>  $states
     * @param  array<string, mixed>  $instructions
     * @return array{label: string, url: string}|null
     */
    protected function action(EmailSettings $settings, array $replace, array $states = [], ?StockFacts $stock = null, array $instructions = []): ?array
    {
        $label = $settings->text($this->key, 'action', $this->lang, $replace, $states);
        $url = $this->context['url'] ?? match (true) {
            // A gateway payment still open: straight to the gateway's page.
            $this->key === 'order_received' && is_string($instructions['url'] ?? null) && $instructions['url'] !== '' => $instructions['url'],
            $this->key === 'order_shipped' && in_array('tracked', $states, true) => (string) $this->context['shipment']->tracking_url,
            $stock !== null => $stock->editUrl,
            str_starts_with($this->key, 'staff_') && $this->order !== null => route('sunrice.admin.commerce.orders.show', $this->order),
            $this->key === 'staff_payment_confirmation' => route('sunrice.admin.commerce.confirmations'),
            // Gift cards are redeemed in My Account → Points (signing in first, when needed).
            in_array($this->key, ['gift_card_issued', 'gift_card_received', 'points_earned', 'points_expiring'], true) => commerce_url('commerce.account.points', [], $this->lang),
            $this->order?->isQuote() === true => commerce_url('commerce.account.quotes', [], $this->lang),
            $this->order !== null => $this->orderUrl(),
            default => null,
        };
        if ($this->key === 'order_received' && is_string($instructions['url'] ?? null) && $instructions['url'] !== '') {
            $label = (string) __('commerce::emails.order_received.pay_now', [], $this->lang);
        }

        return $label !== '' && is_string($url) && $url !== '' ? ['label' => $label, 'url' => $url] : null;
    }

    /**
     * A second, quieter link under the button (0.6.130): the order page when the button tracks the parcel or opens
     * the gateway, the product on the store for stock emails.
     *
     * @param  array<string, string>  $replace
     * @param  list<string>  $states
     * @param  array<string, mixed>  $instructions
     * @return array{label: string, url: string}|null
     */
    protected function secondary(EmailSettings $settings, array $replace, array $states, ?StockFacts $stock, array $instructions): ?array
    {
        $url = match (true) {
            $stock !== null => $stock->productUrl,
            $this->key === 'order_shipped' && in_array('tracked', $states, true) && $this->order !== null => $this->orderUrl(),
            $this->key === 'order_received' && is_string($instructions['url'] ?? null) && $instructions['url'] !== '' => $this->orderUrl(),
            default => null,
        };
        if ($url === null) {
            return null;
        }
        $label = $settings->text($this->key, 'secondary', $this->lang, $replace, $states);
        $label = $label !== '' ? $label : (string) __('commerce::emails.view_order', [], $this->lang);

        return ['label' => $label, 'url' => $url];
    }

    protected function orderUrl(): ?string
    {
        return $this->order !== null ? commerce_url('commerce.account.orders.show', ['order' => $this->order->id], $this->lang) : null;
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
