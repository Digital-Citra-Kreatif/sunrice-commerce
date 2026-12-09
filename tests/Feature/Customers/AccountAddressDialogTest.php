<?php

declare(strict_types=1);

use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Regions\RegionImporter;
use Workbench\App\Models\User;

/*
 * My Account → Addresses: Add address and Edit open the same popup as checkout's address
 * (account.address-dialog → partials.address-dialog) and save with fetch (JSON).
 */

beforeEach(function () {
    (new RegionImporter(__DIR__.'/../../Fixtures/regions'))->import(4);
    $this->user = User::query()->create(['name' => 'Ana', 'email' => 'ana@example.com', 'password' => 'secret-pass', 'email_verified_at' => now()]);
    $this->actingAs($this->user, 'account');
    $this->customer = Customer::forUser($this->user);
    $this->address = ['name' => 'Ana', 'phone' => '081234567890', 'country' => 'ID', 'province_code' => '32', 'city_code' => '32.73', 'district_code' => '32.73.01', 'line1' => 'Jl. Sarijadi 1'];
});

it('renders the shared address popup with the add form and a close button', function () {
    $html = $this->get('/account/addresses')->assertOk()->getContent();

    expect($html)
        ->toContain('data-commerce-address-book')
        ->toContain('id="account-address-dialog"')
        ->toContain('class="commerce-checkout-address-dialog commerce-address-dialog commerce-address-dialog--account"')
        ->toContain('data-commerce-close-address')
        ->toContain('data-commerce-address-list')
        ->toContain('data-commerce-field-error-template')
        ->toContain('data-commerce-address-form')
        ->toContain('data-commerce-address-open data-action="')
        ->toContain('data-title-edit="Ubah alamat"')
        ->toContain('Simpan alamat')
        // The page's own form section only shows for ?add=1 / ?edit=N.
        ->not->toContain('id="address-form"');
    expect(substr_count($html, 'data-commerce-address-form>'))->toBe(1);
});

it('gives Edit links the address values and the update url', function () {
    $this->post('/account/addresses', ['address' => [...$this->address, 'label' => 'Rumah']])->assertSessionHasNoErrors();
    $address = $this->customer->addresses()->firstOrFail();

    $this->get('/account/addresses')->assertOk()
        ->assertSee('data-address-id="'.$address->id.'"', false)
        ->assertSee('/account/addresses/'.$address->id.'" data-title="Ubah alamat"', false)
        ->assertSee('&quot;label&quot;:&quot;Rumah&quot;', false)
        ->assertSee('&quot;district_code&quot;:&quot;32.73.01&quot;', false)
        ->assertSee('&quot;default_shipping&quot;:true', false);
});

it('answers the popup with JSON: the list HTML on success', function () {
    $response = $this->postJson('/account/addresses', ['address' => [...$this->address, 'label' => 'Rumah']])
        ->assertOk()
        ->assertJsonPath('message', 'Alamat disimpan.')
        ->assertJsonPath('count', 1);
    $address = $this->customer->addresses()->firstOrFail();
    expect($response->json('id'))->toBe($address->id)
        ->and($response->json('html'))->toContain('commerce-address-cards')->toContain('Rumah')->toContain('Kota Bandung')
        ->toContain('data-address-id="'.$address->id.'"');

    $this->putJson('/account/addresses/'.$address->id, ['address' => [...$this->address, 'label' => 'Kantor', 'default_billing' => 1]])
        ->assertOk()
        ->assertJsonPath('id', $address->id)
        ->assertJsonPath('count', 1);
    expect($address->fresh()->label)->toBe('Kantor');
});

it('answers the popup with 422 field errors and saves nothing', function () {
    $this->postJson('/account/addresses', ['address' => ['label' => 'Rumah']])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['address.name', 'address.line1']);
    $this->postJson('/account/addresses', ['address' => [...$this->address, 'city_code' => '32.04']])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['address.district_code']);
    expect($this->customer->addresses()->count())->toBe(0);
});

