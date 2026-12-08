<?php

declare(strict_types=1);

use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Sunrice\Account\Events\SignedIn;
use Sunrice\Admin\Panel;
use Sunrice\Commerce\Cart\Models\Cart;
use Sunrice\Commerce\Customers\Models\Address;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Loyalty\Wallet;
use Sunrice\Commerce\Wishlist\Wishlist;
use Workbench\App\Models\User;

/** A registered customer "Budi" with the Customer role. */
function pageCustomer(): array
{
    $user = User::query()->create(['name' => 'Budi', 'email' => 'budi@example.com', 'password' => 'x', 'email_verified_at' => now()]);
    $user->assignRole(Role::findOrCreate('Customer', 'web'));

    return [$user, Customer::forUser($user)];
}

it('never offers or gives an admin role from a customer\'s page, even to a super admin', function () {
    $admin = actingAsSuperAdmin();
    [$user, $customer] = pageCustomer();
    Role::findOrCreate('Trade', 'web');
    Role::findOrCreate('Editor', 'web')->givePermissionTo(Permission::findOrCreate(Panel::ACCESS, 'web'));

    // The super admin role has no permission of its own (a Gate::before lets it through), so it must be named.
    $this->get("/admin/commerce/customers/{$customer->id}")->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
        ->component('Commerce/Customers/Show', false)
        ->where('roleOptions', ['Customer', 'Trade']));

    foreach (['super-admin', 'Editor'] as $role) {
        $this->put("/admin/commerce/customers/{$customer->id}", ['name' => 'Budi S', 'roles' => ['Customer', $role]])
            ->assertSessionHasErrors('roles.1');
        expect($user->fresh()->hasRole($role))->toBeFalse();
    }
    // Refused as a whole: nothing else was saved with it.
    expect($customer->fresh()->name)->toBe('Budi');

    $this->put("/admin/commerce/customers/{$customer->id}", ['roles' => ['Customer', 'Trade']])->assertSessionHasNoErrors();
    expect($user->fresh()->getRoleNames()->sort()->values()->all())->toBe(['Customer', 'Trade'])
        ->and($admin->fresh()->hasRole('super-admin'))->toBeTrue();
});

it('shows an admin role a customer already has without letting this page change it', function () {
    actingAsSuperAdmin();
    [$user, $customer] = pageCustomer();
    // Odd, but possible: a permission-less role named as a staff role in Account's settings is still a staff role.
    $user->assignRole(Role::findOrCreate('super-admin', 'web'));

    $this->get("/admin/commerce/customers/{$customer->id}")->assertInertia(fn (AssertableInertia $page) => $page
        ->where('account.other_roles', ['super-admin'])
        ->where('roleOptions', fn ($options) => ! collect($options)->contains('super-admin')));
});

