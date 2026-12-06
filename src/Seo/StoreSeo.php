<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Seo;

use Illuminate\Support\Str;
use Sunrice\Admin\Media\Media;
use Sunrice\Cms\Content as Cms;
use Sunrice\Cms\Models\Term;
use Sunrice\Cms\Models\TermTranslation;
use Sunrice\Cms\Settings\SiteSettings;
use Sunrice\Cms\Site\Page;
use Sunrice\Cms\Site\Site;
use Sunrice\Cms\Support\Locales;
use Sunrice\Commerce\Catalog\FilterUrls;
use Sunrice\Commerce\Catalog\ProductGallery;
use Sunrice\Commerce\Catalog\ProductImageAlt;
use Sunrice\Commerce\Catalog\ProductView;
use Sunrice\Commerce\Catalog\StorefrontStructure;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Storefront\ErrorPages;
use Sunrice\Commerce\Storefront\FilterPages;

/**
 * The store's SEO, on top of the CMS's (Cms::seoUsing(),
 * Cms::structuredDataUsing() and the sitemap hooks), for every layout
 * that prints <x-sunrice-cms::seo />. What a page's own SEO card (or the
 * fields Settings → SEO names) sets always wins; the rest is filled in:
 *
 * - product pages: "Senja Sofa — Sofas | Store" (store setting
 *   catalog.seo_product_title), a description from the summary or the price
 *   and category, og:type product with `product:*` price, availability and
 *   brand, the first photo as share image, a Product (offers, rating,
 *   reviews) as the page's mainEntity, the category in the breadcrumbs;
 *   optionally noindex while sold out (catalog.seo_noindex_out_of_stock);
 * - the shop, category, brand and tag pages: "Shop 24 Sofas products at
 *   Store. Including …", the first product's photo when the page has no
 *   image, an ItemList of the products shown, the shop and parent
 *   categories in the breadcrumbs;
 * - private pages (cart, checkout, account, wishlist, compare, orders):
 *   robots noindex, nofollow; filtered listings noindex, follow.
 *
 * Switch it all off with config commerce.seo.enabled.
 */
final class StoreSeo
{
    /** Titles and descriptions longer than this are shortened (search results show about this much). */
    public const TITLE = 60;

    public const DESCRIPTION = 155;

    /** The attribute a controller sets for a description of its page (`describe()`). */
    public const DESCRIPTION_ATTRIBUTE = 'commerce.seo.description';

    private ?string $siteImage = null;

    private bool $siteImageRead = false;

    public static function register(): void
    {
        Cms::seoUsing(fn (array $tags, ?Page $page): array => self::enabled() ? app(self::class)->tags($tags, $page) : []);
        Cms::structuredDataUsing(fn (array $graph, ?Page $page, array $tags): array => self::enabled() ? app(self::class)->graph($graph, $page, $tags) : $graph);
        Cms::sitemapImagesUsing(fn (array $entryIds): array => self::enabled() ? SitemapEntries::images($entryIds) : []);
        Cms::sitemapUrlsUsing(fn (): array => self::enabled() ? SitemapEntries::urls() : []);
    }

    public static function enabled(): bool
    {
        return (bool) config('commerce.seo.enabled', true);
    }

    /** A description for a page of the store's own routes (brands, flash sales), for the head. */
    public static function describe(string $description): void
    {
        request()->attributes->set(self::DESCRIPTION_ATTRIBUTE, $description);
    }

