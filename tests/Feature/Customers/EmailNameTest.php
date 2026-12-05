<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Support\Facades\Notification;
use Sunrice\Account\Auth\Actions\CreateProvenAccount;
use Sunrice\Account\Events\SignedIn;
use Sunrice\Commerce\Customers\Listeners\SyncCustomerFromAccount;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Marketing\SmartTags;
use Workbench\App\Models\User;

// An account made from an email alone is named after the email's first part ("arisman.henry"): never a name to a shopper.
beforeEach(fn () => Notification::fake());

function nameField(string $html): ?string
{
    return HTMLDocument::createFromString($html, LIBXML_NOERROR)->querySelector('input[name="name"]')?->getAttribute('value');
}

it('gives the customer of an account made by sign-in code no name', function () {
    $user = app(CreateProvenAccount::class)->handle('Arisman.Henry@Gmail.com', null, 'id');

    expect($user->getAttribute('name'))->toBe('arisman.henry')
        ->and(Customer::query()->where('user_id', $user->getKey())->sole()->name)->toBeNull();

    // A name given at registration is kept.
    $named = app(CreateProvenAccount::class)->handle('sari@example.com', 'Sari Dewi', 'id');
    expect(Customer::query()->where('user_id', $named->getKey())->sole()->name)->toBe('Sari Dewi');
});

it('keeps a name typed at checkout when the account still has its email name, and takes a real profile name', function () {
    $user = User::query()->create(['name' => 'arisman.henry', 'email' => 'arisman.henry@gmail.com', 'password' => 'secret-pass', 'email_verified_at' => now()]);
    // A record from before this release, still named after the email: cleared on the next sync.
    $customer = Customer::query()->create(['user_id' => $user->id, 'email' => 'arisman.henry@gmail.com', 'name' => 'arisman.henry']);
    SyncCustomerFromAccount::sync($user);
    expect($customer->fresh()->name)->toBeNull();

    $customer->forceFill(['name' => 'Henry Arisman'])->save();
    event(new SignedIn($user, 'code'));
    expect($customer->fresh()->name)->toBe('Henry Arisman');

    $user->forceFill(['name' => 'Henry A.'])->save();
    SyncCustomerFromAccount::sync($user);
    expect($customer->fresh()->name)->toBe('Henry A.');
});

it('starts the profile name empty (or with the checkout name) and greets with the email', function () {
    $user = User::query()->create(['name' => 'arisman.henry', 'email' => 'arisman.henry@gmail.com', 'password' => 'secret-pass', 'email_verified_at' => now()]);
    $this->actingAs($user, 'account');
    $customer = Customer::forUser($user);

    expect(nameField((string) $this->get('/account/profile')->assertOk()->getContent()))->toBe('');
    $this->get('/account/overview')->assertOk()->assertSee('arisman.henry@gmail.com')->assertDontSee('arisman.henry.', false);

    $customer->forceFill(['name' => 'Henry Arisman'])->save();
    expect(nameField((string) $this->get('/account/profile')->getContent()))->toBe('Henry Arisman');

    // The account itself is untouched (its emails and staff lists read it), and a saved profile name is shown as is.
    expect($user->fresh()->getAttribute('name'))->toBe('arisman.henry');
    $this->put('/account/profile', ['name' => 'Henry Arisman', 'email' => 'arisman.henry@gmail.com'])->assertSessionHasNoErrors();
    expect(nameField((string) $this->get('/account/profile')->getContent()))->toBe('Henry Arisman')
        ->and($customer->fresh()->name)->toBe('Henry Arisman');
});

it('leaves a real account name on the profile page', function () {
    $user = User::query()->create(['name' => 'Rina', 'email' => 'rina@example.com', 'password' => 'secret-pass', 'email_verified_at' => now()]);
    $this->actingAs($user, 'account');

    expect(nameField((string) $this->get('/account/profile')->assertOk()->getContent()))->toBe('Rina');
});

it('clears the email names customer records already have', function () {
    $user = User::query()->create(['name' => 'budi', 'email' => 'budi@example.com', 'password' => 'secret-pass']);
    $other = User::query()->create(['name' => 'Ana', 'email' => 'ana@example.com', 'password' => 'secret-pass']);
    $email = Customer::query()->create(['user_id' => $user->id, 'email' => 'budi@example.com', 'name' => 'budi']);
    $real = Customer::query()->create(['user_id' => $other->id, 'email' => 'ana@example.com', 'name' => 'Ana Putri']);
    $guest = Customer::query()->create(['email' => 'tono@example.com', 'name' => 'tono']);

    (require __DIR__.'/../../../database/migrations/2026_12_06_000001_clear_email_names_from_commerce_customers.php')->up();

    expect([$email->fresh()->name, $real->fresh()->name, $guest->fresh()->name])->toBe([null, 'Ana Putri', 'tono']);
});

it('gives marketing emails no first name from the email', function () {
    $customer = Customer::query()->create(['email' => 'arisman.henry@gmail.com', 'name' => 'arisman.henry']);

    expect(app(SmartTags::class)->values($customer, $customer->email, 'id'))->toMatchArray(['first_name' => '', 'name' => '']);
});