it('gives the page its stats, latest orders, addresses, points, cart, wishlist and account facts', function () {
    $staff = actingAsSuperAdmin();
    app(ToggleFeature::class)->handle('loyalty', true);
    $mug = checkoutStore();
    [$user, $customer] = pageCustomer();
    $customer->forceFill(['orders_count' => 12, 'total_spent' => 1_200_000, 'last_order_at' => now()])->save();
    foreach (range(1, 12) as $i) {
        makeOrder(['customer_id' => $customer->id, 'placed_at' => now()->subDays(12 - $i), 'number' => "ORD-B-{$i}"]);
    }
    $other = makeOrder(['number' => 'ORD-OTHER']);
    Address::query()->create(['customer_id' => $customer->id, 'name' => 'Budi', 'line1' => 'Jl. A', 'country' => 'ID', 'default_shipping' => true, 'latitude' => '-6.2000000', 'longitude' => '106.8166667']);
    app(Wallet::class)->credit($customer, 5000, 'adjust', null, 'Welcome', $staff->id, now()->addDays(5));
    app(Wallet::class)->credit($customer, 2000, 'bonus', null, null, null, now()->addDays(90));
    $cart = Cart::query()->create(['token' => Str::random(40), 'customer_id' => $customer->id, 'status' => 'active', 'last_activity_at' => now()]);
    $cart->items()->create(['variant_id' => $mug->id, 'quantity' => 2, 'line_key' => (string) $mug->id]);
    $wishlist = Wishlist::query()->create(['customer_id' => $customer->id, 'share_token' => Str::random(40)]);
    $wishlist->items()->create(['product_id' => $mug->product_id, 'created_at' => now()]);
    event(new SignedIn($user, 'code'));

    $this->get("/admin/commerce/customers/{$customer->id}")->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
        ->where('stats.orders', 12)
        ->where('stats.average', fn ($v) => str_contains((string) $v, '100.000'))
        ->has('orders.rows', 10)
        ->where('orders.total', 12)
        ->where('orders.rows.0.number', 'ORD-B-12')
        ->where('orders.rows', fn ($rows) => ! collect($rows)->pluck('id')->contains($other->id) && collect($rows)->every(fn ($r) => isset($r['status_tone'], $r['payment'], $r['items'])))
        ->where('orders.url', 'commerce/orders?'.http_build_query(['filters' => ['customer' => $customer->id]]))
        ->where('customer.addresses.0.pin_url', fn ($url) => str_contains((string) $url, 'google.com/maps'))
        ->where('loyalty.balance', 7000)
        ->where('loyalty.expiring.points', 5000)
        ->has('loyalty.recent', 2)
        ->where('loyalty.recent.0.kind', 'Bonus')
        ->where('saved.cart.quantity', 2)
        ->where('saved.cart.lines.0.title', 'Mug')
        ->where('saved.wishlist.0.title', 'Mug')
        ->where('saved.wishlist_count', 1)
        ->where('account.email_verified', true)
        ->where('account.last_sign_in.method', 'code')
        ->where('account.code', true)
        ->where('collapsed', null));
});

it('leaves out orders and points for staff without those permissions', function () {
    app(ToggleFeature::class)->handle('loyalty', true);
    [, $customer] = pageCustomer();
    makeOrder(['customer_id' => $customer->id]);
    actingAsUserWith(['commerce.customers.view']);

    $this->get("/admin/commerce/customers/{$customer->id}")->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
        ->where('orders', null)->where('loyalty', null)->where('can.edit', false));
    $this->put("/admin/commerce/customers/{$customer->id}", ['roles' => ['Customer']])->assertForbidden();

    actingAsUserWith(['commerce.customers.view', 'commerce.orders.view', 'commerce.loyalty.manage'], 'both@example.com');
    $this->get("/admin/commerce/customers/{$customer->id}")->assertInertia(fn (AssertableInertia $page) => $page
        ->has('orders.rows', 1)->where('loyalty.balance', 0));
});

it('lists one customer\'s orders in Orders, with a filter that shows and clears', function () {
    actingAsSuperAdmin();
    [, $customer] = pageCustomer();
    $mine = makeOrder(['customer_id' => $customer->id]);
    makeOrder();

    $this->get("/admin/commerce/orders?filters[customer]={$customer->id}")->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
        ->where('rows.data', fn ($rows) => collect($rows)->pluck('id')->all() === [$mine->id])
        ->where('filters.0.key', 'customer')
        ->where('filters.0.options.0.label', 'Budi'));
    $this->get('/admin/commerce/orders')->assertInertia(fn (AssertableInertia $page) => $page
        ->has('rows.data', 2)->where('filters.0.key', 'type'));
});

it('remembers the last sign-in, not for anonymised customers', function () {
    [$user, $customer] = pageCustomer();
    event(new SignedIn($user, 'google'));
    expect($customer->fresh()->meta['last_sign_in']['method'] ?? null)->toBe('google');

    $customer->forceFill(['anonymized_at' => now(), 'meta' => null])->save();
    event(new SignedIn($user, 'password'));
    expect($customer->fresh()->meta)->toBeNull();
});
