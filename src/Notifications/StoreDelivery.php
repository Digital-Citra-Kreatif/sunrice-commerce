<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Notifications;

use Closure;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\Notification;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Digital\Models\DownloadGrant;
use Sunrice\Commerce\Loyalty\Models\GiftCard;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\Models\Refund;
use Sunrice\Commerce\Orders\Models\Shipment;
use Sunrice\Commerce\Payments\Models\PaymentConfirmation;
use Sunrice\Notifications\Context;

/** The package encrypts this payload and enters its tenant before prepare() runs. */
final class StoreDelivery
{
    private const RELATED = [
        'shipment' => Shipment::class,
        'refund' => Refund::class,
        'confirmation' => PaymentConfirmation::class,
        'gift_card' => GiftCard::class,
        'gift_cards' => GiftCard::class,
        'grants' => DownloadGrant::class,
    ];

    /** @return array<string,mixed> */
    public static function snapshot(StoreEmail $mail, bool $direct): array
    {
        $context = $mail->context;
        $related = [];
        foreach (self::RELATED as $name => $class) {
            if (isset($context[$name])) {
                $items = is_array($context[$name]) ? $context[$name] : [$context[$name]];
                foreach ($items as $item) {
                    if (! $item instanceof $class) {
                        throw new \InvalidArgumentException('Invalid email relation.');
                    }
                    $related[$name][] = $item->getKey();
                }
                unset($context[$name]);
            }
        }

        return [
            'version' => 1, 'scope' => app(Context::class)->scope(), 'direct' => $direct,
            'order' => $mail->order?->id, 'customer' => $mail->customer?->id, 'variant' => $mail->variant?->id,
            'context' => $context, 'related' => $related, 'lang' => $mail->lang,
        ];
    }

    /** @param array<string,mixed> $payload */
    public static function prepare(string $key, array $payload, string $address): ?Closure
    {
        if ($payload['version'] !== 1 || $payload['scope'] !== app(Context::class)->scope()) {
            throw new \RuntimeException('Invalid Commerce delivery.');
        }
        $context = $payload['context'];
        try {
            $order = $payload['order'] ? Order::query()->findOrFail($payload['order']) : null;
            $customer = $payload['customer'] ? Customer::query()->findOrFail($payload['customer']) : null;
            $variant = $payload['variant'] ? Variant::query()->findOrFail($payload['variant']) : null;
            foreach ($payload['related'] as $name => $ids) {
                $query = self::RELATED[$name]::query();
                if ($name !== 'gift_card') {
                    $query->where('order_id', $order?->id);
                }
                $items = $query->findOrFail($ids)->keyBy('id');
                $context[$name] = in_array($name, ['gift_cards', 'grants'], true)
                    ? array_map(static fn ($id) => $items[$id], $ids) : $items->first();
            }
        } catch (ModelNotFoundException) {
            return null;
        }
        if ($order && $order->customer_id !== $payload['customer']) {
            return null;
        }
        if (isset($context['grants'])) {
            $context['grants'] = array_values(array_filter($context['grants'], static fn (DownloadGrant $grant) => $grant->refusal() === null));
            if ($context['grants'] === []) {
                return null;
            }
        }

        $mail = (new StoreEmail($key, $order, $customer, $variant, $context, $payload['lang']))->locale($payload['lang']);
        $to = Notification::route('mail', $address);
        if (! app(Notifier::class)->eligible($mail, $address, $payload['direct']) || ! $mail->shouldSend($to, 'mail')) {
            return null;
        }
        $mail->applyRule($payload['copy'], $payload['values'], $payload['files']);

        return static fn () => $to->notifyNow($mail);
    }
}
