<?php

declare(strict_types=1);

namespace Sunrice\Commerce\View\Components;

use Illuminate\Contracts\View\View;
use Illuminate\Support\Collection;
use Illuminate\View\Component;
use Sunrice\Admin\Media\Media;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Commerce\Catalog\ProductContent;
use Sunrice\Commerce\Catalog\ProductGallery as Photos;
use Sunrice\Commerce\Storefront\Layout;

/**
 * <x-commerce::product-gallery :entry="$entry" />: the product page's
 * gallery (photos, thumbnails, counter, lightbox, video) anywhere in a
 * layout, renders `partials.product-gallery`.
 */
class ProductGallery extends Component
{
    /** @var Collection<int, Media> */
    public Collection $gallery;

    /** @var array<int|string, int> */
    public array $variantImages;

    /** @var array<string, mixed> */
    public array $content;

    public function __construct(public EntryTranslation $entry)
    {
        ['gallery' => $this->gallery, 'variantImages' => $this->variantImages] = Photos::forEntry($entry, commerce_product($entry));
        $this->content = app(ProductContent::class)->forEntry($entry);
    }

    public function render(): View
    {
        return view(Layout::view('partials.product-gallery'));
    }
}
