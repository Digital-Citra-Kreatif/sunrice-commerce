<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Cart;

use Illuminate\Database\Eloquent\Collection as EloquentCollection;
use Illuminate\Support\Facades\DB;
use JsonSerializable;
use Sunrice\Admin\Media\Media;
use Sunrice\Cms\Fields\HydrationContext;
use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Cms\Support\Locales;
use Sunrice\Commerce\Cart\Models\Cart;
use Sunrice\Commerce\Cart\Models\CartItem;
use Sunrice\Commerce\Catalog\Bundles;
use Sunrice\Commerce\Catalog\LiveEntries;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\ProductView;
use Sunrice\Commerce\Catalog\ProductViewFactory;
use Sunrice\Commerce\Contracts\Inventory;
use Sunrice\Commerce\Features\Features;
use Sunrice\Commerce\Pricing\CalcLine;
use Sunrice\Commerce\Pricing\CalculationState;
use Sunrice\Commerce\Pricing\Calculator;
use Sunrice\Commerce\Pricing\PricingContext;
use Sunrice\Commerce\Promotions\FlashSales\EndedSales;
use Sunrice\Commerce\Promotions\PriceRules\RuleMatcher;
use Sunrice\Commerce\Promotions\TierLadder;
use Sunrice\Commerce\Promotions\Vouchers\AutoVouchers;
use Sunrice\Commerce\Promotions\Vouchers\DiscountGoal;
use Sunrice\Commerce\Promotions\Vouchers\DiscountProgress;
use Sunrice\Commerce\Promotions\Vouchers\VoucherOffer;
use Sunrice\Commerce\Promotions\Vouchers\VoucherOffers;
use Sunrice\Commerce\Shipping\FreeShippingGoal;
use Sunrice\Commerce\Shipping\FreeShippingProgress;
use Sunrice\Commerce\StockAlerts\CartRestock;
use Sunrice\Commerce\Storefront\Patterns;
use Sunrice\Commerce\Support\MoneyFormatter;
use Sunrice\Commerce\Taxes\TaxDisplay;

/**
 * The cart as the customer sees it: lines with their product views,
 * prices, discounts, totals and notices (removed items, price changes,
 * voucher refusals). Used by the cart page, mini cart, checkout and JSON.
 */
class CartView implements JsonSerializable
{
    /** @var array<int, array{item: CartItem, line: CalcLine, product: ?ProductView, entry: ?EntryTranslation}> */
    public array $lines = [];

    protected ?FreeShippingGoal $freeShipping = null;

    protected bool $freeShippingResolved = false;

    protected ?DiscountGoal $discountGoal = null;

    protected bool $discountGoalResolved = false;

    /** @var array<int, string> the listed codes applied for the shopper (AutoVouchers), not entered */
    public array $autoCodes = [];

    public function __construct(public readonly ?Cart $cart, public readonly CalculationState $state) {}

    /**
     * @param  array<string, mixed>  $context  PricingContext overrides (checkout: destination, rate, payment)
     * @param  bool  $autoVouchers  add the best listed codes (AutoVouchers); off where only the lines matter (the count badge)
     */
    public static function for(?Cart $cart, array $context = [], bool $autoVouchers = true): self
    {
        $ctx = PricingContext::current()->with($context);
        if ($cart === null) {
            return new self(null, app(Calculator::class)->calculate([], $ctx));
        }
        $cart->loadMissing('items.variant.product.tiers');
        // Bundles read their components for prices, stock and publication.
        $bundles = $cart->items->map(fn (CartItem $i) => $i->variant->product)
            ->filter(fn (Product $p) => $p->isBundle() && ! $p->relationLoaded('bundleItems'))->unique('id')->values();
        if ($bundles->isNotEmpty()) {
            (new EloquentCollection($bundles->all()))->load('bundleItems.variant.product.variants');
        }
        $checkout = (array) $cart->checkout;
        $ctx = $ctx->with(array_filter([
            'email' => $ctx->email ?? ($checkout['email'] ?? null),
            'phone' => $ctx->phone ?? ($checkout['phone'] ?? null),
        ]));
        $lines = [];
        foreach ($cart->items as $item) {
            $lines['i'.$item->id] = [$item->variant, $item->quantity, (array) $item->meta];
        }
        [$state, $auto] = $autoVouchers
            ? app(AutoVouchers::class)->calculate($lines, $ctx, (array) $cart->vouchers, (array) $cart->vouchers_declined)
            : [app(Calculator::class)->calculate($lines, $ctx, (array) $cart->vouchers), []];
        // Placing the order records them (order meta auto_codes) and names them if one ran out meanwhile.
        $state->data['auto_codes'] = $auto;
        $view = new self($cart, $state);
        $view->autoCodes = $auto;
        $view->attach();
        app(CartCount::class)->remember($cart, $view->count());

        return $view;
    }

