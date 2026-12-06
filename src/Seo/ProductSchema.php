<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Seo;

use Illuminate\Support\Str;
use Sunrice\Admin\Media\Media;
use Sunrice\Cms\Models\Term;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Catalog\ProductView;
use Sunrice\Commerce\Reviews\Models\Review;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Support\StoreTime;

/**
 * What the store knows about a product for search engines and share cards:
 * its first category and brand, its photos, its price as Open Graph
 * `product:*` properties and as a schema.org Product (JSON-LD) that follows
 * Google's product snippet rules (offers only with visible prices; the
 * rating and reviews only when there are approved ones). Read once per
 * product per request.
 */
final class ProductSchema
{
    /** How many reviews the Product node carries (Google reads a few). */
    public const REVIEWS = 5;

    /** @var array<int, array{category: Term|null, brand: Term|null}> */
    private array $terms = [];

    /**
     * The product's most specific category (one with a parent first) and
     * its brand, from the entry's terms (loaded once).
     *
     * @return array{category: Term|null, brand: Term|null}
     */
    public function terms(ProductView $view): array
    {
        return $this->terms[$view->entry->entry_id] ??= (function () use ($view): array {
            $categoryTaxonomy = (string) config('commerce.catalog.category_taxonomy', 'product_categories');
            $brandTaxonomy = (string) config('commerce.catalog.brand_taxonomy', 'brands');
            $categories = $view->entry->termsOf($categoryTaxonomy)->sortBy(fn (Term $term): int => $term->parent_id === null ? 1 : 0)->values();
            $brand = $view->entry->termsOf($brandTaxonomy)->first();

            return ['category' => $categories->first(), 'brand' => $brand instanceof Term ? $brand : null];
        })();
    }

    /**
     * The gallery's images, in order (variant photos outside it after).
     *
     * @return list<Media>
     */
    public function images(ProductView $view): array
    {
        $gallery = $view->value('gallery');
        $images = [];
        foreach ($gallery instanceof Media ? [$gallery] : (is_iterable($gallery) ? $gallery : []) as $media) {
            if ($media instanceof Media && $media->isImage()) {
                $images[$media->id] = $media;
            }
        }

        return array_values($images);
    }

    /** The currency's code and how to write a minor-unit amount in it ("12450000.00" → "12450000" for IDR). */
    public function money(int $minor): string
    {
        $decimals = (int) app(StoreSettings::class)->get('general.currency.decimals', 0);

        return number_format($minor / (10 ** $decimals), $decimals, '.', '');
    }

    public function currency(): string
    {
        return (string) app(StoreSettings::class)->get('general.currency.code', 'IDR');
    }

    /** schema.org's availability for the product's stock status. */
    public static function availability(string $status): string
    {
        return match ($status) {
            'out_of_stock' => 'https://schema.org/OutOfStock',
            'backorder' => 'https://schema.org/BackOrder',
            'preorder', 'pre_order' => 'https://schema.org/PreOrder',
            default => 'https://schema.org/InStock',
        };
    }

    /** Open Graph's (Facebook catalog's) availability words. */
    public static function ogAvailability(string $status): string
    {
        return match ($status) {
            'out_of_stock' => 'out of stock',
            'backorder' => 'available for order',
            'preorder', 'pre_order' => 'preorder',
            default => 'in stock',
        };
    }

    /**
     * `product:*` Open Graph properties: price (the lowest), currency,
     * availability, brand, SKU, condition. No price when it's hidden.
     *
     * @return array<string, string>
     */
    public function meta(ProductView $view): array
    {
        $meta = [];
        $amount = $view->price['amount'] ?? $view->price['from'] ?? null;
        if (! $view->price['hidden'] && is_int($amount)) {
            $meta['product:price:amount'] = $this->money($amount);
            $meta['product:price:currency'] = $this->currency();
        }
        $meta['product:availability'] = self::ogAvailability($view->stock['status']);
        $meta['product:condition'] = 'new';
        if (($brand = $this->terms($view)['brand']) !== null) {
            $meta['product:brand'] = $brand->title();
        }
        if (! $view->isVariable() && filled($sku = $view->defaultVariant()?->sku)) {
            $meta['product:retailer_item_id'] = (string) $sku;
        }

        return $meta;
    }

