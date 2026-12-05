<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Storefront;

use Sunrice\Cms\Models\TermTranslation;
use Sunrice\Cms\Site\Page;
use Sunrice\Commerce\Catalog\ProductQuery;

/**
 * A storefront product listing, as the pagination resolvers see it
 * (Commerce::listingPagination()): which kind of listing it is (the shop,
 * a category, brand or tag page, a search, another collection, or a
 * products block), its term or collection, what was searched and the
 * product query.
 *
 *     Commerce::listingPagination(fn (Listing $listing) => $listing->isSearch() ? 'pages' : null);
 *
 * @api
 */
final class Listing
{
    public const SHOP = 'shop';

    public const CATEGORY = 'category';

    public const BRAND = 'brand';

    public const TAG = 'tag';

    public const SEARCH = 'search';

    /** A listing of another product collection (commerce.catalog.collections). */
    public const COLLECTION = 'collection';

    /** <x-commerce::products> anywhere else (a CMS page, a custom template). */
    public const PRODUCTS = 'products';

    public function __construct(
        public readonly string $type,
        public readonly ?ProductQuery $query = null,
        public readonly ?string $search = null,
        public readonly ?TermTranslation $term = null,
        public readonly ?string $collection = null,
    ) {}

    /**
     * The listing being rendered, read from the CMS page (Page::current())
     * and the address: `?q=` makes it a search. $type forces the kind (a
     * template that knows better).
     */
    public static function current(?ProductQuery $query = null, ?string $type = null): self
    {
        $page = Page::current();
        $search = request()->query('q');
        $search = is_string($search) && trim($search) !== '' ? trim($search) : null;
        $collection = $page?->collection?->handle;
        $term = $page?->type === Page::TERM ? $page->term : null;
        $type ??= match (true) {
            $search !== null || $page?->type === Page::SEARCH => self::SEARCH,
            $term !== null => self::termType($term),
            $page?->type === Page::LISTING => $collection === self::shopCollection() ? self::SHOP : self::COLLECTION,
            default => self::PRODUCTS,
        };

        return new self($type, $query, $search, $term, $collection);
    }

    public function is(string ...$types): bool
    {
        return in_array($this->type, $types, true);
    }

    public function isSearch(): bool
    {
        return $this->type === self::SEARCH;
    }

    public function isShop(): bool
    {
        return $this->type === self::SHOP;
    }

    public function isCategory(): bool
    {
        return $this->type === self::CATEGORY;
    }

    public function isBrand(): bool
    {
        return $this->type === self::BRAND;
    }

    public function isTag(): bool
    {
        return $this->type === self::TAG;
    }

    private static function termType(TermTranslation $term): string
    {
        $taxonomy = $term->term->taxonomy->handle;

        return match ($taxonomy) {
            config('commerce.catalog.category_taxonomy') => self::CATEGORY,
            config('commerce.catalog.brand_taxonomy') => self::BRAND,
            config('commerce.catalog.tag_taxonomy') => self::TAG,
            default => self::PRODUCTS,
        };
    }

    private static function shopCollection(): string
    {
        $collections = (array) config('commerce.catalog.collections', ['products']);
        $first = reset($collections);

        return is_string($first) ? $first : 'products';
    }
}
