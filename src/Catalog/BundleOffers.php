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
