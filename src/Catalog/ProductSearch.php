<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Catalog;

use Illuminate\Database\Eloquent\Builder;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Cms\Models\Taxonomy;
use Sunrice\Cms\Models\TermTranslation;
use Sunrice\Cms\Support\Locales;
use Sunrice\Cms\Support\SiteCache;
use Sunrice\Commerce\Settings\StoreSettings;

/**
 * How the shop search reads what a shopper types (ProductQuery::search()).
 *
 * The words are matched one by one, in any order: "teak sofa" finds the
 * Senja Sofa in natural teak. Each word may be found in the title or text,
 * a SKU, a category, brand, tag or attribute name ("Smoked Teak"), and
 * matches in its plain form too ("sofas" → "sofa") and as any word of its
 * synonym group (`commerce.catalog.search_synonyms`: [['kursi', 'chair'], …]).
 * Small words ("the", "untuk") are skipped.
 *
 *     app(ProductSearch::class)->groups('Teak sofas');   // [['teak'], ['sofas', 'sofa']]
 *     app(ProductSearch::class)->suggest('sofaa');       // 'sofa' ("Did you mean"), or null
 */
final class ProductSearch
{
    /**
     * How many characters (trimmed) a live search needs before it looks
     * anything up: commerce.storefront.live_search_min_chars, at least 1
     * (3 when unset). The shop's search page itself takes any query.
     */
    public static function minChars(): int
    {
        return max(1, (int) config('commerce.storefront.live_search_min_chars', 3));
    }

    /** Whether a live search query is long enough (minChars(), counted in characters after trimming). */
    public static function longEnough(string $query): bool
    {
        return mb_strlen(trim($query)) >= self::minChars();
    }

    /** At most this many words are matched; the rest of a long query is ignored. */
    public const MAX_WORDS = 6;

    /** Words that would match almost everything (English and Indonesian). */
    private const SKIPPED = ['a', 'an', 'and', 'the', 'of', 'for', 'with', 'in', 'on', 'to', 'or', 'dan', 'atau', 'di', 'ke', 'untuk', 'yang', 'dengan', 'dari'];

    /** Seconds the "Did you mean" word list is kept (also renewed when content changes). */
    private const VOCABULARY_TTL = 600;

    /**
     * The words to match, each with the forms that count as it: as typed,
     * its plain form and its synonyms. Lower case, duplicates removed.
     *
     * @return list<list<string>>
     */
    public function groups(string $query): array
    {
        $groups = [];
        foreach ($this->words($query) as $word) {
            $forms = [$word, ...self::stems($word)];
            foreach ($this->synonyms() as $group) {
                if (array_intersect($forms, $group) !== []) {
                    $forms = [...$forms, ...$group];
                }
            }
            $groups[] = array_values(array_unique($forms));
        }

        return $groups;
    }

    /**
     * The query's words: lower case, split at spaces and commas, small
     * words left out (unless nothing else is left), at most MAX_WORDS.
     *
     * @return list<string>
     */
    public function words(string $query): array
    {
        $all = array_values(array_unique(array_filter(
            array_map(fn (string $word): string => (string) preg_replace('/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/u', '', $word), preg_split('/[\s,]+/u', mb_strtolower(trim($query))) ?: []),
            fn (string $word): bool => $word !== '',
        )));
        $kept = array_values(array_filter($all, fn (string $word): bool => ! in_array($word, self::SKIPPED, true) && (mb_strlen($word) > 1 || ctype_digit($word))));

        return array_slice($kept !== [] ? $kept : $all, 0, self::MAX_WORDS);
    }