    /**
     * @param  array<string, mixed>  $tags
     * @return array<string, mixed>
     */
    public function tags(array $tags, ?Page $page): array
    {
        $request = request();
        $changes = [];
        $strict = ($tags['robots'] ?? null) === 'noindex, nofollow';
        if ($request->attributes->get('commerce.private') === true) {
            return ['noindex' => true, 'robots' => 'noindex, nofollow'];
        }
        // An error page (Storefront\ErrorPages) describes no page: no canonical, no other languages, its own title.
        if (is_int($status = $request->attributes->get(ErrorPages::ATTRIBUTE))) {
            $title = (string) __('commerce::storefront.errors.'.$status.'.title');

            return ['noindex' => true, 'robots' => $strict ? 'noindex, nofollow' : 'noindex', 'canonical' => null, 'alternates' => [],
                'title' => app(SiteSettings::class)->title($title), 'page_title' => $title, 'own_title' => true];
        }
        if ($request->attributes->get('commerce.noindex') === true) {
            $changes = ['noindex' => true, 'robots' => $strict ? 'noindex, nofollow' : 'noindex, follow'];
        }
        $own = $request->attributes->get(self::DESCRIPTION_ATTRIBUTE);
        if (is_string($own) && $own !== '' && ($tags['own_description'] ?? false) !== true) {
            $changes['description'] = self::shorten($own);
            $changes['own_description'] = true;
        }
        if ($page === null) {
            return $changes;
        }
        if ($page->entry !== null && ($view = commerce_product($page->entry)) !== null) {
            return [...$changes, ...$this->productTags($tags, $view, $strict)];
        }
        if (FilterPages::listing($page)) {
            // A search within the shop (?q=) is a results page, not one to index.
            if (is_string($q = $request->query('q')) && trim($q) !== '') {
                $changes['noindex'] = true;
                $changes['robots'] = $strict ? 'noindex, nofollow' : 'noindex, follow';
            }

            return [...$changes, ...$this->listingTags($tags, $page)];
        }

        return $changes;
    }

    /**
     * @param  array<string, mixed>  $tags
     * @return array<string, mixed>
     */
    private function productTags(array $tags, ProductView $view, bool $strict): array
    {
        $schema = app(ProductSchema::class);
        $settings = app(StoreSettings::class);
        $changes = ['type' => 'product', 'meta' => [...(is_array($tags['meta'] ?? null) ? $tags['meta'] : []), ...$schema->meta($view)]];
        $category = $schema->terms($view)['category'];

        if (($tags['own_title'] ?? false) !== true && $category !== null && $settings->get('catalog.seo_product_title', 'product_category') === 'product_category') {
            $title = (string) __('commerce::seo.product_title', ['product' => $view->title(), 'category' => $category->title()]);
            $full = app(SiteSettings::class)->title($title);
            if (mb_strlen($full) <= self::TITLE) {
                $changes['title'] = $full;
                $changes['page_title'] = $title;
            }
        }
        // The SEO card's own description wins; one the CMS took from a field (the summary, up to 300 characters) is written again to fit search results.
        $card = is_array($view->entry->data) && is_array($view->entry->data['seo'] ?? null) ? $view->entry->data['seo'] : [];
        $excerpt = $view->value('excerpt');
        $fromField = is_string($excerpt) && ($tags['description'] ?? null) === Str::limit(Str::squish(html_entity_decode(strip_tags($excerpt), ENT_QUOTES | ENT_HTML5)), 300);
        if (! is_string($card['description'] ?? null) && (($tags['own_description'] ?? false) !== true || $fromField) && (bool) $settings->get('catalog.seo_descriptions', true)) {
            $changes['description'] = $this->productDescription($view);
            $changes['own_description'] = true;
        }
        $first = $schema->images($view)[0] ?? null;
        if ($this->fallbackImage($tags) && $first !== null) {
            $changes += self::image($first, self::productAlt($view));
        } elseif ($first !== null && is_string($tags['image'] ?? null) && str_contains($tags['image'], pathinfo((string) $first->path, PATHINFO_FILENAME))) {
            // The CMS took the first photo from the gallery field: its alt text as the gallery shows it (0.6.36).
            $changes['image_alt'] = self::productAlt($view);
        }
        if ($view->stock['status'] === 'out_of_stock' && (bool) $settings->get('catalog.seo_noindex_out_of_stock', false)) {
            $changes['noindex'] = true;
            $changes['robots'] = $strict ? 'noindex, nofollow' : 'noindex, follow';
        }

        return $changes;
    }

