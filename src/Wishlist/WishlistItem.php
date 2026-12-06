<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Wishlist;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Catalog\PriceIndex;

/**
 * @property int $id
 * @property int $wishlist_id
 * @property int $product_id
 * @property int|null $variant_id
 * @property int $variant_key the variant id, or 0 for the product alone (unique per wishlist and product: NULLs never collide)
 * @property int|null $price_seen the price when it was saved (the variant's, else the product's lowest), for price-drop emails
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
        static::creating(function (self $item): void {
            $item->price_seen ??= self::priceNow((int) $item->product_id, $item->variant_id);
        });
    }

    /** What the shopper sees now: the variant's current price, else the product's lowest (from the listing columns). */
    public static function priceNow(int $productId, ?int $variantId): ?int
    {
        $product = Product::query()->find($productId);
        if ($product === null) {
            return null;
        }
        $variant = $variantId !== null ? $product->variants()->whereKey($variantId)->first() : null;
        if ($variant instanceof Variant && $variant->hasPrice()) {
            $variant->setRelation('product', $product);

            return app(PriceIndex::class)->currentPrice($product, $variant);
        }

        return $product->min_price !== null ? (int) $product->min_price : null;
    }

    /** @return BelongsTo<Product, $this> */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}
