<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Catalog;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Sunrice\Cms\Models\Taxonomy;
use Sunrice\Cms\Models\Term;
use Sunrice\Cms\Models\TermTranslation;
use Sunrice\Cms\Site\PageCache as SitePageCache;
use Sunrice\Cms\Support\Locales;
use Sunrice\Commerce\Settings\StoreSettings;
use Throwable;
use WeakMap;

/**
 * Listing filter addresses, read and written in one place: the filter
 * form, its chips, pages, sort, views, the listing's API, the term pages,
 * ProductQuery::fromRequest() and the page cache all go through it.
 *
 *     /products/category/chairs?brand=acme,nusa&color=oak,walnut&min_price=100&in_stock=1&sort=price
 *
 * Terms by slug in the visitor's language (ids with `slugs` off, or for a
 * slug holding the separator), each filter once with its values joined by
 * the separator and sorted, the filters in a fixed order (categories,
 * brands, tags, attributes in the store's order, price, stock, sale, sort),
 * then the address's other parameters as they came (q, view, page, utm_*,
 * an extension's filters). Attribute filters are named after their
 * taxonomy (colors → color). Old addresses (brand[]=14, attr[colors][]=18,
 * a term's former slug, a slug of another language, an untidy order) still
 * read, and tidyUrl() is where they 301 to (Storefront\FilterPages).
 * Configured under commerce.catalog.filter_urls; customize() adjusts what
 * is written.
 *
 * @api
 */
final class FilterUrls
{
    /** Parameters that never name a filter. */
    public const RESERVED = ['q', 'page', 'view', 'attr'];

    /** Built-in filter keys whose names are their own. */
    private const NAMED = ['category', 'brand', 'tag', ...FilterState::KEYS];

    /** @var list<Closure(array<string, list<string>>, FilterState): array<string, list<string>>> */
    private array $customizers = [];

    /** @var array<string, string> "{locale}:{term id}" => slug */
    private array $slugs = [];

    /** @var array<string, int|null> taxonomy handle => id */
    private array $taxonomyIds = [];

    /** @var WeakMap<Request, FilterState> */
    private WeakMap $read;

    public function __construct()
    {
        $this->read = new WeakMap;
    }

    /**
     * Adjust the filters as written: the closure gets parameter name =>
     * values (unencoded, in order) and the state, and returns them. What
     * it writes must read back the same (else old addresses aren't
     * redirected to it); rename parameters with the `params` config.
     *
     *     app(FilterUrls::class)->customize(fn (array $query, FilterState $state) => [...$query, 'in_stock' => $query['in_stock'] ?? []]);
     *
     * @param  Closure(array<string, list<string>>, FilterState): array<string, list<string>>  $customize
     */
    public function customize(Closure $customize): void
    {
        $this->customizers[] = $customize;
    }

    // ---- Names -------------------------------------------------------------

    /**
     * The term filters: taxonomy handle => key (category, brand, tag, or an
     * attribute taxonomy's handle), in the address's order.
     *
     * @return array<string, string>
     */
    public function taxonomies(): array
    {
        $taxonomies = [];
        foreach (['category' => 'category_taxonomy', 'brand' => 'brand_taxonomy', 'tag' => 'tag_taxonomy'] as $key => $config) {
            $handle = (string) config("commerce.catalog.{$config}");
            if ($handle !== '' && ($key !== 'brand' || commerce_feature('brands'))) {
                $taxonomies[$handle] = $key;
            }
        }
        foreach ((array) app(StoreSettings::class)->get('catalog.attribute_taxonomies', []) as $handle) {
            if (is_string($handle) && $handle !== '' && ! isset($taxonomies[$handle])) {
                $taxonomies[$handle] = $handle;
            }
        }

        return $taxonomies;
    }

    /** @return bool an attribute taxonomy's (not category, brand or tag) */
    public function isAttribute(string $taxonomy): bool
    {
        return ($key = $this->taxonomies()[$taxonomy] ?? null) !== null && ! in_array($key, self::NAMED, true);
    }