    /**
     * The word without an English plural ending, when it has one: sofas →
     * sofa, benches → bench, shelves → shelf, accessories → accessory.
     *
     * @return list<string>
     */
    public static function stems(string $word): array
    {
        $length = mb_strlen($word);
        if ($length < 4 || ! str_ends_with($word, 's') || str_ends_with($word, 'ss') || preg_match('/\d/', $word) === 1) {
            return [];
        }
        $stems = [mb_substr($word, 0, -1)];
        if (str_ends_with($word, 'ies') && $length > 4) {
            $stems[] = mb_substr($word, 0, -3).'y';
        } elseif (str_ends_with($word, 'ves') && $length > 4) {
            $stems[] = mb_substr($word, 0, -3).'f';
        } elseif (preg_match('/(ch|sh|x|z|ss)es$/', $word) === 1) {
            $stems[] = mb_substr($word, 0, -2);
        }

        return array_values(array_unique($stems));
    }

    /**
     * The store's synonym groups, lower case: `commerce.catalog.search_synonyms`.
     *
     * @return list<list<string>>
     */
    public function synonyms(): array
    {
        $groups = [];
        foreach ((array) config('commerce.catalog.search_synonyms', []) as $group) {
            $words = array_values(array_unique(array_filter(array_map(
                fn (mixed $word): string => is_string($word) ? mb_strtolower(trim($word)) : '',
                (array) $group,
            ), fn (string $word): bool => $word !== '')));
            if (count($words) > 1) {
                $groups[] = $words;
            }
        }

        return $groups;
    }

