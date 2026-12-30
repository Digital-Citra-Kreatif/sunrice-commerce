<?php

declare(strict_types=1);

use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Notification;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Commerce\Admin\FormVersion;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Loyalty\GiftCards;
use Sunrice\Commerce\Loyalty\Models\LoyaltyRule;
use Sunrice\Commerce\Marketing\Actions\SaveCampaign;
use Sunrice\Commerce\Marketing\Models\Campaign;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Promotions\Actions\SaveVoucher;
use Sunrice\Commerce\Promotions\FlashSales\FlashSale;
use Sunrice\Commerce\Promotions\PriceRules\PriceRule;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;
use Sunrice\Commerce\Returns\Models\ReturnRequest;
use Sunrice\Commerce\Reviews\Models\Review;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Shipping\Models\ShippingMethod;
use Sunrice\Commerce\Shipping\Models\ShippingZone;
use Sunrice\Commerce\Webhooks\Models\Webhook;

/*
 * Two people editing the same record: the later save is refused when the
 * values its form showed were changed since (Admin\FormVersion).
 */
beforeEach(function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    Http::fake();
    Notification::fake();
    $this->mug = checkoutStore();
    foreach (['webhooks', 'loyalty', 'taxes', 'reviews', 'returns', 'marketing', 'flash_sales'] as $feature) {
        app(ToggleFeature::class)->handle($feature, true);
    }
    app()->forgetScopedInstances();
    actingAsSuperAdmin();
});

/** @return array<string, mixed> a page's prop, as a browser gets it */
function formProp(string $url, string $prop): array
{
    app()->forgetScopedInstances();

    return (array) data_get(test()->get($url)->assertOk()->viewData('page'), "props.{$prop}");
}

/** Every page drawn as a schema form: what makes the record, the page, a field, and three values for it. */
dataset('schema forms', [
    'voucher' => [fn () => '/admin/commerce/vouchers/'.Voucher::query()->create(['name' => 'Payday', 'code' => 'PAYDAY', 'type' => 'percent', 'value' => 1000, 'audience' => 'everyone'])->id.'/edit', 'percent', [15, 20, 25]],
    'pricing rule' => [fn () => '/admin/commerce/pricing-rules/'.PriceRule::query()->create(['name' => 'Wholesale', 'audience' => 'everyone', 'scope' => 'all', 'quantity_basis' => 'variant',
        'tiers' => [['min_qty' => 2, 'type' => 'percent_off', 'value' => 1000]]])->id.'/edit', 'name', ['One', 'Two', 'Three']],
    'flash sale' => [function () {
        $sale = FlashSale::query()->create(['name' => 'Payday', 'slug' => 'payday', 'starts_at' => now()->subHour(), 'ends_at' => now()->addHour()]);
        $sale->items()->create(['product_id' => test()->mug->product_id, 'discount_type' => 'fixed_price', 'discount_value' => 20000]);

        return "/admin/commerce/flash-sales/{$sale->id}/edit";
    }, 'name', ['One', 'Two', 'Three']],
    'loyalty rule' => [fn () => '/admin/commerce/loyalty/rules/'.LoyaltyRule::query()->create(['name' => 'Double', 'type' => 'multiplier', 'multiplier' => 200, 'percent' => 0, 'audience' => 'everyone'])->id.'/edit', 'name', ['One', 'Two', 'Three']],
    'gift card' => [fn () => '/admin/commerce/gift-cards/'.app(GiftCards::class)->make(50000)->id, 'note', ['One', 'Two', 'Three']],
    'webhook' => [fn () => '/admin/commerce/settings/webhooks/'.Webhook::query()->create(['name' => 'Accounting', 'url' => 'https://example.com/hook', 'events' => ['order.paid'], 'secret' => 'whsec_test'])->id.'/edit', 'name', ['One', 'Two', 'Three']],
    'return' => [fn () => '/admin/commerce/returns/'.ReturnRequest::query()->create(['order_id' => makeOrder()->id, 'reason' => 'damaged', 'status' => 'requested'])->id, 'note', ['One', 'Two', 'Three']],
    'review' => [fn () => '/admin/commerce/reviews/'.Review::query()->create(['product_id' => test()->mug->product_id, 'name' => 'Budi', 'rating' => 2, 'body' => 'Fine.', 'status' => 'pending'])->id, 'reply', ['One', 'Two', 'Three']],
    'store settings' => [fn () => '/admin/commerce/settings/general', 'name', ['One', 'Two', 'Three']],
    'loyalty settings' => [fn () => '/admin/commerce/loyalty/expiry', 'expiry_days', [100, 200, 300]],
    'payment method' => [fn () => '/admin/commerce/settings/payments/test_transfer', 'deadline_hours', [10, 20, 30]],
    'email' => [fn () => '/admin/commerce/settings/emails/order_received', 'copies', [['a@example.com'], ['b@example.com'], ['c@example.com']]],
    'tax rates' => [fn () => '/admin/commerce/settings/tax-rates', 'rates', array_map(fn (int $percent) => [['name' => 'PPN', 'tax_class' => 'standard', 'percent' => $percent]], [10, 11, 12])],
    'couriers' => [fn () => '/admin/commerce/settings/shipping/couriers', 'couriers', array_map(fn (string $name) => [['name' => $name, 'key' => 'one', 'active' => true]], ['One', 'Two', 'Three'])],
    'shipping zone' => [fn () => '/admin/commerce/settings/shipping/zones/'.ShippingZone::query()->value('id').'/edit', 'name', ['One', 'Two', 'Three']],
    'shipping method' => [fn () => '/admin/commerce/settings/shipping/methods/'.ShippingMethod::query()->value('id').'/edit', 'max_weight', [10, 20, 30]],
    'order addresses' => [fn () => '/admin/commerce/orders/'.makeOrder()->id.'/addresses', 'billing_address', array_map(fn (string $line) => ['name' => 'Rina', 'phone' => '+628123456789', 'line1' => $line, 'city' => 'Singapore', 'region' => ['country' => 'SG'], 'postal_code' => '018989'], ['1 Road', '2 Road', '3 Road'])],
]);

