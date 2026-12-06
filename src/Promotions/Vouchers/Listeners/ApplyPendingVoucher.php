<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\Vouchers\Listeners;

use Illuminate\Support\Facades\Cookie;
use Sunrice\Commerce\Promotions\Vouchers\VoucherLinks;

/**
 * A code kept from a link (?voucher=CODE) applies once the bag can take it: after an item is added or
 * a quantity changes. The cart and checkout then show it as applied.
 */
class ApplyPendingVoucher
{
    // Octane: the event dispatcher builds listeners in the worker's long-lived container, so per-request
    // services (settings, features, the cart …) are looked up when the listener runs, never kept.

    public function handle(object $event): void
    {
        $code = app(VoucherLinks::class)->applyPending();
        if ($code !== null) {
            // Shown as a toast by commerce.js (after the add, or on the next page).
            Cookie::queue(VoucherLinks::notice(__('commerce::storefront.voucher_link.applied', ['code' => $code])));
        }
    }
}
