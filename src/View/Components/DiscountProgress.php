<?php

declare(strict_types=1);

namespace Sunrice\Commerce\View\Components;

use Illuminate\Contracts\View\View;
use Illuminate\View\Component;
use Sunrice\Commerce\Cart\CartManager;
use Sunrice\Commerce\Cart\CartView;
use Sunrice\Commerce\Promotions\Vouchers\DiscountGoal;
use Sunrice\Commerce\Storefront\Layout;
use Sunrice\Commerce\Storefront\Patterns;

/**
 * <x-commerce::discount-progress :cart="$cart" /> — how much more the cart needs for an automatic
 * discount or the next spend tier ("Spend Rp2.500.000 more to get 10% off."), as a sentence and a thin
 * bar (Promotions\Vouchers\DiscountProgress). Renders nothing when there is no step to reach, or with
 * the discount-progress pattern off.
 */
class DiscountProgress extends Component
{
    public ?DiscountGoal $goal = null;

    public function __construct(?CartView $cart = null)
    {
        if (! Patterns::enabled('discount-progress') || ! commerce_feature('vouchers')) {
            return;
        }
        $cart ??= commerce_feature('cart') ? CartView::for(app(CartManager::class)->current()) : null;
        $this->goal = $cart?->discountProgress();
    }

    public function shouldRender(): bool
    {
        return $this->goal !== null;
    }

    public function render(): View
    {
        return view(Layout::view('partials.discount-progress'));
    }
}
