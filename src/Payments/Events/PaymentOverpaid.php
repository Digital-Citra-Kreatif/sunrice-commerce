<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Payments\Events;

use Illuminate\Foundation\Events\Dispatchable;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Payments\Models\Payment;
use Sunrice\Commerce\Payments\PaymentResult;

/**
 * A second or late payment succeeded after the order was already paid (or refunded).
 * Staff review and refund the excess instead of re-dispatching OrderPaid.
 */
class PaymentOverpaid
{
    use Dispatchable;

    public function __construct(public Payment $payment, public PaymentResult $result, public Order $order) {}
}
