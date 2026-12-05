<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Storefront;

use Closure;
use Sunrice\Account\Auth\SiteGuard;
use Sunrice\Account\MyAccount\Dashboard;
use Sunrice\Account\MyAccount\Navigation;

/**
 * Where My Account opens (`commerce.storefront.account_home`): the key of a
 * page on its menu ('orders' by default; 'wishlist', 'addresses', 'profile',
 * 'points' or an extension's page), or 'overview' / null for the account
 * package's dashboard. A page whose feature is off falls back to Orders, then
 * to the dashboard.
 *
 * While My Account opens elsewhere, the dashboard ("My account") leaves the
 * menu unless something put cards on it: an empty first tab reads as a
 * broken page.
 */
final class AccountHome
{
    private static bool $resolving = false;

    /** The configured page key, or null for the dashboard. */
    public static function key(): ?string
    {
        $home = config('commerce.storefront.account_home', 'orders');

        return is_string($home) && $home !== '' && $home !== 'overview' ? $home : null;
    }

    /** The URL /account opens, or null for the dashboard. */
    public static function url(): ?string
    {
        $key = self::key();
        if ($key === null || ! commerce_feature('accounts')) {
            return null;
        }
        // The menu's own checks (route, feature, extension) decide whether the page is there.
        self::$resolving = true;
        try {
            $items = collect(app(Navigation::class)->items())->keyBy('key');
        } finally {
            self::$resolving = false;
        }
        $item = $items->get($key) ?? $items->get('orders');

        return is_array($item) && $item['key'] !== 'overview' ? $item['url'] : null;
    }

    /** Whether the dashboard has a place on the menu: it is where My Account opens, or it has cards. */
    public static function showsOverview(): bool
    {
        if (self::$resolving || self::url() === null) {
            return true;
        }
        $user = SiteGuard::get()->user();

        return $user !== null && app(Dashboard::class)->cards($user) !== [];
    }

    /**
     * Keeps the dashboard's menu item only while showsOverview(), after every
     * provider booted (the account package adds the item; a host may have
     * removed it, which stays so).
     */
    public static function register(): void
    {
        $navigation = app(Navigation::class);
        /** @var array{key: string, label: string|Closure(): string, route: string, visible: (Closure(): bool)|null, position: int, icon: string|null}|null $overview */
        $overview = (fn (): ?array => $this->pages['overview'] ?? null)->call($navigation);
        if ($overview === null) {
            return;
        }
        $visible = $overview['visible'];
        $navigation->add('overview', $overview['label'], $overview['route'],
            fn (): bool => ($visible === null || $visible()) && self::showsOverview(), $overview['position'], $overview['icon']);
    }
}
