<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Orders;

use Illuminate\Http\Request;
use Sunrice\Commerce\Orders\Models\Order;

/**
 * Who may open an order's pages (/order/{key}, its pay page, invoice,
 * payment confirmation): the account it belongs to, signed in. The key in
 * the address names the order; it never opens it by itself. Staff may
 * also look at the order and quote pages and the invoice, read-only
 * (view(), StaffPreview); every other order page and every action stays
 * the account's (find()).
 */
final class OrderAccess
{
    public function allows(Request $request, Order $order): bool
    {
        $user = commerce_customer();

        return $user !== null && $order->user_id !== null && (int) $user->getAuthIdentifier() === (int) $order->user_id;
    }

    /** The order with this key, for its account; "not found" for anyone else. */
    public function find(Request $request, string $key): Order
    {
        $order = $this->byKey($key);
        abort_unless($order !== null && $this->allows($request, $order), 404);

        return $order;
    }

    /**
     * The order with this key to look at (GET): for its account, or for
     * staff previewing it (previewing() then says so). "Not found" for
     * anyone else.
     */
    public function view(Request $request, string $key): Order
    {
        $order = $this->byKey($key);
        abort_if($order === null, 404);
        if ($this->allows($request, $order)) {
            $request->attributes->set(StaffPreview::ATTRIBUTE, false);

            return $order;
        }
        abort_unless(app(StaffPreview::class)->allows($request, $order), 404);

        return $order;
    }

    /** Whether this request is a staff preview of the order (after view()). */
    public function previewing(Request $request): bool
    {
        return $request->attributes->get(StaffPreview::ATTRIBUTE) === true;
    }

    protected function byKey(string $key): ?Order
    {
        if (strlen($key) !== 40) {
            return null;
        }

        return Order::query()->where('order_key', $key)->first();
    }
}
