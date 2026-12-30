<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Sunrice\Commerce\Commerce;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Loyalty\Models\LoyaltyTransaction;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\Events\OrderNoteAdded;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\OrderStateMachine;
use Sunrice\Commerce\Orders\OrderStatus;
use Sunrice\Commerce\Payments\Models\Payment;

function orderRows($test, string $query = ''): array
{
    $rows = [];
    $test->get('/admin/commerce/orders'.$query)->assertOk()->assertInertia(function ($page) use (&$rows) {
        $rows = $page->toArray()['props']['rows']['data'];
    });

    return $rows;
}

it('lists, searches and filters orders for staff who may view them', function () {
    actingAsUserWith(['commerce.orders.view']);
    $a = makeOrder(['number' => 'ORD-A', 'customer_name' => 'Ani', 'email' => 'ani@example.com', 'status' => 'processing', 'payment_status' => 'paid', 'shipping_method' => ['method' => 'flat', 'label' => 'Reg']]);
    $b = makeOrder(['number' => 'ORD-B', 'customer_name' => 'Budi', 'phone' => '+628111', 'placed_at' => now()->subDays(40)]);
    $q = makeOrder(['type' => 'quote', 'number' => null, 'quote_number' => 'Q-1', 'status' => 'requested']);
    $b->items()->create(['name' => 'Mug', 'sku' => 'MUG-RED', 'quantity' => 1]);

    expect(array_column(orderRows($this), 'number'))->toBe(['Q-1 (quote)', 'ORD-A', 'ORD-B'])
        ->and(array_column(orderRows($this, '?search=mug-red'), 'number'))->toBe(['ORD-B'])
        ->and(array_column(orderRows($this, '?search=ani@'), 'number'))->toBe(['ORD-A'])
        ->and(array_column(orderRows($this, '?filters[payment]=paid'), 'number'))->toBe(['ORD-A'])
        ->and(array_column(orderRows($this, '?filters[type]=quote'), 'number'))->toBe(['Q-1 (quote)'])
        ->and(array_column(orderRows($this, '?filters[shipping_method]=flat'), 'number'))->toBe(['ORD-A'])
        ->and(array_column(orderRows($this, '?filters[date]=30d'), 'number'))->toBe(['Q-1 (quote)', 'ORD-A']);

    $this->get('/admin/commerce/orders')->assertOk()->assertInertia(fn ($page) => $page
        ->where('columns.6.key', 'total')->where('columns.6.type', 'number')
        ->where('visibleColumns', ['number', 'date', 'customer', 'status', 'payment', 'total']));

    $this->get("/admin/commerce/orders/{$a->id}")->assertOk()->assertInertia(fn ($page) => $page->component('Commerce/Orders/Show')
        ->where('order.number', 'ORD-A')->where('can.edit', false)->where('can.cancel', false));
    $this->post("/admin/commerce/orders/{$a->id}/transition", ['to' => 'completed'])->assertForbidden();
    $this->get('/admin/commerce/orders/export')->assertForbidden();
});

it('refuses staff without the orders permission', function () {
    actingAsUserWith(['commerce.customers.view']);
    $this->get('/admin/commerce/orders')->assertForbidden();
});

it('changes status, adds notes and edits addresses with the permissions', function () {
    Event::fake([OrderNoteAdded::class]);
    actingAsUserWith(['commerce.orders.view', 'commerce.orders.edit', 'commerce.orders.cancel']);
    $order = makeOrder(['status' => 'processing', 'payment_status' => 'paid', 'paid_total' => 100000]);

    $this->post("/admin/commerce/orders/{$order->id}/transition", ['to' => 'cancelled'])->assertSessionHas('error', 'This order is paid: refund it before cancelling.');
    $this->post("/admin/commerce/orders/{$order->id}/transition", ['to' => 'completed'])->assertSessionHas('success');
    expect($order->fresh()->status)->toBe('completed')->and($order->events()->latest('id')->first()->source)->toBe('admin');

    $this->post("/admin/commerce/orders/{$order->id}/notes", ['message' => 'Your parcel is packed', 'customer' => true])->assertSessionHas('success');
    Event::assertDispatched(OrderNoteAdded::class, fn ($e) => $e->note->visibility === 'customer' && $e->note->message === 'Your parcel is packed');

    $this->put("/admin/commerce/orders/{$order->id}/addresses", ['values' => ['shipping_address' => ['name' => 'Ani', 'region' => ['country' => 'SG'], 'city' => 'Singapore', 'line1' => '1 Orchard Rd']]])
        ->assertRedirect("/admin/commerce/orders/{$order->id}");
    expect($order->fresh()->shipping_address['line1'])->toBe('1 Orchard Rd')->and($order->fresh()->shipping_address['country'])->toBe('SG');
});

