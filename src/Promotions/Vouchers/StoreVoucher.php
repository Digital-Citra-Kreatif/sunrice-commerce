<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\Vouchers;

use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Sunrice\Commerce\Support\MoneyFormatter;
use Sunrice\Commerce\Support\StoreTime;

/**
 * A voucher as product pages and cards list it (StoreVouchers): what its
 * badge says and the details its popup shows. Built from the cached rows,
 * so reading it costs no queries.
 */
final class StoreVoucher
{
    /**
     * @param  array{buy_qty: int, get_qty: int, get_type: string, get_value: int}|null  $bxgy
     * @param  array<string, array{products: array<int, int>, variants: array<int, int>, terms: array<int, int>}>  $targets  by mode (include, exclude, buy, get); terms with their descendants
     * @param  array<int, string>  $roles
     * @param  array<int, array{min_subtotal: int, value: int}>  $tiers  spend tiers, lowest first
     */
    public function __construct(
        public readonly int $id,
        public readonly ?string $code,
        public readonly string $name,
        public readonly ?string $terms,
        public readonly bool $automatic,
        public readonly string $type,
        public readonly int $value,
        public readonly ?int $maxDiscount,
        public readonly ?array $bxgy,
        public readonly ?CarbonImmutable $startsAt,
        public readonly ?CarbonImmutable $endsAt,
        public readonly ?int $minSubtotal,
        public readonly ?int $minQuantity,
        public readonly bool $excludeSaleItems,
        public readonly string $audience,
        public readonly array $roles,
        public readonly ?int $usageLimit,
        public readonly int $timesUsed,
        public readonly ?int $usageLimitPerCustomer,
        public readonly bool $checkoutConditions,
        public readonly array $targets,
        public readonly array $tiers = [],
        public readonly bool $excludeBulkPriced = false,
    ) {}

    /** @param  array<string, mixed>  $row  a cached row (StoreVouchers::load) */
    public static function fromArray(array $row): self
    {
        $date = fn (?string $value): ?CarbonImmutable => $value === null ? null : CarbonImmutable::parse($value);

        return new self(
            id: (int) $row['id'], code: $row['code'], name: (string) $row['name'], terms: $row['terms'], automatic: (bool) $row['automatic'],
            type: (string) $row['type'], value: (int) $row['value'], maxDiscount: $row['max_discount'], bxgy: $row['bxgy'],
            startsAt: $date($row['starts_at']), endsAt: $date($row['ends_at']), minSubtotal: $row['min_subtotal'], minQuantity: $row['min_quantity'],
            excludeSaleItems: (bool) $row['exclude_sale_items'], audience: (string) $row['audience'], roles: (array) $row['roles'],
            usageLimit: $row['usage_limit'], timesUsed: (int) $row['times_used'], usageLimitPerCustomer: $row['usage_limit_per_customer'],
            checkoutConditions: (bool) $row['checkout_conditions'], targets: (array) $row['targets'], tiers: (array) ($row['tiers'] ?? []),
            excludeBulkPriced: (bool) ($row['exclude_bulk_priced'] ?? false),
        );
    }

    /** Running now, with uses left. */
    public function available(CarbonImmutable $now): bool
    {
        return ($this->startsAt === null || $this->startsAt <= $now)
            && ($this->endsAt === null || $this->endsAt > $now)
            && ($this->usageLimit === null || $this->timesUsed < $this->usageLimit);
    }

