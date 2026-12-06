<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\Vouchers;

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Sunrice\Cms\Models\Term;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Catalog\ProductView;
use Sunrice\Commerce\Pricing\PricingContext;
use Sunrice\Commerce\Promotions\TargetMatcher;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Storefront\PageCache;

/**
 * The vouchers shoppers see on product pages and cards (<x-commerce::vouchers>):
 * those marked "Show on product pages" that are active, running, not used
 * up, for this visitor, and for the product.
 *
 * The listed vouchers (with their targets, categories expanded to their
 * subcategories) are cached as one entry, cleared whenever a listed
 * voucher changes or gets used up; each request reads it once. Entry terms
 * for category and brand targets are loaded for a whole page at once (the
 * product views register their entries), and the visitor's own checks
 * (customer lists, uses, earlier orders) run once per request, so a
 * listing costs the same queries whatever its size. Pages kept in the
 * full-page cache are the ones a guest sees, and are cleared with it.
 *
 *     app(StoreVouchers::class)->forProduct(commerce_product($entry));
 */
class StoreVouchers
{
    public const CACHE_KEY = 'commerce.store_vouchers';

    /** @var array<int, StoreVoucher>|null */
    protected ?array $listed = null;

    /** @var array<int, array<int, StoreVoucher>> product id => vouchers */
    protected array $memo = [];

    /** @var array<int, int> entry ids whose terms aren't loaded yet */
    protected array $pending = [];

    /** @var array{roles: array<int, string>, guest: bool, ordered: bool|null, customers: array<int, int>|null, used: array<int, int>|null}|null */
    protected ?array $visitor = null;

    protected ?PricingContext $ctx = null;

    public function __construct(protected TargetMatcher $matcher, protected VoucherUsage $usage, protected StoreSettings $settings) {}

    /** Whether product pages list vouchers (the vouchers module is on and Settings → Catalog → Store vouchers isn't off). */
    public function onProductPages(): bool
    {
        return commerce_feature('vouchers') && $this->placement() !== 'off';
    }

    /** Whether product cards list them too (off by default). */
    public function onCards(): bool
    {
        return commerce_feature('vouchers') && $this->placement() === 'product_and_cards';
    }

    /** Most badges a card shows before "+N". */
    public function cardLimit(): int
    {
        return max(1, (int) $this->settings->get('catalog.store_vouchers_card_limit', 2));
    }

    protected function placement(): string
    {
        return (string) ($this->settings->get('catalog.store_vouchers') ?: 'product');
    }

    /**
     * Product entries on the page, whose terms load together when a voucher
     * targets categories or brands (ProductViewFactory calls this).
     *
     * @param  array<int, int>  $entryIds
     */
    public function remember(array $entryIds): void
    {
        foreach ($entryIds as $id) {
            $this->pending[$id] = $id;
        }
    }

    /**
     * The vouchers the current visitor can use on this product, in the
     * order they apply (higher priority first).
     *
     * @return array<int, StoreVoucher>
     */
    public function forProduct(?ProductView $view): array
    {
        if ($view === null || ! commerce_feature('vouchers') || $view->price['hidden'] || $view->cta['type'] !== 'cart' || ! $view->purchasable) {
            return [];
        }

        return $this->memo[$view->product->id] ??= array_values(array_filter(
            $this->listed(),
            fn (StoreVoucher $voucher): bool => $this->forVisitor($voucher) && $this->forView($voucher, $view),
        ));
    }

    /**
     * The listed vouchers the current visitor can use, whatever the product (the cart's and
     * checkout's "Store vouchers" list).
     *
     * @return array<int, StoreVoucher>
     */
    public function forVisitorAnywhere(): array
    {
        return commerce_feature('vouchers') ? array_values(array_filter($this->listed(), fn (StoreVoucher $voucher): bool => $this->forVisitor($voucher))) : [];
    }

    /** @return array<int, StoreVoucher> the listed vouchers, before the visitor and product checks */
    public function listed(): array
    {
        return $this->listed ??= array_map(
            fn (array $row) => StoreVoucher::fromArray($row),
            Cache::remember(self::CACHE_KEY, 3600, fn (): array => $this->load()),
        );
    }

    /** Clear the cached list and the pages showing it (after the current transaction commits). */
    public static function flush(): void
    {
        DB::afterCommit(function (): void {
            Cache::forget(self::CACHE_KEY);
            app(self::class)->forgetRequest();
        });
        PageCache::forget('vouchers_changed');
    }

