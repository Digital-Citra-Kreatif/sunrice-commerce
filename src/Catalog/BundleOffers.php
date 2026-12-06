<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Catalog;

use Illuminate\Support\Collection;
use Sunrice\Cms\Fields\HydrationContext;
use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Cms\Support\Locales;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Features\Features;
use Sunrice\Commerce\Support\MoneyFormatter;

/**
 * What a bundle's product page shows about the deal (docs/catalog.md#bundles):
 * the components with their photo, link, quantity and what they are worth
 * bought separately, the choices of a selectable component, and for every
 * combination of choices (up to MAX_COMBINATIONS) the set's price, saving
 * and stock, so the page can follow the shopper's choice without asking
 * the server. Also the bundles that hold a product, for its own page
 * ("Buy it as a set and save").
 */
class BundleOffers
{
    /** Combinations of choices priced ahead; with more, the page shows the first and the bag prices the rest. */
    public const MAX_COMBINATIONS = 64;

    public function __construct(
        protected Bundles $bundles,
        protected ProductViewFactory $views,
        protected MoneyFormatter $money,
    ) {}

    /**
     * @param  array<int|string, int|string>|null  $choices  item position => variant id (old input after an error)
     * @return array{
     *     items: list<array<string, mixed>>, pieces: int, selectable: bool,
     *     price: int|null, worth: int|null, savings: int, percent: int,
     *     combinations: array<string, array<string, mixed>>|null, key: string
     * }|null
     */
    public function for(ProductView $view, ?array $choices = null): ?array
    {
        $product = $view->product;
        $variant = $view->defaultVariant();
        if (! $product->isBundle() || $variant === null) {
            return null;
        }
        $components = $this->bundles->components($product, $choices);
        if ($components === []) {
            return null;
        }
        $componentViews = $this->componentViews($components);
        $hidden = (bool) $view->price['hidden'];

        $items = [];
        $selectable = [];
        foreach ($components as $component) {
            $item = $component['item'];
            $chosen = $component['variant'];
            $quantity = $component['quantity'];
            $componentView = $componentViews[(int) $chosen->product->entry_id] ?? null;
            $thumbs = $componentView?->thumbnails() ?? ['default' => null, 'variants' => []];
            $options = [];
            if ($component['selectable']) {
                $optionVariants = $this->bundles->options($item);
                $prices = $optionVariants->map(fn (Variant $v) => $hidden ? null : $this->views->separatePrice($v, $quantity));
                foreach ($optionVariants->values() as $i => $option) {
                    $options[] = [
                        'id' => $option->id,
                        'title' => $option->title !== '' ? $option->title : (string) $option->sku,
                        'unit' => $prices[$i],
                        'unit_formatted' => $prices[$i] === null ? null : $this->money->format($prices[$i]),
                        'available' => $this->bundles->fills($option, $quantity) > 0,
                        'image' => $thumbs['variants'][$option->id] ?? $thumbs['default'],
                    ];
                }
                // A dearer choice says what it adds to the set ("+Rp1.500.000"), against the cheapest.
                $units = array_filter(array_column($options, 'unit'), fn ($p) => $p !== null);
                $cheapest = $units === [] ? null : min($units);
                foreach ($options as &$option) {
                    $extra = $cheapest === null || $option['unit'] === null ? 0 : ($option['unit'] - $cheapest) * $quantity;
                    $option['extra'] = $extra;
                    $option['extra_formatted'] = $extra > 0 ? '+'.$this->money->format($extra) : null;
                }
                unset($option);
                $selectable[] = [$item->position, array_column($options, 'id')];
            }
            $unit = $hidden ? null : $this->views->separatePrice($chosen, $quantity);
            // Bought separately in this quantity a piece can reach its bulk price; say so, so the
            // "Bought separately" total (and a smaller saving than the set's own discount) adds up.
            $single = $unit === null || $quantity < 2 ? null : $this->views->separatePrice($chosen, 1);
            $items[] = [
                'position' => (int) $item->position,
                'quantity' => $quantity,
                'selectable' => $component['selectable'],
                'title' => $componentView?->title() ?? (string) ($chosen->sku ?? ''),
                'url' => $componentView !== null && app(Catalog::class)->isPublished($chosen->product) ? $componentView->url() : null,
                'label' => $componentView !== null ? implode(' / ', array_filter(array_column($componentView->options, 'name'))) : '',
                'variant_id' => $chosen->id,
                'variant_title' => $chosen->title,
                'image' => $thumbs['variants'][$chosen->id] ?? $thumbs['default'],
                'unit' => $unit,
                'unit_formatted' => $unit === null ? null : $this->money->format($unit),
                'bulk' => $single !== null && $unit < $single,
                'worth' => $unit === null ? null : $unit * $quantity,
                'worth_formatted' => $unit === null ? null : $this->money->format($unit * $quantity),
                'options' => $options,
            ];
        }

        $current = $this->combination($product, $variant, $components, $hidden);

        return [
            'items' => $items,
            'pieces' => array_sum(array_column($items, 'quantity')),
            'selectable' => $selectable !== [],
            ...array_intersect_key($current, array_flip(['price', 'worth', 'savings', 'percent'])),
            'key' => $this->key($components),
            'combinations' => $selectable === [] ? null : $this->combinations($product, $variant, $selectable, $hidden),
        ];
    }

