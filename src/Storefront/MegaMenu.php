<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Storefront;

use Closure;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Sunrice\Cms\Content;
use Sunrice\Cms\Fields\HydrationContext;
use Sunrice\Cms\Models\Taxonomy;
use Sunrice\Cms\Models\Term;
use Sunrice\Cms\Support\Locales;
use Sunrice\Cms\Support\SiteCache;
use Sunrice\Commerce\Catalog\CatalogVersion;
use Sunrice\Commerce\Catalog\ProductQuery;
use Sunrice\Commerce\Catalog\StorefrontStructure;

/**
 * The data behind <x-commerce::mega-menu>: a tree of links built from the
 * product categories or a CMS menu. Themes can call it directly:
 *
 *     $items = app(MegaMenu::class)->tree(['roots' => ['living', 'dining'], 'depth' => 3, 'counts' => true]);
 *
 * Options (config commerce.storefront.mega_menu, then the call's): source
 * (`categories` or `menu`), menu (a CMS menu handle), taxonomy, roots and
 * exclude (term ids or slugs), plain (top items without a panel), depth
 * (1–3), limit (links per column), order (`manual`, `name`, `count`),
 * hide_empty, counts, images, image_field, image_size, shop_all and cache.
 *
 * Every category of the taxonomy is read once (terms, translations, one
 * count query, one media query) and cached per host, language and catalog
 * version; a category, menu, media or product change starts a new entry.
 * The tree is then cut from that map per call, so props cost no queries.
 * Hooks: modifyQueryUsing() changes the terms query (it runs when the cache
 * is built), modifyTreeUsing() and the `modifier` class change each result.
 *
 * @phpstan-type MegaMenuItem array{key: string, id: int|null, label: string, url: string|null, new_tab: bool, count: int|null, image: array{url: string, alt: string, width: int|null, height: int|null}|null, panel: bool, current: string|null, more: int, all: array{label: string, url: string}|null, children: list<mixed>}
 */
class MegaMenu
{
    /** @var list<Closure(Builder<Term>, array<string, mixed>): mixed> */
    protected array $queryHooks = [];

    /** @var list<Closure(list<MegaMenuItem>, array<string, mixed>): ?array<mixed>> */
    protected array $treeHooks = [];

    public const DEFAULTS = [
        'enabled' => true,
        'source' => 'categories',
        'menu' => null,
        'taxonomy' => null,
        'roots' => null,
        'exclude' => [],
        'plain' => [],
        'depth' => 3,
        'limit' => 8,
        'order' => 'manual',
        'hide_empty' => false,
        'counts' => false,
        'images' => false,
        'image_field' => 'image',
        'image_size' => 'medium',
        'shop_all' => true,
        'cache' => true,
        'modifier' => null,
    ];

    /**
     * Change the query that reads the categories (a scope, a where, an
     * eager load). It gets the Term query and the options; it runs when the
     * cached map is built, so bump `cache_key` in config when it changes.
     *
     * @param  Closure(Builder<Term>, array<string, mixed>): mixed  $hook
     */
    public function modifyQueryUsing(Closure $hook): static
    {
        $this->queryHooks[] = $hook;

        return $this;
    }

    /**
     * Change each finished tree (rename, reorder, add a "Sale" item): the
     * hook gets the items and the options and returns the items, or null
     * to keep them as they are. It runs on every call, after the cache.
     *
     * @param  Closure(list<MegaMenuItem>, array<string, mixed>): ?array<mixed>  $hook
     */
    public function modifyTreeUsing(Closure $hook): static
    {
        $this->treeHooks[] = $hook;

        return $this;
    }