    /**
     * Every filter's parameter: key => name, in the address's order.
     *
     * @return array<string, string>
     */
    public function params(): array
    {
        $config = array_filter((array) config('commerce.catalog.filter_urls.params', []), fn (mixed $name): bool => is_string($name) && preg_match('/^[A-Za-z0-9_.-]+$/', $name) === 1);
        $keys = [...array_values($this->taxonomies()), ...FilterState::KEYS];
        $params = [];
        $taken = self::RESERVED;
        // Names set in config, then the built-in ones, then attributes' from their handle.
        foreach ([fn (string $key) => isset($config[$key]) ? [$config[$key]] : [], fn (string $key) => in_array($key, self::NAMED, true) ? [$key] : [],
            fn (string $key) => [Str::singular(str_replace('_', '-', $key)), str_replace('_', '-', $key), 'attr-'.str_replace('_', '-', $key)]] as $candidates) {
            foreach ($keys as $key) {
                if (isset($params[$key])) {
                    continue;
                }
                foreach ($candidates($key) as $name) {
                    if (! in_array($name, $taken, true)) {
                        $params[$key] = $name;
                        $taken[] = $name;
                        break;
                    }
                }
            }
        }

        return array_intersect_key(array_replace(array_fill_keys($keys, ''), $params), $params);
    }

    /** A filter's parameter, by taxonomy handle or key (category, min_price, in_stock…). */
    public function param(string $key): string
    {
        return $this->params()[$this->taxonomies()[$key] ?? $key] ?? $key;
    }

    /**
     * The parameters the listing pages read, for the page cache: the filters' and view.
     *
     * @return list<string>
     */
    public function cacheParams(): array
    {
        return [...array_values($this->params()), 'view'];
    }

    public function separator(): string
    {
        $separator = (string) config('commerce.catalog.filter_urls.separator', ',');

        return mb_strlen($separator) === 1 && preg_match('/^[\pL\pN_\-=&#%+\s\[\]]$/u', $separator) !== 1 ? $separator : ',';
    }

    public function usesSlugs(): bool
    {
        return (bool) config('commerce.catalog.filter_urls.slugs', true);
    }

    /** A term's value in addresses: its slug in this language, or its id. */
    public function value(int $id, ?string $slug = null): string
    {
        if ($slug !== null && $slug !== '') {
            $this->slugs[app()->getLocale().':'.$id] = $slug;
        }

        return $this->values([$id])[$id];
    }

    /**
     * What the form and scripts need to write the same addresses: the
     * parameters in order and the separator (data attributes).
     *
     * @return array<string, string>
     */
    public function formAttributes(): array
    {
        return ['data-commerce-filter-params' => implode(' ', $this->params()), 'data-commerce-filter-separator' => $this->separator()];
    }

    // ---- Reading -----------------------------------------------------------

    /** The current request's filters (read once per request). */
    public function current(?Request $request = null): FilterState
    {
        $request ??= request();

        return $this->read[$request] ??= $this->parse((string) $request->server->get('QUERY_STRING', ''));
    }

