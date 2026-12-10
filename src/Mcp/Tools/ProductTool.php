<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Mcp\Tools;

use Illuminate\Contracts\Auth\Access\Authorizable;
use Illuminate\Support\Collection as Support;
use Sunrice\Cms\Models\Collection;
use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Support\Access;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Mcp\CommerceTool;

/** Product tools: listed for users who may see a product collection, like Shop → Products. */
abstract class ProductTool extends CommerceTool
{
    protected ?string $feature = 'catalog';

    public function shouldRegister(): bool
    {
        return parent::shouldRegister() && $this->collections()->isNotEmpty();
    }

    /** @return Support<int, Collection> the product collections the user may see */
    protected function collections(): Support
    {
        $user = self::panelUser();

        return Collection::query()->whereIn('handle', (array) config('commerce.catalog.collections', ['products']))->get()
            ->filter(fn (Collection $c) => $user instanceof Authorizable && Access::entries($user, 'view', $c))->values();
    }

    /**
     * The product asked for by entry id or variant SKU, with its entry, when
     * the entry is in a product collection the user may see.
     *
     * @return array{0: Product, 1: Entry}|null
     */
    protected function findProduct(string $key): ?array
    {
        $product = ctype_digit($key)
            ? Product::query()->where('entry_id', (int) $key)->first()
            : Product::query()->whereKey(Variant::query()->where('sku', $key)->value('product_id'))->first();
        $entry = $product !== null ? Entry::query()->whereIn('collection_id', $this->collections()->pluck('id'))->find($product->entry_id) : null;

        return $product !== null && $entry !== null ? [$product, $entry] : null;
    }
}
