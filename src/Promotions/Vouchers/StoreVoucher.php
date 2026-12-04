<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\Vouchers;

use Carbon\CarbonImmutable;
use Sunrice\Commerce\Support\MoneyFormatter;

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
            checkoutConditions: (bool) $row['checkout_conditions'], targets: (array) $row['targets'],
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
        return $this->minSubtotal !== null && $this->minSubtotal > 0
            ? __('commerce::storefront.vouchers.min_spend', ['amount' => app(MoneyFormatter::class)->compact($this->minSubtotal, roundUp: true)])
            : null;
    }

    /** The whole badge text, for labels and screen readers. */
    public function text(): string
    {
        return trim($this->label().' '.($this->minimum() ?? ''));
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
        if ($this->minSubtotal !== null && $this->minSubtotal > 0) {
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
        if ($this->usageLimitPerCustomer !== null) {
            $lines[] = trans_choice($key.'per_customer', $this->usageLimitPerCustomer, ['count' => $this->usageLimitPerCustomer]);
        }
        if ($this->checkoutConditions) {
            $lines[] = __($key.'checkout_conditions');
        }

        return $lines;
    }

    /** "Valid until 31 Dec 2026", or null when it doesn't end. */
    public function expiry(): ?string
    {
        return $this->endsAt === null ? null : __('commerce::storefront.vouchers.valid_until', [
            'date' => $this->endsAt->locale(app()->getLocale())->isoFormat('D MMM YYYY, HH:mm'),
        ]);
    }
}
