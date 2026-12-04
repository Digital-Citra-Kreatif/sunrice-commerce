<?php

declare(strict_types=1);

namespace Sunrice\Commerce\View\Components;

use Illuminate\Contracts\View\View;
use Illuminate\View\Component;
use Sunrice\Commerce\Cart\CartManager;
use Sunrice\Commerce\Cart\CartView;
use Sunrice\Commerce\Shipping\FreeShippingGoal;
use Sunrice\Commerce\Storefront\Layout;

/**
 * <x-commerce::free-shipping-progress :cart="$cart" /> — how much more the
 * cart needs for free shipping, as a sentence and a thin bar, from the
 * store's free shipping methods and free-shipping vouchers
 * (Shipping\FreeShippingProgress). Renders nothing when no rule applies;
 * commerce.js updates it from the cart JSON (`free_shipping`). With
 * `live`, an empty, hidden shell renders when no rule applies yet, so a
 * cart change on the same page (the buy bar's add) can fill it in.
 */
class FreeShippingProgress extends Component
{
    public ?FreeShippingGoal $goal;

    public function __construct(?CartView $cart = null, public bool $live = false)
    {
        $cart ??= commerce_feature('cart') ? CartView::for(app(CartManager::class)->current()) : null;
        $this->goal = $cart?->freeShipping();
    }

    public function shouldRender(): bool
    {
        return $this->goal !== null || ($this->live && commerce_feature('cart') && commerce_feature('shipping'));
    }

    public function render(): View
    {
        return view(Layout::view('partials.free-shipping-progress'));
    }
}
