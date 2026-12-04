<?php

declare(strict_types=1);

namespace Sunrice\Commerce\View\Components;

use Illuminate\Contracts\View\View;
use Illuminate\View\Component;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Commerce\Storefront\Layout;

/**
 * <x-commerce::product-card :entry="$entry" />: one product as listings show
 * it (photo, swatches, badges, title, price, rating, wishlist heart), for a
 * grid of your own. Renders `partials.product-card`.
 */
class ProductCard extends Component
{
    public function __construct(public EntryTranslation $entry) {}

    public function shouldRender(): bool
    {
        return commerce_product($this->entry) !== null;
    }

    public function render(): View
    {
        return view(Layout::view('partials.product-card'));
    }
}