    /** Forget what this request has read. */
    public function forgetRequest(): void
    {
        $this->listed = null;
        $this->memo = [];
        $this->visitor = null;
        $this->ctx = null;
    }

    /** @return array<int, array<string, mixed>> */
    protected function load(): array
    {
        $vouchers = Voucher::query()->with('targets')
            ->where('show_on_storefront', true)->where('active', true)
            // A batch's own code is only its prefix: never list it.
            ->where('unique_codes', false)
            ->where(fn ($q) => $q->whereNull('ends_at')->orWhere('ends_at', '>', now()))
            ->orderByDesc('automatic')->orderByDesc('priority')->orderBy('id')
            ->get();
        $termIds = $vouchers->flatMap(fn (Voucher $v) => $v->targets->where('target_type', 'term')->pluck('target_id'))->map(fn ($id) => (int) $id)->unique()->values()->all();
        $expanded = [];
        if ($termIds !== []) {
            foreach (Term::query()->whereIn('id', $termIds)->get() as $term) {
                $expanded[(int) $term->id] = array_values(array_unique(array_map('intval', [$term->id, ...$term->descendantIds()])));
            }
        }

        return $vouchers->map(function (Voucher $v) use ($expanded): array {
            $targets = [];
            foreach ($v->targets->groupBy('mode') as $mode => $rows) {
                $ids = fn (string $type) => $rows->where('target_type', $type)->pluck('target_id')->map(fn ($id) => (int) $id)->values()->all();
                $targets[$mode] = [
                    'products' => $ids('product'),
                    'variants' => $ids('variant'),
                    'terms' => array_values(array_unique(array_merge(...array_map(fn (int $id) => $expanded[$id] ?? [$id], $ids('term')) ?: [[]]))),
                ];
            }

            return [
                'id' => $v->id, 'code' => $v->automatic ? null : $v->code, 'name' => $v->name, 'terms' => $v->description, 'automatic' => $v->automatic,
                'type' => $v->type, 'value' => $v->value, 'max_discount' => $v->max_discount, 'bxgy' => $v->bxgy,
                'tiers' => in_array($v->type, Voucher::TIERED_TYPES, true) ? Voucher::normalTiers($v->tiers) : [],
                'starts_at' => $v->starts_at?->toIso8601String(), 'ends_at' => $v->ends_at?->toIso8601String(),
                'min_subtotal' => $v->min_subtotal, 'min_quantity' => $v->min_quantity, 'exclude_sale_items' => $v->exclude_sale_items,
                'exclude_bulk_priced' => (bool) $v->exclude_bulk_priced,
                'audience' => $v->audience, 'roles' => array_values((array) $v->roles),
                'usage_limit' => $v->usage_limit, 'times_used' => $v->times_used, 'usage_limit_per_customer' => $v->usage_limit_per_customer,
                'checkout_conditions' => ! empty($v->payment_methods) || ! empty($v->shipping_methods) || ! empty($v->destinations),
                'targets' => $targets,
            ];
        })->all();
    }

    /** Active now, with uses left, and for this visitor (audience, own uses). */
    protected function forVisitor(StoreVoucher $voucher): bool
    {
        $ctx = $this->ctx ??= PricingContext::current();
        if (! $voucher->available($ctx->now ?? CarbonImmutable::now())) {
            return false;
        }
        $visitor = $this->visitor ??= ['roles' => $ctx->roles, 'guest' => $ctx->isGuest(), 'ordered' => null, 'customers' => null, 'used' => null];
        $allowed = match ($voucher->audience) {
            'everyone' => true,
            'signed_in' => ! $visitor['guest'],
            'roles' => ! $visitor['guest'] && array_intersect($voucher->roles, $visitor['roles']) !== [],
            'customers' => ! $visitor['guest'] && in_array($voucher->id, $this->customerVouchers(), true),
            'first_order' => ! $this->hasOrdered(),
            default => false,
        };
        if (! $allowed) {
            return false;
        }

        return $voucher->usageLimitPerCustomer === null || ($this->ownUses()[$voucher->id] ?? 0) < $voucher->usageLimitPerCustomer;
    }

    protected function hasOrdered(): bool
    {
        return $this->visitor['ordered'] ??= $this->usage->hasOrdered($this->ctx ?? PricingContext::current());
    }