    /**
     * The options in effect: the defaults, config, then these.
     *
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    public function options(array $overrides = []): array
    {
        $options = [...self::DEFAULTS, ...(array) config('commerce.storefront.mega_menu', []), ...array_filter($overrides, fn ($v) => $v !== null)];
        $options['taxonomy'] = is_string($options['taxonomy']) && $options['taxonomy'] !== '' ? $options['taxonomy'] : (string) config('commerce.catalog.category_taxonomy', 'product_categories');
        $options['depth'] = max(1, min(3, (int) $options['depth']));
        $options['limit'] = max(0, (int) $options['limit']);
        $options['order'] = in_array($options['order'], ['manual', 'name', 'count'], true) ? $options['order'] : 'manual';
        foreach (['roots', 'exclude', 'plain'] as $list) {
            $value = $options[$list];
            $options[$list] = $value === null ? null : array_values(array_filter(array_map(trim(...), array_map(strval(...),
                is_string($value) ? explode(',', $value) : (array) $value)), fn (string $v): bool => $v !== ''));
        }
        $options['exclude'] ??= [];
        $options['plain'] ??= [];
        $options['source'] = $options['source'] === 'menu' && is_string($options['menu']) && $options['menu'] !== '' ? 'menu' : 'categories';
        $options['counts'] = (bool) $options['counts'];
        $options['hide_empty'] = (bool) $options['hide_empty'];
        $options['images'] = (bool) $options['images'];
        $options['shop_all'] = (bool) $options['shop_all'];

        return $options;
    }

    public function enabled(): bool
    {
        return (bool) config('commerce.storefront.mega_menu.enabled', true);
    }

    /**
     * The menu's top items, each with its panel's columns and links.
     *
     * @param  array<string, mixed>  $options  see the class
     * @param  (Closure(Builder<Term>, array<string, mixed>): mixed)|null  $query  this call's own query change (not cached)
     * @return list<MegaMenuItem>
     */
    public function tree(array $options = [], ?Closure $query = null): array
    {
        $options = $this->options($options);
        $map = $this->categories($options, $query);
        $items = $options['source'] === 'menu' ? $this->fromMenu((string) $options['menu'], $map, $options) : $this->fromCategories($map, $options);

        foreach ([...$this->treeHooks, ...$this->modifier($options)] as $hook) {
            $changed = $hook($items, $options);
            if (is_array($changed)) {
                /** @var list<MegaMenuItem> $items */
                $items = array_values($changed);
            }
        }

        return $this->mark($items);
    }

    /**
     * A tree built elsewhere (the theme's own query, a config array) in the
     * shape the partials read: label and url, optional children, count,
     * image (a URL or url/alt/width/height), new_tab, all (a "Shop all"
     * link: true for the item's own URL), featured (anything the featured
     * partial reads) and panel (false: a plain link). Marks the current page.
     *
     * @param  array<int, array<string, mixed>>  $items
     * @return list<MegaMenuItem>
     */
    public function normalize(array $items, string $prefix = 'item'): array
    {
        $normalized = [];
        foreach (array_values($items) as $i => $item) {
            $label = (string) ($item['label'] ?? $item['title'] ?? '');
            if ($label === '') {
                continue;
            }
            $url = is_string($item['url'] ?? null) && $item['url'] !== '' ? $item['url'] : null;
            $key = is_string($item['key'] ?? null) && $item['key'] !== '' ? $item['key'] : $prefix.'-'.($i + 1);
            $children = $this->normalize(is_array($item['children'] ?? null) ? $item['children'] : [], $key);
            $image = $item['image'] ?? null;
            $image = is_string($image) && $image !== '' ? ['url' => $image, 'alt' => '', 'width' => null, 'height' => null]
                : (is_array($image) && is_string($image['url'] ?? null) ? ['url' => $image['url'], 'alt' => (string) ($image['alt'] ?? ''),
                    'width' => isset($image['width']) ? (int) $image['width'] : null, 'height' => isset($image['height']) ? (int) $image['height'] : null] : null);
            $all = $item['all'] ?? null;
            $all = $all === true && $url !== null ? ['label' => __('commerce::storefront.mega_menu.shop_all', ['name' => $label]), 'url' => $url]
                : (is_array($all) && is_string($all['url'] ?? null) ? ['label' => (string) ($all['label'] ?? __('commerce::storefront.mega_menu.shop_all', ['name' => $label])), 'url' => $all['url']] : null);
            $normalized[] = [
                ...$item,
                'key' => (string) preg_replace('/[^A-Za-z0-9_-]/', '-', $key), 'id' => isset($item['id']) ? (int) $item['id'] : null,
                'label' => $label, 'url' => $url, 'new_tab' => (bool) ($item['new_tab'] ?? false),
                'count' => isset($item['count']) ? (int) $item['count'] : null, 'image' => $image,
                'panel' => ($item['panel'] ?? true) !== false && $children !== [], 'current' => null,
                'more' => (int) ($item['more'] ?? 0), 'all' => $all, 'children' => $children,
            ];
        }

        return $prefix === 'item' ? $this->mark($normalized) : $normalized;
    }