    /** The summary (excerpt) shortened, else the price, brand and category in a sentence or two. */
    public function productDescription(ProductView $view): string
    {
        $excerpt = $view->value('excerpt');
        $text = is_string($excerpt) ? self::plain($excerpt) : '';
        if ($text === '') {
            $description = $view->value('description');
            $text = is_string($description) ? self::plain($description) : '';
        }
        if ($text !== '') {
            return self::shorten($text);
        }
        $terms = app(ProductSchema::class)->terms($view);
        $store = commerce_store_name();
        $parts = [$terms['brand'] !== null ? __('commerce::seo.product_by', ['product' => $view->title(), 'brand' => $terms['brand']->title()]) : $view->title().'.'];
        if (! $view->price['hidden'] && $view->price['formatted'] !== '') {
            $parts[] = strip_tags($view->price['formatted']).'.';
        }
        $parts[] = $terms['category'] !== null ? __('commerce::seo.product_in', ['category' => $terms['category']->title(), 'store' => $store]) : __('commerce::seo.product_at', ['store' => $store]);

        return self::shorten(implode(' ', array_map(strval(...), $parts)));
    }

    /**
     * @param  array<string, mixed>  $tags
     * @return array<string, mixed>
     */
    private function listingTags(array $tags, Page $page): array
    {
        $listed = app(ListedProducts::class);
        $changes = [];
        if (($tags['own_description'] ?? false) !== true && (bool) app(StoreSettings::class)->get('catalog.seo_descriptions', true) && $listed->recorded()) {
            $changes['description'] = $this->listingDescription($page, $listed);
        }
        if ($this->fallbackImage($tags)) {
            foreach ($listed->entries() as $entry) {
                $view = commerce_product($entry);
                if ($view !== null && ($image = app(ProductSchema::class)->images($view)[0] ?? null) !== null) {
                    $changes += self::image($image, self::productAlt($view));
                    break;
                }
            }
        }

        return $changes;
    }

    private function listingDescription(Page $page, ListedProducts $listed): string
    {
        $store = commerce_store_name();
        $count = (int) $listed->total();
        // Filtered, the count is the filter's, not "all" of the shop's.
        $filtered = app(FilterUrls::class)->current()->count() > 0;
        $text = match (true) {
            $page->term !== null => trans_choice('commerce::seo.listing', $count, ['name' => $page->term->title, 'store' => $store]),
            $filtered => trans_choice('commerce::seo.shop_filtered', $count, ['store' => $store]),
            default => trans_choice('commerce::seo.shop', $count, ['store' => $store]),
        };
        $names = array_slice(array_map(fn ($entry): string => (string) $entry->title, $listed->entries()), 0, 3);
        if ($names !== []) {
            $text .= ' '.__('commerce::seo.including', ['items' => self::listOf($names)]);
        }

        return self::shorten($text);
    }