    /** Product views for the lines; "price changed" notices against what the customer saw. */
    protected function attach(): void
    {
        $items = $this->cart?->items->keyBy(fn (CartItem $i) => 'i'.$i->id) ?? collect();
        $entryIds = array_map(fn (CalcLine $l) => (int) $l->product()->entry_id, array_values($this->state->lines));
        // As the page's language shows them; a product no longer live shows its main language's.
        $entries = $entryIds === [] ? collect() : Entry::query()->with('translations', 'collection')->whereIn('id', $entryIds)->get()
            ->map(fn (Entry $e) => LiveEntries::translation($e))->filter()->keyBy('entry_id');
        // One hydration context for every line: what their fields point at loads once for all.
        (new HydrationContext(Locales::current()))->share($entries->values()->all());
        $views = app(ProductViewFactory::class)->forEntries($entries->values());
        $money = app(MoneyFormatter::class);

        foreach ($this->state->lines as $key => $line) {
            $item = $items->get($key);
            if ($item === null) {
                continue;
            }
            // 0.6.77: a line split by a flash sale's allowance shows as one line (its quantity, the split in $split).
            $rest = $this->state->lines[$key.CalcLine::SPLIT_SUFFIX] ?? null;
            if ($rest !== null && $rest->splitOf === $key) {
                $line = CalcLine::joined($line, $rest);
            }
            // 0.6.40: a move along the line's quantity ladder (4 chairs reach the 4+ price, or one fewer leaves it)
            // is the shopper's own doing and the line's bulk note says so: no "price changed" warning for it.
            if ($item->unit_price_seen !== null && $item->unit_price_seen !== $line->unitPrice && ! $this->movedAlongLadder($line, $item->unit_price_seen)) {
                $replace = ['product' => $this->title($entries->get($line->product()->entry_id), $line),
                    'from' => $money->format($item->unit_price_seen), 'to' => $money->format($line->unitPrice)];
                // 0.6.43: a flash sale ended since the shopper last saw the line: say so, not only that the price changed.
                $ended = $line->unitPrice > $item->unit_price_seen && $line->priceSource['type'] !== 'flash_sale'
                    ? EndedSales::for($line->variant, $line->basePrice(), (int) $item->unit_price_seen) : null;
                $this->state->notice($ended !== null ? 'flash_sale_ended' : 'price_changed', $ended !== null
                    ? __('commerce::storefront.flash.ended_line', [...$replace, 'sale' => $ended->name])
                    : __('commerce::storefront.cart.price_changed', $replace), $key);
            }
            $this->lines[] = ['item' => $item, 'line' => $line, 'product' => $views[$line->product()->entry_id] ?? null, 'entry' => $entries->get($line->product()->entry_id)];
        }
    }

    /**
     * Whether a line's price went from $seen to its unit price by its quantity alone: both are prices of
     * its quantity ladder for this customer (one unit's price, a role price, or a bulk step).
     */
    protected function movedAlongLadder(CalcLine $line, int $seen): bool
    {
        if ($line->onRequest || ! app(Features::class)->active('pricing_rules') || ! in_array($line->priceSource['type'], ['base', 'tier', 'price_rule'], true)) {
            return false;
        }
        $ladder = app(TierLadder::class);
        $base = $line->basePrice();
        $one = $ladder->singleUnitPrice($line->product(), $line->variant, $this->state->ctx, $base) ?? $base;
        $prices = array_column($ladder->steps($line->product(), $line->variant, $this->state->ctx, $base, $one), 'price');

        return in_array($seen, $prices, true) && in_array($line->unitPrice, $prices, true);
    }

