<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Catalog;

use Illuminate\Support\Str;
use Sunrice\Cms\Models\Term;

/**
 * What one row of a listing's list view (`?view=table`) shows beside the
 * photo, name and price (0.6.86): the product's most specific category, a
 * short description, key specifications (dimensions, material), colour
 * swatches, how many choices each option has, the stock line, a lead time
 * when the specifications name one, and the rating. Everything comes from
 * data the listing already loaded (the entry's values and terms, the
 * product view), so a row adds no queries and needs no new admin fields.
 * In a template: `ProductRow::for(commerce_product($entry))`, then
 * `$row->excerpt`, `$row->specs`, `$row->optionSummary()`…
 *
 * Which fields and specification labels it reads is set in
 * `commerce.storefront.list_view` (docs/listing-list-view.md).
 */
final class ProductRow
{
    /** Read for the short description, in order: the first one with text wins. */
    public const EXCERPT_FIELDS = ['excerpt', 'summary', 'short_description', 'description'];

    /**
     * Specification rows shown on the row, by what their label contains (lower case): one row per
     * group, in this order (dimensions first, then what it is made of).
     */
    public const SPEC_LABELS = [
        ['dimension', 'size', 'ukuran', 'dimensi'],
        ['material', 'bahan', 'frame', 'rangka', 'fabric', 'kain', 'upholstery'],
    ];

    /** A specification row with one of these in its label is a lead time / delivery note, not a spec. */
    public const LEAD_TIME_LABELS = ['lead time', 'ships in', 'dispatch', 'made to order', 'production', 'waktu produksi', 'estimasi', 'pre-order', 'preorder', 'pre order'];

    /**
     * @param  array{label: string, url: string|null}|null  $category
     * @param  list<array{label: string, value: string}>  $specs
     * @param  list<array{label: string, hex: string}>  $swatches
     * @param  list<array{name: string, key: string, count: int}>  $options  options with more than one choice
     * @param  array{status: string, message: string, low: bool}  $stock
     * @param  string|null  $leadTime  "Lead time: 6–8 weeks", as the specifications say it
     * @param  array{average: float, count: int}|null  $rating
     */
    public function __construct(
        public readonly ProductView $view,
        public readonly ?array $category,
        public readonly ?string $excerpt,
        public readonly array $specs,
        public readonly array $swatches,
        public readonly array $options,
        public readonly array $stock,
        public readonly ?string $leadTime,
        public readonly ?array $rating,
    ) {}

    public static function for(ProductView $view): self
    {
        $settings = (array) config('commerce.storefront.list_view', []);
        $specRows = self::specRows($view->value((string) ($settings['specifications_field'] ?? 'specifications')));
        $leadLabels = (array) ($settings['lead_time_labels'] ?? self::LEAD_TIME_LABELS);
        $leadTime = null;
        foreach ($specRows as $i => $row) {
            if (self::labelHas($row['label'], $leadLabels)) {
                $leadTime ??= ($row['label'] !== '' ? $row['label'].': ' : '').$row['value'];
                unset($specRows[$i]);
            }
        }

        $specs = [];
        foreach ((array) ($settings['spec_labels'] ?? self::SPEC_LABELS) as $group) {
            foreach ($specRows as $i => $row) {
                if (self::labelHas($row['label'], (array) $group)) {
                    $specs[] = $row;
                    unset($specRows[$i]);

                    break;
                }
            }
        }

        $reviews = function_exists('commerce_feature') && commerce_feature('reviews');
        $count = (int) ($view->product->rating_count ?? 0);

        return new self(
            view: $view,
            category: self::category($view),
            excerpt: self::excerpt($view, (array) ($settings['excerpt_fields'] ?? self::EXCERPT_FIELDS), (int) ($settings['excerpt_length'] ?? 160)),
            specs: array_slice($specs, 0, max(0, (int) ($settings['max_specs'] ?? 2))),
            swatches: self::swatches($view),
            options: self::options($view),
            stock: ['status' => (string) $view->stock['status'], 'message' => (string) $view->stock['message'], 'low' => (bool) ($view->stock['low'] ?? false)],
            leadTime: $leadTime,
            rating: $reviews && $count > 0 ? ['average' => round((float) $view->product->rating_average, 1), 'count' => $count] : null,
        );
    }