    /**
     * Limits a product query to products holding every word of the search
     * (any of its forms) in their title or text, a SKU, a term or an option.
     *
     * @param  Builder<Models\Product>  $query
     */
    public function apply(Builder $query, string $search, string $collection): void
    {
        foreach ($this->groups($search) as $forms) {
            $terms = $this->termIds($forms);
            $query->where(function (Builder $match) use ($forms, $terms, $collection): void {
                foreach ($forms as $form) {
                    $match->orWhereIn('commerce_products.entry_id', LiveEntries::ids($collection, fn ($entries) => $entries->search($form)));
                }
                $match->orWhereHas('variants', function (Builder $variants) use ($forms, $terms): void {
                    $variants->where(function (Builder $variant) use ($forms, $terms): void {
                        foreach ($forms as $form) {
                            $variant->orWhereLike('sku', '%'.str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $form).'%');
                        }
                        // Option values: a colour term ("Smoked Teak") or a plain label ("3-Seater").
                        $variant->orWhereHas('optionValues', function (Builder $values) use ($forms, $terms): void {
                            $values->where(function (Builder $value) use ($forms, $terms): void {
                                foreach ($forms as $form) {
                                    self::like($value, 'label', $form, or: true);
                                }
                                if ($terms !== []) {
                                    $value->orWhereIn('term_id', $terms);
                                }
                            });
                        });
                    });
                });
                if ($terms !== []) {
                    $match->orWhereIn('commerce_products.entry_id', LiveEntries::ids($collection, fn ($entries) => $entries->whereTerm($terms, includeChildren: true)));
                }
            });
        }
    }

    /**
     * "Did you mean …?": the search with each word that matches nothing
     * replaced by the closest word in the catalogue (product titles, term
     * names, synonyms), when that finds products; null otherwise.
     */
    public function suggest(string $search, ?string $collection = null): ?string
    {
        $collection ??= (string) (config('commerce.catalog.collections', ['products'])[0] ?? 'products');
        $words = $this->words($search);
        $vocabulary = $this->vocabulary($collection);
        if ($words === [] || $vocabulary === []) {
            return null;
        }
        $changed = false;
        $suggested = [];
        foreach ($words as $word) {
            $forms = [$word, ...self::stems($word)];
            $known = array_filter($vocabulary, function (string $known) use ($forms): bool {
                foreach ($forms as $form) {
                    if (str_contains($known, $form)) {
                        return true;
                    }
                }

                return false;
            });
            if ($known !== [] || mb_strlen($word) < 3 || preg_match('/\d/', $word) === 1) {
                $suggested[] = $word;

                continue;
            }
            $closest = $this->closest($word, $vocabulary);
            $suggested[] = $closest ?? $word;
            $changed = $changed || $closest !== null;
        }
        if (! $changed) {
            return null;
        }
        $suggestion = implode(' ', $suggested);

        return ProductQuery::make($collection)->search($suggestion)->count() > 0 ? $suggestion : null;
    }

    /**
     * The catalogue's words, lower case, 3 letters or more: live product
     * titles in every language, catalogue term names and synonyms.
     *
     * @return list<string>
     */
    public function vocabulary(string $collection): array
    {
        $build = function () use ($collection): array {
            $titles = EntryTranslation::query()->whereIn('entry_id', LiveEntries::ids($collection))->limit(5000)->pluck('title');
            $terms = TermTranslation::query()->whereIn('taxonomy_id', $this->taxonomyIds())->limit(5000)->pluck('title');
            $words = [];
            foreach ([...$titles, ...$terms] as $title) {
                foreach (preg_split('/[^\p{L}\p{N}]+/u', mb_strtolower((string) $title)) ?: [] as $word) {
                    if (mb_strlen($word) >= 3 && preg_match('/\d/', $word) !== 1) {
                        $words[$word] = true;
                    }
                }
            }
            foreach ($this->synonyms() as $group) {
                foreach ($group as $word) {
                    $words[$word] = true;
                }
            }

            return array_map('strval', array_keys($words));
        };

        return app(SiteCache::class)->remember('commerce:search-vocabulary:'.$collection.':'.Locales::current(), $build, SiteCache::PAGES, self::VOCABULARY_TTL);
    }

    /** @param  list<string>  $vocabulary */
    private function closest(string $word, array $vocabulary): ?string
    {
        $length = mb_strlen($word);
        $allowed = $length <= 4 ? 1 : ($length <= 7 ? 2 : 3);
        $best = null;
        $bestDistance = PHP_INT_MAX;
        foreach ($vocabulary as $known) {
            if (abs(mb_strlen($known) - $length) > $allowed) {
                continue;
            }
            $distance = levenshtein($word, $known);
            if ($distance <= $allowed && ($distance < $bestDistance || ($distance === $bestDistance && strcmp($known, (string) $best) < 0))) {
                [$best, $bestDistance] = [$known, $distance];
            }
        }

        return $best;
    }

    /**
     * Ids of catalogue terms (categories, brands, tags, attributes) whose
     * name in any language holds one of the forms.
     *
     * @param  list<string>  $forms
     * @return list<int>
     */
    private function termIds(array $forms): array
    {
        $taxonomies = $this->taxonomyIds();
        if ($taxonomies === []) {
            return [];
        }

        return TermTranslation::query()->whereIn('taxonomy_id', $taxonomies)
            ->where(function (Builder $q) use ($forms): void {
                foreach ($forms as $form) {
                    self::like($q, 'title', $form, or: true);
                }
            })
            ->whereHas('term')
            ->distinct()->limit(200)->pluck('term_id')->map(fn ($id): int => (int) $id)->all();
    }

    /** @return list<int> */
    private function taxonomyIds(): array
    {
        $handles = array_values(array_filter([
            config('commerce.catalog.category_taxonomy'),
            config('commerce.catalog.brand_taxonomy'),
            config('commerce.catalog.tag_taxonomy'),
            ...(array) app(StoreSettings::class)->get('catalog.attribute_taxonomies', []),
        ], fn (mixed $handle): bool => is_string($handle) && $handle !== ''));

        return $handles === [] ? [] : Taxonomy::query()->whereIn('handle', $handles)->pluck('id')->map(fn ($id): int => (int) $id)->all();
    }

    /**
     * `column LIKE %text%` without case, the text taken literally.
     *
     * @param  Builder<covariant \Illuminate\Database\Eloquent\Model>  $query
     */
    private static function like(Builder $query, string $column, string $text, bool $or = false): void
    {
        $like = '%'.str_replace(['!', '%', '_'], ['!!', '!%', '!_'], mb_strtolower($text)).'%';
        $column = $query->getQuery()->getGrammar()->wrap($column);
        $query->{$or ? 'orWhereRaw' : 'whereRaw'}("LOWER({$column}) LIKE ? ESCAPE '!'", [$like]);
    }
}