    /** Remember the prices shown, so the next change can be noticed. */
    public function acknowledgePrices(): void
    {
        $changed = [];
        foreach ($this->lines as $row) {
            if ($row['item']->unit_price_seen !== $row['line']->unitPrice) {
                $changed[(int) $row['item']->id] = [$row['item'], (int) $row['line']->unitPrice];
            }
        }
        if ($changed === []) {
            return;
        }
        // One statement for all lines; ids and prices are ints, so inlining them is safe.
        $case = 'CASE id';
        foreach ($changed as $id => [, $price]) {
            $case .= ' WHEN '.$id.' THEN '.$price;
        }
        CartItem::query()->whereIn('id', array_keys($changed))->update(['unit_price_seen' => DB::raw($case.' END'), 'updated_at' => now()]);
        foreach ($changed as [$item, $price]) {
            $item->setAttribute('unit_price_seen', $price)->syncOriginalAttribute('unit_price_seen');
        }
    }

    /** How far the cart is from free shipping (<x-commerce::free-shipping-progress>); null when no rule applies. */
    public function freeShipping(): ?FreeShippingGoal
    {
        if (! $this->freeShippingResolved) {
            $this->freeShippingResolved = true;
            $this->freeShipping = app(FreeShippingProgress::class)->for($this->state);
        }

        return $this->freeShipping;
    }

    /** How far the cart is from a bigger discount (<x-commerce::discount-progress>); null when there is no step to reach. */
    public function discountProgress(): ?DiscountGoal
    {
        if (! $this->discountGoalResolved) {
            $this->discountGoalResolved = true;
            $this->discountGoal = app(DiscountProgress::class)->for($this->state);
        }

        return $this->discountGoal;
    }

    /**
     * The store vouchers this visitor can use, tried on this cart (the voucher list and the best-voucher suggestion).
     *
     * @return array<int, VoucherOffer>
     */
    public function voucherOffers(): array
    {
        return commerce_feature('vouchers') && $this->cart !== null ? app(VoucherOffers::class)->for($this) : [];
    }

    /**
     * What each applied code takes off (discounts and shipping discounts), by code.
     *
     * @return array<string, int>
     */
    public function voucherAmounts(): array
    {
        $amounts = array_fill_keys($this->state->appliedCodes, 0);
        foreach ($this->state->adjustments as $adjustment) {
            $code = $adjustment->source['code'] ?? null;
            if (is_string($code) && array_key_exists($code, $amounts)) {
                $amounts[$code] += $adjustment->amount;
            }
        }

        return $amounts;
    }

    /**
     * The most a line can hold (the per-order maximum, or the stock left once the other lines, sets'
     * components included, have theirs: LineStock), for the stepper's `max` and its disabled +; null when
     * nothing limits it.
     *
     * @param  array{item: CartItem, line: CalcLine}  $row
     */
    public function lineMax(array $row): ?int
    {
        $variant = $row['line']->variant;
        $limits = array_filter([$variant->maxOrderQuantity()], fn (?int $max) => $max !== null);
        // 0.6.90: less what every other line takes of the same stock, sets' components included (LineStock).
        $lines = [];
        foreach ($this->lines as $other) {
            $lines[(int) $other['item']->id] = [$other['line']->variant, $other['line']->quantity, $other['line']->meta];
        }
        $room = app(LineStock::class)->room($lines, (int) $row['item']->id);
        if ($room !== null) {
            $limits[] = $room;
        }
        if ($limits === []) {
            return null;
        }
        $limit = min($limits);
        $min = max(1, $variant->minOrderQuantity());
        $step = max(1, (int) $variant->qty_step);

        // Never below what the line already holds: the calculation has lowered it to what can be bought.
        return max($row['line']->quantity, $limit < $min ? $min : $min + intdiv($limit - $min, $step) * $step);
    }

