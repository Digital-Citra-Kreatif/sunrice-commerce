<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Customers;

use Illuminate\Database\Eloquent\Model;
use Illuminate\View\View;
use Sunrice\Commerce\Customers\Models\Customer;

/**
 * Sunrice Account names an account made from an email alone (a sign-in code) after the email's first part
 * ("arisman.henry"). That is no name to show a shopper: on Account's profile page the name field starts empty (or
 * with the name typed at checkout), and the dashboard greets with the email. The account's stored name stays as it
 * is (Account's emails and the staff lists read it); the store's customer record keeps none (Customer::personName()).
 *
 * A view composer on `account::profile` and `account::dashboard`, so an app's or theme's copy of those views
 * (resources/views/vendor/account/…) gets the same `$user`.
 */
final class AccountNameView
{
    public const array VIEWS = ['account::profile', 'account::dashboard'];

    public function compose(View $view): void
    {
        $user = $view->getData()['user'] ?? null;
        if (! $user instanceof Model) {
            return;
        }
        $email = (string) $user->getAttribute('email');
        $name = $user->getAttribute('name');
        if (! is_string($name) || trim($name) === '' || Customer::personName($name, $email) !== null) {
            return;
        }

        $customer = Customer::query()->where('user_id', $user->getKey())->first();
        $shown = $customer?->realName() ?? ($view->name() === 'account::dashboard' ? $email : '');
        // A copy for the page only: nothing is saved to the account.
        $copy = clone $user;
        $copy->setAttribute('name', $shown);
        $view->with('user', $copy);
    }
}