it('refuses a stale save, and no other', function (string $page, string $field, array $values) {
    $open = fn (): array => formProp($page, 'form');
    $save = function (array $form, mixed $value, bool $withVersion = true) use ($field) {
        app()->forgetScopedInstances();

        return $this->from('/admin/commerce')->put($form['action'], ['values' => [...$form['values'], $field => $value], ...($withVersion ? ['version' => $form['version']] : [])]);
    };
    $first = $open();
    $second = $open();
    expect($first['version'])->toBeString()->toBe($second['version']);

    // The same person, twice in a row (the page has the new version after each save).
    $save($second, $values[0])->assertSessionHasNoErrors();
    $second = $open();
    expect($second['version'])->not->toBe($first['version']);
    $save($second, $values[1])->assertSessionHasNoErrors();
    $now = $open();

    // Someone who opened it before that: nothing is saved.
    $save($first, $values[2])->assertSessionHasErrors('version');
    expect($open())->toEqual($now);

    // "Save mine anyway" sends the version of what it replaces.
    $save([...$first, 'version' => $now['version']], $values[2])->assertSessionHasNoErrors();
    expect($open()['version'])->not->toBe($now['version']);

    // Callers that send no version save as before.
    $save($first, $values[0], withVersion: false)->assertSessionHasNoErrors();
})->with('schema forms');

it('lets a save through when something the form doesn\'t show changed', function () {
    $voucher = Voucher::query()->create(['name' => 'Payday', 'code' => 'PAYDAY', 'type' => 'percent', 'value' => 1000, 'audience' => 'everyone']);
    $voucher->targets()->create(['mode' => 'include', 'target_type' => 'product', 'target_id' => $this->mug->product_id]);
    $form = formProp("/admin/commerce/vouchers/{$voucher->id}/edit", 'form');
    $voucher->forceFill(['times_used' => 7])->save();
    EntryTranslation::query()->where('entry_id', $this->mug->product->entry_id)->update(['title' => 'Renamed mug']);
    $this->put($form['action'], ['values' => $form['values'], 'version' => $form['version']])->assertSessionHasNoErrors();

    // Each loyalty tab is a form of its own, though they share one settings section.
    $expiry = formProp('/admin/commerce/loyalty/expiry', 'form');
    $bonuses = formProp('/admin/commerce/loyalty/bonuses', 'form');
    $this->put($bonuses['action'], ['values' => [...$bonuses['values'], 'bonus_signup' => 500], 'version' => $bonuses['version']])->assertSessionHasNoErrors();
    $this->put($expiry['action'], ['values' => [...$expiry['values'], 'expiry_days' => 90], 'version' => $expiry['version']])->assertSessionHasNoErrors();
    app()->forgetScopedInstances();
    expect(app(StoreSettings::class)->section('loyalty'))->bonus_signup->toBe(500)->expiry_days->toBe(90);
});

it('refuses a stale edit of an order\'s items, but not after its status or notes changed', function () {
    $this->post('/admin/commerce/orders', ['email' => 'rina@example.com', 'name' => 'Rina', 'lines' => [['variant_id' => $this->mug->id, 'quantity' => 1]],
        'shipping' => ['label' => 'Courier', 'cost' => 10000], 'payment_status' => 'unpaid',
        'shipping_address' => ['name' => 'Rina', 'phone' => '+628123456789', 'country' => 'SG', 'line1' => '1 Road', 'postal_code' => '018989']])->assertSessionHasNoErrors();
    $order = Order::query()->firstOrFail();
    $open = fn (): array => formProp("/admin/commerce/orders/{$order->id}/edit", 'order');
    $save = fn (array $page, int $quantity) => $this->put("/admin/commerce/orders/{$order->id}", ['lines' => [['item_id' => $page['lines'][0]['item_id'], 'variant_id' => $this->mug->id, 'quantity' => $quantity]],
        'shipping' => $page['shipping'], 'version' => $page['version']]);

    $first = $open();
    $order->events()->create(['type' => 'note', 'message' => 'Called']);
    $save($first, 2)->assertSessionHasNoErrors();
    $save($first, 3)->assertSessionHasErrors('version');
    expect($order->items()->sole()->quantity)->toBe(2);
    $save($open(), 3)->assertSessionHasNoErrors();
    expect($order->items()->sole()->quantity)->toBe(3);
});