    /**
     * Every category as a flat map, cached: id => id, parent, sort, label,
     * slugs, url, count and image.
     *
     * @param  array<string, mixed>  $options
     * @param  (Closure(Builder<Term>, array<string, mixed>): mixed)|null  $query
     * @return array<int, array{id: int, parent: int|null, sort: int, label: string, slug: string, slugs: list<string>, url: string|null, count: int|null, image: array{url: string, alt: string, width: int|null, height: int|null}|null}>
     */
    public function categories(array $options = [], ?Closure $query = null): array
    {
        $options = $this->options($options);
        $locale = Locales::current();
        $build = fn (): array => $this->build($options, $locale, $query);
        if ($query !== null || $options['cache'] === false) {
            return $build();
        }
        $key = 'commerce:mega-menu:'.sha1((string) json_encode([
            url('/'), $locale, CatalogVersion::current(), $options['taxonomy'], $options['counts'] || $options['hide_empty'] || $options['order'] === 'count',
            $options['images'] ? [$options['image_field'], $options['image_size']] : false, config('commerce.storefront.mega_menu.cache_key'),
        ]));

        return app(SiteCache::class)->remember($key, $build, SiteCache::PAGES, is_int($options['cache']) ? $options['cache'] : null);
    }

    /**
     * Read the categories (uncached). Override in a subclass bound in the
     * container to read them from somewhere else.
     *
     * @param  array<string, mixed>  $options
     * @param  (Closure(Builder<Term>, array<string, mixed>): mixed)|null  $query
     * @return array<int, array{id: int, parent: int|null, sort: int, label: string, slug: string, slugs: list<string>, url: string|null, count: int|null, image: array{url: string, alt: string, width: int|null, height: int|null}|null}>
     */
    protected function build(array $options, string $locale, ?Closure $query): array
    {
        $taxonomy = app(StorefrontStructure::class)->taxonomy((string) $options['taxonomy']);
        if (! $taxonomy instanceof Taxonomy) {
            return [];
        }
        $taxonomy->loadMissing('collections');
        $terms = Term::query()->where('taxonomy_id', $taxonomy->id)->with('translations')->orderBy('sort_order')->orderBy('id');
        foreach ([...$this->queryHooks, ...($query === null ? [] : [$query])] as $hook) {
            $hook($terms, $options);
        }
        $terms = $terms->get();

        $counts = $options['counts'] || $options['hide_empty'] || $options['order'] === 'count'
            ? $this->counts((int) $taxonomy->id, $terms->map(fn (Term $t): array => [(int) $t->id, $t->parent_id === null ? null : (int) $t->parent_id])->all())
            : null;
        $images = $options['images'] ? $this->images($terms->all(), (string) $options['image_field'], (string) $options['image_size'], $locale) : [];

        $map = [];
        foreach ($terms as $term) {
            $term->setRelation('taxonomy', $taxonomy);
            $map[(int) $term->id] = [
                'id' => (int) $term->id,
                'parent' => $term->parent_id === null ? null : (int) $term->parent_id,
                'sort' => (int) $term->sort_order,
                'label' => $term->title($locale),
                'slug' => (string) $term->translation($locale)?->slug,
                'slugs' => array_values(array_unique($term->translations->pluck('slug')->map(strval(...))->all())),
                'url' => $term->url($locale),
                'count' => $counts === null ? null : ($counts[(int) $term->id] ?? 0),
                'image' => $images[(int) $term->id] ?? null,
            ];
        }

        return $map;
    }

    /**
     * Products per category, its subcategories' included, each counted
     * once: one query of (category, product) pairs.
     *
     * @param  list<array{0: int, 1: int|null}>  $terms  [id, parent]
     * @return array<int, int>
     */
    protected function counts(int $taxonomyId, array $terms): array
    {
        $own = [];
        $pairs = DB::table('sunrice_entry_term as et')
            ->join('sunrice_terms as t', 't.id', '=', 'et.term_id')
            ->where('t.taxonomy_id', $taxonomyId)
            ->whereIn('et.entry_id', ProductQuery::make()->entryIds())
            ->get(['et.term_id', 'et.entry_id']);
        foreach ($pairs as $pair) {
            $own[(int) $pair->term_id][(int) $pair->entry_id] = true;
        }
        $children = [];
        foreach ($terms as [$id, $parent]) {
            if ($parent !== null) {
                $children[$parent][] = $id;
            }
        }
        // Bottom up, each category's products once (a loop in the tree stops where it started).
        $memo = [];
        $collect = function (int $id, array $path) use (&$collect, &$memo, $own, $children): array {
            if (isset($memo[$id])) {
                return $memo[$id];
            }
            $entries = $own[$id] ?? [];
            foreach ($children[$id] ?? [] as $child) {
                if (! isset($path[$child])) {
                    $entries += $collect($child, $path + [$child => true]);
                }
            }

            return $memo[$id] = $entries;
        };
        $counts = [];
        foreach ($terms as [$id]) {
            $counts[$id] = count($collect($id, [$id => true]));
        }

        return $counts;
    }

