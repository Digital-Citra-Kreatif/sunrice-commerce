<?php

declare(strict_types=1);

namespace Sunrice\Commerce\StockAlerts;

use Illuminate\Support\Facades\Route;
use Sunrice\Cms\Models\Entry;
use Sunrice\Commerce\Catalog\Catalog;
use Sunrice\Commerce\Catalog\LiveEntries;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Customers\CurrentCustomer;
use Sunrice\Commerce\StockAlerts\Models\StockAlert;

/**
 * The "Notify me when it's back" action on the sold-out cart notice (0.6.129): what to offer for a
 * variant that left the cart because none was left. Null when the stock alerts module is off or the
 * variant can't take alerts (then the notice stays as it was).
 *
 * mode `subscribe`: a signed-in shopper, one click (POST /stock-alerts); `subscribed`: they already
 * asked; `link`: a guest, to the product page's form with the variant chosen.
 */
class CartRestock
{
    public function __construct(protected Restock $restock, protected Catalog $catalog, protected CurrentCustomer $current) {}

    /** @return array{mode: string, variant: int, title?: string, url?: string}|null */
    public function for(Variant $variant): ?array
    {
        if (! commerce_feature('stock_alerts') || ! Route::has('commerce.stock-alerts.store')) {
            return null;
        }
        $product = $variant->product;
        if ($product->removed_at !== null || ! $this->catalog->isPublished($product) || ! $this->restock->soldOut($variant)) {
            return null;
        }
        $customer = $this->current->get();
        if ($customer !== null) {
            $asked = StockAlert::query()->where('variant_id', $variant->id)->where('email', mb_strtolower(trim((string) $customer->email)))->whereNull('notified_at')->exists();

            return ['mode' => $asked ? 'subscribed' : 'subscribe', 'variant' => $variant->id];
        }
        $entry = Entry::query()->with('translations', 'collection')->find($product->entry_id);
        $url = $entry !== null ? LiveEntries::translation($entry)?->url() : null;
        if ($url === null) {
            return null;
        }
        $query = $product->isVariable() && $variant->uid !== '' ? (str_contains($url, '?') ? '&' : '?').'variant='.rawurlencode($variant->uid) : '';

        return ['mode' => 'link', 'variant' => $variant->id, 'url' => $url.$query.'#commerce-stock-alert'];
    }
}
