<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Catalog;

/**
 * The filters of a listing address, read by FilterUrls::parse(): the terms
 * chosen per taxonomy (ids), the price range in whole currency units as
 * written, stock, sale and sort, and the address's other parameters (q,
 * view, page, utm_*, an extension's filters) as they came, in order.
 * FilterUrls::url() writes it back as the one clean address.
 *
 *     $state = app(FilterUrls::class)->current();
 *     $urls->url($state->without('brands', 14));   // a chip's remove link
 *
 * @api
 */
final class FilterState
{
    /** The filters besides terms, by key. */
    public const KEYS = ['min_price', 'max_price', 'in_stock', 'on_sale', 'sort'];

    /**
     * @param  array<string, list<int>>  $terms  taxonomy handle => term ids
     * @param  list<string>  $other  the other parameters, raw ("utm_source=news", "page=2")
     * @param  bool  $tidy  whether the address read was already the clean one
     */
    public function __construct(
        public readonly array $terms = [],
        public readonly ?string $minPrice = null,
        public readonly ?string $maxPrice = null,
        public readonly bool $inStock = false,
        public readonly bool $onSale = false,
        public readonly ?string $sort = null,
        public readonly array $other = [],
        public readonly bool $tidy = true,
    ) {}

    /** @return list<int> a taxonomy's chosen term ids */
    public function termIds(string $taxonomy): array
    {
        return $this->terms[$taxonomy] ?? [];
    }

    public function has(string $taxonomy, int $id): bool
    {
        return in_array($id, $this->termIds($taxonomy), true);
    }

    /** How many filter values are in use (each term, the price range, stock, sale; not the sort). */
    public function count(): int
    {
        $terms = array_sum(array_map('count', $this->terms));

        return $terms + ($this->minPrice !== null || $this->maxPrice !== null ? 1 : 0) + ($this->inStock ? 1 : 0) + ($this->onSale ? 1 : 0);
    }

    public function isEmpty(): bool
    {
        return $this->count() === 0 && $this->sort === null;
    }

    /**
     * Without a filter: a taxonomy's term (or all its terms with no id),
     * or one of KEYS ('price' for both bounds).
     */
    public function without(string $key, ?int $id = null): self
    {
        $terms = $this->terms;
        $values = ['min' => $this->minPrice, 'max' => $this->maxPrice, 'stock' => $this->inStock, 'sale' => $this->onSale, 'sort' => $this->sort];
        match ($key) {
            'min_price' => $values['min'] = null,
            'max_price' => $values['max'] = null,
            'price' => [$values['min'], $values['max']] = [null, null],
            'in_stock' => $values['stock'] = false,
            'on_sale' => $values['sale'] = false,
            'sort' => $values['sort'] = null,
            default => $terms[$key] = $id === null ? [] : array_values(array_diff($terms[$key] ?? [], [$id])),
        };

        return new self(array_filter($terms), $values['min'], $values['max'], $values['stock'], $values['sale'], $values['sort'], $this->other);
    }

    /** With a taxonomy's terms added. */
    public function with(string $taxonomy, int ...$ids): self
    {
        $terms = $this->terms;
        $terms[$taxonomy] = array_values(array_unique([...$terms[$taxonomy] ?? [], ...$ids]));

        return new self($terms, $this->minPrice, $this->maxPrice, $this->inStock, $this->onSale, $this->sort, $this->other);
    }

    /**
     * Without any filter or sort; keeps the other parameters named (default: q and view).
     *
     * @param  list<string>  $keep
     */
    public function cleared(array $keep = ['q', 'view']): self
    {
        return new self(other: self::onlyOther($this->other, $keep));
    }

    /**
     * The other parameters, without those named (page, view…).
     *
     * @param  list<string>  $names
     */
    public function withoutOther(array $names): self
    {
        return new self($this->terms, $this->minPrice, $this->maxPrice, $this->inStock, $this->onSale, $this->sort,
            array_values(array_filter($this->other, fn (string $pair): bool => ! in_array(self::name($pair), $names, true))));
    }

    /**
     * @param  list<string>  $pairs
     * @param  list<string>  $names
     * @return list<string>
     */
    private static function onlyOther(array $pairs, array $names): array
    {
        return array_values(array_filter($pairs, fn (string $pair): bool => in_array(self::name($pair), $names, true)));
    }

    /** A raw pair's parameter name, without brackets: "utm_source=x" → utm_source, "f%5B%5D=1" → f. */
    public static function name(string $pair): string
    {
        $name = urldecode(explode('=', $pair, 2)[0]);

        return explode('[', $name, 2)[0];
    }
}