it('refuses a stale quote', function () {
    $quote = makeOrder(['type' => 'quote', 'status' => 'requested', 'number' => null, 'quote_number' => 'Q-1']);
    $quote->items()->create(['variant_id' => $this->mug->id, 'product_id' => $this->mug->product_id, 'name' => 'Mug', 'sku' => 'MUG', 'quantity' => 1, 'unit_price' => 50000, 'total' => 50000]);
    $open = fn (): array => formProp("/admin/commerce/orders/{$quote->id}/quote", 'order');
    $save = fn (array $page, int $price) => $this->put("/admin/commerce/orders/{$quote->id}/quote", ['lines' => [['item_id' => $page['lines'][0]['item_id'], 'variant_id' => $this->mug->id, 'quantity' => 1, 'unit_price' => $price]],
        'valid_until' => $page['valid_until'], 'send' => false, 'version' => $page['version']]);
    $first = $open();
    $save($first, 45000)->assertSessionHasNoErrors();
    $save($first, 40000)->assertSessionHasErrors('version');
    expect($open()['lines'][0]['price'])->toBe(45000);
    $save($open(), 40000)->assertSessionHasNoErrors();
});

it('refuses a stale campaign and a stale customer', function () {
    $content = ['id' => ['subject' => 'Halo', 'body' => '<p>Halo</p>'], 'en' => ['subject' => 'Hello', 'body' => '<p>Hello</p>']];
    $campaign = app(SaveCampaign::class)->handle(new Campaign(['type' => 'campaign', 'status' => 'draft']), ['name' => 'News', 'content' => $content]);
    $open = fn (): array => formProp("/admin/commerce/marketing/{$campaign->id}/edit", 'campaign');
    $save = fn (array $page, string $name) => $this->put("/admin/commerce/marketing/{$campaign->id}", [...$page, 'name' => $name]);
    $first = $open();
    $save($first, 'News 1')->assertSessionHasNoErrors();
    $save($first, 'News 2')->assertSessionHasErrors('version');
    expect($campaign->fresh()->name)->toBe('News 1');
    $save($open(), 'News 2')->assertSessionHasNoErrors();

    $customer = Customer::query()->create(['email' => 'ana@example.com', 'name' => 'Ana']);
    $open = fn (): array => formProp("/admin/commerce/customers/{$customer->id}", 'customer');
    $save = fn (array $page, string $note) => $this->put("/admin/commerce/customers/{$customer->id}", ['name' => 'Ana', 'note' => $note, 'version' => $page['version']]);
    $first = $open();
    $customer->update(['orders_count' => 3]);
    $save($first, 'Likes tea')->assertSessionHasNoErrors();
    $save($first, 'Likes coffee')->assertSessionHasErrors('version');
    expect($customer->fresh()->note)->toBe('Likes tea');
    $save($open(), 'Likes coffee')->assertSessionHasNoErrors();
});

it('gives new records no version, and the actions other code calls take none', function () {
    expect(formProp('/admin/commerce/vouchers/create', 'form')['version'])->toBeNull();
    $voucher = Voucher::query()->create(['name' => 'Payday', 'code' => 'PAYDAY', 'type' => 'percent', 'value' => 1000, 'audience' => 'everyone']);
    $values = app(SaveVoucher::class)->values($voucher->fresh());
    app(SaveVoucher::class)->handle($voucher, [...$values, 'name' => 'From the API']);
    expect($voucher->fresh()->name)->toBe('From the API');
});

it('makes the version from values and their order, not from keys or labels', function () {
    $values = ['roles' => ['a', 'b'], 'include' => [['type' => 'product', 'id' => 1, 'label' => 'Mug']], 'tiers' => [['min' => 1], ['min' => 2]]];
    expect(FormVersion::of($values))
        ->toBe(FormVersion::of(['tiers' => [['min' => 1], ['min' => 2]], 'include' => [['id' => 1, 'type' => 'product', 'label' => 'Cup']], 'roles' => ['a', 'b']]))
        ->not->toBe(FormVersion::of([...$values, 'tiers' => [['min' => 2], ['min' => 1]]]))
        ->not->toBe(FormVersion::of([...$values, 'roles' => ['b', 'a']]));
});
