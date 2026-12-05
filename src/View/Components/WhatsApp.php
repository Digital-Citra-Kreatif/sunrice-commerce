<?php

declare(strict_types=1);

namespace Sunrice\Commerce\View\Components;

use Illuminate\Contracts\View\View;
use Illuminate\Support\Facades\Route;
use Illuminate\View\Component;
use InvalidArgumentException;
use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Cms\Site\Page;
use Sunrice\Commerce\Catalog\ProductView;
use Sunrice\Commerce\Storefront\Layout;
use Sunrice\Commerce\Storefront\WhatsApp as StoreWhatsApp;

/**
 * <x-commerce::whatsapp /> — a WhatsApp chat button that knows the product:
 * Sunrice CMS's <x-sunrice-cms::whatsapp> (its look, variants and CSS
 * tokens) whose link, on a product page, goes through /go/whatsapp/{entry}.
 * That route counts the click, picks the store's number (in rotation) and
 * writes the store's product message with the product's name, the chosen
 * variant and options, price (as this visitor may see it), SKU, quantity
 * and address. commerce.js keeps ?variant= and ?qty= on the link current
 * as the shopper picks options and changes the quantity.
 *
 *     <x-commerce::whatsapp />                                   on the product page: the product shown
 *     <x-commerce::whatsapp variant="floating" position="left" />
 *     <x-commerce::whatsapp :entry="$entry" variant="link" label="Ask about this" />
 *
 * Anywhere else (no product): the CMS component as it is, with the site's
 * number and message (`message` and `query` are passed on). Renders
 * nothing without a number (the store's, else the site's).
 */
class WhatsApp extends Component
{
    public ?ProductView $product = null;

    /** The product's chat link (/go/whatsapp/{entry}); null away from a product. */
    public ?string $href = null;

    /** The number to pass to the CMS component away from a product: the store's first, else the site's. */
    public ?string $phone = null;

    /**
     * @param  'button'|'floating'|'link'|'plain'|string  $variant
     * @param  string|list<string>|null  $query  away from a product: query parameters kept in {url}
     */
    public function __construct(
        Entry|EntryTranslation|null $entry = null,
        public string $variant = 'button',
        public ?string $label = null,
        public string $position = 'right',
        public ?string $message = null,
        public string|array|null $query = null,
    ) {
        if (! in_array($variant, ['button', 'floating', 'link', 'plain'], true)) {
            throw new InvalidArgumentException("<x-commerce::whatsapp> variant=\"{$variant}\": use button, floating, link or plain.");
        }
        $whatsapp = app(StoreWhatsApp::class);
        $numbers = $whatsapp->numbers();
        if ($numbers === []) {
            return;
        }
        $entry ??= Page::current()?->entry;
        $this->product = $entry !== null ? commerce_product($entry) : null;
        if ($this->product !== null && Route::has('commerce.go')) {
            $default = $this->product->isVariable() ? $this->product->defaultVariant()?->id : null;
            $this->href = commerce_url('commerce.go', array_filter([
                'type' => 'whatsapp', 'entry' => $this->product->entry->entry_id, 'variant' => $default,
            ], fn ($value) => $value !== null));
        } else {
            $this->product = null;
            $this->phone = $numbers[0];
        }
    }

    public function shouldRender(): bool
    {
        return $this->href !== null || $this->phone !== null;
    }

    public function render(): View
    {
        return view(Layout::view('partials.whatsapp'));
    }
}
