<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Cart;

use RuntimeException;

/** A cart change the customer can't make; the message is for them. */
class CartException extends RuntimeException
{
    /** @param  array<string, mixed>  $details  e.g. ['available' => 3] from the catalog's answer */
    public function __construct(string $message, public readonly string $reason = 'invalid', public readonly array $details = [])
    {
        parent::__construct($message);
    }
}
