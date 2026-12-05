<?php

declare(strict_types=1);

use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\OrderStatus;

function shopperOrder(array $attributes): Order
{
    return (new Order)->forceFill($attributes + ['payment_method' => 'bank_transfer', 'payment_method_title' => 'Bank transfer (BCA or Mandiri)']);
}

it('shows awaiting confirmation as the status, and only the method under payment', function () {
    $order = shopperOrder(['status' => OrderStatus::PENDING, 'payment_status' => OrderStatus::AWAITING_CONFIRMATION]);

    expect(OrderStatus::shopperStatus($order))->toBe('awaiting_confirmation')
        ->and(OrderStatus::shopperLabel($order))->toBe('Awaiting confirmation')
        ->and(OrderStatus::shopperPayment($order))->toBe('Bank transfer (BCA or Mandiri)');
});

it('keeps pending payment for an unpaid order and names the method', function () {
    $order = shopperOrder(['status' => OrderStatus::PENDING, 'payment_status' => OrderStatus::UNPAID]);

    expect(OrderStatus::shopperLabel($order))->toBe('Pending payment')
        ->and(OrderStatus::shopperPayment($order))->toBe('Bank transfer (BCA or Mandiri)');
});

it('prefixes the payment state when it adds something', function () {
    $order = shopperOrder(['status' => OrderStatus::PROCESSING, 'payment_status' => OrderStatus::PAID]);

    expect(OrderStatus::shopperLabel($order))->toBe('Processing')
        ->and(OrderStatus::shopperPayment($order))->toBe('Paid · Bank transfer (BCA or Mandiri)');
});

it('falls back to the payment state without a method title', function () {
    $order = shopperOrder(['status' => OrderStatus::PENDING, 'payment_status' => OrderStatus::UNPAID, 'payment_method_title' => null]);

    expect(OrderStatus::shopperPayment($order))->toBe('Unpaid');
});
