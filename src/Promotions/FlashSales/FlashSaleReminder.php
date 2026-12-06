<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\FlashSales;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * "Remind me" (0.6.38): one address waiting for a flash sale announced
 * before it starts, emailed once when it starts (SendFlashSaleReminders).
 *
 * @property int $id
 * @property int $flash_sale_id
 * @property string $email
 * @property int|null $customer_id
 * @property string|null $locale
 * @property Carbon|null $notified_at
 * @property Carbon|null $created_at
 * @property-read FlashSale $sale
 */
class FlashSaleReminder extends Model
{
    protected $table = 'commerce_flash_sale_reminders';

    protected $guarded = [];

    protected $casts = ['notified_at' => 'datetime'];

    /** @return BelongsTo<FlashSale, $this> */
    public function sale(): BelongsTo
    {
        return $this->belongsTo(FlashSale::class, 'flash_sale_id');
    }
}
