<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Marketing\Automations;

use Sunrice\Commerce\Customers\Models\Customer;

/**
 * A trigger whose reason to email can go away before the email is sent: the
 * cart was ordered, the customer ordered again, the item is no longer on
 * sale. Asked right before sending; false skips the email ("No longer
 * due"), so an automation stops as soon as the customer converts.
 */
interface ChecksStillDue
{
    /** @param  array<string, mixed>  $context  the Recipient's context (cart_id, order_id…) */
    public function stillDue(?Customer $customer, string $dedupeKey, array $context): bool;
}