    /** The filters of a query string (without "?"), old forms included. */
    public function parse(string $query): FilterState
    {
        $params = $this->params();
        $taxonomies = $this->taxonomies();
        $keyOf = array_flip($params);
        // Old names keep working: a key renamed in config (in_stock → stock), an attribute's handle (colors).
        foreach ([...array_values($taxonomies), ...FilterState::KEYS] as $key) {
            if (isset($params[$key]) && ! isset($keyOf[$key])) {
                $keyOf[$key] = $key;
            }
        }
        $attributes = array_flip(array_filter(array_keys($taxonomies), fn (string $handle): bool => $this->isAttribute($handle)));

        $raw = [];      // key => list of values
        $given = [];    // the filters' pairs, as written
        $other = [];
        foreach (explode('&', $query) as $pair) {
            if ($pair === '') {
                continue;
            }
            [$name, $value] = array_pad(explode('=', $pair, 2), 2, '');
            $name = urldecode($name);
            $base = explode('[', $name, 2)[0];
            $key = $keyOf[$base] ?? null;
            if ($base === 'attr' && preg_match('/^attr\[([^\]]+)\]/', $name, $match) === 1 && isset($attributes[$match[1]])) {
                $key = $match[1];
            }
            if ($key === null) {
                $other[] = $pair;

                continue;
            }
            $given[] = $pair;
            $raw[$key][] = urldecode($value);
        }

        $terms = [];
        foreach ($taxonomies as $handle => $key) {
            $tokens = [];
            foreach ($raw[$key] ?? [] as $value) {
                foreach (explode($this->separator(), $value) as $token) {
                    if (($token = trim($token)) !== '') {
                        $tokens[] = $token;
                    }
                }
            }
            if ($tokens !== [] && ($ids = $this->resolve($handle, array_values(array_unique($tokens)))) !== []) {
                $terms[$handle] = $ids;
            }
        }
        $last = fn (string $key): ?string => isset($raw[$key]) ? (string) end($raw[$key]) : null;
        $truthy = fn (?string $value): bool => $value !== null && filter_var($value, FILTER_VALIDATE_BOOLEAN);
        $sort = $last('sort');

        $state = new FilterState(
            $terms,
            self::amount($last('min_price')),
            self::amount($last('max_price')),
            $truthy($last('in_stock')),
            $truthy($last('on_sale')),
            $sort !== null && $sort !== 'featured' && in_array($sort, ProductQuery::SORTS, true) ? $sort : null,
            $other,
        );
        $tidy = implode('&', $given) === $this->filterQuery($state);

        return $tidy ? $state : new FilterState($state->terms, $state->minPrice, $state->maxPrice, $state->inStock, $state->onSale, $state->sort, $other, false);
    }

    /**
     * Where an untidy address (old brackets and ids, an old slug, values out
     * of order) goes: the clean one, else null. Never one that wouldn't
     * read back as clean (no redirect loops).
     */
    public function tidyUrl(Request $request): ?string
    {
        if (! in_array($request->method(), ['GET', 'HEAD'], true) || ! (bool) config('commerce.catalog.filter_urls.redirect', true)) {
            return null;
        }
        $state = $this->current($request);
        if ($state->tidy) {
            return null;
        }
        $target = $this->url($state, $request->url());

        return $this->parse((string) parse_url($target, PHP_URL_QUERY))->tidy ? $target : null;
    }

    /**
     * Search engines' view of a listing address, from the address alone
     * (no queries, so a page served from the cache gets the same): noindex
     * from `noindex_from` filter values, unless it's a single value of an
     * `indexable` filter, whose canonical is then the address itself.
     *
     * @return array{noindex: bool, canonical: string|null}
     */
    public function robots(Request $request): array
    {
        $keyOf = array_flip($this->params());
        $counts = [];
        $pairs = [];
        foreach (explode('&', (string) $request->server->get('QUERY_STRING', '')) as $pair) {
            [$name, $value] = array_pad(explode('=', $pair, 2), 2, '');
            $name = urldecode($name);
            $key = $keyOf[explode('[', $name, 2)[0]] ?? (str_starts_with($name, 'attr[') ? 'attr' : null);
            if ($key === null || ($value = trim(urldecode($value))) === '') {
                continue;
            }
            if ($key === 'sort') {
                continue;
            }
            $pairs[] = $pair;
            $values = array_filter(explode($this->separator(), $value), fn (string $v): bool => trim($v) !== '');
            if (in_array($key, ['min_price', 'max_price'], true)) {
                $counts['price'] = 1;
            } else {
                $counts[$key] = ($counts[$key] ?? 0) + count($values);
            }
        }
        $total = array_sum($counts);
        $single = $total === 1 ? (string) array_key_first($counts) : null;
        $indexable = array_map(strval(...), (array) config('commerce.catalog.filter_urls.indexable', []));
        $taxonomy = $single === null ? false : array_search($single, $this->taxonomies(), true);
        if ($single !== null && (in_array($single, $indexable, true) || ($taxonomy !== false && in_array($taxonomy, $indexable, true)))) {
            return ['noindex' => false, 'canonical' => $request->url().'?'.implode('&', $pairs)];
        }
        $from = (int) config('commerce.catalog.filter_urls.noindex_from', 2);

        return ['noindex' => $from > 0 && $total >= $from, 'canonical' => null];
    }