it('bulk-marks orders and skips those that can\'t move', function () {
    actingAsUserWith(['commerce.orders.view', 'commerce.orders.edit']);
    $paid = makeOrder(['status' => 'processing', 'payment_status' => 'paid']);
    $unpaid = makeOrder(['status' => 'processing', 'payment_status' => 'unpaid']);
    $this->post('/admin/commerce/orders/bulk', ['action' => 'completed', 'ids' => [$paid->id, $unpaid->id]])
        ->assertSessionHas('success', '1 order updated. 1 skipped (not allowed from their status).');
    expect($paid->fresh()->status)->toBe('completed')->and($unpaid->fresh()->status)->toBe('processing');
});

it('exports the filtered orders as CSV', function () {
    actingAsUserWith(['commerce.orders.view', 'commerce.orders.export']);
    $order = makeOrder(['number' => 'ORD-X', 'customer_name' => 'Ani', 'total' => 125000]);
    $order->items()->create(['name' => 'Mug', 'sku' => 'MUG', 'quantity' => 2]);

    $csv = $this->get('/admin/commerce/orders/export')->assertOk()->streamedContent();
    // A byte order mark first, so Excel reads UTF-8.
    expect(str_starts_with($csv, "\u{FEFF}"))->toBeTrue();
    $lines = array_map('str_getcsv', array_filter(explode("\n", substr($csv, 3))));
    expect($lines[0])->toBe(['number', 'type', 'date', 'status', 'payment_status', 'fulfillment_status', 'customer', 'email', 'phone', 'items',
        'subtotal', 'discount', 'shipping', 'fees', 'tax', 'total', 'paid', 'refunded', 'payment_method', 'shipping_method', 'city', 'province', 'channel', 'currency'])
        ->and($lines[1][0])->toBe('ORD-X')->and($lines[1][9])->toBe('2 × MUG')->and($lines[1][15])->toBe('125000');
});

it('exports what customers typed as text, never as a spreadsheet formula', function () {
    actingAsUserWith(['commerce.orders.view', 'commerce.orders.export', 'commerce.customers.view', 'commerce.customers.export']);
    makeOrder(['number' => 'ORD-F', 'customer_name' => '=HYPERLINK("https://evil.example","Click")', 'phone' => '+62 812', 'total' => 1000]);
    Customer::query()->create(['email' => 'f@example.com', 'name' => '@SUM(1+1)']);

    $orders = array_map('str_getcsv', array_filter(explode("\n", substr($this->get('/admin/commerce/orders/export')->streamedContent(), 3))));
    $customers = array_map('str_getcsv', array_filter(explode("\n", substr($this->get('/admin/commerce/customers/export')->streamedContent(), 3))));

    expect($orders[1][6])->toBe('\'=HYPERLINK("https://evil.example","Click")')
        ->and($orders[1][15])->toBe('1000')                 // numbers stay numbers
        ->and(collect($customers)->pluck(0)->contains('\'@SUM(1+1)'))->toBeTrue();
});