it('cannot update another customer\'s address from the popup', function () {
    $other = Customer::forUser(User::query()->create(['name' => 'Budi', 'email' => 'budi@example.com', 'password' => 'secret-pass', 'email_verified_at' => now()]));
    $theirs = $other->addresses()->create([...$this->address, 'label' => 'Theirs']);

    $this->putJson('/account/addresses/'.$theirs->id, ['address' => $this->address])->assertNotFound();
});

it('keeps the no-JavaScript pages: redirects with a message, and the form for ?add and ?edit', function () {
    $this->from('/account/addresses?add=1')->post('/account/addresses', ['address' => ['label' => 'Rumah']])
        ->assertRedirect('/account/addresses?add=1')
        ->assertSessionHasErrors('address.name');
    $this->get('/account/addresses?add=1')->assertOk()
        ->assertSee('id="address-form"', false)
        ->assertSee('value="Rumah"', false);

    $this->post('/account/addresses', ['address' => $this->address])
        ->assertRedirect('/account/addresses')
        ->assertSessionHas('commerce.success', 'Alamat disimpan.');
    $address = $this->customer->addresses()->firstOrFail();

    $html = $this->get('/account/addresses?edit='.$address->id)->assertOk()->getContent();
    expect($html)->toContain('id="address-form"')
        ->toContain('name="_method" value="PUT" data-commerce-address-method >')
        // One form on the page: the dialog's body stays empty, the script moves the page's form in.
        ->and(substr_count($html, 'data-commerce-address-form>'))->toBe(1);
});

it('leaves the popup out when account_address_dialog is off', function () {
    config(['commerce.storefront.account_address_dialog' => false]);

    $this->get('/account/addresses')->assertOk()
        ->assertDontSee('account-address-dialog', false)
        ->assertDontSee('data-commerce-address-open', false)
        ->assertSee('?add=1#address-form', false);
});

it('gives checkout\'s address dialog the same shell with a close button', function () {
    $view = view('commerce::storefront.checkout.address-dialog')->render();

    expect($view)->toContain('id="checkout-address-dialog"')
        ->toContain('aria-labelledby="checkout-address-dialog-title"')
        ->toContain('data-commerce-close-address')
        ->toContain('data-commerce-apply-address')
        ->toContain('data-incomplete=')
        ->and(substr_count($view, 'data-commerce-close-address'))->toBe(1);
});

it('returns to the address book after a delete, not to the regions API the form called last', function () {
    $this->post('/account/addresses', ['address' => $this->address])->assertSessionHasNoErrors();
    $address = $this->customer->addresses()->firstOrFail();

    $this->from('/commerce/api/regions?parent=32')->delete('/account/addresses/'.$address->id)
        ->assertRedirect('/account/addresses')
        ->assertSessionHas('commerce.success');
});

it('asks with the store dialog before declining a quote or deleting an address, never the browser confirm', function () {
    $root = dirname(__DIR__, 3).'/resources/views/storefront';

    foreach (['order/confirmation', 'account/address-card'] as $view) {
        $source = file_get_contents("{$root}/{$view}.blade.php");
        expect($source)->not->toContain('confirm(')
            ->and($source)->toContain('data-commerce-confirm')
            ->and($source)->toContain('partials.confirm-dialog');
    }

    $dialog = file_get_contents("{$root}/partials/confirm-dialog.blade.php");
    expect($dialog)->toContain('<dialog')->toContain('data-commerce-confirm-cancel')->toContain('type="submit"');

    foreach (['en' => ['Decline this quote?', 'Decline quote', 'Delete this address?', 'Delete address'], 'id' => ['Tolak penawaran ini?', 'Tolak penawaran', 'Hapus alamat ini?', 'Hapus alamat']] as $locale => $lines) {
        app()->setLocale($locale);
        expect([__('commerce::checkout.quote.decline_confirm'), __('commerce::checkout.quote.decline_button'), __('commerce::account.addresses.delete_confirm'), __('commerce::account.addresses.delete_button')])->toBe($lines);
    }
});