    /**
     * The schema.org Product node. `$url`: the page's canonical URL (the
     * node's @id is it with #product); `$description`: the page's.
     * Null when Google would reject it: no price shown and no reviews.
     *
     * @param  string|null  $publisher  the site's publisher node @id, as the offer's seller
     * @return array<string, mixed>|null
     */
    public function node(ProductView $view, string $url, ?string $description, ?string $publisher = null): ?array
    {
        $terms = $this->terms($view);
        $default = $view->defaultVariant();
        $node = [
            '@type' => 'Product',
            '@id' => $url.'#product',
            'name' => $view->title(),
            'url' => $url,
        ];
        if ($description !== null && $description !== '') {
            $node['description'] = $description;
        }
        $images = array_map(fn (Media $media): string => url($media->url()), array_slice($this->images($view), 0, 10));
        if ($images !== []) {
            $node['image'] = $images;
        }
        if (! $view->isVariable() && filled($default?->sku)) {
            $node['sku'] = (string) $default->sku;
        }
        if (! $view->isVariable() && $default !== null && ($gtin = self::gtin($default)) !== null) {
            $node['gtin'.strlen($gtin)] = $gtin;
        }
        if ($terms['brand'] !== null) {
            $node['brand'] = ['@type' => 'Brand', 'name' => $terms['brand']->title()];
        }
        if ($terms['category'] !== null) {
            $node['category'] = $terms['category']->title();
        }
        if (($offers = $this->offers($view, $url, $publisher)) !== null) {
            $node['offers'] = $offers;
        }
        if ($view->product->rating_count > 0 && commerce_feature('reviews')) {
            $node['aggregateRating'] = ['@type' => 'AggregateRating', 'ratingValue' => number_format((float) $view->product->rating_average, 1, '.', ''),
                'reviewCount' => $view->product->rating_count, 'bestRating' => '5', 'worstRating' => '1'];
            $reviews = $this->reviews($view);
            if ($reviews !== []) {
                $node['review'] = $reviews;
            }
        }

        return isset($node['offers']) || isset($node['aggregateRating']) ? $node : null;
    }

    /**
     * One Offer (a single price) or an AggregateOffer (variants from low
     * to high); none when prices are hidden.
     *
     * @return array<string, mixed>|null
     */
    private function offers(ProductView $view, string $url, ?string $publisher): ?array
    {
        $price = $view->price;
        if ($price['hidden'] || ($price['amount'] ?? $price['from'] ?? null) === null) {
            return null;
        }
        $common = ['priceCurrency' => $this->currency(), 'availability' => self::availability($view->stock['status'])];
        $from = $price['from'] ?? $price['amount'];
        $to = $price['to'] ?? $from;
        if (is_int($from) && is_int($to) && $from !== $to) {
            $offer = ['@type' => 'AggregateOffer', ...$common, 'lowPrice' => $this->money($from), 'highPrice' => $this->money($to),
                'offerCount' => count($view->variants)];
        } else {
            $amount = $price['amount'] ?? $from;
            $offer = ['@type' => 'Offer', 'url' => $url, ...$common, 'price' => $this->money((int) $amount), 'itemCondition' => 'https://schema.org/NewCondition'];
            // A sale price that ends: until when (a flash sale's end).
            if (is_string($ends = $view->flashSale['ends_at'] ?? null) && $ends !== '') {
                $offer['priceValidUntil'] = substr($ends, 0, 10);
            }
            if ($publisher !== null) {
                $offer['seller'] = ['@id' => $publisher];
            }
            if (($returns = $this->returnPolicy()) !== null) {
                $offer['hasMerchantReturnPolicy'] = $returns;
            }
        }

        return $offer;
    }

    /**
     * The store's return policy, when the Returns module is on with a
     * window of days (Settings → Store → Checkout).
     *
     * @return array<string, mixed>|null
     */
    private function returnPolicy(): ?array
    {
        $days = (int) app(StoreSettings::class)->get('checkout.returns_days', 14);
        $country = (string) config('commerce.seo.country', 'ID');
        if (! commerce_feature('returns') || $days < 1 || $country === '') {
            return null;
        }

        return ['@type' => 'MerchantReturnPolicy', 'applicableCountry' => $country,
            'returnPolicyCategory' => 'https://schema.org/MerchantReturnFiniteReturnWindow', 'merchantReturnDays' => $days];
    }

    /**
     * The newest approved reviews as schema.org Reviews.
     *
     * @return list<array<string, mixed>>
     */
    private function reviews(ProductView $view): array
    {
        return Review::query()->approved()->where('product_id', $view->product->id)->latest()->orderByDesc('id')->limit(self::REVIEWS)->get()
            ->map(fn (Review $review): array => array_filter([
                '@type' => 'Review',
                'author' => ['@type' => 'Person', 'name' => Str::limit(trim($review->name) !== '' ? trim($review->name) : 'Customer', 60, '')],
                'datePublished' => StoreTime::local($review->created_at)?->toDateString(),
                'name' => filled($review->title) ? Str::limit((string) $review->title, 110) : null,
                'reviewBody' => Str::limit(trim(strip_tags($review->body)), 500),
                'reviewRating' => ['@type' => 'Rating', 'ratingValue' => (string) $review->rating, 'bestRating' => '5', 'worstRating' => '1'],
            ], fn ($value): bool => $value !== null && $value !== ''))->values()->all();
    }

    /** A barcode that is a GTIN (8, 12, 13 or 14 digits), else null. */
    public static function gtin(Variant $variant): ?string
    {
        $code = preg_replace('/\s+/', '', (string) $variant->barcode);

        return is_string($code) && preg_match('/^(\d{8}|\d{12,14})$/', $code) === 1 ? $code : null;
    }
}
