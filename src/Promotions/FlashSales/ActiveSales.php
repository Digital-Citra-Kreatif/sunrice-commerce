<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\FlashSales;

use Illuminate\Support\Collection;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Features\Features;

/**
 * The running flash sale item for a variant (ARCHITECTURE.md §9.2): an
 * item for that variant, or for its product with no variant. 0.6.37: and
 * the soonest upcoming one of sales announced before they start
 * (upcomingFor()). Both are loaded once per request, in two queries
 * (the sales, then their items), one when no sale is on or coming.
 */
class ActiveSales
{
    /** @var Collection<int, FlashSaleItem>|null */
    protected ?Collection $items = null;

    /** @var Collection<int, FlashSaleItem>|null items of upcoming teaser sales, the soonest sale first */
    protected ?Collection $upcomingItems = null;

    /** @var array{0: array<int, FlashSaleItem>, 1: array<int, FlashSaleItem>}|null items by variant id, and product-wide items by product id */
    protected ?array $index = null;

    /** @var array<int|string, FlashSaleItem>|null upcoming teaser items by variant id ('p'.product id for product-wide ones) */
    protected ?array $upcoming = null;

    public function __construct(protected Features $features) {}

    /** @return Collection<int, FlashSaleItem> items of running sales */
    public function items(): Collection
    {
        if (! $this->features->active('flash_sales')) {
            return collect();
        }
        $this->load();

        return $this->items ?? collect();
    }

    /** Called for every variant of every product shown, so it looks items up by key rather than scanning them. */
    public function for(Variant $variant): ?FlashSaleItem
    {
        if (! $this->features->active('flash_sales')) {
            return null;
        }
        if ($this->index === null) {
            $this->index = [[], []];
            foreach ($this->items() as $item) {
                if ($item->variant_id !== null) {
                    $this->index[0][$item->variant_id] ??= $item;
                } else {
                    $this->index[1][$item->product_id] ??= $item;
                }
            }
        }

        return $this->index[0][$variant->id] ?? $this->index[1][$variant->product_id] ?? null;
    }

    /**
     * The soonest upcoming sale's item for a variant, of active sales
     * announced before they start (show_teaser): product pages and cards
     * say when it starts (0.6.37).
     */
    public function upcomingFor(Variant $variant): ?FlashSaleItem
    {
        if (! $this->features->active('flash_sales')) {
            return null;
        }
        if ($this->upcoming === null) {
            $this->load();
            $this->upcoming = [];
            foreach ($this->upcomingItems ?? [] as $item) {
                $this->upcoming[$item->variant_id ?? 'p'.$item->product_id] ??= $item;
            }
        }

        return $this->upcoming[$variant->id] ?? $this->upcoming['p'.$variant->product_id] ?? null;
    }

    public function flush(): void
    {
        $this->items = null;
        $this->upcomingItems = null;
        $this->index = null;
        $this->upcoming = null;
    }

    /** Running sales and upcoming teaser sales, then all their items. */
    protected function load(): void
    {
        if ($this->items !== null) {
            return;
        }
        $now = now();
        $sales = FlashSale::query()->where('active', true)->where('ends_at', '>', $now)
            ->where(fn ($q) => $q->where('starts_at', '<=', $now)->orWhere('show_teaser', true))
            ->orderBy('starts_at')->orderBy('id')->get()->keyBy('id');
        $items = $sales->isEmpty() ? collect() : FlashSaleItem::query()->whereIn('flash_sale_id', $sales->keys())->orderBy('id')->get()
            ->each(fn (FlashSaleItem $item) => $item->setRelation('sale', $sales[$item->flash_sale_id]));
        [$running, $upcoming] = $items->partition(fn (FlashSaleItem $item) => $item->sale->starts_at->lte($now));
        $this->items = $running->values();
        $this->upcomingItems = $upcoming->sortBy(fn (FlashSaleItem $item) => [$item->sale->starts_at->getTimestamp(), $item->id])->values();
    }
}