    /** @return array<int, int> the listed "these customers" vouchers that name this customer */
    protected function customerVouchers(): array
    {
        if ($this->visitor['customers'] !== null) {
            return $this->visitor['customers'];
        }
        $ids = array_values(array_map(fn (StoreVoucher $v) => $v->id, array_filter($this->listed(), fn (StoreVoucher $v) => $v->audience === 'customers')));
        $ctx = $this->ctx ?? PricingContext::current();

        return $this->visitor['customers'] = $ids === [] ? [] : VoucherCustomer::query()->whereIn('voucher_id', $ids)
            ->where(fn ($q) => $q
                ->when($ctx->customerId() !== null, fn ($w) => $w->orWhere('customer_id', $ctx->customerId()))
                ->when($ctx->email !== null, fn ($w) => $w->orWhere('email', mb_strtolower((string) $ctx->email))))
            ->pluck('voucher_id')->map(fn ($id) => (int) $id)->unique()->values()->all();
    }

    /** @return array<int, int> voucher id => this customer's uses, for listed vouchers with a per-customer limit */
    protected function ownUses(): array
    {
        if ($this->visitor['used'] !== null) {
            return $this->visitor['used'];
        }
        $ctx = $this->ctx ?? PricingContext::current();
        $ids = array_values(array_map(fn (StoreVoucher $v) => $v->id, array_filter($this->listed(), fn (StoreVoucher $v) => $v->usageLimitPerCustomer !== null)));
        if ($ids === [] || ($ctx->customerId() === null && $ctx->email === null)) {
            return $this->visitor['used'] = [];
        }

        // Counted like VoucherUsage::byCustomer, for all of them at once.
        return $this->visitor['used'] = VoucherRedemption::query()->whereIn('voucher_id', $ids)->whereNull('released_at')
            ->where(fn ($q) => $q
                ->when($ctx->customerId() !== null, fn ($w) => $w->orWhere('customer_id', $ctx->customerId()))
                ->when($ctx->email !== null, fn ($w) => $w->orWhere('email', mb_strtolower((string) $ctx->email))))
            ->groupBy('voucher_id')->selectRaw('voucher_id, count(*) as uses')->pluck('uses', 'voucher_id')
            ->mapWithKeys(fn ($uses, $id) => [(int) $id => (int) $uses])->all();
    }

    /**
     * For this product: one of its active variants passes the voucher's
     * Only for and Except targets (as checkout checks each cart line), and
     * for Buy X get Y is among its buy or get targets, and with "Not for
     * items already on sale" isn't on sale itself (in a flash sale, or below
     * its compare-at price), as checkout leaves out such lines.
     */
    protected function forView(StoreVoucher $voucher, ProductView $view): bool
    {
        if ($voucher->excludeSaleItems && $view->flashSale !== null) {
            return false;
        }
        $include = $voucher->targets['include'] ?? null;
        $exclude = $voucher->targets['exclude'] ?? null;
        $buy = $voucher->type === 'buy_x_get_y' ? ($voucher->targets['buy'] ?? null) : null;
        $get = $voucher->type === 'buy_x_get_y' ? ($voucher->targets['get'] ?? null) : null;
        if ($include === null && $exclude === null && $buy === null && ! $voucher->excludeSaleItems) {
            return true;
        }
        $active = $view->product->variants->filter(fn ($v) => $v->active);
        $variants = $active->reject(fn (Variant $v) => $voucher->excludeSaleItems && $v->onSale())->map(fn ($v) => (int) $v->id)->values()->all();
        if ($variants === [] && $active->isNotEmpty()) {
            return false; // every variant is on sale
        }
        foreach ($variants ?: [0] as $variant) {
            if (($include === null || $this->matches($include, $view, $variant))
                && ($exclude === null || ! $this->matches($exclude, $view, $variant))
                && ($buy === null || $this->matches($buy, $view, $variant) || ($get !== null && $this->matches($get, $view, $variant)))) {
                return true;
            }
        }

        return false;
    }

    /**
     * Whether a variant of the product is among targets: the product, the
     * variant, or one of the product's terms.
     *
     * @param  array{products: array<int, int>, variants: array<int, int>, terms: array<int, int>}  $targets
     */
    protected function matches(array $targets, ProductView $view, int $variant): bool
    {
        $product = $view->product;
        if (in_array((int) $product->id, $targets['products'], true) || in_array($variant, $targets['variants'], true)) {
            return true;
        }
        if ($targets['terms'] === []) {
            return false;
        }
        if ($this->pending !== []) {
            $this->matcher->preload(array_values($this->pending));
            $this->pending = [];
        }

        return array_intersect($targets['terms'], $this->matcher->termsOf((int) $product->entry_id)) !== [];
    }
}