    /**
     * @param  list<array<string, mixed>>  $graph
     * @param  array<string, mixed>  $tags
     * @return list<array<string, mixed>>
     */
    public function graph(array $graph, ?Page $page, array $tags): array
    {
        // An error page raised on a found page (a listing past its last page): only the site's own nodes.
        if (is_int(request()->attributes->get(ErrorPages::ATTRIBUTE))) {
            return array_values(array_filter($graph, fn (array $node): bool => (bool) preg_match('/#(website|publisher)$/', (string) ($node['@id'] ?? ''))));
        }
        if ($page === null || $page->preview) {
            return $graph;
        }
        $url = is_string($tags['canonical'] ?? null) ? $tags['canonical'] : url()->current();
        if ($page->entry !== null && ($view = commerce_product($page->entry)) !== null) {
            $node = app(ProductSchema::class)->node($view, $url, is_string($tags['description'] ?? null) ? $tags['description'] : null, self::publisher($graph));
            if ($node === null) {
                return $graph;
            }
            $graph = self::mainEntity($graph, $url, $node['@id'], 'ItemPage');
            if (($category = app(ProductSchema::class)->terms($view)['category']) !== null && ($categoryUrl = self::termUrl($category, $page->locale)) !== null) {
                $graph = self::crumbs($graph, $url, [[$category->title($page->locale), $categoryUrl]]);
            }

            return [...$graph, $node];
        }
        if (! FilterPages::listing($page)) {
            return $graph;
        }
        if ($page->term !== null) {
            $graph = self::crumbs($graph, $url, $this->termCrumbs($page->term, $page->locale), before: true);
        }
        $listed = app(ListedProducts::class);
        if ($listed->entries() === []) {
            return $graph;
        }
        $items = [];
        foreach ($listed->entries() as $i => $entry) {
            if (($entryUrl = $entry->url()) !== null) {
                $items[] = ['@type' => 'ListItem', 'position' => $listed->offset() + $i + 1, 'url' => url($entryUrl), 'name' => (string) $entry->title];
            }
        }
        if ($items === []) {
            return $graph;
        }
        $list = ['@type' => 'ItemList', '@id' => $url.'#products', 'numberOfItems' => (int) $listed->total(), 'itemListElement' => $items];
        $graph = self::mainEntity($graph, $url, $list['@id']);

        return [...$graph, $list];
    }

    /**
     * The shop's listing page and the term's parents, before the term itself.
     *
     * @return list<array{0: string, 1: string}>
     */
    private function termCrumbs(TermTranslation $translation, string $locale): array
    {
        $crumbs = [];
        $collection = app(StorefrontStructure::class)->collection((string) (config('commerce.catalog.collections', ['products'])[0] ?? 'products'));
        if ($collection !== null && ($listing = $collection->listingUrl($locale)) !== null) {
            $crumbs[] = [$collection->titleIn($locale), $listing];
        }
        $parents = [];
        $term = $translation->term;
        $seen = [];
        while (($term = $term->parent_id !== null ? $term->parent : null) !== null && ! isset($seen[$term->id]) && count($parents) < 5) {
            $seen[$term->id] = true;
            if (($parentUrl = self::termUrl($term, $locale)) !== null) {
                array_unshift($parents, [$term->title($locale), $parentUrl]);
            }
        }

        return [...$crumbs, ...$parents];
    }

    /**
     * The page node (`{url}#webpage`) as `$type` (when given) with `$id` as its mainEntity.
     *
     * @param  array<int, array<string, mixed>>  $graph
     * @return list<array<string, mixed>>
     */
    private static function mainEntity(array $graph, string $url, string $id, ?string $type = null): array
    {
        foreach ($graph as $i => $node) {
            if (($node['@id'] ?? null) === $url.'#webpage') {
                if ($type !== null) {
                    $graph[$i]['@type'] = $type;
                }
                $graph[$i]['mainEntity'] = ['@id' => $id];
            }
        }

        return array_values($graph);
    }

    /**
     * Adds crumbs to the page's BreadcrumbList (the CMS's: Home, …, the
     * page): before the page, or with `$before` right after Home; crumbs
     * already in it are skipped and the positions numbered again.
     *
     * @param  array<int, array<string, mixed>>  $graph
     * @param  list<array{0: string, 1: string}>  $crumbs
     * @return list<array<string, mixed>>
     */
    private static function crumbs(array $graph, string $url, array $crumbs, bool $before = false): array
    {
        foreach ($graph as $i => $node) {
            if (($node['@id'] ?? null) !== $url.'#breadcrumb' || ! is_array($node['itemListElement'] ?? null)) {
                continue;
            }
            $items = array_values($node['itemListElement']);
            $known = array_map(fn ($item): mixed => is_array($item) ? ($item['item'] ?? null) : null, $items);
            $new = [];
            foreach ($crumbs as [$name, $item]) {
                $item = url($item);
                if (! in_array($item, $known, true)) {
                    $new[] = ['@type' => 'ListItem', 'name' => $name, 'item' => $item];
                    $known[] = $item;
                }
            }
            if ($new === [] || count($items) < 2) {
                continue;
            }
            $at = $before ? 1 : count($items) - 1;
            array_splice($items, $at, 0, $new);
            foreach ($items as $position => $item) {
                $items[$position] = ['@type' => 'ListItem', 'position' => $position + 1, ...array_diff_key(is_array($item) ? $item : [], ['@type' => 1, 'position' => 1])];
            }
            $graph[$i]['itemListElement'] = $items;
        }

        return array_values($graph);
    }

