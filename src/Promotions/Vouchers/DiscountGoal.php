<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\Vouchers;

use Sunrice\Commerce\Support\MoneyFormatter;

/**
 * How far a cart is from a discount's next step (DiscountProgress): an automatic discount's minimum
 * spend, or the next spend tier of an automatic discount or an applied code ("Spend Rp2.500.000 more
 * to save 10%"); qualified once the top tier is reached ("You're saving 10%").
 */
final class DiscountGoal
{
    /**
     * @param  string  $discount  what the step gives, in words ("10% off", "Rp500.000 off")
     * @param  string|null  $current  what the cart gets now, in words, below the step (a lower tier), or null
     */
    public function __construct(
        public readonly int $threshold,
        public readonly int $amount,
        public readonly string $discount,
        public readonly string $name,
        public readonly ?string $current = null,
        public readonly ?string $code = null,
    ) {}

    public function qualified(): bool
    {
        return $this->amount >= $this->threshold;
    }

    public function remaining(): int
    {
        return max(0, $this->threshold - $this->amount);
    }

    /** 0–100, rounded down so the bar fills only once the step is reached. */
    public function percent(): int
    {
        if ($this->threshold <= 0 || $this->qualified()) {
            return 100;
        }

        return min(99, max(0, intdiv($this->amount * 100, $this->threshold)));
    }

    public function message(): string
    {
        $key = 'commerce::storefront.discount_progress.'.match (true) {
            $this->qualified() => 'qualified',
            $this->current !== null => 'next',
            default => 'add',
        };

        return __($key, [
            'amount' => app(MoneyFormatter::class)->format($this->remaining()),
            'discount' => $this->discount,
            'current' => (string) $this->current,
            'name' => $this->name,
        ]);
    }

    /** @return array{qualified: bool, remaining: array{amount: int, formatted: string}, percent: int, discount: string, current: string|null, name: string, message: string} */
    public function toArray(): array
    {
        return [
            'qualified' => $this->qualified(),
            'remaining' => ['amount' => $this->remaining(), 'formatted' => app(MoneyFormatter::class)->format($this->remaining())],
            'percent' => $this->percent(),
            'discount' => $this->discount,
            'current' => $this->current,
            'name' => $this->name,
            'message' => $this->message(),
        ];
    }
}
