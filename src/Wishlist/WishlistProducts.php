<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Wishlist;

use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Commerce\Catalog\LiveEntries;
use Sunrice\Commerce\Catalog\PriceVisibility;
use Sunrice\Commerce\Catalog\ProductQuery;
use Sunrice\Commerce\Catalog\ProductView;
use Sunrice\Commerce\Catalog\ProductViewFactory;

/**
 * A wishlist's products as the page shows them, in the chosen order
 * (`?sort=`): recent (newest added first, the default from
 * commerce.wishlist.default_sort), oldest, price, -price, name, available.
 *
 * Added order and availability are sorted in SQL; price and name use the
 * product views and titles the page loads anyway (at most Wishlist::LIMIT
 * products), so the page shows the price it sorted by: a saved variant's
 * current price (flash sales and pricing rules included), else the
 * product's from-price. Products saved more than once (several variants)
 * show once, at their newest (or, oldest first, their oldest) addition.
 */
class WishlistProducts
{
    public const SORTS = ['recent', 'oldest', 'price', '-price', 'name', 'available'];

    public function __construct(protected PriceVisibility $prices) {}

    /**
     * The sorts offered to this visitor (no price sorts while prices are hidden).
     *
     * @return list<string>
     */
    public function sorts(): array
    {
        return $this->prices->visible() ? self::SORTS : array_values(array_diff(self::SORTS, ['price', '-price']));
    }

    /** The configured default, when it's a known sort. */
    public function defaultSort(): string
    {
        $default = config('commerce.wishlist.default_sort', 'recent');

        return is_string($default) && in_array($default, $this->sorts(), true) ? $default : 'recent';
    }

    /** The request's ?sort=, or the default when it is missing or unknown. */
    public function sortFrom(Request $request): string
    {
        $sort = $request->query('sort');

        return is_string($sort) && in_array($sort, $this->sorts(), true) ? $sort : $this->defaultSort();
    }

    /** @return Collection<int, EntryTranslation> */
    public function get(?Wishlist $wishlist, ?string $sort = null): Collection
    {
        if ($wishlist === null) {
            return collect();
        }
        $sort = $sort !== null && in_array($sort, $this->sorts(), true) ? $sort : $this->defaultSort();
        // One row per saved item of a product the catalog shows, in SQL order.
        $items = DB::table('commerce_wishlist_items as wi')
            ->join('commerce_products as p', 'p.id', '=', 'wi.product_id')
            ->where('wi.wishlist_id', $wishlist->id)
            ->whereIn('p.entry_id', ProductQuery::make()->entryIds())
            ->when($sort === 'available', fn ($q) => $q->orderByDesc('p.in_stock'))
            ->when($sort === 'oldest', fn ($q) => $q->orderBy('wi.created_at')->orderBy('wi.id'), fn ($q) => $q->orderByDesc('wi.created_at')->orderByDesc('wi.id'))
            ->limit(Wishlist::LIMIT)
            ->get(['p.entry_id', 'wi.variant_id']);

        /** @var array<int, list<int|null>> $saved entry id => saved variant ids (null: the product) */
        $saved = [];
        foreach ($items as $item) {
            $saved[(int) $item->entry_id][] = $item->variant_id === null ? null : (int) $item->variant_id;
        }
        $shown = LiveEntries::shown($this->collection(), array_keys($saved))->values();
        app(ProductViewFactory::class)->forEntries($shown);

        return match ($sort) {
            'name' => $shown->sortBy(fn (EntryTranslation $entry) => mb_strtolower((string) $entry->title), SORT_NATURAL)->values(),
            'price', '-price' => $this->byPrice($shown, $saved, $sort === '-price'),
            default => $shown,
        };
    }

    /**
     * Stable: equal prices keep the added order; products without a price come last.
     *
     * @param  Collection<int, EntryTranslation>  $shown
     * @param  array<int, list<int|null>>  $saved
     * @return Collection<int, EntryTranslation>
     */
    protected function byPrice(Collection $shown, array $saved, bool $descending): Collection
    {
        $keyed = $shown->values()->map(fn (EntryTranslation $entry, int $i) => [
            'entry' => $entry, 'i' => $i, 'price' => $this->price(commerce_product($entry), $saved[(int) $entry->entry_id] ?? [null]),
        ])->all();
        usort($keyed, function (array $a, array $b) use ($descending): int {
            if ($a['price'] === null || $b['price'] === null) {
                return [$a['price'] === null, $a['i']] <=> [$b['price'] === null, $b['i']];
            }

            return ($descending ? $b['price'] <=> $a['price'] : $a['price'] <=> $b['price']) ?: $a['i'] <=> $b['i'];
        });

        return collect(array_column($keyed, 'entry'));
    }

    /**
     * What the shopper pays now: the lowest of the saved variants' prices,
     * the product's from-price for a product saved without a variant.
     *
     * @param  list<int|null>  $variantIds
     */
    protected function price(?ProductView $view, array $variantIds): ?int
    {
        if ($view === null || $view->price['hidden']) {
            return null;
        }
        $prices = [];
        foreach ($variantIds as $variantId) {
            $row = $variantId === null ? null : collect($view->variants)->firstWhere('id', $variantId);
            $price = $row !== null ? $row['price'] : $view->price['from'];
            if (is_int($price)) {
                $prices[] = $price;
            }
        }

        return $prices === [] ? null : min($prices);
    }

    protected function collection(): string
    {
        return (string) (config('commerce.catalog.collections', ['products'])[0] ?? 'products');
    }
}
