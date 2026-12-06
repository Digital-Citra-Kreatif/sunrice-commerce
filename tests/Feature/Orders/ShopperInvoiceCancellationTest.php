<?php

declare(strict_types=1);

use Sunrice\Commerce\Http\Controllers\Storefront\OrderController;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\OrderStatus;
use Sunrice\Commerce\Orders\Timeline;
use Sunrice\Commerce\Settings\StoreSettings;

function invoiceAvailableFor(Order $order): bool
{
    $controller = app(OrderController::class);

    return (fn (Order $o): bool => $this->invoiceAvailable($o))->call($controller, $order);
}

it('offers the invoice of an unpaid open order by default', function () {
    expect(invoiceAvailableFor(makeOrder(['status' => 'pending', 'payment_status' => 'unpaid'])))->toBeTrue()
        ->and(invoiceAvailableFor(makeOrder(['status' => 'pending', 'payment_status' => 'awaiting_confirmation'])))->toBeTrue()
        ->and(invoiceAvailableFor(makeOrder(['status' => 'processing', 'payment_status' => 'paid'])))->toBeTrue();
});

it('offers no invoice for an order cancelled or failed before payment', function () {
    expect(invoiceAvailableFor(makeOrder(['status' => 'cancelled', 'payment_status' => 'unpaid'])))->toBeFalse()
        ->and(invoiceAvailableFor(makeOrder(['status' => 'failed', 'payment_status' => 'failed'])))->toBeFalse();
});

it('keeps the paid-only behaviour when the store turns it off', function () {
    app(StoreSettings::class)->saveSection('documents', ['customer_invoice_before_payment' => false]);

    expect(invoiceAvailableFor(makeOrder(['status' => 'pending', 'payment_status' => 'unpaid'])))->toBeFalse()
        ->and(invoiceAvailableFor(makeOrder(['status' => 'processing', 'payment_status' => 'paid'])))->toBeTrue();
});

it('says who cancelled the order', function (string $source, ?string $reason, string $payment, string $expected) {
    $order = makeOrder(['status' => 'cancelled', 'payment_status' => $payment]);
    app(Timeline::class)->record($order, 'status', 'x', ['from' => 'pending', 'to' => 'cancelled', 'reason' => $reason], new Actor($source));

    expect(OrderStatus::shopperCancellationText($order))->toStartWith($expected);
})->with([
    'customer' => ['customer', null, 'unpaid', 'Cancelled by you on'],
    // What Actor::customer() records when a shopper cancels from their order page.
    'shopper on the storefront' => ['storefront', 'Cancelled by the customer', 'unpaid', 'Cancelled by you on'],
    'store' => ['admin', 'internal note', 'paid', 'Cancelled by the store on'],
    'expired payment' => ['system', null, 'unpaid', 'Cancelled automatically on'],
]);

it('shows the customer reason but never a staff reason', function () {
    $mine = makeOrder(['status' => 'cancelled']);
    app(Timeline::class)->record($mine, 'status', 'x', ['to' => 'cancelled', 'reason' => 'Ordered the wrong size'], new Actor('customer'));
    $staff = makeOrder(['status' => 'cancelled', 'payment_status' => 'paid']);
    app(Timeline::class)->record($staff, 'status', 'x', ['to' => 'cancelled', 'reason' => 'Fraud check'], new Actor('admin'));

    expect(OrderStatus::shopperCancellationText($mine))->toContain('Reason: Ordered the wrong size')
        ->and(OrderStatus::shopperCancellationText($staff))->not->toContain('Fraud');
});

it('says the shopper cancelled an order they cancelled themselves', function () {
    $order = makeOrder(['status' => 'pending', 'payment_status' => 'unpaid']);
    app(Timeline::class)->record($order, 'status', 'x', ['from' => 'pending', 'to' => 'cancelled', 'reason' => __('commerce::orders.timeline.customer_cancelled')], Actor::customer());
    $order->forceFill(['status' => 'cancelled'])->save();

    expect(OrderStatus::shopperCancellationText($order))->toStartWith('Cancelled by you on')->not->toContain('Reason');
});

it('mentions the late payment for an automatic cancellation of an unpaid order', function () {
    $order = makeOrder(['status' => 'cancelled', 'payment_status' => 'unpaid']);
    app(Timeline::class)->record($order, 'status', 'x', ['to' => 'cancelled'], Actor::system());

    expect(OrderStatus::shopperCancellationText($order))->toContain("the payment wasn't received in time");
});

it('has no cancellation text for an open order', function () {
    expect(OrderStatus::shopperCancellationText(makeOrder()))->toBeNull();
});
