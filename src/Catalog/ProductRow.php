<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Catalog;

use Illuminate\Support\Str;
use Sunrice\Cms\Models\Term;

/**
 * What one row of a listing's list view (`?view=table`) shows beside the
 * photo, name and price: the rating, a one-line description, colour swatches
 * and the stock line (or a lead time when the specifications name one).
 * 0.6.86 added it; 0.6.92 made the row calmer (no category, key specs or
 * option counts). Everything comes from data the listing already loaded (the
 * entry's values, the product view), so a row adds no queries and needs no
 * new admin fields. In a template: `ProductRow::for(commerce_product($entry))`,
 * then `$row->excerpt`, `$row->swatches`, `$row->rating`…
 *
 * Which fields it reads is set in `commerce.storefront.list_view`
 * (docs/listing-list-view.md).
 */
final class ProductRow
{
    /** Read for the short description, in order: the first one with text wins. */
    public const EXCERPT_FIELDS = ['excerpt', 'summary', 'short_description', 'description'];

    /** A specification row with one of these in its label is a lead time / delivery note. */
    public const LEAD_TIME_LABELS = ['lead time', 'ships in', 'dispatch', 'made to order', 'production', 'waktu produksi', 'estimasi', 'pre-order', 'preorder', 'pre order'];

    /**
     * @param  list<array{label: string, hex: string}>  $swatches
     * @param  array{status: string, message: string, low: bool}  $stock
     * @param  string|null  $leadTime  "Lead time: 6–8 weeks", as the specifications say it
     * @param  array{average: float, count: int}|null  $rating
     */
    public function __construct(
        public readonly ProductView $view,
        public readonly ?string $excerpt,
        public readonly array $swatches,
        public readonly array $stock,
        public readonly ?string $leadTime,
        public readonly ?array $rating,
    ) {}

    public static function for(ProductView $view): self
    {
        $settings = (array) config('commerce.storefront.list_view', []);
        $reviews = function_exists('commerce_feature') && commerce_feature('reviews');
        $count = (int) ($view->product->rating_count ?? 0);

        return new self(
            view: $view,
            excerpt: self::excerpt($view, (array) ($settings['excerpt_fields'] ?? self::EXCERPT_FIELDS), (int) ($settings['excerpt_length'] ?? 120)),
            swatches: self::swatches($view),
            stock: ['status' => (string) $view->stock['status'], 'message' => (string) $view->stock['message'], 'low' => (bool) ($view->stock['low'] ?? false)],
            leadTime: self::leadTime(
                $view->value((string) ($settings['specifications_field'] ?? 'specifications')),
                (array) ($settings['lead_time_labels'] ?? self::LEAD_TIME_LABELS),
            ),
            rating: $reviews && $count > 0 ? ['average' => round((float) $view->product->rating_average, 1), 'count' => $count] : null,
        );
    }

    /** @param  array<int, string>  $labels */
    private static function leadTime(mixed $rows, array $labels): ?string
    {
        foreach (is_iterable($rows) ? $rows : [] as $row) {
            $row = is_object($row) && method_exists($row, 'toArray') ? $row->toArray() : (array) $row;
            if (($row['_hidden'] ?? false) === true) {
                continue;
            }
            $label = trim(strip_tags((string) (is_scalar($row['label'] ?? null) ? $row['label'] : '')));
            $value = trim(html_entity_decode(strip_tags((string) (is_scalar($row['value'] ?? null) ? $row['value'] : '')), ENT_QUOTES | ENT_HTML5));
            if ($value === '' || ! self::labelHas($label, $labels)) {
                continue;
            }
            $value = Str::limit(preg_replace('/\s+/u', ' ', $value) ?? $value, 60);

            return $label !== '' ? $label.': '.$value : $value;
        }

        return null;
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
}