    /**
     * Each category's image (the first of its image field), in one query.
     *
     * @param  list<Term>  $terms
     * @return array<int, array{url: string, alt: string, width: int|null, height: int|null}>
     */
    protected function images(array $terms, string $field, string $size, string $locale): array
    {
        $ids = [];
        foreach ($terms as $term) {
            $data = $term->translation($locale)?->data ?? [];
            $value = $data[$field] ?? ($term->translation(Locales::default())?->data[$field] ?? null);
            $first = is_array($value) ? ($value[0] ?? null) : $value;
            if (is_numeric($first)) {
                $ids[(int) $term->id] = (int) $first;
            }
        }
        if ($ids === []) {
            return [];
        }
        $context = new HydrationContext($locale);
        $context->preloadMedia(array_values(array_unique($ids)));
        $images = [];
        foreach ($ids as $termId => $mediaId) {
            $media = $context->media($mediaId);
            if ($media !== null && $media->isImage()) {
                $images[$termId] = ['url' => $media->url($size), 'alt' => (string) ($media->altIn($locale) ?? ''), 'width' => $media->width, 'height' => $media->height];
            }
        }

        return $images;
    }

    /**
     * @param  array<int, array<string, mixed>>  $map
     * @param  array<string, mixed>  $options
     * @return list<MegaMenuItem>
     */
    protected function fromCategories(array $map, array $options): array
    {
        $excluded = $this->resolve($map, $options['exclude']);
        if ($options['roots'] !== null && $options['roots'] !== []) {
            $roots = $this->resolve($map, $options['roots']);
        } else {
            $roots = array_keys(array_filter($map, fn (array $term): bool => $term['parent'] === null));
            $roots = $this->sort($map, $roots, $options);
        }
        $children = [];
        foreach ($map as $id => $term) {
            if ($term['parent'] !== null) {
                $children[$term['parent']][] = $id;
            }
        }
        $plain = $this->resolve($map, $options['plain']);

        $node = function (int $id, int $level) use (&$node, $map, $children, $excluded, $options, $plain): ?array {
            $term = $map[$id];
            if (in_array($id, $excluded, true) || ($options['hide_empty'] && $term['count'] === 0)) {
                return null;
            }
            $kids = [];
            if ($level < $options['depth'] && ! ($level === 1 && in_array($id, $plain, true))) {
                foreach ($this->sort($map, $children[$id] ?? [], $options) as $child) {
                    if (($item = $node($child, $level + 1)) !== null) {
                        $kids[] = $item;
                    }
                }
            }
            $more = 0;
            if ($level === 2 && $options['limit'] > 0 && count($kids) > $options['limit']) {
                $more = count($kids) - $options['limit'];
                $kids = array_slice($kids, 0, $options['limit']);
            }

            $key = preg_replace('/[^a-z0-9_-]/', '-', strtolower($term['slug'])) ?: 'term-'.$id;

            return $this->item($key, $id, $term['label'], $term['url'], false, $term['count'], $options['images'] ? $term['image'] : null, $kids, $more, $options);
        };

        $items = [];
        foreach ($roots as $id) {
            if (($item = $node($id, 1)) !== null) {
                $items[] = $item;
            }
        }

        return $items;
    }

    /**
     * A CMS menu's links, with the category each one opens (by URL)
     * lending its count and image.
     *
     * @param  array<int, array<string, mixed>>  $map
     * @param  array<string, mixed>  $options
     * @return list<MegaMenuItem>
     */
    protected function fromMenu(string $handle, array $map, array $options): array
    {
        $byUrl = [];
        foreach ($map as $term) {
            if (is_string($term['url'])) {
                $byUrl[self::path($term['url'])] = $term;
            }
        }
        $counter = 0;
        $node = function (array $link, int $level) use (&$node, &$counter, $byUrl, $options): ?array {
            $counter++;
            $url = is_string($link['url'] ?? null) ? $link['url'] : null;
            $term = $url === null ? null : ($byUrl[self::path($url)] ?? null);
            $label = (string) ($link['label'] ?? '');
            if (($options['hide_empty'] && $term !== null && $term['count'] === 0)
                || array_intersect([$label, $url, $term['id'] ?? null, ...($term['slugs'] ?? [])], $options['exclude']) !== []) {
                return null;
            }
            $kids = [];
            $plain = $level === 1 && array_intersect([$label, $url, $term['id'] ?? null, ...($term['slugs'] ?? [])], $options['plain']) !== [];
            if ($level < $options['depth'] && ! $plain) {
                foreach ((array) ($link['children'] ?? []) as $child) {
                    if (is_array($child) && ($item = $node($child, $level + 1)) !== null) {
                        $kids[] = $item;
                    }
                }
            }
            if ($options['order'] !== 'manual') {
                usort($kids, $options['order'] === 'count'
                    ? fn (array $a, array $b): int => ($b['count'] ?? 0) <=> ($a['count'] ?? 0)
                    : fn (array $a, array $b): int => strnatcasecmp($a['label'], $b['label']));
            }
            $more = 0;
            if ($level === 2 && $options['limit'] > 0 && count($kids) > $options['limit']) {
                $more = count($kids) - $options['limit'];
                $kids = array_slice($kids, 0, $options['limit']);
            }

            return $this->item('menu-'.$counter, $term['id'] ?? null, $label, $url, (bool) ($link['new_tab'] ?? false), $term['count'] ?? null,
                $options['images'] ? ($term['image'] ?? null) : null, $kids, $more, $options);
        };

        $items = [];
        foreach (Content::menu($handle) as $link) {
            if (($item = $node($link, 1)) !== null) {
                $items[] = $item;
            }
        }

        return $items;
    }

