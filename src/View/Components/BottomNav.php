<?php

declare(strict_types=1);

namespace Sunrice\Commerce\View\Components;

use Illuminate\Contracts\View\View;
use Illuminate\Support\Facades\Route;
use Illuminate\View\Component;
use Sunrice\Account\Facades\Account;
use Sunrice\Cms\Support\Locales;
use Sunrice\Commerce\Cart\CartCount;
use Sunrice\Commerce\Cart\CartManager;
use Sunrice\Commerce\Catalog\StorefrontStructure;
use Sunrice\Commerce\Storefront\Layout;
use Sunrice\Commerce\Storefront\Patterns;
use Sunrice\Commerce\Storefront\StoreAccount;

/**
 * <x-commerce::bottom-nav /> — the shopping bar along the bottom of small
 * screens: Home, Shop, Saved, Bag (with the live cart count) and Account by
 * default (commerce.storefront.bottom_nav.items). Saved, Bag and Account
 * follow the wishlist, cart and accounts features. commerce.js hides it while
 * the product page's buy bar shows, so one sticky bar is visible at a time.
 * commerce.storefront.bottom_nav.enabled false renders nothing, wherever it is placed.
 */
class BottomNav extends Component
{
    public const BUILT_IN = ['home', 'shop', 'wishlist', 'cart', 'account'];

    /** @var list<array{key: string, label: string, url: string, icon: string, current: string|null, count: int|null}> */
    public array $links;

    /** @param  array<int, string|array<string, mixed>>|null  $items  built-in keys or ['label' => …, 'url' => …, 'icon' => …, 'key' => …] */
    public function __construct(?array $items = null)
    {
        $items ??= (array) config('commerce.storefront.bottom_nav.items', self::BUILT_IN);
        $links = [];
        foreach ($items as $item) {
            $link = is_string($item) ? $this->builtIn($item) : $this->custom($item);
            if ($link !== null) {
                $links[] = [...$link, 'current' => $this->current($link['key'], $link['url'])];
            }
        }
        $this->links = $links;
    }

    public function shouldRender(): bool
    {
        return $this->links !== [] && Patterns::enabled('bottom-nav');
    }

    public function render(): View
    {
        return view(Layout::view('partials.bottom-nav'));
    }

    /** @return array{key: string, label: string, url: string, icon: string, count: int|null}|null */
    protected function builtIn(string $key): ?array
    {
        $label = fn (string $name): string => __('commerce::storefront.bottom_nav.'.$name);

        return match ($key) {
            'home' => ['key' => 'home', 'label' => $label('home'), 'url' => url(Locales::prefix(Locales::current()) ?: '/'), 'icon' => 'home', 'count' => null],
            'shop' => ($shop = $this->shopUrl()) === null ? null
                : ['key' => 'shop', 'label' => $label('shop'), 'url' => $shop, 'icon' => 'grid', 'count' => null],
            'wishlist' => commerce_feature('wishlist') && Route::has('commerce.wishlist')
                ? ['key' => 'wishlist', 'label' => $label('wishlist'), 'url' => commerce_url('commerce.wishlist'), 'icon' => 'heart', 'count' => null]
                : null,
            'cart' => commerce_feature('cart') && Route::has('commerce.cart')
                ? ['key' => 'cart', 'label' => $label('cart'), 'url' => commerce_url('commerce.cart'), 'icon' => 'bag', 'count' => $this->cartCount()]
                : null,
            'account' => commerce_feature('accounts')
                ? ['key' => 'account', 'label' => $label('account'), 'icon' => 'user', 'count' => null,
                    'url' => commerce_customer() !== null ? Account::url('sunrice.account.dashboard') : Account::signInUrl(portal: StoreAccount::portal())]
                : null,
            default => null,
        };
    }

    /**
     * @param  array<string, mixed>  $item
     * @return array{key: string, label: string, url: string, icon: string, count: int|null}|null
     */
    protected function custom(array $item): ?array
    {
        $label = $item['label'] ?? null;
        $url = $item['url'] ?? null;
        if (! is_string($label) || $label === '' || ! is_string($url) || $url === '') {
            return null;
        }
        $key = is_string($item['key'] ?? null) ? $item['key'] : 'custom';

        return ['key' => preg_replace('/[^a-z0-9_-]/', '', strtolower($key)) ?: 'custom', 'label' => __($label),
            'url' => $url, 'icon' => is_string($item['icon'] ?? null) ? $item['icon'] : 'arrow', 'count' => null];
    }

    protected function shopUrl(): ?string
    {
        $handle = (string) ((array) config('commerce.catalog.collections', ['products']))[0];

        return app(StorefrontStructure::class)->collection($handle)?->listingUrl();
    }

    /** What the mini cart counts: lines that can be bought now (CartCount reuses a view already built this request). */
    protected function cartCount(): int
    {
        return app(CartCount::class)->of(app(CartManager::class)->current());
    }

    /** `page` on the destination itself, `true` inside it (a product in the shop, an order in the account), else null. */
    protected function current(string $key, string $url): ?string
    {
        $path = '/'.trim((string) parse_url($url, PHP_URL_PATH), '/');
        $here = '/'.trim((string) parse_url(request()->url(), PHP_URL_PATH), '/');
        if ($here === $path) {
            return 'page';
        }

        return $key !== 'home' && $path !== '/' && str_starts_with($here, $path.'/') ? 'true' : null;
    }
}
