<?php

declare(strict_types=1);

use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Sunrice\Commerce\Checkout\Actions\PlaceOrder;
use Sunrice\Commerce\Checkout\CheckoutData;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\OrderStateMachine;
use Sunrice\Commerce\Promotions\Actions\GenerateVoucherCodes;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;
use Sunrice\Commerce\Promotions\Vouchers\VoucherCode;

/*
| Shop → Vouchers → a voucher → Single-use codes: the list (search, status filter, server-side pages,
| totals), switching codes off and on (checkout refuses a switched-off code), deleting unused codes
| (never used ones), bulk actions limited to this voucher, permissions and the filtered CSV.
*/

beforeEach(function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    config(['commerce.defaults.checkout.auto_vouchers' => false]);
    $this->mug = checkoutStore(['initial_stock' => 50]);
    $this->voucher = Voucher::query()->create(['name' => 'VIP', 'code' => 'VIP', 'type' => 'fixed_cart', 'value' => 10000]);
    $this->codes = app(GenerateVoucherCodes::class)->handle($this->voucher, 30);
});

/** An order placed with these voucher codes. */
function codesOrder(array $lines, array $vouchers, string $email = 'rina@example.com'): Order
{
    $cart = cartWith($lines);
    $cart->update(['vouchers' => $vouchers]);
    app()->forgetScopedInstances();

    return app(PlaceOrder::class)->handle($cart->fresh(), CheckoutData::fromCart($cart)->merge(checkoutInput(['email' => $email])), null)->order;
}

function codeId(string $code): int
{
    return (int) VoucherCode::query()->where('code', $code)->value('id');
}

it('lists the codes with totals, search, status filter and server-side pages', function () {
    $order = codesOrder([[$this->mug, 1]], [$this->codes[0]]);
    VoucherCode::query()->where('code', $this->codes[1])->update(['disabled_at' => now()]);
    actingAsSuperAdmin();
    $url = "/admin/commerce/vouchers/{$this->voucher->id}/edit";

    $this->get($url)->assertOk()->assertInertia(fn ($p) => $p
        ->where('codes.total', 30)->where('codes.used', 1)->where('codes.disabled', 1)->where('codes.available', 28)
        ->where('codes.rows.total', 30)->has('codes.rows.data', 25)->where('codes.rows.last_page', 2)
        // Newest first.
        ->where('codes.rows.data.0.code', $this->codes[29]));

    $this->get($url.'?page=2')->assertInertia(fn ($p) => $p->has('codes.rows.data', 5));
    $this->get($url.'?search='.strtolower(substr($this->codes[5], -7)))->assertInertia(fn ($p) => $p
        ->has('codes.rows.data', 1)->where('codes.rows.data.0.code', $this->codes[5])->where('codes.meta.search', strtolower(substr($this->codes[5], -7))));
    // By order number too; an unpaid order holds its code (reserved), with the order and customer.
    $this->get($url.'?search='.$order->number)->assertInertia(fn ($p) => $p
        ->has('codes.rows.data', 1)->where('codes.rows.data.0.status_key', 'reserved')
        ->where('codes.rows.data.0.order.number', $order->number)->where('codes.rows.data.0.order.href', "commerce/orders/{$order->id}")
        ->where('codes.rows.data.0.customer.name', $order->customer_name ?: $order->email)->where('codes.rows.data.0.deletable', false));
    $this->get($url.'?filters[status]=reserved')->assertInertia(fn ($p) => $p->where('codes.rows.total', 1));
    $this->get($url.'?filters[status]=used')->assertInertia(fn ($p) => $p->where('codes.rows.total', 0));
    $this->get($url.'?filters[status]=disabled')->assertInertia(fn ($p) => $p->where('codes.rows.total', 1)->where('codes.rows.data.0.code', $this->codes[1]));
    $this->get($url.'?filters[status]=available&per_page=10')->assertInertia(fn ($p) => $p->where('codes.rows.total', 28)->has('codes.rows.data', 10));

    // Paid: used.
    $order->forceFill(['status' => 'processing', 'payment_status' => 'paid'])->save();
    $this->get($url.'?filters[status]=used')->assertInertia(fn ($p) => $p->where('codes.rows.total', 1)->where('codes.rows.data.0.status_key', 'used'));
});