    /**
     * The published bundles holding a variant of $product, with what each saves, best saving first.
     *
     * @return list<ProductView>
     */
    public function containing(Product $product, int $limit = 3): array
    {
        if (! app(Features::class)->active('bundles')) {
            return [];
        }
        $ids = $this->bundles->containing($product);
        if ($ids === []) {
            return [];
        }
        $entryIds = Product::query()->whereIn('id', $ids)->whereNull('removed_at')->pluck('entry_id')->map(fn ($id) => (int) $id)->all();
        $entries = Entry::query()->with('translations')->whereIn('id', $entryIds)->get()
            ->filter(fn (Entry $e) => $e->shownIn() !== null)->map(fn (Entry $e) => $e->shownIn())->values();
        $views = array_values(array_filter($this->views->forEntries($entries),
            fn (ProductView $v) => $v->isBundle() && $v->url() !== null && ! $v->soldOut() && app(Catalog::class)->isPublished($v->product)));
        usort($views, fn (ProductView $a, ProductView $b) => ($b->bundle['savings'] ?? 0) <=> ($a->bundle['savings'] ?? 0));

        return array_slice($views, 0, $limit);
    }

    /**
     * A set as a piece's page offers it to buy straight away (0.6.75, product.bundles): for each live
     * variant of the piece, the choices the set goes into the bag with — that variant for the piece's own
     * item, the option sharing its values ("Smoked Teak") for the other selectable items, the set's
     * default otherwise — with that combination's price, saving and finish. A combination that can't be
     * sold falls back to the set's default choices (`wanted` names what was asked for), or is `available`
     * false when none can. Also what the set holds ("Teduh Bed, 2 × Teduh Bedside Table") and its pieces.
     *
     * @return array{variant: int, pieces: int, contents: string, positions: list<int>,
     *     offers: array<int, array{choices: array<int, int>, available: bool, finish: string, wanted: string|null,
     *     price_formatted: string|null, savings: int, savings_formatted: string|null}>}|null
     */
    public function forPiece(ProductView $set, Product $piece): ?array
    {
        $bundle = $set->product;
        $setVariant = $set->defaultVariant();
        if (! $set->isBundle() || $setVariant === null) {
            return null;
        }
        $components = $this->bundles->components($bundle);
        if ($components === []) {
            return null;
        }
        $hidden = (bool) $set->price['hidden'];
        $views = $this->componentViews($components);
        $contents = [];
        $positions = [];
        foreach ($components as $component) {
            $componentView = $views[(int) $component['variant']->product->entry_id] ?? null;
            $title = $componentView !== null ? $componentView->title() : (string) $component['variant']->sku;
            $contents[] = $component['quantity'] > 1 ? $component['quantity'].' × '.$title : $title;
            if ($component['selectable']) {
                $positions[] = (int) $component['item']->position;
            }
        }
        $defaults = $this->bundles->choices($bundle, null);

        $offers = [];
        $variants = $piece->relationLoaded('variants') ? $piece->variants : $piece->variants()->get();
        foreach ($variants->filter(fn (Variant $v) => $v->active && ! $v->trashed()) as $variant) {
            $variant->setRelation('product', $piece);
            $choices = $this->bundles->choices($bundle, $this->matching($components, $variant));
            $wanted = null;
            if ($this->bundles->available($bundle, $choices) === 0 && $choices !== $defaults) {
                // The piece itself sold out names itself ("Smoked Teak / 240 cm"); else the finish asked for.
                $wanted = $this->bundles->fills($variant, 1) === 0 ? (string) $variant->title : $this->finish($this->bundles->components($bundle, $choices), $variant);
                $choices = $defaults;
            }
            $chosen = $this->bundles->components($bundle, $choices);
            $offer = ['choices' => $choices, 'available' => $this->bundles->available($bundle, $choices) > 0,
                'finish' => $this->finish($chosen, $variant), 'wanted' => $wanted,
                'price_formatted' => null, 'savings' => 0, 'savings_formatted' => null];
            if (! $hidden) {
                $price = $this->views->currentPrice($bundle, $setVariant, $choices);
                $savings = $this->views->bundleSavings($bundle, $choices, $price)['savings'] ?? 0;
                $offer = [...$offer, 'price_formatted' => $this->money->format($price), 'savings' => $savings,
                    'savings_formatted' => $savings > 0 ? $this->money->format($savings) : null];
            }
            $offers[$variant->id] = $offer;
        }

        return ['variant' => $setVariant->id, 'pieces' => array_sum(array_column($components, 'quantity')),
            'contents' => implode(', ', $contents), 'positions' => $positions, 'offers' => $offers];
    }