    /**
     * A term's own page (the taxonomy's route, /products/category/sofas), not
     * the page of it in the collection shown (/products/product-categories/sofas,
     * what Term::url() gives on a product page): the address its listing is
     * canonical at.
     */
    private static function termUrl(Term $term, string $locale): ?string
    {
        $translation = $term->translations->firstWhere('locale', $locale) ?? $term->translations->firstWhere('locale', Locales::default());
        if (! $translation instanceof TermTranslation) {
            return $term->url($locale);
        }
        $translation->setRelation('term', $term);

        return app(Site::class)->termUrl($translation, $locale, followPage: false) ?? $term->url($locale);
    }

    /** @param array<int, array<string, mixed>> $graph */
    private static function publisher(array $graph): ?string
    {
        foreach ($graph as $node) {
            if (is_string($id = $node['@id'] ?? null) && str_ends_with($id, '#publisher')) {
                return $id;
            }
        }

        return null;
    }

    /**
     * Whether the page's share image is only the site's (Settings → SEO), or none.
     *
     * @param  array<string, mixed>  $tags
     */
    private function fallbackImage(array $tags): bool
    {
        $image = $tags['image'] ?? null;
        if (! is_string($image) || $image === '') {
            return true;
        }
        if (! $this->siteImageRead) {
            $this->siteImageRead = true;
            $id = app(SiteSettings::class)->image;
            $this->siteImage = $id !== null ? Media::query()->find($id)?->url() : null;
        }

        return $this->siteImage !== null && $image === $this->siteImage;
    }

    /**
     * A product photo as the share image: its full size, with its size and alt text.
     *
     * @return array{image: string, image_width: int|null, image_height: int|null, image_alt: string|null}
     */
    private static function image(Media $media, ?string $alt = null): array
    {
        $alt ??= $media->altIn();

        return ['image' => url($media->url()), 'image_width' => $media->width, 'image_height' => $media->height,
            'image_alt' => is_string($alt) && trim($alt) !== '' ? Str::squish($alt) : null];
    }

    /** The product's first photo's alt text, as its gallery shows it (ProductImageAlt). */
    private static function productAlt(ProductView $view): ?string
    {
        ['gallery' => $gallery, 'variantImages' => $variantImages] = ProductGallery::forEntry($view->entry, $view);

        return ProductImageAlt::forGallery($gallery->take(1), $variantImages, $view->title(), $view)[0] ?? null;
    }

    /** Plain text: no tags, entities or runs of spaces. */
    public static function plain(string $text): string
    {
        return Str::squish(html_entity_decode(strip_tags(str_replace(['</p>', '<br>', '<br/>', '<br />', '</li>'], ' ', $text)), ENT_QUOTES | ENT_HTML5));
    }

    /** At most DESCRIPTION characters, cut at a word with "…". */
    public static function shorten(string $text, int $limit = self::DESCRIPTION): string
    {
        $text = self::plain($text);
        if (mb_strlen($text) <= $limit) {
            return $text;
        }

        return rtrim(Str::limit($text, $limit - 1, '', preserveWords: true), ' ,.;:—-').'…';
    }

    /**
     * "A, B and C".
     *
     * @param  list<string>  $items
     */
    private static function listOf(array $items): string
    {
        if (count($items) < 2) {
            return implode('', $items);
        }
        $last = array_pop($items);

        return implode(', ', $items).' '.__('commerce::seo.and').' '.$last;
    }
}