it('reloads only the codes for the list (partial reload) and highlights a new batch', function () {
    actingAsSuperAdmin();
    $url = "/admin/commerce/vouchers/{$this->voucher->id}/edit";
    $version = $this->get($url)->viewData('page')['version'];

    $partial = $this->get($url.'?page=2', ['X-Inertia' => 'true', 'X-Inertia-Version' => (string) $version,
        'X-Inertia-Partial-Component' => 'Commerce/Shared/SchemaForm', 'X-Inertia-Partial-Data' => 'codes'])->assertOk()->json('props');
    expect($partial)->toHaveKey('codes')->not->toHaveKey('form')
        ->and($partial['codes']['rows']['data'])->toHaveCount(5);

    $last = (int) VoucherCode::query()->max('id');
    $this->post("/admin/commerce/vouchers/{$this->voucher->id}/codes", ['count' => 3])->assertRedirect($url);
    $this->get($url)->assertInertia(fn ($p) => $p->where('codes.newAfter', $last)->where('codes.total', 33));
    $this->get($url)->assertInertia(fn ($p) => $p->where('codes.newAfter', null));
});

it('refuses a switched-off code at checkout with "no longer valid", and accepts it again once switched on', function () {
    actingAsSuperAdmin();
    $id = codeId($this->codes[0]);
    $this->patch("/admin/commerce/vouchers/{$this->voucher->id}/codes/{$id}", ['disabled' => true])->assertRedirect()->assertSessionHas('success');
    expect(VoucherCode::query()->find($id)->disabled_at)->not->toBeNull();

    cartWith([[$this->mug, 1]]);
    $this->post('/cart/vouchers', ['code' => $this->codes[0]])->assertSessionHas('voucherError', 'Kode ini sudah tidak berlaku.');
    // Applied before it was switched off: the order is placed without it and doesn't claim it.
    $order = codesOrder([[$this->mug, 1]], [$this->codes[0]]);
    expect($order->adjustments->where('kind', 'discount'))->toHaveCount(0)
        ->and(VoucherCode::query()->find($id)->order_id)->toBeNull();

    $this->patch("/admin/commerce/vouchers/{$this->voucher->id}/codes/{$id}", ['disabled' => false])->assertSessionHas('success');
    cartWith([[$this->mug, 1]]);
    $this->post('/cart/vouchers', ['code' => $this->codes[0]])->assertSessionHas('voucherMessage');
    $order = codesOrder([[$this->mug, 1]], [$this->codes[0]], 'budi@example.com');
    expect($order->adjustments->where('kind', 'discount')->sole()->amount)->toBe(-10000)
        ->and(VoucherCode::query()->find($id)->order_id)->toBe($order->id);
});

it('deletes unused codes but never a used one; a used code can be switched off and stays off when given back', function () {
    $order = codesOrder([[$this->mug, 1]], [$this->codes[0]]);
    actingAsSuperAdmin();
    $base = "/admin/commerce/vouchers/{$this->voucher->id}/codes";

    $this->delete($base.'/'.codeId($this->codes[1]))->assertRedirect()->assertSessionHas('success');
    expect(VoucherCode::query()->where('code', $this->codes[1])->exists())->toBeFalse();

    $used = codeId($this->codes[0]);
    $this->delete($base.'/'.$used)->assertRedirect()->assertSessionHas('error');
    expect(VoucherCode::query()->find($used))->not->toBeNull();

    $this->patch($base.'/'.$used, ['disabled' => true])->assertSessionHas('success');
    app(OrderStateMachine::class)->transition($order, 'cancelled', Actor::admin());
    expect(VoucherCode::query()->find($used)->order_id)->toBeNull();
    cartWith([[$this->mug, 1]]);
    $this->post('/cart/vouchers', ['code' => $this->codes[0]])->assertSessionHas('voucherError', 'Kode ini sudah tidak berlaku.');
});

it('keeps bulk actions and single-code actions to this voucher\'s codes', function () {
    $other = Voucher::query()->create(['name' => 'Other', 'code' => 'OTHER', 'type' => 'fixed_cart', 'value' => 5000]);
    $theirs = app(GenerateVoucherCodes::class)->handle($other, 3);
    $order = codesOrder([[$this->mug, 1]], [$this->codes[0]]);
    actingAsSuperAdmin();
    $base = "/admin/commerce/vouchers/{$this->voucher->id}/codes";
    $mine = [codeId($this->codes[0]), codeId($this->codes[2]), codeId($this->codes[3])];
    $foreign = array_map(codeId(...), $theirs);

    $this->post($base.'/bulk', ['action' => 'disable', 'ids' => [...$mine, ...$foreign]])->assertSessionHas('success');
    expect(VoucherCode::query()->whereIn('id', $mine)->whereNotNull('disabled_at')->count())->toBe(3)
        ->and(VoucherCode::query()->whereIn('id', $foreign)->whereNotNull('disabled_at')->count())->toBe(0);
    $this->post($base.'/bulk', ['action' => 'enable', 'ids' => [$mine[1]]]);
    expect(VoucherCode::query()->find($mine[1])->disabled_at)->toBeNull();

    $this->post($base.'/bulk', ['action' => 'delete', 'ids' => [...$mine, ...$foreign]])
        ->assertSessionHas('success', fn (string $m) => str_contains($m, '2') && str_contains($m, '1'));
    expect(VoucherCode::query()->whereIn('id', $mine)->pluck('id')->all())->toBe([$mine[0]])
        ->and(VoucherCode::query()->whereIn('id', $foreign)->count())->toBe(3);
    $this->post($base.'/bulk', ['action' => 'explode', 'ids' => $mine])->assertSessionHasErrors('action');

    // One code of another voucher: not found here.
    $this->patch($base.'/'.$foreign[0], ['disabled' => true])->assertNotFound();
    $this->delete($base.'/'.$foreign[0])->assertNotFound();

    // Delete all unused: needs the confirmation; keeps used codes and other vouchers' codes.
    $this->delete($base)->assertSessionHasErrors('confirm');
    $this->delete($base, ['confirm' => 1])->assertSessionHas('success');
    expect(VoucherCode::query()->where('voucher_id', $this->voucher->id)->pluck('order_id')->all())->toBe([$order->id])
        ->and(VoucherCode::query()->where('voucher_id', $other->id)->count())->toBe(3);
});

