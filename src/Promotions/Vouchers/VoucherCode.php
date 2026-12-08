<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\Vouchers;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * One single-use code of a voucher's batch (Voucher::$unique_codes): the voucher's conditions and
 * discount, used by one order. Used when the order is placed, given back when it's cancelled.
 * Staff can switch one off (disabled_at): checkout refuses it until it's switched on again.
 *
 * @property int $id
 * @property int $voucher_id
 * @property string $code
 * @property int|null $order_id
 * @property Carbon|null $used_at
 * @property Carbon|null $disabled_at
 * @property Carbon|null $created_at
 */
class VoucherCode extends Model
{
    public const UPDATED_AT = null;

    protected $table = 'commerce_voucher_codes';

    protected $guarded = [];

    protected $casts = ['used_at' => 'datetime', 'disabled_at' => 'datetime', 'order_id' => 'integer', 'voucher_id' => 'integer'];

    /** @return BelongsTo<Voucher, $this> */
    public function voucher(): BelongsTo
    {
        return $this->belongsTo(Voucher::class)->withTrashed();
    }

    public function used(): bool
    {
        return $this->order_id !== null;
    }

    public function disabled(): bool
    {
        return $this->disabled_at !== null;
    }
}
