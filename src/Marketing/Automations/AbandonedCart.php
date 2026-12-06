<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Marketing\Automations;

use Carbon\CarbonInterface;
use Sunrice\Cms\Support\Locales;
use Sunrice\Commerce\Cart\Models\Cart;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Marketing\Consent;
use Sunrice\Commerce\Marketing\Recipient;
use Sunrice\Commerce\Orders\Models\Order;

/**
 * A cart with products left alone for N hours, by a customer who accepts
 * marketing, or a guest who gave an email at checkout and ticked "send me
 * news and offers". One email per cart (per automation: a second automation
 * with a longer delay sends the follow-up). Skipped at sending once the cart
 * was ordered or emptied, or the customer ordered since.
 */
class AbandonedCart implements ChecksStillDue, HasSampleContext, Trigger
{
    public function key(): string
    {
        return 'abandoned_cart';
    }

    public function label(): string
    {
        return 'Abandoned cart';
    }

    public function description(): string
    {
        return 'Products left in the cart without ordering.';
    }

    public function delay(): array
    {
        return ['unit' => 'hours', 'label' => 'Hours after the cart was last changed', 'default' => 3];
    }

    public function template(): string
    {
        return 'abandoned_cart';
    }

    public function recipients(int $delay, CarbonInterface $from, CarbonInterface $to): iterable
    {
        // A cart with someone to write to is an account's: a visitor's cart has no address until they sign in.
        $carts = Cart::query()->where('status', 'active')->whereNotNull('customer_id')
            ->where('last_activity_at', '>', $from->copy()->subHours($delay))
            ->where('last_activity_at', '<=', $to->copy()->subHours($delay))
            ->whereHas('items')
            ->with('customer')->orderBy('id');
        foreach ($carts->lazyById(200) as $cart) {
            $customer = $cart->customer;
            if ($customer === null || ! filter_var($customer->email, FILTER_VALIDATE_EMAIL) || ! Consent::allows($customer, false)) {
                continue;
            }
            yield new Recipient($customer, $customer->email, (string) ($cart->locale ?? $customer->locale ?? Locales::default()), 'cart:'.$cart->id, ['cart_id' => $cart->id]);
        }
    }

    /** @param  array<string, mixed>  $context */
    public function stillDue(?Customer $customer, string $dedupeKey, array $context): bool
    {
        $cart = Cart::query()->find((int) ($context['cart_id'] ?? 0));
        if ($cart === null || $cart->status !== 'active' || $cart->items()->doesntExist()) {
            return false;
        }
        // Ordered meanwhile (another device, another cart): converted.
        $since = $cart->last_activity_at;

        return $customer === null || ! Order::query()->where('customer_id', $customer->id)->where('type', 'order')
            ->when($since !== null, fn ($q) => $q->where('created_at', '>=', $since))->exists();
    }

    /** @return array<string, mixed> */
    public function sampleContext(): array
    {
        $cart = Cart::query()->where('status', 'active')->whereNotNull('customer_id')->whereHas('items')->latest('last_activity_at')->first();

        return $cart === null ? [] : ['cart_id' => $cart->id];
    }
}
