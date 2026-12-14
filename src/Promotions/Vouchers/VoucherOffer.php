<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\Vouchers;

/**
 * A store voucher as the cart's and checkout's voucher list shows it (VoucherOffers): whether it is
 * applied, can be applied (and what it would save), or why not.
 */
final class VoucherOffer
{
    public const APPLIED = 'applied';

    public const AVAILABLE = 'available';

    public const UNAVAILABLE = 'unavailable';

    /**
     * @param  string  $status  applied | available | unavailable
     * @param  int  $saving  what applying it takes off on top of the cart's current discounts (0 when unknown yet, e.g. shipping)
     * @param  string|null  $reason  why it doesn't apply (\"Spend at least … (… more).\") or a condition checked later
     * @param  string|null  $missing  0.6.99: the spend still missing when that is why it doesn't apply ("Rp450.000"), for "Add … more"
     * @param  array<int, string>  $replaces  0.6.142: the entered codes its Use takes off, as it can't be combined with them
     */
    public function __construct(
        public readonly StoreVoucher $voucher,
        public readonly string $status,
        public readonly int $saving = 0,
        public readonly ?string $reason = null,
        public bool $best = false,
        public readonly ?string $missing = null,
        public readonly array $replaces = [],
    ) {}

    public function applied(): bool
    {
        return $this->status === self::APPLIED;
    }

    public function available(): bool
    {
        return $this->status === self::AVAILABLE;
    }
}