    /**
     * forPiece()'s offers as the page uses them: piece variant id => [choices in item order, price,
     * "Save Rp470.000" (or ''), the finish line ("In Smoked Teak", "In Natural Teak (Smoked Teak sold
     * out)", "Sold out"), 1 when it can be added]. The row renders the shown variant's; commerce.js asks
     * for the rest (the cart API's sets/{product}) once the shopper picks another.
     *
     * @param  array{offers: array<int, array<string, mixed>>}  $buy  forPiece()
     * @return array<int, array{0: list<int>, 1: string|null, 2: string, 3: string, 4: int}>
     */
    public function rowOffers(array $buy): array
    {
        $out = [];
        foreach ($buy['offers'] as $id => $o) {
            $line = match (true) {
                ! $o['available'] => __('commerce::storefront.bundle.cross_sold_out'),
                $o['wanted'] !== null => __('commerce::storefront.bundle.cross_fallback', ['finish' => $o['finish'], 'wanted' => $o['wanted']]),
                $o['finish'] !== '' => __('commerce::storefront.bundle.cross_in', ['finish' => $o['finish']]),
                default => '',
            };
            $save = $o['savings_formatted'] !== null ? __('commerce::storefront.bundle.cross_save_amount', ['amount' => $o['savings_formatted']]) : '';
            $out[(int) $id] = [array_values($o['choices']), $o['price_formatted'], $save, $line, $o['available'] ? 1 : 0];
        }

        return $out;
    }

    /**
     * The choices that follow a piece's variant: itself where the set offers it, and for every other
     * selectable item the option sharing the most of its values ("Smoked Teak"), keeping the rest of
     * that item's default (its size) on a tie.
     *
     * @param  list<array{item: Models\BundleItem, variant: Variant, quantity: int, selectable: bool}>  $components
     * @return array<int, int>
     */
    protected function matching(array $components, Variant $variant): array
    {
        $wanted = $this->parts($variant);
        $choices = [];
        foreach ($components as $component) {
            if (! $component['selectable']) {
                continue;
            }
            $options = $this->bundles->options($component['item']);
            if ($options->contains('id', $variant->id)) {
                $choices[(int) $component['item']->position] = $variant->id;

                continue;
            }
            $default = $this->parts($component['variant']);
            $best = null;
            $score = 0;
            foreach ($options as $option) {
                $parts = $this->parts($option);
                // Values in common with the piece first, then with the item's default (its other values).
                $points = count(array_intersect($parts, $wanted)) * 100 + count(array_intersect($parts, $default));
                if (count(array_intersect($parts, $wanted)) > 0 && $points > $score) {
                    [$best, $score] = [$option, $points];
                }
            }
            if ($best !== null) {
                $choices[(int) $component['item']->position] = $best->id;
            }
        }

        return $choices;
    }

    /**
     * What a combination is "in": the values its selectable pieces share ("Smoked Teak"), else the
     * piece's own variant there, else every choice.
     *
     * @param  list<array{item: Models\BundleItem, variant: Variant, quantity: int, selectable: bool}>  $components
     */
    protected function finish(array $components, Variant $piece): string
    {
        $chosen = array_values(array_filter($components, fn (array $c) => $c['selectable']));
        if ($chosen === []) {
            return '';
        }
        $common = null;
        foreach ($chosen as $component) {
            $parts = array_map(fn (string $p) => mb_strtolower($p), $this->parts($component['variant'], false));
            $common = $common === null ? $parts : array_values(array_intersect($common, $parts));
        }
        $shown = array_values(array_filter($this->parts($chosen[0]['variant'], false), fn (string $p) => in_array(mb_strtolower($p), (array) $common, true)));
        if (count($chosen) > 1 && $shown !== []) {
            return implode(' / ', $shown);
        }
        $own = collect($chosen)->first(fn (array $c) => $c['variant']->product_id === $piece->product_id) ?? $chosen[0];

        return (string) $own['variant']->title;
    }

