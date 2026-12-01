<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Storefront;

use Sunrice\Account\Facades\Account;

/** @internal Select the named Accounts portal when the store has configured it. */
final class StoreAccount
{
    public const CONFIG = 'sunrice-account.portals.store';

    public static function portal(): ?string
    {
        return is_array(config(self::CONFIG)) ? 'store' : null;
    }

    public static function middleware(): string
    {
        return self::portal() === null ? 'sunrice.account.auth' : 'sunrice.account.auth:store';
    }

    public static function registrationOpen(): bool
    {
        return self::portal() !== null
            && config(self::CONFIG.'.registrationForm', true) === true
            && Account::settings()->registration;
    }
}