    /**
     * @param  list<array<string, mixed>>  $children
     * @param  array<string, mixed>  $options
     * @param  array{url: string, alt: string, width: int|null, height: int|null}|null  $image
     * @return MegaMenuItem
     */
    protected function item(string $key, ?int $id, string $label, ?string $url, bool $newTab, ?int $count, ?array $image, array $children, int $more, array $options): array
    {
        return [
            'key' => $key, 'id' => $id, 'label' => $label, 'url' => $url, 'new_tab' => $newTab,
            'count' => $options['counts'] ? $count : null, 'image' => $image, 'panel' => $children !== [],
            'current' => null, 'more' => $more,
            'all' => $options['shop_all'] && $url !== null && $children !== []
                ? ['label' => __('commerce::storefront.mega_menu.shop_all', ['name' => $label]), 'url' => $url] : null,
            'children' => $children,
        ];
    }

    /**
     * Term ids for ids or slugs (any language), in the order given.
     *
     * @param  array<int, array<string, mixed>>  $map
     * @param  list<string>  $refs
     * @return list<int>
     */
    protected function resolve(array $map, array $refs): array
    {
        $ids = [];
        foreach ($refs as $ref) {
            foreach ($map as $id => $term) {
                if ((ctype_digit($ref) && (int) $ref === $id) || in_array($ref, $term['slugs'], true)) {
                    $ids[] = $id;
                    break;
                }
            }
        }

        return array_values(array_unique($ids));
    }

    /**
     * @param  array<int, array<string, mixed>>  $map
     * @param  list<int>  $ids
     * @param  array<string, mixed>  $options
     * @return list<int>
     */
    protected function sort(array $map, array $ids, array $options): array
    {
        usort($ids, match ($options['order']) {
            'name' => fn (int $a, int $b): int => strnatcasecmp($map[$a]['label'], $map[$b]['label']),
            'count' => fn (int $a, int $b): int => [($map[$b]['count'] ?? 0), $map[$a]['sort'], $a] <=> [($map[$a]['count'] ?? 0), $map[$b]['sort'], $b],
            default => fn (int $a, int $b): int => [$map[$a]['sort'], $a] <=> [$map[$b]['sort'], $b],
        });

        return $ids;
    }

    /**
     * The config `modifier` class: invokable with (items, options).
     *
     * @param  array<string, mixed>  $options
     * @return list<Closure>
     */
    protected function modifier(array $options): array
    {
        $class = $options['modifier'];
        if (is_string($class) && $class !== '' && class_exists($class)) {
            $modifier = app($class);

            return is_callable($modifier) ? [Closure::fromCallable($modifier)] : [];
        }

        return [];
    }

    /**
     * Which link is the page shown (`page`) or above it (`true`): per
     * request, so after the cache.
     *
     * @param  list<MegaMenuItem>  $items
     * @return list<MegaMenuItem>
     */
    protected function mark(array $items): array
    {
        $here = self::path(request()->url());
        $marked = [];
        foreach ($items as $item) {
            /** @var list<MegaMenuItem> $children */
            $children = $this->mark($item['children']);
            $path = $item['url'] === null ? null : self::path($item['url']);
            $item['current'] = match (true) {
                $path !== null && $path === $here => 'page',
                array_filter($children, fn (array $c): bool => $c['current'] !== null) !== [] || ($path !== null && $path !== '/' && str_starts_with($here, $path.'/')) => 'true',
                default => null,
            };
            $item['children'] = $children;
            $marked[] = $item;
        }

        return $marked;
    }

    private static function path(string $url): string
    {
        return '/'.trim((string) parse_url($url, PHP_URL_PATH), '/');
    }
}
