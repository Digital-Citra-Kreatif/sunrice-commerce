<?php

declare(strict_types=1);

use Sunrice\Admin\Actions\Users\DeleteUser;
use Sunrice\Admin\Resources\Tables\ActionFailed;
use Sunrice\Commerce\Customers\Models\Customer;
use Workbench\App\Models\User;

it('refuses to delete a user whose order is still open, and removes nothing', function (): void {
    $order = makeOrder(['email' => 'rina@example.com', 'customer_name' => 'Rina']);
    $user = actAsOwnerOf($order);

    expect(fn () => app(DeleteUser::class)->handle($user))->toThrow(ActionFailed::class, '1 open order');

    expect(User::query()->find($user->id))->not->toBeNull()
        ->and($order->fresh()->customer_name)->toBe('Rina')
        ->and(Customer::query()->where('user_id', $user->id)->exists())->toBeTrue();
});

it('unlinks the customer and orders of a deleted user, keeping them for the books and the same person', function () {
    $order = makeOrder(['email' => 'rina@example.com', 'customer_name' => 'Rina', 'status' => 'completed', 'payment_status' => 'paid', 'total' => 75000]);
    $user = actAsOwnerOf($order);
    $customer = Customer::query()->where('user_id', $user->id)->firstOrFail();

    app(DeleteUser::class)->handle($user);

    $order->refresh();
    $customer->refresh();
    expect(User::query()->find($user->id))->toBeNull()
        ->and($order->user_id)->toBeNull()
        ->and($order->customer_id)->toBe($customer->id)
        ->and($order->total)->toBe(75000)
        ->and($order->customer_name)->toBe('Rina')     // nothing erased: anonymizing is its own step
        ->and($customer->user_id)->toBeNull()
        ->and($customer->anonymized_at)->toBeNull();

    // A new account given the same id (SQLite reuses the highest one) starts with nothing.
    $next = User::query()->create(['id' => $user->id, 'name' => 'Someone else', 'email' => 'other@example.com', 'password' => 'secret-pass', 'email_verified_at' => now()]);
    expect(Customer::forUser($next)->id)->not->toBe($customer->id);
    // The same person, back with a verified account, gets their record (and orders) again.
    $back = User::query()->create(['name' => 'Rina', 'email' => 'rina@example.com', 'password' => 'secret-pass', 'email_verified_at' => now()]);
    expect(Customer::forUser($back)->id)->toBe($customer->id);
});

it('leaves the store alone for a user who never shopped', function (): void {
    $user = User::query()->create(['name' => 'Staff', 'email' => 'staff2@example.com', 'password' => 'secret-pass']);
    $order = makeOrder();

    app(DeleteUser::class)->handle($user);

    expect(User::query()->find($user->id))->toBeNull()
        ->and($order->fresh()->customer_name)->toBe('Buyer');
});