    /**
     * 0.6.37: a line's bulk price, for the line's note: what its bulk price or pricing rule saves now
     * (against the regular unit price), and the next step of its quantity ladder that the cart can still
     * reach ("Add 2 more to pay Rp1.755.000 each"), counted as checkout counts it: the line, all the
     * product's lines (`any`: any of its options counts) or every line of the pricing rule. Null when
     * there is nothing to say, or the bulk-pricing pattern is off.
     *
     * @param  array{item: CartItem, line: CalcLine}  $row
     * @return array{saving: int, unit_saving: int, percent: float|null, next: array{count: int, price: int, percent: float|null, any: bool}|null}|null
     */
    public function lineTier(array $row): ?array
    {
        $line = $row['line'];
        if ($line->onRequest || ! Patterns::enabled('bulk-pricing') || ! app(Features::class)->active('pricing_rules')) {
            return null;
        }
        $base = $line->basePrice();
        $bulk = in_array($line->priceSource['type'], ['tier', 'price_rule'], true) && $line->unitPrice < $base;
        $unitSaving = $bulk ? $base - $line->unitPrice : 0;
        $ladder = app(TierLadder::class);
        $steps = $ladder->steps($line->product(), $line->variant, $this->state->ctx, $base, $base);
        $next = null;
        foreach (array_slice($steps, 1) as $step) {
            $counted = $this->countedFor($step, $line);
            if ($counted >= $step['min_qty'] || $step['price'] >= $line->unitPrice) {
                continue;
            }
            $more = $step['min_qty'] - $counted;
            if (! $this->canAdd($row, $step['basis'] ?? 'variant', $counted, $more)) {
                break;
            }
            $next = ['count' => $more, 'price' => $step['price'], 'percent' => TierLadder::percent($base, $step['price']),
                'any' => $step['basis'] !== 'variant' && $line->product()->variants->where('active', true)->count() > 1];
            break;
        }
        if ($unitSaving === 0 && $next === null) {
            return null;
        }

        return ['saving' => $unitSaving * $line->quantity, 'unit_saving' => $unitSaving, 'percent' => $bulk ? TierLadder::percent($base, $line->unitPrice) : null, 'next' => $next];
    }

    /**
     * @param  array{item: CartItem, line: CalcLine}  $row
     * @param  callable(int): array{amount: int, formatted: string}  $format
     * @return array<string, mixed>|null
     */
    protected function tierJson(array $row, callable $format, TaxDisplay $taxDisplay): ?array
    {
        $tier = $this->lineTier($row);
        if ($tier === null) {
            return null;
        }
        $line = $row['line'];

        return [
            'saving' => $format($taxDisplay->line($line, $tier['saving'])),
            'percent' => $tier['percent'],
            'next' => $tier['next'] === null ? null : [...$tier['next'], 'price' => $format($taxDisplay->line($line, $tier['next']['price']))],
        ];
    }

    /** @param  array{min_qty: int, max_qty: int|null, price: int, basis: string|null, rule: int|null}  $step */
    protected function countedFor(array $step, CalcLine $line): int
    {
        $lines = array_column($this->lines, 'line');

        return match ($step['basis']) {
            'product' => array_sum(array_map(fn (CalcLine $l) => $l->variant->product_id === $line->variant->product_id ? $l->quantity : 0, $lines)),
            'rule' => $this->countedForRule((int) $step['rule'], $lines),
            default => $line->quantity,
        };
    }

    /** @param  array<int, CalcLine>  $lines */
    protected function countedForRule(int $ruleId, array $lines): int
    {
        $matcher = app(RuleMatcher::class);
        $rule = $matcher->active($this->state->ctx)->firstWhere('id', $ruleId);

        return $rule === null ? 0 : array_sum(array_map(fn (CalcLine $l) => $matcher->targets($rule, $l->variant) ? $l->quantity : 0, $lines));
    }

