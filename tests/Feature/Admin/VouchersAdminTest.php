<?php

declare(strict_types=1);

use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;
use Workbench\App\Models\User;

it('creates and edits vouchers with conditions and targets', function () {
    actingAsSuperAdmin();
    $variant = Variant::factory()->create();
    User::query()->create(['name' => 'Ana', 'email' => 'ana@example.com', 'password' => 'x']);

    $this->get('/admin/commerce/vouchers/create')->assertOk();
    $this->post('/admin/commerce/vouchers', ['values' => [
        'name' => 'Gajian', 'code' => 'gajian25', 'active' => true, 'type' => 'percent', 'percent' => 25, 'max_discount' => 50000,
        'include' => [['type' => 'product', 'id' => $variant->product_id, 'label' => 'x']], 'min_subtotal' => 100000, 'subtotal_basis' => 'cart',
        'audience' => 'customers', 'emails' => "Ana@example.com\nnot-an-email\nbudi@example.com", 'payment_methods' => 'bank_transfer, qris',
        'usage_limit' => 100, 'usage_limit_per_customer' => 1, 'combinable' => false,
    ]])->assertSessionHasNoErrors()->assertRedirect();

    $voucher = Voucher::query()->firstOrFail();
    expect($voucher->code)->toBe('GAJIAN25')->and($voucher->value)->toBe(2500)->and($voucher->max_discount)->toBe(50000)
        ->and($voucher->payment_methods)->toBe(['bank_transfer', 'qris'])->and($voucher->combinable)->toBeFalse()
        ->and($voucher->targets->pluck('mode')->all())->toBe(['include'])
        ->and($voucher->customers->pluck('email')->all())->toBe(['ana@example.com', 'budi@example.com'])
        ->and($voucher->customers->first()->customer_id)->not->toBeNull();

    $this->get('/admin/commerce/vouchers')->assertOk()->assertSee('GAJIAN25');
    // Chosen from lists: shown as lists, saved from lists.
    $this->get("/admin/commerce/vouchers/{$voucher->id}/edit")->assertOk()->assertInertia(fn ($p) => $p
        ->where('form.values.payment_methods', ['bank_transfer', 'qris'])
        ->where('form.fields', fn ($fields) => collect($fields)->firstWhere('handle', 'shipping_methods')['type'] === 'commerce_choices'
            && collect(collect($fields)->firstWhere('handle', 'shipping_methods')['config']['options'])->contains('value', 'pickup')));
    $this->put("/admin/commerce/vouchers/{$voucher->id}", ['values' => ['name' => 'Gajian', 'code' => 'GAJIAN25', 'active' => true, 'type' => 'percent', 'percent' => 25,
        'audience' => 'everyone', 'shipping_methods' => ['flat', 'pickup'], 'payment_methods' => []]])->assertSessionHasNoErrors();
    expect($voucher->fresh()->shipping_methods)->toBe(['flat', 'pickup'])->and($voucher->fresh()->payment_methods)->toBeNull();
    $this->put("/admin/commerce/vouchers/{$voucher->id}", ['values' => ['name' => 'B2G1', 'code' => 'GAJIAN25', 'active' => true, 'type' => 'buy_x_get_y',
        'bxgy' => ['buy_qty' => 2, 'get_qty' => 1, 'get_type' => 'free'], 'audience' => 'everyone']])->assertSessionHasNoErrors();
    expect($voucher->fresh()->bxgy)->toEqual(['buy_qty' => 2, 'get_qty' => 1, 'get_type' => 'free', 'get_value' => 0]);
});

it('requires a unique code unless automatic', function () {
    actingAsSuperAdmin();
    Voucher::query()->create(['name' => 'X', 'code' => 'TAKEN', 'type' => 'percent', 'value' => 100]);

    $this->post('/admin/commerce/vouchers', ['values' => ['name' => 'Y', 'code' => 'taken', 'type' => 'percent', 'percent' => 5, 'audience' => 'everyone']])
        ->assertSessionHasErrors('values.code');
    $this->post('/admin/commerce/vouchers', ['values' => ['name' => 'Y', 'code' => '', 'type' => 'percent', 'percent' => 5, 'audience' => 'everyone']])
        ->assertSessionHasErrors('values.code');
    $this->post('/admin/commerce/vouchers', ['values' => ['name' => 'Auto', 'automatic' => true, 'type' => 'fixed_cart', 'amount' => 10000, 'audience' => 'everyone']])
        ->assertSessionHasNoErrors();
    expect(Voucher::query()->where('name', 'Auto')->value('code'))->toBeNull();
});

