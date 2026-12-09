<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Notifications;

use Illuminate\Support\Carbon;
use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Commerce\Catalog\Models\StockMovement;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\StockAlerts\Models\StockAlert;
use Sunrice\Commerce\Support\Staff;
use Throwable;

/**
 * What the staff "Low stock" / "Out of stock" emails say about a variant (0.6.130): the product and variant names,
 * what used the stock (an order, a staff change, an import), when, the other variants and what they have left, how
 * many shoppers wait for a back-in-stock email, the low-stock threshold, the last 7 days' sales, and where to act.
 * A handful of queries for the whole email, none per variant.
 */
final class StockFacts
{
    /**
     * @param  list<array{title: string, left: int|null, status: string}>  $others
     */
    public function __construct(
        public readonly Variant $variant,
        public readonly string $product,
        public readonly string $title,
        public readonly int $quantity,
        public readonly ?StockMovement $movement,
        public readonly ?Order $order,
        public readonly ?string $staff,
        public readonly array $others,
        public readonly ?int $waiting,
        public readonly int $threshold,
        public readonly ?int $soldLastWeek,
        public readonly ?string $productUrl,
        public readonly ?string $editUrl,
    ) {}

    /**
     * @param  array<string, mixed>  $context  `movement` (the stock movement's id; else the variant's latest), `quantity`
     */
    public static function for(Variant $variant, array $context, string $lang, bool $pace = false): self
    {
        $variant->loadMissing('product');
        $quantity = isset($context['quantity']) ? (int) $context['quantity'] : (int) ($variant->fresh()->stock_quantity ?? 0);

        $movement = StockMovement::query()->where('variant_id', $variant->id)
            ->when(isset($context['movement']), fn ($q) => $q->whereKey((int) $context['movement']), fn ($q) => $q->latest('id'))
            ->first();
        $order = $movement !== null && $movement->reference_type === (new Order)->getMorphClass() && $movement->reference_id !== null
            ? Order::query()->find($movement->reference_id) : null;
        $staff = null;
        if ($movement?->user_id !== null && $order === null) {
            try {
                $model = Staff::userModel();
                $user = $model::query()->find($movement->user_id);
                $name = $user?->getAttribute('name');
                $staff = is_string($name) && trim($name) !== '' ? trim($name) : null;
            } catch (Throwable) {
                $staff = null;
            }
        }

        $others = Variant::query()->where('product_id', $variant->product_id)->whereKeyNot($variant->id)->where('active', true)
            ->orderBy('position')->orderBy('id')->get(['id', 'title', 'track_stock', 'stock_quantity', 'stock_status', 'backorders'])
            ->map(fn (Variant $v): array => [
                'title' => trim((string) $v->title),
                'left' => $v->track_stock ? max(0, (int) $v->stock_quantity) : null,
                'status' => $v->computedStockStatus(),
            ])->filter(fn (array $v): bool => $v['title'] !== '')->values()->all();

        $waiting = commerce_feature('stock_alerts')
            ? StockAlert::query()->where('variant_id', $variant->id)->whereNull('notified_at')->count() : null;

        $sold = null;
        if ($pace) {
            // Net of what cancelled orders gave back in the same days, so a cancelled order isn't a sale.
            $sold = (int) -StockMovement::query()->where('variant_id', $variant->id)->whereIn('reason', ['order', 'cancel'])
                ->where('created_at', '>=', Carbon::now()->subDays(7))->sum('delta');
        }

        [$product, $productUrl, $editUrl] = self::product($variant, $lang);

        return new self(
            variant: $variant,
            product: $product,
            title: trim($product.(trim((string) $variant->title) !== '' ? ' · '.trim((string) $variant->title) : '')),
            quantity: $quantity,
            movement: $movement,
            order: $order,
            staff: $staff,
            others: $others,
            waiting: $waiting,
            threshold: (int) ($variant->low_stock_threshold ?? app(StoreSettings::class)->get('catalog.low_stock_threshold', 5)),
            soldLastWeek: $sold !== null && $sold > 0 ? $sold : null,
            productUrl: $productUrl,
            editUrl: $editUrl,
        );
    }

    /** How many of the variant the triggering order took (the movement's size), or null. */
    public function orderQuantity(): ?int
    {
        return $this->order !== null && $this->movement !== null && $this->movement->delta < 0 ? -$this->movement->delta : null;
    }

    /** "Smoked Teak: 8 left · Walnut: sold out": the other variants, or ''. */
    public function othersLine(string $lang): string
    {
        return implode(' · ', array_map(fn (array $v): string => $v['title'].': '.match (true) {
            $v['status'] === 'out_of_stock' => __('commerce::emails.stock.sold_out', [], $lang),
            $v['status'] === 'backorder' => __('commerce::emails.stock.backorder', [], $lang),
            $v['left'] === null => __('commerce::emails.stock.available', [], $lang),
            default => __('commerce::emails.stock.left', ['count' => $v['left']], $lang),
        }, $this->others));
    }

    /**
     * The product's name in the language, its store page and its admin editor.
     *
     * @return array{0: string, 1: string|null, 2: string|null}
     */
    protected static function product(Variant $variant, string $lang): array
    {
        $entry = Entry::withTrashed()->with('collection')->find($variant->product->entry_id);
        if ($entry === null) {
            return ['', null, null];
        }
        /** @var EntryTranslation|null $page */
        $page = $entry->translations()->get()->sortByDesc(fn (EntryTranslation $t): bool => $t->locale === $lang)->first();
        $url = null;
        try {
            $url = $page !== null && $page->isLive() && $page->url() !== null ? url((string) $page->url()) : null;
            if ($url !== null && $variant->product->isVariable() && (string) $variant->uid !== '') {
                $url .= '?variant='.rawurlencode((string) $variant->uid);
            }
        } catch (Throwable) {
            $url = null;
        }
        $edit = null;
        try {
            $edit = route('sunrice.admin.cms.collections.entries.edit', ['collection' => $entry->collection->handle, 'entry' => $entry->id]);
        } catch (Throwable) {
            $edit = null;
        }

        return [trim((string) $page?->title), $url, $edit];
    }
}
