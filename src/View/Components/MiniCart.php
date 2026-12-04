<?php

declare(strict_types=1);

namespace Sunrice\Commerce\View\Components;

use Illuminate\Contracts\View\View;
use Illuminate\View\Component;
use Sunrice\Commerce\Cart\CartCount;
use Sunrice\Commerce\Cart\CartManager;
use Sunrice\Commerce\Storefront\Layout;
use Sunrice\Commerce\Storefront\Patterns;

/**
 * <x-commerce::mini-cart /> — the header cart link with its count;
 * commerce.js keeps it current after AJAX adds. The link opens the cart
 * drawer unless commerce.storefront.mini_cart_drawer is off or the
 * component gets :drawer="false"; then it goes to the cart page.
 */
class MiniCart extends Component
{
    public int $count;

    public bool $drawer;

    public function __construct(?bool $drawer = null)
    {
        $this->drawer = $drawer ?? Patterns::enabled('mini-cart-drawer');
        $cart = commerce_feature('cart') ? app(CartManager::class)->current() : null;
        // What the cart page and drawer show: lines that can't be bought now (out of stock, a product
        // whose button is no longer Add to cart…) stay saved but don't count. An empty cart skips pricing.
        $this->count = app(CartCount::class)->of($cart);
    }

    public function shouldRender(): bool
    {
        return commerce_feature('cart');
    }

    public function render(): View
    {
        return view(Layout::view('partials.mini-cart'));
    }
}
