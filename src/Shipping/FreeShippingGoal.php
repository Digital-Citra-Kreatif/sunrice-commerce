<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Shipping;

use Sunrice\Commerce\Support\MoneyFormatter;

/**
 * One way to ship free (FreeShippingProgress): the subtotal it starts at,
 * what counts towards it now, the places it's limited to (already named,
 * or null for anywhere), and the voucher code it needs when the shopper
 * hasn't entered it.
 */
final class FreeShippingGoal
{
    public function __construct(
        public readonly int $threshold,
        public readonly int $amount,
        public readonly ?string $regions = null,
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

    /** 0–100, rounded down so the bar fills only once the goal is met. */
    public function percent(): int
    {
        if ($this->threshold <= 0 || $this->qualified()) {
            return 100;
        }

        return min(99, max(0, intdiv($this->amount * 100, $this->threshold)));
    }

    /** The sentence the bar shows; :amount is the money left to add. */
    public function message(): string
    {
        $key = $this->qualified() ? 'qualified' : 'add';
        $key .= $this->regions !== null ? '_regions' : '';
        $key .= ! $this->qualified() && $this->code !== null ? '_code' : '';

        return __('commerce::storefront.free_shipping.'.$key, [
            'amount' => app(MoneyFormatter::class)->format($this->remaining()),
            'regions' => (string) $this->regions,
            'code' => (string) $this->code,
        ]);
    }

    /** @return array{qualified: bool, threshold: array{amount: int, formatted: string}, remaining: array{amount: int, formatted: string}, percent: int, regions: string|null, code: string|null, message: string} */
    public function toArray(): array
    {
        $money = app(MoneyFormatter::class);

        return [
            'qualified' => $this->qualified(),
            'threshold' => ['amount' => $this->threshold, 'formatted' => $money->format($this->threshold)],
            'remaining' => ['amount' => $this->remaining(), 'formatted' => $money->format($this->remaining())],
            'percent' => $this->percent(),
            'regions' => $this->regions,
            'code' => $this->code,
            'message' => $this->message(),
        ];
    }
}
