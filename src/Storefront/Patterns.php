<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Storefront;

/**
 * The storefront UI patterns Commerce ships (the buy bar, the cart drawer, the
 * filter drawer…) and the config switches that turn each one off. Every
 * pattern has a name, used in the `data-commerce-disable` attribute that turns
 * it off on part of a page:
 *
 *     <body data-commerce-disable="buy-bar add-toast">
 *
 * Commerce's own templates check `Patterns::enabled()` and leave the markup out;
 * the storefront script tag carries the switched-off names
 * (`data-commerce-disable`) so commerce.js skips that work too.
 */
class Patterns
{
    /** Pattern name => its config key under `commerce.storefront`. */
    public const SWITCHES = [
        'buy-bar' => 'buy_bar',
        'mini-cart-drawer' => 'mini_cart_drawer',
        'bottom-nav' => 'bottom_nav.enabled',
        'filter-drawer' => 'filter_drawer',
        'live-filters' => 'live_filters',
        'gallery-lightbox' => 'gallery_lightbox',
        'gallery-counter' => 'gallery_counter',
        'add-toast' => 'add_toast',
        'live-search' => 'live_search',
        'quantity-stepper' => 'quantity_stepper',
        'mega-menu' => 'mega_menu.enabled',
        'cart-in-place' => 'cart_in_place',
        'reviews-dialog' => 'reviews_dialog',
        'deferred-sections' => 'deferred_sections',
        'address-dialog' => 'account_address_dialog',
        'bulk-pricing' => 'bulk_pricing',
        'bulk-hint' => 'bulk_hint',
        'voucher-offers' => 'voucher_offers',
        'discount-progress' => 'discount_progress.cart',
        'voucher-links' => 'voucher_links',
        'points-earn' => 'points_earn',
        'bundle-picker' => 'bundle_picker',
        'map-pin' => 'map_pins',
        'order-points' => 'order_points',
        'order-shipments' => 'order_shipments',
    ];

    /** Whether a pattern is on (`commerce.storefront.<key>`, on unless set to false). */
    public static function enabled(string $pattern): bool
    {
        $key = self::SWITCHES[$pattern] ?? throw new \InvalidArgumentException("Unknown storefront pattern [{$pattern}].");

        return config('commerce.storefront.'.$key, true) !== false;
    }

    /**
     * The patterns switched off in config, as the `data-commerce-disable` value ('' when none).
     */
    public static function disabled(): string
    {
        return implode(' ', array_values(array_filter(array_keys(self::SWITCHES), fn (string $pattern): bool => ! self::enabled($pattern))));
    }
}
