<?php

declare(strict_types=1);

use Spatie\Permission\Models\Role;
use Sunrice\Commerce\Admin\Fields\ChoicesField;
use Sunrice\Commerce\Admin\PickerOptions;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Shipping\Models\ShippingZone;
use Sunrice\Commerce\Webhooks\Actions\SaveWebhook;

/** The options a voucher form's field offers. */
function voucherFieldOptions(object $test, string $handle): array
{
    $options = null;
    $test->get('/admin/commerce/vouchers/create')->assertOk()->assertInertia(function ($page) use (&$options, $handle) {
        $options = collect($page->toArray()['props']['form']['fields'])->firstWhere('handle', $handle)['config']['options'] ?? null;

        return $page;
    });

    return $options;
}

beforeEach(function () {
    app(StoreSettings::class)->saveSection('payments', ['methods' => [
        'bank_transfer' => ['active' => true, 'title' => ['en' => 'Bank transfer (BCA or Mandiri)']],
        'cod' => ['active' => true, 'title' => ['en' => 'Cash on delivery']],
    ]]);
    app()->forgetScopedInstances();
});

it('names payment methods by the store\'s titles, without their codes', function () {
    actingAsSuperAdmin();

    $options = collect(voucherFieldOptions($this, 'payment_methods'))->keyBy('value');

    expect($options['cod'])->toBe(['value' => 'cod', 'label' => 'Cash on delivery'])
        ->and($options['bank_transfer'])->toBe(['value' => 'bank_transfer', 'label' => 'Bank transfer (BCA or Mandiri)'])
        ->and($options->pluck('label')->implode('|'))->not->toContain('(cod)')->not->toContain('(bank_transfer)');
});

it('shows a code as a hint only when two payment titles read the same', function () {
    app(StoreSettings::class)->saveSection('payments', ['methods' => [
        'bank_transfer' => ['active' => true, 'title' => ['en' => 'Pay later']],
        'cod' => ['active' => true, 'title' => ['en' => 'pay later']],
    ]]);
    app()->forgetScopedInstances();

    $options = collect(PickerOptions::paymentMethods())->keyBy('value');

    expect($options['bank_transfer'])->toBe(['value' => 'bank_transfer', 'label' => 'Pay later', 'hint' => 'bank_transfer'])
        ->and($options['cod'])->toBe(['value' => 'cod', 'label' => 'pay later', 'hint' => 'cod'])
        ->and(collect($options)->except(['bank_transfer', 'cod'])->every(fn ($o) => ! isset($o['hint'])))->toBeTrue();
});

it('names shipping kinds by the store\'s own methods, set-up ones first', function () {
    actingAsSuperAdmin();
    $zone = ShippingZone::query()->create(['name' => 'Java']);
    $zone->methods()->create(['type' => 'pickup', 'title' => ['en' => 'Store pickup'], 'active' => true, 'position' => 2]);
    $zone->methods()->create(['type' => 'flat', 'title' => ['en' => 'JNE Regular'], 'active' => true, 'position' => 0]);
    $zone->methods()->create(['type' => 'flat', 'title' => ['en' => 'J&T Express'], 'active' => true, 'position' => 1]);

    $options = voucherFieldOptions($this, 'shipping_methods');

    expect(array_slice($options, 0, 2))->toBe([
        ['value' => 'flat', 'label' => 'JNE Regular, J&T Express', 'hint' => 'Flat rate'],
        ['value' => 'pickup', 'label' => 'Store pickup', 'hint' => 'Local pickup'],
    ])
        ->and(collect($options)->firstWhere('value', 'free'))->toBe(['value' => 'free', 'label' => 'Free shipping', 'hint' => 'Not set up'])
        ->and(collect($options)->pluck('label')->implode('|'))->not->toContain('(pickup)')->not->toContain('(flat)');
});

it('lists only known payment and shipping methods (nothing typed in)', function () {
    actingAsSuperAdmin();

    $this->get('/admin/commerce/vouchers/create')->assertOk()->assertInertia(fn ($page) => $page
        ->where('form.fields', fn ($fields) => collect($fields)->whereIn('handle', ['payment_methods', 'shipping_methods'])
            ->every(fn ($f) => $f['config']['creatable'] === false)));
});

it('names places, roles and kinds without their codes', function () {
    Role::findOrCreate('shop-manager');
    Role::findOrCreate('trade_customer');
    Role::findOrCreate('VIP Club');

    $countries = collect(ChoicesField::options('countries'))->keyBy('value');
    $roles = collect(PickerOptions::roles())->keyBy('value');

    expect($countries['ID'])->toBe(['value' => 'ID', 'label' => 'Indonesia'])
        ->and($roles['shop-manager']['label'])->toBe('Shop manager')
        ->and($roles['trade_customer']['label'])->toBe('Trade customer')
        ->and($roles['VIP Club']['label'])->toBe('VIP Club')
        ->and(PickerOptions::words('zero_rated'))->toBe('Zero rated')
        ->and(PickerOptions::channel('storefront'))->toBe('Online store')
        ->and(PickerOptions::channel('mcp'))->toBe('AI assistant');
});

it('names roles in voucher, pricing rule and loyalty rule pickers', function () {
    actingAsSuperAdmin();
    app(ToggleFeature::class)->handle('loyalty', true);
    Role::findOrCreate('shop-manager');

    foreach (['/admin/commerce/vouchers/create', '/admin/commerce/pricing-rules/create', '/admin/commerce/loyalty/rules/create'] as $url) {
        $this->get($url)->assertOk()->assertInertia(fn ($page) => $page->where('form.fields', fn ($fields) => collect(collect($fields)->firstWhere('handle', 'roles')['config']['options'])
            ->contains(fn ($o) => $o['value'] === 'shop-manager' && $o['label'] === 'Shop manager')));
    }
});

it('keeps webhook event keys as a muted hint, not in the name', function () {
    $events = collect(collect(app(SaveWebhook::class)->fields())->firstWhere('handle', 'events')['config']['options']);

    expect($events->every(fn ($o) => ! str_contains($o['label'], '(') && $o['hint'] === $o['value']))->toBeTrue();
});
