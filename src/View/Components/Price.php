<?php

declare(strict_types=1);

namespace Sunrice\Commerce\View\Components;

use Illuminate\Contracts\View\View;
use Illuminate\View\Component;
use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Commerce\Catalog\ProductView;
use Sunrice\Commerce\Storefront\Layout;

/**
 * <x-commerce::price :entry="$entry" /> — the product's price (or "Sign in to see prices").
 * `price-display="from"` (or `range`) chooses how a product whose variants cost different amounts shows.
 */
class Price extends Component
{
    public ?ProductView $product;

    public function __construct(Entry|EntryTranslation|null $entry = null, ?ProductView $product = null, public ?string $priceDisplay = null)
    {
        $this->product = $product ?? ($entry !== null ? commerce_product($entry) : null);
    }

    public function shouldRender(): bool
    {
        return $this->product !== null;
    }

    public function render(): View
    {
        return view(Layout::view('partials.price'));
    }
}