    /**
     * Whether $more units can still go into the cart for a step: the line's own room for a step counted per
     * variant, the stock of the product's variants for one counted per product (a rule's mix is left to the
     * shopper).
     *
     * @param  array{item: CartItem, line: CalcLine}  $row
     */
    protected function canAdd(array $row, string $basis, int $counted, int $more): bool
    {
        if ($basis === 'variant') {
            $max = $this->lineMax($row);

            return $max === null || $row['line']->quantity + $more <= $max;
        }
        if ($basis === 'product') {
            $product = $row['line']->product();
            if ($product->isBundle()) {
                return true;
            }
            $room = 0;
            foreach ($product->variants->where('active', true) as $variant) {
                $available = app(Inventory::class)->available($variant);
                if ($available === PHP_INT_MAX) {
                    return true;
                }
                $room += max(0, $available);
            }

            return $counted + $more <= $room;
        }

        return true;
    }

    /**
     * What to say under one line: the answer to its last change ($feedback, or the session's) and the
     * calculation's notices about it (fewer left, a sale's limit, a new price).
     *
     * @param  array{item: CartItem, line: CalcLine}  $row
     * @return array<int, array{code: string, message: string, error: bool}>
     */
    public function lineMessages(array $row, ?LineFeedback $feedback = null): array
    {
        $id = (int) $row['item']->id;
        $feedback ??= LineFeedback::fromSession();
        $messages = $feedback !== null && $feedback->item === $id ? [['code' => $feedback->code, 'message' => $feedback->message, 'error' => $feedback->error]] : [];
        // 0.6.85: when the calculation lowered the line further (a set in the cart holds some of the same stock),
        // its "Only N left" is the current answer; the change's own "Only M left" / "updated" would contradict it.
        $reduced = array_filter($this->state->notices, fn (array $n) => ($n['line'] ?? null) === 'i'.$id && $n['code'] === 'quantity_reduced');
        if ($reduced !== [] && $messages !== [] && ! $messages[0]['error']) {
            $messages = [];
        }
        foreach ($this->state->notices as $notice) {
            if (($notice['line'] ?? null) === 'i'.$id && ! in_array($notice['message'], array_column($messages, 'message'), true)) {
                $messages[] = ['code' => $notice['code'], 'message' => $notice['message'], 'error' => false];
            }
        }

        return $messages;
    }

    /**
     * Notices about lines no longer listed (the product was unpublished or sold out), each naming the
     * product; they show above the lines.
     *
     * 0.6.129: a sold-out line may carry `action` (StockAlerts\CartRestock): "Notify me when it's back".
     *
     * @return array<int, array{code: string, message: string, action?: array<string, mixed>}>
     */
    public function removedLineNotices(): array
    {
        $items = $this->cart?->items->keyBy(fn (CartItem $i) => 'i'.$i->id) ?? collect();
        $notices = [];
        foreach ($this->state->notices as $notice) {
            if (! isset($notice['line']) || isset($this->state->lines[$notice['line']])) {
                continue;
            }
            // "This product is no longer available." names nothing: say which.
            $variant = $items->get($notice['line'])?->variant;
            $title = $variant !== null ? LineTitle::of($variant) : '';
            $row = ['code' => $notice['code'], 'message' => $title !== '' && ! str_contains($notice['message'], $title) ? $title.': '.$notice['message'] : $notice['message']];
            $action = $notice['code'] === 'out_of_stock' && $variant !== null ? app(CartRestock::class)->for($variant) : null;
            $notices[] = $action !== null ? $row + ['action' => $action + ['title' => $title]] : $row;
        }

        return $notices;
    }

    /**
     * Notices about the whole cart, for the top of the page: not about one line (they show on it) or a
     * code (the voucher block shows those).
     *
     * @return array<int, array{code: string, message: string}>
     */
    public function pageNotices(): array
    {
        return array_values(array_filter($this->state->notices, fn (array $n) => ! isset($n['line']) && ! isset($n['voucher']) && $n['code'] !== 'voucher_conditional'));
    }