    /** The badge's discount ("Diskon Rp10RB", "10% off up to Rp50K", "Free shipping"). */
    public function label(): string
    {
        $money = app(MoneyFormatter::class);
        $percent = fn (int $basisPoints): string => rtrim(rtrim(number_format($basisPoints / 100, 2, '.', ''), '0'), '.');
        $key = 'commerce::storefront.vouchers.';

        if ($this->tiers !== []) {
            $top = $this->tiers[count($this->tiers) - 1]['value'];

            return $this->type === 'percent'
                ? __($key.'percent_off_tiered', ['percent' => $percent($top)])
                : __($key.($this->type === 'fixed_item' ? 'item_off_tiered' : 'amount_off_tiered'), ['amount' => $money->compact($top)]);
        }

        return match ($this->type) {
            'percent' => $this->maxDiscount !== null && $this->maxDiscount > 0
                ? __($key.'percent_off_cap', ['percent' => $percent($this->value), 'amount' => $money->compact($this->maxDiscount)])
                : __($key.'percent_off', ['percent' => $percent($this->value)]),
            'fixed_cart' => __($key.'amount_off', ['amount' => $money->compact($this->value)]),
            'fixed_item' => __($key.'item_off', ['amount' => $money->compact($this->value)]),
            'free_shipping' => $this->value > 0
                ? __($key.'free_shipping_cap', ['amount' => $money->compact($this->value)])
                : __($key.'free_shipping'),
            'buy_x_get_y' => ($this->bxgy['get_type'] ?? 'free') === 'free'
                ? __($key.'buy_x_get_y', ['buy' => $this->bxgy['buy_qty'] ?? 1, 'get' => $this->bxgy['get_qty'] ?? 1])
                : __($key.'buy_x_get_y_off', ['buy' => $this->bxgy['buy_qty'] ?? 1, 'get' => $this->bxgy['get_qty'] ?? 1]),
            default => $this->name,
        };
    }

    /** The badge's minimum spend ("Min. Rp100RB"), or null. */
    public function minimum(): ?string
    {
        $minimum = $this->minimumSpend();

        return $minimum !== null && $minimum > 0
            ? __('commerce::storefront.vouchers.min_spend', ['amount' => app(MoneyFormatter::class)->compact($minimum, roundUp: true)])
            : null;
    }

    /** The spend it starts at: its minimum spend, or its first tier's when higher. */
    public function minimumSpend(): ?int
    {
        $first = $this->tiers === [] ? null : $this->tiers[0]['min_subtotal'];

        return $this->minSubtotal === null ? $first : max($first ?? 0, $this->minSubtotal);
    }

    /** The whole badge text, for labels and screen readers. */
    public function text(): string
    {
        return trim($this->label().' '.($this->minimum() ?? ''));
    }

    /**
     * The product page's vouchers list (0.6.96): the key conditions and the end date as one short line
     * ("First order only · Max discount Rp1.000.000"), or null when there are none.
     */
    public function summary(): ?string
    {
        $money = app(MoneyFormatter::class);
        $key = 'commerce::storefront.vouchers.short.';
        $parts = [];
        foreach ($this->tiers as $tier) {
            $parts[] = rtrim((string) __('commerce::storefront.vouchers.tier', ['amount' => $money->format($tier['min_subtotal']),
                'discount' => $this->type === 'percent'
                    ? __('commerce::storefront.vouchers.percent_off', ['percent' => rtrim(rtrim(number_format($tier['value'] / 100, 2, '.', ''), '0'), '.')])
                    : __('commerce::storefront.vouchers.'.($this->type === 'fixed_item' ? 'item_off' : 'amount_off'), ['amount' => $money->format($tier['value'])])]), '.');
        }
        if ($this->tiers === [] && $this->minSubtotal !== null && $this->minSubtotal > 0) {
            $parts[] = __($key.'min_spend', ['amount' => $money->format($this->minSubtotal)]);
        }
        if ($this->audience === 'first_order') {
            $parts[] = __($key.'first_order');
        }
        if ($this->type === 'percent' && $this->maxDiscount !== null && $this->maxDiscount > 0) {
            $parts[] = __($key.'max_discount', ['amount' => $money->format($this->maxDiscount)]);
        }
        if ($this->minQuantity !== null && $this->minQuantity > 1) {
            $parts[] = __($key.'min_items', ['count' => $this->minQuantity]);
        }
        if (($this->targets['include'] ?? null) !== null || ($this->targets['buy'] ?? null) !== null) {
            $parts[] = __($key.'selected_products');
        }
        if ($this->excludeSaleItems) {
            $parts[] = __($key.'not_on_sale');
        }
        if ($this->excludeBulkPriced) {
            $parts[] = __($key.'not_on_bulk');
        }
        if ($this->usageLimitPerCustomer !== null) {
            $parts[] = trans_choice($key.'per_customer', $this->usageLimitPerCustomer, ['count' => $this->usageLimitPerCustomer]);
        }
        if ($this->checkoutConditions) {
            $parts[] = __($key.'checkout_conditions');
        }
        if (($expiry = $this->expiry()) !== null) {
            $parts[] = $expiry;
        }

        return $parts === [] ? null : implode(' · ', $parts);
    }

