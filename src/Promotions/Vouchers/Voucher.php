<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\Vouchers;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * A discount code, or an automatic discount (no code).
 *
 * @property int $id
 * @property string|null $code
 * @property string $name
 * @property string|null $description
 * @property bool $automatic
 * @property string $type percent | fixed_cart | fixed_item | free_shipping | buy_x_get_y
 * @property int $value basis points for percent, else minor units
 * @property int|null $max_discount
 * @property array{buy_qty: int, get_qty: int, get_type: string, get_value: int}|null $bxgy
 * @property Carbon|null $starts_at
 * @property Carbon|null $ends_at
 * @property int|null $min_subtotal
 * @property int|null $max_subtotal
 * @property string $subtotal_basis eligible | cart
 * @property int|null $min_quantity
 * @property bool $exclude_sale_items
 * @property bool $exclude_bulk_priced lines priced by a quantity tier (CalcLine::bulkPriced()) aren't eligible
 * @property string $audience everyone | signed_in | roles | customers | first_order
 * @property array<int, string>|null $roles
 * @property array<int, string>|null $payment_methods
 * @property array<int, string>|null $shipping_methods
 * @property array<int, array{country: string, region_code?: string|null}>|null $destinations
 * @property int|null $usage_limit
 * @property int|null $usage_limit_per_customer
 * @property int $times_used
 * @property bool $combinable
 * @property bool $exclusive
 * @property int $priority
 * @property bool $active
 * @property bool $show_on_storefront listed to shoppers (StoreVouchers)
 * @property array<int, array{min_subtotal: int, value: int}>|null $tiers spend tiers: from a spend, this value instead of $value
 * @property bool $unique_codes only its single-use codes (VoucherCode) apply, not $code itself
 */
class Voucher extends Model
{
    use SoftDeletes;

    public const TYPES = ['percent', 'fixed_cart', 'fixed_item', 'free_shipping', 'buy_x_get_y'];

    public const AUDIENCES = ['everyone', 'signed_in', 'roles', 'customers', 'first_order'];

    /** Types that can have spend tiers. */
    public const TIERED_TYPES = ['percent', 'fixed_cart', 'fixed_item'];

    /** The single-use code that was entered when this voucher came from a batch (not saved). */
    public ?string $batchCode = null;

    protected $table = 'commerce_vouchers';

    protected $guarded = [];

    protected $casts = [
        'automatic' => 'boolean',
        'value' => 'integer',
        'max_discount' => 'integer',
        'bxgy' => 'array',
        'starts_at' => 'datetime',
        'ends_at' => 'datetime',
        'min_subtotal' => 'integer',
        'max_subtotal' => 'integer',
        'exclude_sale_items' => 'boolean',
        'exclude_bulk_priced' => 'boolean',
        'roles' => 'array',
        'payment_methods' => 'array',
        'shipping_methods' => 'array',
        'destinations' => 'array',
        'combinable' => 'boolean',
        'exclusive' => 'boolean',
        'active' => 'boolean',
        'show_on_storefront' => 'boolean',
        'tiers' => 'array',
        'unique_codes' => 'boolean',
    ];

    protected static function booted(): void
    {
        static::saving(function (Voucher $voucher): void {
            $voucher->code = $voucher->code === null || $voucher->code === '' ? null : mb_strtoupper(trim($voucher->code));
        });
        // What product pages list changes with any listed voucher (or one leaving the list).
        $changed = function (Voucher $voucher): void {
            if ($voucher->show_on_storefront || $voucher->getOriginal('show_on_storefront')) {
                StoreVouchers::flush();
            }
        };
        static::saved($changed);
        static::deleted($changed);
        static::restored($changed);
        // 0.6.50: a deleted voucher frees its code ("WELCOME10~12" stays with it), so the owner can make
        // a new WELCOME10; the unique code index counted deleted vouchers ("The code has already been taken."
        // for a voucher the list no longer shows). Orders keep the code they used (adjustments, redemptions).
        static::softDeleted(function (Voucher $voucher): void {
            if ($voucher->code !== null && ! str_contains($voucher->code, '~')) {
                $suffix = '~'.$voucher->id;
                $voucher->forceFill(['code' => mb_substr($voucher->code, 0, 64 - strlen($suffix)).$suffix])->saveQuietly();
            }
        });
        static::restoring(function (Voucher $voucher): void {
            $original = $voucher->code === null ? null : preg_replace('/~'.$voucher->id.'$/', '', $voucher->code);
            if ($original !== null && $original !== $voucher->code && ! static::query()->where('code', $original)->exists()) {
                $voucher->code = $original;
            }
        });
    }

    /** @return HasMany<VoucherTarget, $this> */
    public function targets(): HasMany
    {
        return $this->hasMany(VoucherTarget::class);
    }

    /** @return HasMany<VoucherCustomer, $this> */
    public function customers(): HasMany
    {
        return $this->hasMany(VoucherCustomer::class);
    }

    /** @return HasMany<VoucherRedemption, $this> */
    public function redemptions(): HasMany
    {
        return $this->hasMany(VoucherRedemption::class);
    }

    /** @return HasMany<VoucherCode, $this> */
    public function codes(): HasMany
    {
        return $this->hasMany(VoucherCode::class);
    }

    public function label(): string
    {
        return $this->batchCode ?? $this->code ?? $this->name;
    }

    /** The code the shopper entered: a batch's single-use code, or the voucher's own. */
    public function enteredCode(): ?string
    {
        return $this->batchCode ?? $this->code;
    }

    /**
     * Spend tiers, valid ones only, lowest spend first.
     *
     * @return array<int, array{min_subtotal: int, value: int}>
     */
    public static function normalTiers(mixed $tiers): array
    {
        $tiers = array_values(array_filter(array_map(
            fn ($tier) => is_array($tier) && (int) ($tier['min_subtotal'] ?? 0) > 0 && (int) ($tier['value'] ?? 0) > 0
                ? ['min_subtotal' => (int) $tier['min_subtotal'], 'value' => (int) $tier['value']] : null,
            is_array($tiers) ? $tiers : [],
        )));
        usort($tiers, fn (array $a, array $b) => $a['min_subtotal'] <=> $b['min_subtotal']);

        return $tiers;
    }

    /** The value of the highest tier the spend reaches (null without tiers or below them: the voucher's own value). */
    public static function tierValue(Voucher $voucher, int $spend): ?int
    {
        if (! in_array($voucher->type, self::TIERED_TYPES, true)) {
            return null;
        }
        $value = null;
        foreach (self::normalTiers($voucher->tiers) as $tier) {
            if ($spend >= $tier['min_subtotal']) {
                $value = $tier['value'];
            }
        }

        return $value;
    }

    /**
     * The next tier above the spend, for "spend :amount more to save …" (null at the top or without tiers).
     *
     * @return array{min_subtotal: int, value: int}|null
     */
    public function nextTier(int $spend): ?array
    {
        if (! in_array($this->type, self::TIERED_TYPES, true)) {
            return null;
        }
        foreach (self::normalTiers($this->tiers) as $tier) {
            if ($spend < $tier['min_subtotal']) {
                return $tier;
            }
        }

        return null;
    }
}