    public function isEmpty(): bool
    {
        return $this->lines === [];
    }

    public function count(): int
    {
        return array_sum(array_map(fn (array $row) => $row['line']->quantity, $this->lines));
    }

    protected function title(?EntryTranslation $entry, CalcLine $line): string
    {
        return trim(($entry->title ?? $entry->draft_title ?? '').($line->variant->title !== '' ? ' ('.$line->variant->title.')' : ''));
    }

    /** @return array<string, mixed> */
    public function jsonSerialize(): array
    {
        return $this->toArray();
    }

    /**
     * The cart as JSON; with $lines, only the first lines are listed (the
     * drawer), while line_count and the totals stay those of the whole cart.
     *
     * @return array<string, mixed>
     */
    public function toArray(?int $lines = null): array
    {
        $money = app(MoneyFormatter::class);
        $format = fn (int $amount) => ['amount' => $amount, 'formatted' => $money->format($amount)];
        // A price on request isn't shown, nor sent: 0 with the words instead.
        $onRequest = ['amount' => 0, 'formatted' => __('commerce::storefront.cta.price_on_request')];
        $hideTotals = $this->state->onRequest();
        $rows = $lines === null ? $this->lines : array_slice($this->lines, 0, max(0, $lines));
        $images = $this->images($rows);
        $taxDisplay = app(TaxDisplay::class);
        // The line as the cart page shows it: before order discounts (vouchers are rows of the totals),
        // struck through from its regular price when the product itself costs less.
        $linePrice = fn (CalcLine $line) => $line->onRequest ? $onRequest : $format($taxDisplay->line($line, $line->subtotal));
        $regularLinePrice = fn (CalcLine $line) => ! $line->onRequest && $line->regularUnitPrice > $line->unitPrice
            ? $format($taxDisplay->line($line, $line->regularUnitPrice * $line->quantity)) : null;

        return [
            'count' => $this->count(),
            'line_count' => count($this->lines),
            'lines' => array_map(fn (array $row) => [
                'id' => $row['item']->id,
                'variant_id' => $row['line']->variant->id,
                'title' => $this->title($row['entry'], $row['line']),
                'product_title' => (string) ($row['entry']->title ?? $row['entry']->draft_title ?? ''),
                'variant_title' => LineSummary::variant($row['line']->variant->title),
                'details' => app(LineDetails::class)->for($row['line']->meta),
                // 0.6.108: the flash sale pricing the line (the sale badge), as emails and the order page name it.
                'sale' => LineSummary::sale($row['line']->priceSource),
                // A bundle's components as chosen (one set), else [].
                'components' => $this->components($row),
                'image' => $images[$row['item']->id] ?? null,
                'url' => $this->lineUrl($row),
                'line_price' => $linePrice($row['line']),
                'regular_line_price' => $regularLinePrice($row['line']),
                'sku' => $row['line']->variant->sku,
                'quantity' => $row['line']->quantity,
                'min_qty' => $row['line']->variant->minOrderQuantity(),
                'max_qty' => $row['line']->variant->maxOrderQuantity(),
                'qty_step' => $row['line']->variant->qty_step,
                'on_request' => $row['line']->onRequest,
                'unit_price' => $row['line']->onRequest ? $onRequest : $format($row['line']->unitPrice),
                'regular_unit_price' => ! $row['line']->onRequest && $row['line']->regularUnitPrice > $row['line']->unitPrice ? $format($row['line']->regularUnitPrice) : null,
                'price_source' => $row['line']->onRequest ? ['type' => 'on_request'] : $row['line']->priceSource,
                // 0.6.37: its bulk saving and the next quantity step (lineTier()), amounts as the line shows them.
                'tier' => $this->tierJson($row, $format, $taxDisplay),
                'subtotal' => $row['line']->onRequest ? $onRequest : $format($row['line']->subtotal),
                'discount' => $row['line']->onRequest ? $onRequest : $format($row['line']->discount()),
                'total' => $row['line']->onRequest ? $onRequest : $format($row['line']->net()),
            ], $rows),
            'codes' => $this->state->appliedCodes,
            'on_request' => $hideTotals,
            'adjustments' => $hideTotals ? [] : array_map(fn ($a) => ['type' => $a->type, 'label' => $a->label, 'amount' => $format($a->amount), 'code' => $a->source['code'] ?? null], array_values($this->state->adjustments)),
            'totals' => array_map(fn (int $amount) => $hideTotals ? $onRequest : $format($amount), $this->state->totals),
            'notices' => $this->state->notices,
            'free_shipping' => $this->freeShipping()?->toArray(),
        ];
    }