    /** @return list<string> a variant's option values from its title ("Smoked Teak / Queen"), lower case unless $lower is false */
    protected function parts(Variant $variant, bool $lower = true): array
    {
        $parts = array_values(array_filter(array_map('trim', explode(' / ', (string) $variant->title)), fn (string $p) => $p !== ''));

        return $lower ? array_map(fn (string $p) => mb_strtolower($p), $parts) : $parts;
    }

    /**
     * Price, saving and stock of every combination of choices, keyed by the chosen variant ids
     * in item order (\"14-20\"); null past MAX_COMBINATIONS.
     *
     * @param  list<array{0: int, 1: list<int>}>  $selectable  item position => its variant ids
     * @return array<string, array<string, mixed>>|null
     */
    protected function combinations(Product $product, Variant $variant, array $selectable, bool $hidden): ?array
    {
        $count = array_product(array_map(fn (array $s) => max(1, count($s[1])), $selectable));
        if ($count > self::MAX_COMBINATIONS) {
            return null;
        }
        $sets = [[]];
        foreach ($selectable as [$position, $ids]) {
            $next = [];
            foreach ($sets as $set) {
                foreach ($ids as $id) {
                    $next[] = $set + [$position => $id];
                }
            }
            $sets = $next;
        }
        $out = [];
        foreach ($sets as $choices) {
            $components = $this->bundles->components($product, $choices);
            $out[$this->key($components)] = $this->combination($product, $variant, $components, $hidden);
        }

        return $out;
    }

    /**
     * @param  list<array{item: Models\BundleItem, variant: Variant, quantity: int, selectable: bool}>  $components
     * @return array<string, mixed>
     */
    protected function combination(Product $product, Variant $variant, array $components, bool $hidden): array
    {
        $choices = [];
        foreach ($components as $component) {
            $choices[$component['item']->position] = $component['variant']->id;
        }
        $available = $this->bundles->available($product, $choices);
        $out = ['available' => $available === PHP_INT_MAX ? null : $available, 'max' => null, 'price' => null, 'worth' => null, 'savings' => 0, 'percent' => 0];
        $limits = array_filter([$variant->maxOrderQuantity(), $out['available']], fn (?int $n) => $n !== null);
        $out['max'] = $limits === [] ? null : min($limits);
        if ($hidden) {
            return $out;
        }
        $price = $this->views->currentPrice($product, $variant, $choices);
        $savings = $this->views->bundleSavings($product, $choices, $price);
        $worths = [];
        foreach ($components as $component) {
            $unit = $this->views->separatePrice($component['variant'], $component['quantity']);
            $worths[] = $unit === null ? null : $this->money->format($unit * $component['quantity']);
        }

        return [...$out,
            'price' => $price, 'price_formatted' => $this->money->format($price),
            'worth' => $savings['worth'] ?? null, 'worth_formatted' => isset($savings['worth']) ? $this->money->format($savings['worth']) : null,
            'savings' => $savings['savings'] ?? 0, 'savings_formatted' => $this->money->format($savings['savings'] ?? 0),
            'percent' => $savings['percent'] ?? 0,
            'items' => $worths,
        ];
    }

    /** @param  list<array{variant: Variant, selectable: bool}>  $components */
    protected function key(array $components): string
    {
        return implode('-', array_map(fn (array $c) => $c['variant']->id, array_values(array_filter($components, fn (array $c) => $c['selectable']))));
    }

    /**
     * Product views of the components' products, in the page's language.
     *
     * @param  list<array{variant: Variant}>  $components
     * @return array<int, ProductView> entry id => view
     */
    protected function componentViews(array $components): array
    {
        $ids = array_values(array_unique(array_map(fn (array $c) => (int) $c['variant']->product->entry_id, $components)));
        /** @var Collection<int, EntryTranslation> $entries */
        $entries = Entry::query()->with('translations', 'collection')->whereIn('id', $ids)->get()
            ->map(fn (Entry $e) => LiveEntries::translation($e))->filter()->values();
        (new HydrationContext(Locales::current()))->share($entries->all());

        return $this->views->forEntries($entries);
    }
}