it('shows the trash as a list of its own, with restore and permanent delete in bulk', function () {
    actingAsUserWith(['commerce.orders.view', 'commerce.orders.delete']);
    $kept = makeOrder(['number' => 'ORD-LIVE']);
    $unpaid = makeOrder(['number' => 'ORD-UNPAID']);
    $paid = makeOrder(['number' => 'ORD-PAID', 'payment_status' => 'paid', 'paid_total' => 100000]);
    $points = makeOrder(['number' => 'ORD-POINTS']);
    LoyaltyTransaction::query()->create(['customer_id' => Customer::query()->create(['email' => 'poin@example.com'])->id, 'order_id' => $points->id, 'kind' => 'redeem', 'points' => -50, 'balance_after' => 0]);
    collect([$unpaid, $paid, $points])->each->delete();

    $this->get('/admin/commerce/orders')->assertInertia(fn ($page) => $page->where('trash', ['on' => false, 'count' => 0])
        ->where('filters', fn ($filters) => ! collect($filters)->pluck('key')->contains('trashed'))
        ->where('bulkActions', fn ($actions) => ! collect($actions)->pluck('key')->contains('restore')));
    $rows = null;
    $this->get('/admin/commerce/orders?filters[trashed]=only')->assertInertia(function ($page) use (&$rows) {
        $rows = collect($page->toArray()['props']['rows']['data'])->keyBy('number');

        return $page->where('trash.on', true)->where('bulkActions', fn ($actions) => collect($actions)->pluck('key')->all() === ['restore', 'force_delete']);
    });
    expect($rows->keys()->sort()->values()->all())->toBe(['ORD-PAID', 'ORD-POINTS', 'ORD-UNPAID'])
        ->and($rows['ORD-UNPAID']['kept'])->toBeNull()->and($rows['ORD-UNPAID']['deleted_at'])->not->toBeNull()
        ->and($rows['ORD-PAID']['kept'])->toBe('Has a payment, so it stays')->and($rows['ORD-POINTS']['kept'])->toBe('Has a payment, so it stays');

    // An order that isn't in the trash is never touched, and paid ones stay.
    $this->post('/admin/commerce/orders/bulk', ['action' => 'force_delete', 'ids' => [$kept->id, $unpaid->id, $paid->id, $points->id]])
        ->assertSessionHas('success', '1 order permanently deleted. 2 have a payment and stay in the trash.');
    expect(Order::withTrashed()->pluck('number')->sort()->values()->all())->toBe(['ORD-LIVE', 'ORD-PAID', 'ORD-POINTS']);
    $this->post('/admin/commerce/orders/bulk', ['action' => 'force_delete', 'ids' => [$paid->id]])->assertSessionHas('error');
    $this->post('/admin/commerce/orders/bulk', ['action' => 'restore', 'ids' => [$paid->id]])->assertSessionHas('success', '1 order restored.');
    expect($paid->fresh()->trashed())->toBeFalse();
});

it('says how many orders are in the trash when the list is empty, and needs the delete permission to act there', function () {
    actingAsUserWith(['commerce.orders.view', 'commerce.orders.edit']);
    $order = makeOrder(['number' => 'ORD-GONE']);
    $order->delete();
    $this->get('/admin/commerce/orders')->assertInertia(fn ($page) => $page->where('trash', ['on' => false, 'count' => 1]));
    $this->get('/admin/commerce/orders?filters[trashed]=only')->assertInertia(fn ($page) => $page->where('bulkActions', []));
    foreach (['restore', 'force_delete'] as $action) {
        $this->post('/admin/commerce/orders/bulk', ['action' => $action, 'ids' => [$order->id]])->assertForbidden();
    }
});

it('keeps a trashed order out of reach of staff who may not see it', function () {
    app(Commerce::class)->scopeAdminOrders(fn ($orders) => $orders->where('number', 'ORD-MINE'));
    actingAsUserWith(['commerce.orders.view', 'commerce.orders.delete']);
    $other = makeOrder(['number' => 'ORD-OTHER']);
    $other->delete();
    $this->post("/admin/commerce/orders/{$other->id}/restore")->assertNotFound();
    $this->delete("/admin/commerce/orders/{$other->id}/force")->assertNotFound();
    $this->post('/admin/commerce/orders/bulk', ['action' => 'force_delete', 'ids' => [$other->id]]);
    expect(Order::onlyTrashed()->find($other->id))->not->toBeNull();
});