    /** @var array<int, EntryTranslation|null>|null entry id => the components' entries as shown */
    protected ?array $componentEntries = null;

    /**
     * What a bundle line holds per set, as the shopper chose it (empty for other lines):
     * quantity, product title, variant title and the component's page.
     *
     * @param  array{item: CartItem, line: CalcLine}  $row
     * @return list<array{quantity: int, title: string, variant_title: string|null, url: string|null}>
     */
    public function components(array $row): array
    {
        $parts = $row['line']->components();
        if ($parts === []) {
            return [];
        }
        if ($this->componentEntries === null) {
            // Every bundle line's components at once.
            $ids = [];
            foreach ($this->lines as $other) {
                foreach ($other['line']->components() as $part) {
                    $ids[] = (int) $part['variant']->product->entry_id;
                }
            }
            $this->componentEntries = Entry::query()->with('translations', 'collection')->whereIn('id', array_values(array_unique($ids)))->get()
                ->mapWithKeys(fn (Entry $e) => [(int) $e->id => LiveEntries::translation($e)])->all();
        }
        $out = [];
        foreach ($parts as $part) {
            $entry = $this->componentEntries[(int) $part['variant']->product->entry_id] ?? null;
            $out[] = [
                'quantity' => $part['quantity'],
                'title' => (string) ($entry->title ?? $part['variant']->sku ?? ''),
                'variant_title' => $part['variant']->title !== '' ? $part['variant']->title : null,
                'url' => $entry?->url(),
            ];
        }

        return $out;
    }

    /**
     * The product page with the line's variant chosen.
     *
     * @param  array{item: CartItem, line: CalcLine, product: ?ProductView, entry: ?EntryTranslation}  $row
     */
    public function lineUrl(array $row): ?string
    {
        $url = $row['entry']?->url();
        $variant = $row['line']->variant;
        if ($url !== null && ($choices = Bundles::fromMeta($row['line']->meta)) !== null) {
            // A bundle opens with the components chosen for it.
            return $url.(str_contains($url, '?') ? '&' : '?').http_build_query([Bundles::META => $choices]);
        }
        if ($url === null || ! ($row['product']?->isVariable() ?? false) || $variant->uid === '') {
            return $url;
        }

        return $url.(str_contains($url, '?') ? '&' : '?').'variant='.rawurlencode($variant->uid);
    }

    /**
     * Thumbnails of lines: the variant's photo, else the product's first.
     *
     * @param  array<int, array{item: CartItem, line: CalcLine, product: ?ProductView, entry: ?EntryTranslation}>  $rows
     * @return array<int, string> cart item id => url
     */
    public function images(array $rows): array
    {
        $ids = array_values(array_unique(array_filter(array_map(fn (array $row) => $row['line']->variant->image_asset_id, $rows))));
        $variantImages = $ids === [] ? collect() : Media::query()->whereKey($ids)->get()->filter->isImage()->keyBy('id');
        $urls = [];
        foreach ($rows as $row) {
            $gallery = $row['entry'] !== null ? (commerce_values($row['entry'])['gallery'] ?? []) : [];
            $image = $variantImages->get($row['line']->variant->image_asset_id)
                ?? collect(is_iterable($gallery) ? $gallery : [])->first(fn (mixed $media): bool => $media instanceof Media && $media->isImage());
            if ($image instanceof Media) {
                $urls[(int) $row['item']->id] = $image->url('thumb');
            }
        }

        return $urls;
    }
}