it('needs commerce.vouchers.manage for the codes and their actions', function () {
    $id = codeId($this->codes[0]);
    $base = "/admin/commerce/vouchers/{$this->voucher->id}";
    actingAsUserWith(['commerce.orders.view'], 'clerk@example.com');

    $this->get($base.'/edit')->assertForbidden();
    $this->get($base.'/codes.csv')->assertForbidden();
    $this->patch($base."/codes/{$id}", ['disabled' => true])->assertForbidden();
    $this->delete($base."/codes/{$id}")->assertForbidden();
    $this->post($base.'/codes/bulk', ['action' => 'delete', 'ids' => [$id]])->assertForbidden();
    $this->delete($base.'/codes', ['confirm' => 1])->assertForbidden();
    expect(VoucherCode::query()->where('voucher_id', $this->voucher->id)->count())->toBe(30)
        ->and(VoucherCode::query()->whereNotNull('disabled_at')->count())->toBe(0);

    actingAsUserWith(['commerce.vouchers.manage'], 'marketer@example.com');
    // No orders permission: the order number shows without a link.
    codesOrder([[$this->mug, 1]], [$this->codes[0]]);
    $this->get($base.'/edit?filters[status]=reserved')->assertOk()->assertInertia(fn ($p) => $p->where('codes.rows.data.0.order.href', null));
    $this->delete($base."/codes/{$id}")->assertSessionHas('error');
    $this->patch($base."/codes/{$id}", ['disabled' => true])->assertSessionHas('success');
});

it('exports the whole batch or the current search and filter as CSV', function () {
    codesOrder([[$this->mug, 1]], [$this->codes[0]]);
    VoucherCode::query()->where('code', $this->codes[1])->update(['disabled_at' => now()]);
    actingAsSuperAdmin();
    $read = fn (string $query = '') => array_map('str_getcsv', array_filter(explode("\n", trim(ltrim(
        $this->get("/admin/commerce/vouchers/{$this->voucher->id}/codes.csv".$query)->assertOk()->streamedContent(), "\u{FEFF}")))));

    $all = $read();
    expect($all[0])->toBe(['code', 'link', 'status', 'order', 'used_at'])->and($all)->toHaveCount(31)
        ->and(collect($all)->firstWhere(0, $this->codes[0])[2])->toBe('reserved')
        ->and(collect($all)->firstWhere(0, $this->codes[1])[2])->toBe('disabled')
        ->and(collect($all)->firstWhere(0, $this->codes[2])[2])->toBe('available');

    $disabled = $read('?filters[status]=disabled');
    expect($disabled)->toHaveCount(2)->and($disabled[1][0])->toBe($this->codes[1]);
    expect($read('?search='.$this->codes[2]))->toHaveCount(2);
});

it('says in the delete confirmation that orders which used a code keep it', function () {
    actingAsSuperAdmin();
    $url = "/admin/commerce/vouchers/{$this->voucher->id}/edit";
    $this->get($url)->assertInertia(fn ($p) => $p->where('deleteConfirm', fn (string $c) => ! str_contains($c, 'pesanan yang memakai kode')
        && ! str_contains($c, 'orders that used a code')));
    codesOrder([[$this->mug, 1]], [$this->codes[0]]);
    $this->get($url)->assertInertia(fn ($p) => $p->where('deleteConfirm', fn (string $c) => str_contains($c, '1')
        && (str_contains($c, 'pesanan yang memakai kode') || str_contains($c, 'orders that used a code'))));
});
