<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Notifications;

use Spatie\Permission\Models\Role;
use Sunrice\Cms\Support\Locales;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Features\Features;
use Sunrice\Commerce\Marketing\Consent;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\Timeline;
use Sunrice\Commerce\Promotions\FlashSales\FlashSaleReminder;
use Sunrice\Commerce\StockAlerts\Models\StockAlert;
use Sunrice\Commerce\Support\Staff;
use Sunrice\Notifications\Engine;

/**
 * Sends a store email (ARCHITECTURE.md §19): checks the module and the
 * email's switch, finds the recipients (the customer, or the staff
 * addresses plus users with the chosen roles), sends one email each in
 * their language, and notes order emails on the timeline.
 */
class Notifier
{
    public function __construct(protected Emails $emails, protected EmailSettings $settings, protected Features $features, protected Timeline $timeline) {}

    /**
     * @param  array<string, mixed>  $context
     * @return int how many were sent
     */
    public function send(string $key, Order|Customer|Variant|null $subject = null, array $context = []): int
    {
        $email = $this->emails->get($key);
        if ($email === null || ($email->feature !== null && ! $this->features->active($email->feature)) || ! $this->settings->enabled($key)) {
            return 0;
        }
        $order = $subject instanceof Order ? $subject : null;
        $customer = $subject instanceof Customer ? $subject : $order?->customer;
        $variant = $subject instanceof Variant ? $subject : null;

        $recipients = $email->audience === 'staff' ? $this->staff($key) : $this->customerRecipient($order, $customer);
        $recipients = $this->dispatch(new StoreEmail($key, $order, $customer, $variant, $context, reset($recipients) ?: Locales::default()), array_keys($recipients));
        if ($order !== null && $recipients !== []) {
            $this->timeline->record($order, 'email', Timeline::text('commerce::emails.sent', ['email' => $email->label]), ['email' => $key, 'to' => $recipients],
                Actor::system(), $email->audience === 'customer' ? 'customer' : 'internal');
        }

        return count($recipients);
    }

    /**
     * A customer email to an address of its own (a stock alert's), checked
     * like send(): the module and the email's switch.
     *
     * @param  array<string, mixed>  $context
     * @return int 1 when sent
     */
    public function sendTo(string $key, string $address, string $locale, ?Variant $variant = null, array $context = []): int
    {
        $email = $this->emails->get($key);
        if ($email === null || ($email->feature !== null && ! $this->features->active($email->feature)) || ! $this->settings->enabled($key)
            || ! filter_var($address, FILTER_VALIDATE_EMAIL)) {
            return 0;
        }
        $locale = $locale !== '' ? $locale : Locales::default();

        return count($this->dispatch(new StoreEmail($key, null, null, $variant, $context, $locale), [$address], true));
    }

    /**
     * @param  list<string>  $addresses
     * @return list<string>
     */
    private function dispatch(StoreEmail $mail, array $addresses, bool $direct = false): array
    {
        $addresses = array_values(array_filter($addresses, static fn (string $address): bool => strlen($address) <= 254 && filter_var($address, FILTER_VALIDATE_EMAIL) !== false && ! str_ends_with(strtolower($address), '@invalid.local')));
        if ($addresses === []) {
            return [];
        }
        $event = new EmailEvent($mail, $addresses, $direct);
        app(Engine::class)->dispatch(EmailEvent::key($mail->key), $event);

        return array_keys($event->queued);
    }

    public function eligible(StoreEmail $mail, string $address, bool $direct): bool
    {
        $email = $this->emails->get($mail->key);
        if ($email === null || ! $this->settings->enabled($mail->key) || ($email->feature !== null && ! $this->features->active($email->feature))) {
            return false;
        }
        if ($mail->key === 'points_expiring' && (! Consent::allows($mail->customer) || $mail->customer?->email !== $address)) {
            return false;
        }
        if ($direct) {
            return match ($mail->key) {
                'gift_card_received' => ($card = $mail->context['gift_card'] ?? null) && $card->redeemable() && strtolower((string) $card->recipient_email) === $address,
                'back_in_stock' => ! isset($mail->context['alert_id']) || StockAlert::query()->whereKey($mail->context['alert_id'])
                    ->where('variant_id', $mail->variant?->id)->where('email', $address)->whereNotNull('notified_at')->exists(),
                'flash_sale_reminder' => ! isset($mail->context['reminder_id']) || FlashSaleReminder::query()->whereKey($mail->context['reminder_id'])
                    ->where('flash_sale_id', $mail->context['sale_id'])->where('email', $address)->whereNotNull('notified_at')->exists(),
                default => true,
            };
        }
        if ($email->audience === 'staff') {
            return isset($this->staff($mail->key)[$address]);
        }

        return isset($this->customerRecipient($mail->order, $mail->customer)[$address]);
    }

    /** @return array<string, string> email => locale */
    protected function customerRecipient(?Order $order, ?Customer $customer): array
    {
        $address = $order->email ?? $customer?->email;
        if ($address === null || ! filter_var($address, FILTER_VALIDATE_EMAIL) || str_ends_with($address, '@invalid.local')) {
            return [];
        }

        return [mb_strtolower($address) => (string) ($order->locale ?? ($customer !== null ? $customer->locale : null) ?? Locales::default())];
    }

    /** @return array<string, string> email => locale */
    protected function staff(string $key): array
    {
        $out = [];
        foreach ($this->settings->addresses($key) as $address) {
            $out[$address] = Locales::default();
        }
        $roles = Role::query()->whereIn('name', $this->settings->roles($key))->pluck('name')->all();
        if ($roles !== []) {
            $model = Staff::userModel();
            foreach ($model::query()->whereHas('roles', fn ($q) => $q->whereIn('name', $roles))->get() as $user) {
                $mail = mb_strtolower((string) $user->getAttribute('email'));
                if ($mail !== '' && ! isset($out[$mail])) {
                    $out[$mail] = Locales::default();
                }
            }
        }

        return $out;
    }
}