    /** Mark the parameters a listing read for the page cache (a kept page is told apart by them). */
    public function markRead(Request $request): void
    {
        $state = $this->current($request);
        $cache = app(SitePageCache::class);
        $read = [];
        foreach ($state->terms as $handle => $ids) {
            $read[] = $this->param($handle);
        }
        foreach (['min_price' => $state->minPrice !== null, 'max_price' => $state->maxPrice !== null, 'in_stock' => $state->inStock, 'on_sale' => $state->onSale, 'sort' => $state->sort !== null] as $key => $set) {
            if ($set) {
                $read[] = $this->param($key);
            }
        }
        if ($request->query('view') === 'table') {
            $read[] = 'view';
        }
        foreach ($read as $name) {
            $cache->read($name, $request);
        }
    }

    // ---- Writing -----------------------------------------------------------

    /**
     * The address of these filters: on $base (default: this page), the
     * filters, then the other parameters, then $extra (name => value).
     *
     * @param  array<string, string>  $extra
     */
    public function url(FilterState $state, ?string $base = null, array $extra = []): string
    {
        $query = $this->query($state, $extra);
        $base ??= url()->current();

        return $query === '' ? $base : $base.(str_contains($base, '?') ? '&' : '?').$query;
    }

    /**
     * The query string (without "?") of these filters, the other parameters and $extra.
     *
     * @param  array<string, string>  $extra
     */
    public function query(FilterState $state, array $extra = []): string
    {
        $pairs = array_filter([$this->filterQuery($state), ...$state->other]);
        foreach ($extra as $name => $value) {
            $pairs[] = rawurlencode((string) $name).'='.rawurlencode($value);
        }

        return implode('&', $pairs);
    }

    /** The filters alone, as written. */
    private function filterQuery(FilterState $state): string
    {
        $params = $this->params();
        $query = [];
        foreach ($this->taxonomies() as $handle => $key) {
            if (($ids = $state->termIds($handle)) !== [] && isset($params[$key])) {
                $values = array_values(array_unique($this->values($ids)));
                sort($values, SORT_STRING);
                $query[$params[$key]] = $values;
            }
        }
        foreach (['min_price' => $state->minPrice, 'max_price' => $state->maxPrice, 'in_stock' => $state->inStock ? '1' : null,
            'on_sale' => $state->onSale ? '1' : null, 'sort' => $state->sort] as $key => $value) {
            if ($value !== null && isset($params[$key])) {
                $query[$params[$key]] = [$value];
            }
        }
        foreach ($this->customizers as $customize) {
            $query = $customize($query, $state);
        }
        $pairs = [];
        foreach ($query as $name => $values) {
            $values = array_values(array_filter(array_map('strval', (array) $values), fn (string $v): bool => $v !== ''));
            if ($values !== []) {
                $pairs[] = rawurlencode((string) $name).'='.implode($this->separator(), array_map(rawurlencode(...), $values));
            }
        }

        return implode('&', $pairs);
    }

    /**
     * Terms' values in addresses (slugs in this language, else the main
     * language's, else any; ids with slugs off).
     *
     * @param  list<int>  $ids
     * @return array<int, string> id => value
     */
    private function values(array $ids): array
    {
        $locale = app()->getLocale();
        $values = [];
        if (! $this->usesSlugs()) {
            foreach ($ids as $id) {
                $values[$id] = (string) $id;
            }

            return $values;
        }
        $missing = array_values(array_filter($ids, fn (int $id): bool => ! isset($this->slugs["{$locale}:{$id}"])));
        if ($missing !== []) {
            $found = [];
            foreach (TermTranslation::query()->whereIn('term_id', $missing)->orderBy('id')->get(['term_id', 'locale', 'slug']) as $row) {
                $rank = $row->locale === $locale ? 0 : ($row->locale === Locales::default() ? 1 : 2);
                if (! isset($found[$row->term_id]) || $rank < $found[$row->term_id][0]) {
                    $found[$row->term_id] = [$rank, (string) $row->slug];
                }
            }
            foreach ($missing as $id) {
                $this->slugs["{$locale}:{$id}"] = $found[$id][1] ?? '';
            }
        }
        foreach ($ids as $id) {
            $slug = $this->slugs["{$locale}:{$id}"];
            // A slug holding the separator can't be told apart: its id instead.
            $values[$id] = $slug === '' || str_contains($slug, $this->separator()) ? (string) $id : $slug;
        }

        return $values;
    }