it('saves spend tiers and shows the single-use codes panel', function () {
    actingAsSuperAdmin();
    $this->post('/admin/commerce/vouchers', ['values' => [
        'name' => 'Belanja 20jt', 'code' => 'BELANJA20JT', 'mode' => 'single_use', 'active' => true, 'type' => 'percent', 'percent' => null, 'audience' => 'everyone',
        'tiers' => [['min_subtotal' => 20000000, 'percent' => 10], ['min_subtotal' => 10000000, 'percent' => 5]],
    ]])->assertSessionHasNoErrors();
    $voucher = Voucher::query()->sole();
    // toEqual: MySQL's JSON type stores an object's keys in its own order.
    expect($voucher->tiers)->toEqual([['min_subtotal' => 10000000, 'value' => 500], ['min_subtotal' => 20000000, 'value' => 1000]])
        ->and($voucher->value)->toBe(500);

    $this->get("/admin/commerce/vouchers/{$voucher->id}/edit")->assertOk()->assertInertia(fn ($p) => $p
        ->where('form.values.tiers.1.percent', 10)
        // The batch panel shows for single-use codes (0.6.119: not for a plain code).
        ->where('codes.total', 0)
        ->where('codes.prefix', 'BELANJA20JT'));
    $this->get('/admin/commerce/vouchers')->assertSee('Tiers: from Rp10.000.000 5%', false);

    // Two tiers with one spend, or a tier without its percent, are refused.
    $this->put("/admin/commerce/vouchers/{$voucher->id}", ['values' => ['name' => 'X', 'code' => 'BELANJA20JT', 'active' => true, 'type' => 'percent', 'percent' => 5, 'audience' => 'everyone',
        'tiers' => [['min_subtotal' => 100, 'percent' => 5], ['min_subtotal' => 100, 'percent' => 10]]]])->assertSessionHasErrors();
    $this->put("/admin/commerce/vouchers/{$voucher->id}", ['values' => ['name' => 'X', 'code' => 'BELANJA20JT', 'active' => true, 'type' => 'percent', 'percent' => 5, 'audience' => 'everyone',
        'tiers' => [['min_subtotal' => 100, 'percent' => null]]]])->assertSessionHasErrors();
});

it('saves "Not for items at a bulk price" next to "Not for items already on sale", off by default', function () {
    actingAsSuperAdmin();
    $this->get('/admin/commerce/vouchers/create')->assertOk()->assertInertia(fn ($p) => $p
        ->where('form.values.exclude_bulk_priced', false)
        ->where('form.fields', function ($fields) {
            $handles = collect($fields)->pluck('handle')->values();
            $field = collect($fields)->firstWhere('handle', 'exclude_bulk_priced');

            return $handles->search('exclude_bulk_priced') === $handles->search('exclude_sale_items') + 1
                && $field['type'] === 'toggle' && $field['label'] === 'Not for items at a bulk price'
                && str_contains($field['instructions'], 'bulk');
        }));

    $this->post('/admin/commerce/vouchers', ['values' => ['name' => 'Old', 'code' => 'OLD', 'active' => true, 'type' => 'percent', 'percent' => 10, 'audience' => 'everyone']])
        ->assertSessionHasNoErrors();
    expect(Voucher::query()->where('code', 'OLD')->value('exclude_bulk_priced'))->toBeFalse();

    $this->post('/admin/commerce/vouchers', ['values' => ['name' => 'No bulk', 'code' => 'nobulk', 'active' => true, 'type' => 'percent', 'percent' => 10,
        'audience' => 'everyone', 'exclude_bulk_priced' => true]])->assertSessionHasNoErrors();
    $voucher = Voucher::query()->where('code', 'NOBULK')->sole();
    expect($voucher->exclude_bulk_priced)->toBeTrue()->and($voucher->exclude_sale_items)->toBeFalse();
    $this->get("/admin/commerce/vouchers/{$voucher->id}/edit")->assertOk()->assertInertia(fn ($p) => $p->where('form.values.exclude_bulk_priced', true));

    $this->put("/admin/commerce/vouchers/{$voucher->id}", ['values' => ['name' => 'No bulk', 'code' => 'NOBULK', 'active' => true, 'type' => 'percent', 'percent' => 10,
        'audience' => 'everyone', 'exclude_bulk_priced' => false]])->assertSessionHasNoErrors();
    expect($voucher->fresh()->exclude_bulk_priced)->toBeFalse();
    $this->put("/admin/commerce/vouchers/{$voucher->id}", ['values' => ['name' => 'No bulk', 'code' => 'NOBULK', 'active' => true, 'type' => 'percent', 'percent' => 10,
        'audience' => 'everyone', 'exclude_bulk_priced' => 'nope']])->assertSessionHasErrors('values.exclude_bulk_priced');
});