it('gives a status one tone everywhere: red only for what failed, amber for what waits for the store', function () {
    actingAsUserWith(['commerce.orders.view']);
    foreach (['cancelled' => 'neutral', 'refunded' => 'neutral', 'failed' => 'error', 'processing' => 'warning', 'completed' => 'ok'] as $status => $tone) {
        $order = makeOrder(['number' => "ORD-{$status}", 'status' => $status]);
        expect(collect(orderRows($this))->firstWhere('number', "ORD-{$status}")['status_tone'])->toBe($tone);
        $this->get("/admin/commerce/orders/{$order->id}")->assertInertia(fn ($page) => $page->where('tones', fn ($tones) => (collect($tones)[$status] ?? 'neutral') === $tone));
    }
    // Nobody waits for the money of a cancelled order.
    $cancelled = makeOrder(['number' => 'ORD-UNPAID-CANCELLED', 'status' => 'cancelled', 'payment_status' => 'unpaid']);
    expect(OrderStatus::tonesOf($cancelled)['payment'])->toBe('neutral')->and(OrderStatus::tone('unpaid'))->toBe('warning');
    foreach (['declined', 'expired', 'quoted', 'partially_refunded'] as $status) {
        expect(OrderStatus::tone($status))->toBe('neutral');
    }
});

it('trashes orders and refuses to delete paid ones for good', function () {
    actingAsUserWith(['commerce.orders.view', 'commerce.orders.delete']);
    $paid = makeOrder(['paid_total' => 100000, 'payment_status' => 'paid', 'status' => 'processing']);
    Payment::query()->create(['order_id' => $paid->id, 'method' => 'x', 'amount' => 100000, 'status' => 'paid']);
    $unpaid = makeOrder();

    $this->delete("/admin/commerce/orders/{$paid->id}")->assertRedirect('/admin/commerce/orders');
    expect(Order::query()->find($paid->id))->toBeNull()->and(Order::withTrashed()->find($paid->id))->not->toBeNull();
    $this->delete("/admin/commerce/orders/{$paid->id}/force")->assertSessionHasErrors('order');
    expect(Order::withTrashed()->find($paid->id))->not->toBeNull();

    $this->delete("/admin/commerce/orders/{$unpaid->id}");
    $this->delete("/admin/commerce/orders/{$unpaid->id}/force")->assertRedirect('/admin/commerce/orders');
    expect(Order::withTrashed()->find($unpaid->id))->toBeNull();

    $this->post("/admin/commerce/orders/{$paid->id}/restore");
    expect(Order::query()->find($paid->id))->not->toBeNull();
});

it('marks orders paid with the payments permission', function () {
    actingAsUserWith(['commerce.orders.view', 'commerce.payments.verify']);
    $order = makeOrder(['payment_method' => 'whatsapp', 'payment_method_title' => 'WhatsApp']);
    $this->post("/admin/commerce/orders/{$order->id}/mark-paid", ['reference' => 'BCA 17/10'])->assertSessionHas('success');
    $order->refresh();
    expect($order->payment_status)->toBe('paid')->and($order->status)->toBe('processing')->and($order->paid_total)->toBe(100000)
        ->and($order->payments->sole()->reference)->toBe('BCA 17/10');
    expect(app(OrderStateMachine::class)->can($order, 'completed'))->toBeTrue();
    expect(Actor::admin()->source)->toBe('admin');
});

it('counts each order\'s items in the list query, not once per row', function () {
    actingAsUserWith(['commerce.orders.view']);
    $order = function (int $quantity): void {
        $order = makeOrder();
        $parent = $order->items()->create(['name' => 'Set', 'sku' => 'SET', 'quantity' => $quantity]);
        $order->items()->create(['name' => 'Mug', 'sku' => 'MUG', 'quantity' => 2 * $quantity, 'parent_id' => $parent->id]);
    };
    $measure = function (): int {
        orderRows($this);
        DB::flushQueryLog();
        DB::enableQueryLog();
        $rows = orderRows($this);
        $count = count(DB::getQueryLog());
        DB::disableQueryLog();
        expect(array_column($rows, 'items'))->each->toBeIn(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);

        return $count;
    };
    $order(1);
    $order(2);
    $two = $measure();
    foreach (range(3, 10) as $quantity) {
        $order($quantity);
    }

    expect($measure())->toBe($two)
        ->and(array_column(orderRows($this), 'items'))->toBe(['10', '9', '8', '7', '6', '5', '4', '3', '2', '1']);
});