    /**
     * Term ids for an address's values: slugs in this language, then in
     * any, then ids (old addresses), then former slugs. Unknown ones are
     * left out.
     *
     * @param  list<string>  $tokens
     * @return list<int>
     */
    private function resolve(string $handle, array $tokens): array
    {
        $taxonomyId = $this->taxonomyIds[$handle] ??= Taxonomy::query()->where('handle', $handle)->value('id');
        if ($taxonomyId === null) {
            return [];
        }
        $locale = app()->getLocale();
        $found = [];
        foreach (TermTranslation::query()->where('taxonomy_id', $taxonomyId)->whereIn('slug', $tokens)->orderBy('id')->get(['term_id', 'locale', 'slug']) as $row) {
            $rank = $row->locale === $locale ? 0 : ($row->locale === Locales::default() ? 1 : 2);
            if (! isset($found[$row->slug]) || $rank < $found[$row->slug][0]) {
                $found[$row->slug] = [$rank, (int) $row->term_id];
            }
            if ($row->locale === $locale) {
                $this->slugs["{$locale}:{$row->term_id}"] = (string) $row->slug;
            }
        }
        $left = array_values(array_filter($tokens, fn (string $token): bool => ! isset($found[$token])));
        $numbers = array_values(array_filter($left, ctype_digit(...)));
        if ($numbers !== []) {
            foreach (Term::query()->where('taxonomy_id', $taxonomyId)->whereKey(array_map(intval(...), $numbers))->pluck('id') as $id) {
                $found[(string) $id] = [3, (int) $id];
            }
            $left = array_values(array_filter($left, fn (string $token): bool => ! isset($found[$token])));
        }
        if ($left !== []) {
            foreach ($this->formerSlugs($taxonomyId, $left) as $slug => $id) {
                $found[$slug] = [4, $id];
            }
        }
        $ids = [];
        foreach ($tokens as $token) {
            if (isset($found[$token])) {
                $ids[] = $found[$token][1];
            }
        }

        return array_values(array_unique($ids));
    }

    /**
     * Slugs terms had before (TermSlugs keeps them), to the terms that still exist.
     *
     * @param  list<string>  $slugs
     * @return array<string, int>
     */
    private function formerSlugs(int $taxonomyId, array $slugs): array
    {
        try {
            if (! Schema::hasTable(TermSlugs::TABLE)) {
                return [];
            }

            return DB::table(TermSlugs::TABLE.' as s')->join('sunrice_terms as t', 't.id', '=', 's.term_id')
                ->where('s.taxonomy_id', $taxonomyId)->whereIn('s.slug', $slugs)->orderByDesc('s.id')
                ->pluck('s.term_id', 's.slug')->map(fn (mixed $id): int => (int) $id)->all();
        } catch (Throwable) {
            return [];
        }
    }

    /** A price as written in whole units ("100", "12.5"); null for none or anything else. */
    private static function amount(?string $value): ?string
    {
        $value = trim((string) $value);
        if (preg_match('/^\d{1,15}$/', $value) === 1) {
            return ltrim($value, '0') === '' ? '0' : ltrim($value, '0');
        }
        if (preg_match('/^(\d{1,15})\.(\d{1,6})$/', $value, $match) === 1) {
            $whole = ltrim($match[1], '0') === '' ? '0' : ltrim($match[1], '0');
            $fraction = rtrim($match[2], '0');

            return $fraction === '' ? $whole : "{$whole}.{$fraction}";
        }

        return null;
    }

    /** Forget the slugs read (after a term's slug changes). */
    public function flush(): void
    {
        $this->slugs = [];
        $this->taxonomyIds = [];
        $this->read = new WeakMap;
    }
}
