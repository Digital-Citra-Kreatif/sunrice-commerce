<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Storefront;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Commerce\Catalog\Catalog;
use Sunrice\Commerce\Catalog\LiveEntries;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Contracts\Tracking;
use Sunrice\Commerce\Storefront\WhatsApp;

/**
 * GET /go/{type}/{entry}: counts a call-to-action click and redirects to
 * the product's own target only (its WhatsApp message, one of its shop
 * links, or its inquiry form), never to a URL from the request.
 */
class GoController
{
    public function __invoke(Request $request, string $type, int $entry, Catalog $catalog, WhatsApp $whatsapp, Tracking $tracking): RedirectResponse
    {
        $product = Product::query()->where('entry_id', $entry)->whereNull('removed_at')->first();
        abort_if($product === null || ! $catalog->isPublished($product), 404);
        $model = LiveEntries::translation(Entry::query()->findOrFail($entry));
        abort_if($model === null, 404);

        $target = match ($type) {
            'whatsapp' => $this->whatsapp($product, $model, $request, $whatsapp),
            'external' => $this->external($product, $request),
            'inquiry' => ($model->url() ?? '/').'#inquiry',
            default => null,
        };
        abort_if($target === null, 404);
        $tracking->track('cta_'.$type, $product->id);

        return redirect()->away($target);
    }

    protected function whatsapp(Product $product, EntryTranslation $entry, Request $request, WhatsApp $whatsapp): ?string
    {
        $number = $whatsapp->next();
        if ($number === null) {
            return null;
        }
        // The product as this visitor sees it (prices they may see), the chosen variant only if it's the product's.
        $view = commerce_product($entry);
        $variant = is_numeric($request->query('variant')) ? (int) $request->query('variant') : null;
        $quantity = is_numeric($request->query('qty')) ? min(100000, max(1, (int) $request->query('qty'))) : null;
        $values = $view !== null ? $whatsapp->productValues($view, $variant, $quantity) : [
            'product' => $entry->title,
            'quantity' => $quantity ?? '',
            'url' => ($url = $entry->url()) !== null ? url($url) : '',
        ];

        return $whatsapp->url($number, $whatsapp->message('product_message', $values));
    }

    protected function external(Product $product, Request $request): ?string
    {
        $link = ((array) $product->external_links)[(int) $request->query('link', 0)] ?? null;
        $url = is_array($link) ? (string) ($link['url'] ?? '') : '';

        return preg_match('#^https?://#i', $url) === 1 ? $url : null;
    }
}