it('maps "How shoppers get it" to the automatic and single-use switches and back, both ways (0.6.119)', function () {
    actingAsSuperAdmin();
    $base = ['active' => true, 'type' => 'percent', 'percent' => 10, 'audience' => 'everyone'];

    // Each mode saves as the two switches did, and opens as the same mode.
    foreach ([['code', 'MODECODE', false, false], ['automatic', null, true, false], ['single_use', 'MODEBATCH', false, true]] as [$mode, $code, $automatic, $unique]) {
        $this->post('/admin/commerce/vouchers', ['values' => [...$base, 'name' => "Mode {$mode}", 'mode' => $mode, 'code' => $code ?? 'IGNORED']])->assertSessionHasNoErrors();
        $voucher = Voucher::query()->where('name', "Mode {$mode}")->sole();
        expect($voucher->automatic)->toBe($automatic)->and((bool) $voucher->unique_codes)->toBe($unique)->and($voucher->code)->toBe($code);
        $this->get("/admin/commerce/vouchers/{$voucher->id}/edit")->assertOk()->assertInertia(fn ($p) => $p->where('form.values.mode', $mode));
        // Saving it again unchanged keeps it as it was.
        $this->put("/admin/commerce/vouchers/{$voucher->id}", ['values' => [...$base, 'name' => "Mode {$mode}", 'mode' => $mode, 'code' => $code]])->assertSessionHasNoErrors();
        expect($voucher->fresh()->automatic)->toBe($automatic)->and((bool) $voucher->fresh()->unique_codes)->toBe($unique)->and($voucher->fresh()->code)->toBe($code);
    }

    // A voucher saved before the choice existed (both switches as stored) opens as its mode; the batch panel only for single-use.
    $old = Voucher::query()->create(['name' => 'Old batch', 'code' => 'OLDBATCH', 'automatic' => false, 'unique_codes' => true, 'active' => true, 'type' => 'percent', 'value' => 500, 'audience' => 'everyone']);
    $this->get("/admin/commerce/vouchers/{$old->id}/edit")->assertInertia(fn ($p) => $p->where('form.values.mode', 'single_use')->where('codes.enabled', true));
    $plain = Voucher::query()->where('name', 'Mode code')->sole();
    $this->get("/admin/commerce/vouchers/{$plain->id}/edit")->assertInertia(fn ($p) => $p->where('codes', null)->where('copy.text', 'MODECODE')->where('status.label', 'Active'));

    // The older switches (MCP agents, API callers) still work and win over the mode.
    $this->put("/admin/commerce/vouchers/{$old->id}", ['values' => [...$base, 'name' => 'Old batch', 'code' => 'OLDBATCH', 'automatic' => false, 'unique_codes' => false]])->assertSessionHasNoErrors();
    expect((bool) $old->fresh()->unique_codes)->toBeFalse();
    $this->put("/admin/commerce/vouchers/{$old->id}", ['values' => [...$base, 'name' => 'Old batch', 'mode' => 'code', 'code' => 'OLDBATCH', 'unique_codes' => true]])->assertSessionHasNoErrors();
    expect((bool) $old->fresh()->unique_codes)->toBeTrue()->and($old->fresh()->automatic)->toBeFalse();

    // An unknown mode is refused; a code is required unless automatic.
    $this->put("/admin/commerce/vouchers/{$old->id}", ['values' => [...$base, 'name' => 'Old batch', 'mode' => 'nope', 'code' => 'OLDBATCH']])->assertSessionHasErrors('values.mode');
    $this->post('/admin/commerce/vouchers', ['values' => [...$base, 'name' => 'No code', 'mode' => 'single_use', 'code' => '']])->assertSessionHasErrors('values.code');
});
