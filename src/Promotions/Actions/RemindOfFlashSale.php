<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\Actions;

use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Promotions\FlashSales\FlashSale;
use Sunrice\Commerce\Promotions\FlashSales\FlashSaleReminder;

/**
 * "Remind me" (0.6.37): email this address once when the sale starts.
 * Only for an active sale announced before it starts (show_teaser) that
 * hasn't started; asking twice keeps one reminder. Nothing else is sent to
 * the address and it joins no list (no marketing consent is involved).
 */
class RemindOfFlashSale
{
    /** @throws ValidationException */
    public function handle(FlashSale $sale, string $email, ?Customer $customer = null): FlashSaleReminder
    {
        if (! $sale->active || ! $sale->show_teaser || ! $sale->starts_at->isFuture()) {
            throw ValidationException::withMessages(['email' => __('commerce::storefront.flash.remind.started')]);
        }

        $keys = ['flash_sale_id' => $sale->id, 'email' => mb_strtolower(trim($email))];
        $values = ['customer_id' => $customer?->id, 'locale' => app()->getLocale(), 'notified_at' => null];
        try {
            // In a transaction (a savepoint when one is open), so PostgreSQL can go on after the violation.
            return DB::transaction(fn () => FlashSaleReminder::query()->updateOrCreate($keys, $values));
        } catch (UniqueConstraintViolationException) {
            // The same address asked twice at once: the other request made the row.
            return FlashSaleReminder::query()->updateOrCreate($keys, $values);
        }
    }
}
