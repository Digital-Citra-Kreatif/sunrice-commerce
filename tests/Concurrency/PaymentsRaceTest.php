<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Checkout\Actions\PlaceOrder;
use Sunrice\Commerce\Checkout\CheckoutData;
use Sunrice\Commerce\Orders\Models\Order;

/** An unpaid order of 2 mugs (test transfer), placed in this process. */
function raceOrder(): Order
{
    $cart = cartWith([[test()->mug, 2]]);
    $input = checkoutInput();

    return app(PlaceOrder::class)->handle($cart, CheckoutData::fromCart($cart)->merge($input), null)->order->fresh();
}

beforeEach(function () {
    $this->mug = checkoutStore(['initial_stock' => 20]);
});

it('records a payment gateway\'s repeated notification once', function () {
    $order = raceOrder();
    $payment = $order->payments()->sole();

    $results = $this->race(array_fill(0, 8, ['gatewayPaid', ['payment' => $payment->id, 'reference' => 'GW-1']]));

    $order->refresh();
    expect($this->unexpected($results, []))->toBe([])
        ->and(collect($results)->where('result', true))->toHaveCount(1)
        ->and($order->payment_status)->toBe('paid')
        ->and($order->paid_total)->toBe($order->total)
        ->and($order->payments()->where('status', 'paid')->count())->toBe(1)
        ->and(DB::table('commerce_order_events')->where('order_id', $order->id)->where('type', 'payment')->count())->toBe(1);
});

it('settles a cancel, an expiry and payments arriving together in one consistent state', function () {
    $order = raceOrder();
    $payment = $order->payments()->sole();

    $results = $this->race([
        ['cancel', ['order' => $order->id]], ['cancel', ['order' => $order->id]], ['expirePayment', ['payment' => $payment->id]],
        ['markPaid', ['order' => $order->id]], ['markPaid', ['order' => $order->id]], ['gatewayPaid', ['payment' => $payment->id]],
    ]);

    $order->refresh();
    $stock = (int) DB::table('commerce_stock_movements')->where('reference_id', $order->id)->sum('delta');
    expect($this->unexpected($results, ['InvalidTransition', 'DomainException']))->toBe([])
        ->and($order->payments()->where('status', 'paid')->count())->toBeLessThanOrEqual(1)
        ->and($order->paid_total)->toBeLessThanOrEqual($order->total)
        // Given back exactly once when cancelled, still taken otherwise.
        ->and($stock)->toBe($order->status === 'cancelled' ? 0 : -2)
        ->and($this->mug->fresh()->stock_quantity)->toBe(20 + $stock);
});

it('never refunds more than was paid, nor restocks twice', function () {
    $order = raceOrder();
    $this->race([['markPaid', ['order' => $order->id]]]);
    $order->refresh();

    $results = $this->race([
        ...array_fill(0, 3, ['refund', ['order' => $order->id, 'amount' => $order->paid_total, 'restock' => true]]),
        ...array_fill(0, 3, ['refund', ['order' => $order->id, 'amount' => intdiv($order->paid_total, 2)]]),
    ]);

    $order->refresh();
    expect($this->unexpected($results, ['ValidationException']))->toBe([])
        ->and($order->refunded_total)->toBeLessThanOrEqual($order->paid_total)
        ->and((int) DB::table('commerce_refunds')->where('order_id', $order->id)->sum('amount'))->toBeLessThanOrEqual($order->paid_total)
        ->and($this->mug->fresh()->stock_quantity)->toBeLessThanOrEqual(20);
});