    /**
     * "3 finishes · 2 sizes": each option with more than one choice. Known option names
     * (finish, colour, size, material…) read from `storefront.listing.row.option_names`;
     * others say "Name: 3".
     */
    public function optionSummary(): string
    {
        $parts = [];
        foreach ($this->options as $option) {
            $key = 'commerce::storefront.listing.row.option_names.'.$option['key'];
            $parts[] = trans()->has($key)
                ? trans_choice($key, $option['count'], ['count' => $option['count']])
                : __('commerce::storefront.listing.row.option_other', ['name' => $option['name'], 'count' => $option['count']]);
        }

        return implode(' · ', $parts);
    }

    /** @param  array<int, string>  $needles */
    private static function labelHas(string $label, array $needles): bool
    {
        $label = ' '.Str::lower($label).' ';
        foreach ($needles as $needle) {
            if ($needle !== '' && str_contains($label, Str::lower($needle))) {
                return true;
            }
        }

        return false;
    }

    /** @return array<int, array{label: string, value: string}> */
    private static function specRows(mixed $rows): array
    {
        $out = [];
        foreach (is_iterable($rows) ? $rows : [] as $row) {
            $row = is_object($row) && method_exists($row, 'toArray') ? $row->toArray() : (array) $row;
            if (($row['_hidden'] ?? false) === true) {
                continue;
            }
            $label = trim(strip_tags((string) (is_scalar($row['label'] ?? null) ? $row['label'] : '')));
            $value = trim(html_entity_decode(strip_tags((string) (is_scalar($row['value'] ?? null) ? $row['value'] : '')), ENT_QUOTES | ENT_HTML5));
            if ($value !== '') {
                $out[] = ['label' => $label, 'value' => Str::limit(preg_replace('/\s+/u', ' ', $value) ?? $value, 80)];
            }
        }

        return $out;
    }

    /** @param  array<int, string>  $fields */
    private static function excerpt(ProductView $view, array $fields, int $length): ?string
    {
        foreach ($fields as $field) {
            $value = $view->value((string) $field);
            if (! is_string($value) && ! (is_object($value) && method_exists($value, '__toString'))) {
                continue;
            }
            $text = trim(preg_replace('/\s+/u', ' ', html_entity_decode(strip_tags(str_replace(['<br', '</p>'], [' <br', ' </p>'], (string) $value)), ENT_QUOTES | ENT_HTML5)) ?? '');
            if ($text !== '') {
                return Str::limit($text, max(20, $length));
            }
        }

        return null;
    }

    /** @return array{label: string, url: string|null}|null */
    private static function category(ProductView $view): ?array
    {
        $taxonomy = (string) config('commerce.catalog.category_taxonomy', 'product_categories');
        // The most specific category (one with a parent) first, as the product page's crumbs and the SEO data pick it.
        $term = $view->entry->termsOf($taxonomy)->sortBy(fn (Term $term): int => $term->parent_id === null ? 1 : 0)->first();
        if (! $term instanceof Term) {
            return null;
        }
        $label = (string) $term->title();

        return $label === '' ? null : ['label' => $label, 'url' => $term->url()];
    }

    /** @return list<array{label: string, hex: string}> */
    private static function swatches(ProductView $view): array
    {
        foreach ($view->product->options as $option) {
            $swatches = [];
            foreach ($option->values as $value) {
                /** @var Term|null $term a value without a term (typed choices) has none */
                $term = $value->term;
                $hex = $term?->translations->first()?->data['swatch'] ?? null;
                if (is_string($hex) && preg_match('/^#[0-9a-fA-F]{3,8}$/', $hex)) {
                    $swatches[] = ['label' => $value->label ?? (string) $term->title(), 'hex' => $hex];
                }
            }
            if ($swatches !== []) {
                return $swatches;
            }
        }

        return [];
    }

    /** @return list<array{name: string, key: string, count: int}> */
    private static function options(ProductView $view): array
    {
        if (! $view->isVariable()) {
            return [];
        }
        $out = [];
        foreach ($view->product->options as $option) {
            $count = $option->values->count();
            if ($count < 2) {
                continue;
            }
            $name = (string) ($option->name ?? '');
            // By name first ("Finish" stored under the id "color"), then by id.
            $key = Str::slug($name, '_');
            if (! trans()->has('commerce::storefront.listing.row.option_names.'.$key)) {
                $key = Str::slug((string) ($option->uid ?? ''), '_');
            }
            $out[] = ['name' => $name, 'key' => $key, 'count' => $count];
        }

        return $out;
    }
}