    /**
     * The popup's conditions, one sentence each.
     *
     * @return array<int, string>
     */
    public function conditions(): array
    {
        $money = app(MoneyFormatter::class);
        $key = 'commerce::storefront.vouchers.';
        $lines = [];
        $percent = fn (int $basisPoints): string => rtrim(rtrim(number_format($basisPoints / 100, 2, '.', ''), '0'), '.');
        foreach ($this->tiers as $tier) {
            $lines[] = __($key.'tier', ['amount' => $money->format($tier['min_subtotal']),
                'discount' => $this->type === 'percent' ? __($key.'percent_off', ['percent' => $percent($tier['value'])])
                    : __($key.($this->type === 'fixed_item' ? 'item_off' : 'amount_off'), ['amount' => $money->format($tier['value'])])]);
        }
        if ($this->tiers === [] && $this->minSubtotal !== null && $this->minSubtotal > 0) {
            $lines[] = __($key.'min_spend_full', ['amount' => $money->format($this->minSubtotal)]);
        }
        if ($this->type === 'percent' && $this->maxDiscount !== null && $this->maxDiscount > 0) {
            $lines[] = __($key.'max_discount', ['amount' => $money->format($this->maxDiscount)]);
        }
        if ($this->minQuantity !== null && $this->minQuantity > 1) {
            $lines[] = __($key.'min_items', ['count' => $this->minQuantity]);
        }
        if ($this->audience === 'first_order') {
            $lines[] = __($key.'first_order');
        }
        if (($this->targets['include'] ?? null) !== null || ($this->targets['buy'] ?? null) !== null) {
            $lines[] = __($key.'selected_products');
        }
        if ($this->excludeSaleItems) {
            $lines[] = __($key.'not_on_sale');
        }
        if ($this->excludeBulkPriced) {
            $lines[] = __($key.'not_on_bulk');
        }
        if ($this->usageLimitPerCustomer !== null) {
            $lines[] = trans_choice($key.'per_customer', $this->usageLimitPerCustomer, ['count' => $this->usageLimitPerCustomer]);
        }
        if ($this->checkoutConditions) {
            $lines[] = __($key.'checkout_conditions');
        }

        return $lines;
    }

    /** "Ends in 2 days" while it ends within a week (the urgency note), or null. */
    public function endsSoon(?CarbonImmutable $now = null): ?string
    {
        return self::endsIn($this->endsAt, $now);
    }

    /** "Ends in 5 hours" for an end within a week, or null. */
    public static function endsIn(?\DateTimeInterface $endsAt, ?\DateTimeInterface $now = null): ?string
    {
        if ($endsAt === null) {
            return null;
        }
        $end = CarbonImmutable::instance($endsAt);
        $now = $now === null ? CarbonImmutable::now() : CarbonImmutable::instance($now);
        if ($end <= $now || $end->diffInDays($now, true) >= 7) {
            return null;
        }

        return __('commerce::storefront.vouchers.ends_in', [
            'time' => $end->locale(app()->getLocale())->diffForHumans($now, ['syntax' => CarbonInterface::DIFF_ABSOLUTE, 'parts' => 1]),
        ]);
    }

    /** "Valid until 31 Dec 2026", or null when it doesn't end. */
    public function expiry(): ?string
    {
        return $this->endsAt === null ? null : __('commerce::storefront.vouchers.valid_until', [
            'date' => StoreTime::format($this->endsAt, 'j M Y, H:i'),
        ]);
    }
}
