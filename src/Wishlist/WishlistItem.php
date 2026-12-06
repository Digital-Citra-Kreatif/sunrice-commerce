<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Wishlist;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Sunrice\Commerce\Catalog\Models\Product;

/**
 * @property int $id
 * @property int $wishlist_id
 * @property int $product_id
 * @property int|null $variant_id
 * @property int $variant_key the variant id, or 0 for the product alone (unique per wishlist and product: NULLs never collide)
 * @property Carbon|null $created_at when it was saved (the wishlist's "Recently added" order)
 * @property-read Product $product
 */
class WishlistItem extends Model
{
    public const UPDATED_AT = null;

    protected $table = 'commerce_wishlist_items';

    protected $guarded = [];

    protected static function booted(): void
    {
        static::saving(function (self $item): void {
            $item->variant_key = $item->variant_id ?? 0;
        });
    }

    /** @return BelongsTo<Product, $this> */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}
