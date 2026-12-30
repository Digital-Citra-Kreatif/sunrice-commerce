<?php

declare(strict_types=1);

use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Support\Facades\Notification;
use Spatie\Permission\Models\Role;
use Sunrice\Account\Events\Registered;
use Sunrice\Account\Profiles\Models\Profile;
use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Models\Term;
use Sunrice\Commerce\Cart\Models\Cart;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Loyalty\Actions\SaveLoyaltyRule;
use Sunrice\Commerce\Loyalty\ExpiryReminders;
use Sunrice\Commerce\Loyalty\GiftCards;
use Sunrice\Commerce\Loyalty\Loyalty;
use Sunrice\Commerce\Loyalty\Models\LoyaltyRule;
use Sunrice\Commerce\Loyalty\Models\LoyaltyTransaction;
use Sunrice\Commerce\Loyalty\Wallet;
use Sunrice\Commerce\Marketing\CustomerUnsubscribe;
use Sunrice\Commerce\Notifications\StoreEmail;
use Sunrice\Commerce\Orders\Actions\MarkOrderPaid;
use Sunrice\Commerce\Orders\Actions\RecordRefund;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\Listeners\ReleaseReservations;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\Models\OrderItem;
use Sunrice\Commerce\Orders\OrderStateMachine;
use Sunrice\Commerce\Orders\OrderStatus;
use Sunrice\Commerce\Reviews\Models\Review;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Shipping\Models\ShippingMethod;
use Workbench\App\Models\User;

/*
 * Loyalty earning rules (per category, priority, date windows, roles), spending rules (minimum,
 * maximum, share of the order, sale items, steps), bonuses, reminders and the shopper's view of them.
 * A furniture store: a sofa (1.000.000, Sofas), a vase (100.000, Accessories) and the mug (50.000),
 * shipping 10.000; the default rate is 2%.
 */

beforeEach(function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    config(['honeypot.enabled' => false]);
    $this->mug = checkoutStore();
    $this->sofas = term('product_categories', 'Sofas');
    $this->accessories = term('product_categories', 'Accessories');
    $this->sofa = loyaltyProduct('Sofa', 'SOFA', 1000000, $this->sofas);
    $this->vase = loyaltyProduct('Vase', 'VASE', 100000, $this->accessories);
    app(ToggleFeature::class)->handle('loyalty', true);
    loyaltySettings();
    $this->user = User::query()->create(['name' => 'Rina', 'email' => 'rina@example.com', 'password' => 'secret-pass', 'email_verified_at' => now()]);
    $this->customer = Customer::forUser($this->user);
    $this->customer->save();
    $this->actingAs($this->user, 'account');
});

function loyaltyProduct(string $title, string $sku, int $price, Term $category, array $variant = []): Variant
{
    $entry = publishProduct(['variants' => [['id' => strtolower($sku), 'sku' => $sku, 'price' => $price, 'weight' => 1000, 'track_stock' => true, 'initial_stock' => 10, ...$variant]]], title: $title);
    Entry::query()->findOrFail($entry->id)->terms()->attach($category->id);

    return Variant::query()->where('sku', $sku)->firstOrFail();
}

/** @param  array<string, mixed>  $values */
function loyaltySettings(array $values = []): void
{
    app(StoreSettings::class)->saveSection('loyalty', ['earn_percent' => 2, ...$values]);
    app()->forgetScopedInstances();
}

/** @param  array<string, mixed>  $values  the admin form's values */
function loyaltyRule(array $values): LoyaltyRule
{
    $rule = app(SaveLoyaltyRule::class)->handle(new LoyaltyRule, ['name' => 'Rule', 'active' => true, 'type' => 'rate', 'audience' => 'everyone', 'priority' => 0, ...$values]);
    app()->forgetScopedInstances();

    return $rule;
}

/** @param  array<string, string>  $replace */
function idText(string $key, array $replace = []): string
{
    return (string) __($key, $replace, 'id');
}

function categoryTarget(Term $term): array
{
    return [['type' => 'term', 'id' => $term->id, 'label' => 'Category']];
}

function placeLoyaltyOrder(Cart $cart, array $input = []): Order
{
    $input = checkoutInput($input);
    test()->post('/checkout', [...$input, 'action' => 'place', 'totals_hash' => seenHash($cart, $input)])->assertRedirect();
    app()->forgetScopedInstances();

    return Order::query()->latest('id')->firstOrFail();
}

function completeLoyaltyOrder(Order $order): Order
{
    if (! $order->isPaid() && $order->total > 0) {
        app(MarkOrderPaid::class)->handle($order, Actor::system());
    }
    app(OrderStateMachine::class)->transition($order->fresh(), OrderStatus::COMPLETED, Actor::system());

    return $order->fresh();
}

function lineOf(Order $order, Variant $variant): OrderItem
{
    return $order->items()->where('variant_id', $variant->id)->firstOrFail();
}

it('earns each category\'s rate, the default for the rest, and says so in the cart and at checkout', function () {
    loyaltyRule(['name' => 'Sofas earn 5%', 'percent' => 5, 'targets' => categoryTarget($this->sofas)]);
    loyaltyRule(['name' => 'Accessories earn 3%', 'percent' => 3, 'targets' => categoryTarget($this->accessories)]);
    $cart = cartWith([[$this->sofa, 1], [$this->vase, 1], [$this->mug, 1]]);

    // 1.000.000 × 5% + 100.000 × 3% + 50.000 × 2%; shipping earns nothing.
    $this->get('/cart')->assertOk()->assertSee(idText('commerce::storefront.points.order', ['points' => '54.000']));
    $this->withCredentials()->postJson('/checkout/refresh', checkoutInput())->assertOk()->assertJsonPath('totals.total.amount', 1160000)
        ->assertJsonPath('summary', fn (string $html) => str_contains($html, '54.000'));

    $order = placeLoyaltyOrder($cart);
    expect(lineOf($order, $this->sofa)->meta['points_rate'])->toBe(500)
        ->and(lineOf($order, $this->vase)->meta['points_rate'])->toBe(300)
        ->and(lineOf($order, $this->mug)->meta['points_rate'])->toBe(200);
    completeLoyaltyOrder($order);
    expect($this->customer->fresh()->loyalty_points)->toBe(54000)
        ->and($order->fresh()->meta('loyalty.items'))->toBe([lineOf($order, $this->sofa)->id => 50000, lineOf($order, $this->vase)->id => 3000, lineOf($order, $this->mug)->id => 1000]);
});

it('lets the highest priority win, then the bigger rate, and leaves excluded products to the default', function () {
    loyaltyRule(['name' => 'Sofas earn 5%', 'percent' => 5, 'targets' => categoryTarget($this->sofas), 'priority' => 0]);
    loyaltyRule(['name' => 'Sofas earn 4%', 'percent' => 4, 'targets' => categoryTarget($this->sofas), 'priority' => 0]);
    loyaltyRule(['name' => 'Everything 1%', 'percent' => 1, 'priority' => 5, 'exclude' => categoryTarget($this->sofas)]);
    $rates = app(Loyalty::class)->rates(['sofa' => ['variant' => $this->sofa, 'net' => 0], 'vase' => ['variant' => $this->vase, 'net' => 0]], now(), []);
    // Sofa: both sofa rules tie on priority, the bigger rate wins; the 1% rule leaves sofas out.
    expect($rates)->toBe(['sofa' => 500, 'vase' => 100]);

    loyaltyRule(['name' => 'Sofas 0% (clearance)', 'percent' => 0, 'targets' => categoryTarget($this->sofas), 'priority' => 9]);
    expect(app(Loyalty::class)->rates(['sofa' => ['variant' => $this->sofa, 'net' => 0]], now(), []))->toBe(['sofa' => 0]);
});

it('gives a role its own rate and keeps others on the general one', function () {
    Role::findOrCreate('vip', 'account');
    loyaltyRule(['name' => 'Sofas earn 5%', 'percent' => 5, 'targets' => categoryTarget($this->sofas)]);
    loyaltyRule(['name' => 'VIP sofas 8%', 'percent' => 8, 'targets' => categoryTarget($this->sofas), 'audience' => 'roles', 'roles' => ['vip'], 'priority' => 10]);
    $line = ['sofa' => ['variant' => $this->sofa, 'net' => 0]];
    expect(app(Loyalty::class)->rates($line, now(), []))->toBe(['sofa' => 500])
        ->and(app(Loyalty::class)->rates($line, now(), ['vip']))->toBe(['sofa' => 800]);

    $this->user->assignRole('vip');
    $order = placeLoyaltyOrder(cartWith([[$this->sofa, 1]]));
    expect(completeLoyaltyOrder($order)->meta('loyalty.earned'))->toBe(80000);
});

it('doubles points in a date window, keeps what checkout promised after it ends, and caps the order', function () {
    loyaltyRule(['name' => 'Sofas earn 5%', 'percent' => 5, 'targets' => categoryTarget($this->sofas)]);
    $weekend = loyaltyRule(['name' => 'Double points weekend', 'type' => 'multiplier', 'multiplier' => 2,
        'dates' => ['start' => now()->subHour()->toIso8601String(), 'end' => now()->addDay()->toIso8601String()]]);
    expect($weekend->describe())->toBe('×2');
    $cart = cartWith([[$this->sofa, 1], [$this->mug, 1]]);
    $this->get('/cart')->assertSee(idText('commerce::storefront.points.order', ['points' => '102.000']));   // (50.000 + 1.000) × 2
    $order = placeLoyaltyOrder($cart);

    // Completed after the weekend, and with the rules changed meanwhile: the rates kept on the lines count.
    $this->travel(3)->days();
    LoyaltyRule::query()->where('name', 'Sofas earn 5%')->delete();
    app()->forgetScopedInstances();
    expect(completeLoyaltyOrder($order)->meta('loyalty.earned'))->toBe(102000);

    // Placed after the window: no multiplier.
    $later = placeLoyaltyOrder(cartWith([[$this->mug, 2]]));
    expect(completeLoyaltyOrder($later)->meta('loyalty.earned'))->toBe(2000);

    // The order maximum caps the total; the lines share it in proportion.
    loyaltySettings(['max_points' => 30000]);
    $capped = completeLoyaltyOrder(placeLoyaltyOrder(cartWith([[$this->sofa, 1], [$this->vase, 1], [$this->mug, 1]])));
    $items = $capped->meta('loyalty.items');
    // Default 2% now on everything: 20.000 + 2.000 + 1.000 = 23.000, under the cap.
    expect($capped->meta('loyalty.earned'))->toBe(23000)->and(array_sum($items))->toBe(23000);
});

it('takes back what refunded lines earned, a share for an amount, everything (and the first order bonus) for the rest', function () {
    loyaltySettings(['bonus_first_order' => 25000]);
    loyaltyRule(['name' => 'Sofas earn 5%', 'percent' => 5, 'targets' => categoryTarget($this->sofas)]);
    loyaltyRule(['name' => 'Accessories earn 3%', 'percent' => 3, 'targets' => categoryTarget($this->accessories)]);
    $order = completeLoyaltyOrder(placeLoyaltyOrder(cartWith([[$this->sofa, 2], [$this->vase, 1], [$this->mug, 1]])));
    // 2 × 50.000 + 3.000 + 1.000, plus the first order bonus.
    expect($order->meta('loyalty.earned'))->toBe(104000)->and($this->customer->fresh()->loyalty_points)->toBe(129000);
    $refund = app(RecordRefund::class);

    // The vase back: its 3.000 points, not 104.000 × 100.000 / 2.160.000 (4.814).
    $refund->handle($order, 100000, [['order_item_id' => lineOf($order, $this->vase)->id, 'quantity' => 1]], 'Broken', false, Actor::system());
    expect($this->customer->fresh()->loyalty_points)->toBe(126000);

    // One of the two sofas, refunded at half its price (a goodwill split): half of its 50.000.
    $refund->handle($order->fresh(), 500000, [['order_item_id' => lineOf($order, $this->sofa)->id, 'quantity' => 1]], null, false, Actor::system());
    expect($this->customer->fresh()->loyalty_points)->toBe(126000 - 25000);

    // An amount without lines (the shipping): the order's share.
    $refund->handle($order->fresh(), 10000, [], null, false, Actor::system());
    expect($this->customer->fresh()->loyalty_points)->toBe(101000 - intdiv(104000 * 10000, 2160000));

    // The rest: every earned point goes, and the first order bonus with it.
    $refund->handle($order->fresh(), $order->fresh()->paid_total - $order->fresh()->refunded_total, [], null, false, Actor::system());
    expect($order->fresh()->status)->toBe(OrderStatus::REFUNDED)
        ->and($this->customer->fresh()->loyalty_points)->toBe(0)
        ->and((int) LoyaltyTransaction::query()->where('kind', 'revoke')->sum('points'))->toBe(-129000);
});

it('takes back a capped line\'s share of the cap', function () {
    loyaltySettings(['max_points' => 30000]);
    loyaltyRule(['name' => 'Sofas earn 5%', 'percent' => 5, 'targets' => categoryTarget($this->sofas)]);
    $order = completeLoyaltyOrder(placeLoyaltyOrder(cartWith([[$this->sofa, 1], [$this->vase, 1]])));
    // 50.000 + 2.000 earned, capped at 30.000: the vase's share is 2.000 / 52.000 of it.
    $vase = lineOf($order, $this->vase);
    expect($order->meta('loyalty.earned'))->toBe(30000)->and($order->meta('loyalty.items')[$vase->id])->toBe(1154);

    app(RecordRefund::class)->handle($order, 100000, [['order_item_id' => $vase->id, 'quantity' => 1]], null, false, Actor::system());
    expect($this->customer->fresh()->loyalty_points)->toBe(30000 - 1154);
});

it('explains why points can\'t be used yet: too few, too small an order, only sale items', function () {
    loyaltySettings(['redeem_min_points' => 10000, 'redeem_min_order' => 200000, 'redeem_exclude_sale' => true]);
    app(Wallet::class)->credit($this->customer, 5000, 'adjust');
    $cart = cartWith([[$this->sofa, 1]]);
    $lines = function (array $lines) use ($cart): void {
        $cart->items()->delete();
        foreach ($lines as [$variant, $qty]) {
            $cart->items()->create(['variant_id' => $variant->id, 'quantity' => $qty]);
        }
    };
    $this->withCredentials()->postJson('/checkout/refresh', checkoutInput(['use_points' => '1']))->assertOk()
        ->assertJsonPath('totals.points.amount', 0)
        ->assertJsonPath('points_html', fn (string $html) => str_contains($html, e(idText('commerce::checkout.points.blocked_min_points', ['points' => '10.000', 'balance' => '5.000']))));

    app(Wallet::class)->credit($this->customer, 20000, 'adjust');
    $lines([[$this->mug, 1]]);
    $this->withCredentials()->postJson('/checkout/refresh', checkoutInput(['use_points' => '1']))->assertOk()->assertJsonPath('totals.points.amount', 0)
        ->assertJsonPath('points_html', fn (string $html) => str_contains($html, e(idText('commerce::checkout.points.blocked_min_order', ['amount' => 'Rp200.000']))));

    // The vase on sale (below its compare-at price): with sale items left out, nothing is left for points.
    $this->vase->update(['compare_at_price' => 150000]);
    // Only the shipping is left for points.
    $lines([[$this->vase, 3]]);
    $this->withCredentials()->postJson('/checkout/refresh', checkoutInput(['use_points' => '1']))->assertOk()->assertJsonPath('totals.points.amount', 10000)
        ->assertJsonPath('points_html', fn (string $html) => str_contains($html, e(idText('commerce::checkout.points.limit_because', ['points' => '10.000', 'reasons' => idText('commerce::checkout.points.reason_sale')]))));
    // With free shipping nothing is.
    ShippingMethod::query()->where('type', 'flat')->update(['settings' => json_encode(['cost' => 0])]);
    $this->withCredentials()->postJson('/checkout/refresh', checkoutInput(['use_points' => '1']))->assertOk()->assertJsonPath('totals.points.amount', 0)
        ->assertJsonPath('points_html', fn (string $html) => str_contains($html, e(idText('commerce::checkout.points.blocked_sale_only'))));
    ShippingMethod::query()->where('type', 'flat')->update(['settings' => json_encode(['cost' => 10000])]);
    // With a full-price product beside it, points pay for that one (and the shipping) only.
    $lines([[$this->vase, 2], [$this->sofa, 1]]);
    app(Wallet::class)->credit($this->customer, 2000000, 'adjust');
    $this->withCredentials()->postJson('/checkout/refresh', checkoutInput(['use_points' => '1']))->assertOk()
        ->assertJsonPath('totals.points.amount', 1010000)->assertJsonPath('totals.total.amount', 200000);
});

it('shows the points card: balance, switch, amount with "Use max", the saving and the limit that holds now', function () {
    loyaltySettings(['redeem_min_points' => 10000, 'redeem_max_percent' => 30, 'redeem_max_points' => 20000, 'redeem_step' => 1000, 'redeem_exclude_sale' => true]);
    app(Wallet::class)->credit($this->customer, 100000, 'adjust');
    cartWith([[$this->sofa, 1]]);
    $html = $this->withCredentials()->postJson('/checkout/refresh', checkoutInput(['use_points' => '1']))->assertOk()
        ->assertJsonPath('totals.points.amount', 20000)->json('points_html');
    expect($html)
        ->toContain(e(idText('commerce::checkout.points.balance', ['points' => '100.000'])))
        ->toContain(e(idText('commerce::checkout.points.worth', ['value' => 'Rp100.000'])))
        ->toContain('role="switch" name="use_points" value="1" class="commerce-switch__input" checked')
        ->toContain('name="points_amount" value="20.000"')
        ->toContain('data-max="20000" data-step="1000" data-min="10000"')
        ->toContain(e(idText('commerce::checkout.points.use_max', ['points' => '20.000'])))
        ->toContain(idText('commerce::checkout.points.saving', ['amount' => '<strong data-commerce-points-saving>Rp20.000</strong>']))
        // One limit line (the per-order maximum holds, not the 30%), then each rule once under "How points work".
        ->toContain(e(idText('commerce::checkout.points.limit_per_order', ['points' => '20.000'])))
        ->toContain(e(idText('commerce::account.points.how_title')))
        ->toContain(e(idText('commerce::account.points.spend_min_points', ['points' => '10.000'])))
        ->toContain(e(idText('commerce::account.points.spend_step', ['points' => '1.000'])))
        ->toContain(e(idText('commerce::account.points.spend_max_percent', ['percent' => '30%'])))
        ->toContain(e(idText('commerce::account.points.spend_max_points', ['points' => '20.000'])))
        ->toContain(e(idText('commerce::account.points.spend_no_sale')))
        ->not->toContain(e(idText('commerce::account.points.spend_min_order', ['amount' => 'Rp0'])));
    expect(substr_count($html, '20.000'))->toBe(5); // amount, "Use max", "You save", the limit line, the rule (data-max has no dots): nowhere else
});

it('hides the rule lines of spending settings that are off, and the limit line when the whole balance can be used', function () {
    loyaltySettings(['redeem_max_percent' => 30]);
    app(Wallet::class)->credit($this->customer, 50000, 'adjust');
    cartWith([[$this->sofa, 1]]);
    $html = $this->withCredentials()->postJson('/checkout/refresh', checkoutInput(['use_points' => '1']))->assertOk()
        ->assertJsonPath('totals.points.amount', 50000)->json('points_html');
    expect($html)
        ->toContain(e(idText('commerce::account.points.spend_max_percent', ['percent' => '30%'])))
        ->not->toContain('id="checkout-points-limit"')
        ->not->toContain(e(idText('commerce::account.points.spend_step', ['points' => '1'])))
        ->not->toContain(e(idText('commerce::account.points.spend_no_sale')))
        ->not->toContain(e(idText('commerce::account.points.spend_max_points', ['points' => '0'])))
        ->not->toContain(e(idText('commerce::account.points.spend_min_points', ['points' => '0'])));

    // No spending limits at all: no "How points work" disclosure.
    loyaltySettings(['redeem_max_percent' => 0]);
    $html = $this->withCredentials()->postJson('/checkout/refresh', checkoutInput(['use_points' => '1']))->assertOk()->json('points_html');
    expect($html)->not->toContain('commerce-points-use__how')->toContain('name="points_amount" value="50.000"');
});

it('shows why the balance can\'t be used as one line, with the switch disabled and no amount field', function () {
    loyaltySettings(['redeem_min_points' => 10000, 'redeem_step' => 1000]);
    app(Wallet::class)->credit($this->customer, 4000, 'adjust');
    cartWith([[$this->sofa, 1]]);
    $html = $this->withCredentials()->postJson('/checkout/refresh', checkoutInput(['use_points' => '1']))->assertOk()
        ->assertJsonPath('totals.points.amount', 0)->json('points_html');
    expect($html)
        ->toContain(e(idText('commerce::checkout.points.blocked_min_points', ['points' => '10.000', 'balance' => '4.000'])))
        ->toContain('class="commerce-switch__input" disabled')
        ->toContain('commerce-points-use--blocked')
        ->not->toContain('name="use_points"')
        ->not->toContain('name="points_amount"')
        ->not->toContain('commerce-points-use__how')
        ->not->toContain('data-commerce-points-saving');
    // The page itself (not only the refresh) renders the same card.
    $this->get('/checkout')->assertOk()->assertSee('commerce-points-use--blocked', false);

    app(Wallet::class)->credit($this->customer, 96000, 'adjust');
    $this->get('/checkout')->assertOk()->assertSee('role="switch" name="use_points" value="1" class="commerce-switch__input"', false)
        ->assertSee('name="points_amount" value="100.000"', false)->assertDontSee('commerce-points-use--blocked', false);
});

it('limits points to a share of the order and a maximum, in steps, and uses the amount chosen', function () {
    loyaltySettings(['redeem_min_points' => 10000, 'redeem_max_percent' => 30, 'redeem_max_points' => 500000, 'redeem_step' => 1000]);
    app(Wallet::class)->credit($this->customer, 400000, 'adjust');
    $cart = cartWith([[$this->sofa, 1]]);
    // 30% of 1.010.000 is 303.000.
    $this->withCredentials()->postJson('/checkout/refresh', checkoutInput(['use_points' => '1']))->assertOk()
        ->assertJsonPath('totals.points.amount', 303000)->assertJsonPath('totals.total.amount', 707000)
        ->assertJsonPath('points_html', fn (string $html) => str_contains($html, e(idText('commerce::checkout.points.limit_because', ['points' => '303.000', 'reasons' => idText('commerce::checkout.points.reason_percent', ['percent' => '30%'])])))
            && str_contains($html, e(idText('commerce::account.points.spend_max_percent', ['percent' => '30%']))) && str_contains($html, e(idText('commerce::account.points.spend_max_points', ['points' => '500.000'])))
            && str_contains($html, 'name="points_amount" value="303.000"'));
    $this->withCredentials()->postJson('/checkout/refresh', checkoutInput(['use_points' => '1', 'points_amount' => '150.000']))->assertJsonPath('totals.points.amount', 150000);
    // Rounded down to the step; below the minimum: the minimum.
    $this->withCredentials()->postJson('/checkout/refresh', checkoutInput(['use_points' => '1', 'points_amount' => '12345']))->assertJsonPath('totals.points.amount', 12000);
    $this->withCredentials()->postJson('/checkout/refresh', checkoutInput(['use_points' => '1', 'points_amount' => '5000']))->assertJsonPath('totals.points.amount', 10000);
    $this->withCredentials()->postJson('/checkout/refresh', checkoutInput(['use_points' => '1', 'points_amount' => '999999']))->assertJsonPath('totals.points.amount', 303000);

    // The maximum per order below the share.
    loyaltySettings(['redeem_min_points' => 10000, 'redeem_max_percent' => 30, 'redeem_max_points' => 200000, 'redeem_step' => 1000]);
    $this->withCredentials()->postJson('/checkout/refresh', checkoutInput(['use_points' => '1', 'points_amount' => '']))->assertJsonPath('totals.points.amount', 200000);

    // Placing it takes exactly that from the wallet, earns on the rest, and cancelling gives it back.
    $order = placeLoyaltyOrder($cart->fresh(), ['use_points' => '1', 'points_amount' => '150.000']);
    expect($order->total)->toBe(1010000 - 150000)->and($this->customer->fresh()->loyalty_points)->toBe(250000);
    expect(app(Loyalty::class)->earnable($order))->toBe(intdiv(20000 * 860000, 1010000));
    app(ReleaseReservations::class)->release($order->fresh());
    expect($this->customer->fresh()->loyalty_points)->toBe(400000);
});

it('gives sign-up, first order and review bonuses once each', function () {
    loyaltySettings(['bonus_signup' => 10000, 'bonus_first_order' => 20000, 'bonus_review' => 5000]);
    $new = User::query()->create(['name' => 'Ana', 'email' => 'ana@example.com', 'password' => 'secret-pass', 'email_verified_at' => now()]);
    event(new Registered($new, Profile::forUser($new), [], 'id'));
    event(new Registered($new, Profile::forUser($new), [], 'id'));
    $ana = Customer::query()->where('user_id', $new->id)->sole();
    expect($ana->loyalty_points)->toBe(10000)->and(LoyaltyTransaction::query()->where('customer_id', $ana->id)->sole()->reference)->toBe('signup');

    $first = completeLoyaltyOrder(placeLoyaltyOrder(cartWith([[$this->mug, 1]])));
    completeLoyaltyOrder(placeLoyaltyOrder(cartWith([[$this->mug, 1]])));
    // 1.000 + 1.000 earned, the first order bonus once.
    expect($this->customer->fresh()->loyalty_points)->toBe(22000);

    // A review of something bought, when approved; once per product. Not one of something not bought.
    $review = Review::query()->create(['product_id' => $this->mug->product_id, 'customer_id' => $this->customer->id, 'order_id' => $first->id, 'name' => 'Rina', 'rating' => 5, 'body' => 'Lovely', 'status' => 'pending']);
    expect($this->customer->fresh()->loyalty_points)->toBe(22000);
    $review->update(['status' => 'approved']);
    $review->update(['status' => 'rejected']);
    $review->update(['status' => 'approved']);
    Review::query()->create(['product_id' => $this->sofa->product_id, 'customer_id' => $this->customer->id, 'name' => 'Rina', 'rating' => 5, 'body' => 'Never bought it', 'status' => 'approved']);
    expect($this->customer->fresh()->loyalty_points)->toBe(27000);

    $this->get('/account/points')->assertOk()->assertSee(idText('commerce::account.points.bonuses.review'))->assertSee(idText('commerce::account.points.bonuses.first_order'))
        ->assertSee(idText('commerce::account.points.bonus_signup', ['points' => '<strong>+10.000</strong>']), false)->assertSee(idText('commerce::account.points.bonus_review', ['points' => '<strong>+5.000</strong>']), false);
});

it('emails the points earned, and reminds customers who accept marketing before points expire, once', function () {
    Notification::fake();
    loyaltySettings(['expiry_days' => 30, 'expiry_reminder_days' => 14]);
    completeLoyaltyOrder(placeLoyaltyOrder(cartWith([[$this->mug, 2]])));
    Notification::assertSentOnDemand(StoreEmail::class, function (StoreEmail $n) {
        if ($n->key !== 'points_earned') {
            return false;
        }
        $mail = $n->toMail(null);
        expect($mail->subject)->toBe(idText('commerce::emails.points_earned.subject', ['points' => '2.000', 'number' => $n->order->displayNumber()]))->and((string) $mail->render())->toContain('2.000');

        return true;
    });

    $other = Customer::query()->create(['email' => 'no-news@example.com', 'user_id' => User::query()->create(['name' => 'B', 'email' => 'no-news@example.com', 'password' => 'secret-pass'])->id]);
    app(Wallet::class)->credit($other, 3000, 'adjust');
    $this->customer->forceFill(['accepts_marketing' => true, 'marketing_consent_at' => now()])->save();

    $this->travel(10)->days();
    expect(app(ExpiryReminders::class)())->toBe(0);
    $this->travel(7)->days();
    expect(app(ExpiryReminders::class)())->toBe(1)->and(app(ExpiryReminders::class)())->toBe(0);
    Notification::assertSentOnDemand(StoreEmail::class, function (StoreEmail $n, array $channels, $notifiable) {
        if ($n->key !== 'points_expiring') {
            return false;
        }
        $mail = $n->toMail(null);
        expect($notifiable->routes['mail'])->toBe('rina@example.com')->and($mail->subject)->toStartWith('2.000 poin')
            ->and((string) $mail->render())->toContain(CustomerUnsubscribe::url($this->customer));

        return true;
    });
    // One email: the customer who doesn't accept marketing emails got none, and isn't looked at again.
    expect(LoyaltyTransaction::query()->where('customer_id', $other->id)->whereNull('reminded_at')->exists())->toBeFalse();

    // The unsubscribe link asks to confirm, then withdraws the consent.
    $url = CustomerUnsubscribe::url($this->customer);
    $this->get($url)->assertOk()->assertSee('rina@example.com');
    $this->get(str_replace(CustomerUnsubscribe::token($this->customer->id), str_repeat('0', 40), $url))->assertNotFound();
    $this->post($url)->assertOk();
    expect($this->customer->fresh()->accepts_marketing)->toBeFalse();

    // And they expire on time (commerce:prune).
    $this->travel(14)->days();
    expect(app(Wallet::class)->expireDue())->toBe(5000)->and($this->customer->fresh()->loyalty_points)->toBe(0);
});

it('shows "Earn N points" on the product page for the visitor, unless switched off', function () {
    loyaltyRule(['name' => 'Sofas earn 5%', 'percent' => 5, 'targets' => categoryTarget($this->sofas)]);
    $this->get('/products/sofa')->assertOk()->assertSee('data-commerce-points-earn', false)
        ->assertSee('<strong data-commerce-points-earn-amount>50.000</strong>', false)
        ->assertSee('data-points="{&quot;'.$this->sofa->id.'&quot;:50000}"', false);
    $this->get('/products/mug')->assertOk()->assertSee('<strong data-commerce-points-earn-amount>1.000</strong>', false);

    loyaltySettings(['show_on_product' => false]);
    $this->get('/products/sofa')->assertOk()->assertDontSee('data-commerce-points-earn', false);
    loyaltySettings();
    config(['commerce.storefront.points_earn' => false]);
    $this->get('/products/sofa')->assertOk()->assertDontSee('data-commerce-points-earn', false);
    $this->get('/cart')->assertDontSee('data-commerce-points-earn-order', false);
});

it('shows guests the same points line as signed-in shoppers, without a sign-in prompt', function () {
    auth('account')->forgetUser();
    $this->app['auth']->guard('account')->forgetUser();
    cartWith([[$this->mug, 1]]);
    $html = $this->get('/cart')->assertOk()->assertSee(idText('commerce::storefront.points.order', ['points' => '1.000']))->getContent();
    preg_match('~<p class="commerce-totals__points-earn"[^>]*>(.*?)</p>~s', (string) $html, $line);
    expect($line[1] ?? null)->not->toBeNull()->not->toContain('<a ');
    expect(trans()->has('commerce::storefront.points.order_guest'))->toBeFalse();
});

it('shows how points are earned and spent, what expires soon and each movement on the points page', function () {
    loyaltySettings(['expiry_days' => 20, 'redeem_min_points' => 10000, 'redeem_max_percent' => 30]);
    loyaltyRule(['name' => 'Sofas earn 5%', 'percent' => 5, 'targets' => categoryTarget($this->sofas)]);
    loyaltyRule(['name' => 'Double points weekend', 'type' => 'multiplier', 'multiplier' => 2,
        'dates' => ['start' => now()->addDays(2)->toIso8601String(), 'end' => now()->addDays(4)->toIso8601String()]]);
    app(Wallet::class)->credit($this->customer, 12000, 'earn');

    $this->get('/account/points')->assertOk()
        ->assertSee(idText('commerce::account.points.earn_default', ['percent' => '<strong>2%</strong>']), false)
        ->assertSee(idText('commerce::account.points.earn_rule', ['rate' => '5%', 'name' => 'Sofas earn 5%']))
        ->assertSee(idText('commerce::account.points.earn_rule', ['rate' => '×2', 'name' => 'Double points weekend']).' '.idText('commerce::account.points.rule_from', ['date' => '']))
        ->assertSee(idText('commerce::account.points.spend_min_points', ['points' => '<strong>10.000</strong>']), false)
        ->assertSee(idText('commerce::account.points.spend_max_percent', ['percent' => '<strong>30%</strong>']), false)
        ->assertSee(idText('commerce::account.points.expiring', ['points' => '12.000', 'date' => '']))
        ->assertSee('12.000 poin', false);
});

it('lets staff manage earning rules in the admin, and validates them', function () {
    actingAsUserWith(['commerce.loyalty.manage'], 'rules@example.com');
    $this->get('/admin/commerce/loyalty/rules')->assertRedirect('/admin/commerce/loyalty/earning');
    $this->get('/admin/commerce/loyalty/earning')->assertOk()->assertInertia(fn ($p) => $p->component('Commerce/Loyalty/Section')->where('form', null));
    $this->get('/admin/commerce/loyalty/rules/create')->assertOk()->assertInertia(fn ($p) => $p->component('Commerce/Shared/SchemaForm'));

    $this->post('/admin/commerce/loyalty/rules', ['values' => ['name' => 'Sofas', 'active' => true, 'type' => 'rate', 'percent' => 120, 'audience' => 'everyone']])
        ->assertSessionHasErrors('values.percent');
    $this->post('/admin/commerce/loyalty/rules', ['values' => ['name' => 'Sofas', 'active' => true, 'type' => 'rate', 'percent' => 5, 'audience' => 'everyone',
        'targets' => categoryTarget($this->sofas), 'dates' => ['start' => now()->addDay()->toIso8601String(), 'end' => now()->toIso8601String()]]])
        ->assertSessionHasErrors('values.dates');
    $this->post('/admin/commerce/loyalty/rules', ['values' => ['name' => 'Sofas earn 5%', 'active' => true, 'type' => 'rate', 'percent' => 5, 'audience' => 'everyone',
        'targets' => categoryTarget($this->sofas)]])->assertRedirect();
    $rule = LoyaltyRule::query()->sole();
    // toEqual: MySQL's JSON type stores an object's keys in its own order.
    expect($rule->percent)->toBe(500)->and($rule->targets)->toEqual([['type' => 'term', 'id' => $this->sofas->id]]);

    $this->get('/admin/commerce/loyalty/earning')->assertInertia(fn ($p) => $p->where('rules.rows.data.0.earns', '5%')->where('rules.rows.data.0.summary', '5% on Sofas, always')->where('rules.rows.data.0.status', 'Active'));
    $this->put("/admin/commerce/loyalty/rules/{$rule->id}", ['values' => ['name' => 'Double', 'active' => true, 'type' => 'multiplier', 'multiplier' => 2, 'audience' => 'everyone']])
        ->assertSessionHasNoErrors();
    expect($rule->fresh())->type->toBe('multiplier')->multiplier->toBe(200)->percent->toBe(0);
    $this->delete("/admin/commerce/loyalty/rules/{$rule->id}")->assertRedirect('/admin/commerce/loyalty/earning');
    expect(LoyaltyRule::query()->count())->toBe(0);

    actingAsUserWith(['commerce.customers.view'], 'nope@example.com');
    $this->get('/admin/commerce/loyalty/rules')->assertForbidden();
});

it('leaves gift cards out of the minimum order to redeem points', function () {
    loyaltySettings(['redeem_min_order' => 200000]);
    app(Wallet::class)->credit($this->customer, 50000, 'adjust');
    publishProduct(['gift_card' => true, 'variants' => [['id' => 'card', 'sku' => 'CARD', 'price' => 200000]]], title: 'Card');
    $card = Variant::query()->where('sku', 'CARD')->firstOrFail();
    // 50.000 of products and a 200.000 gift card: the gift card doesn't lift the order over the minimum.
    cartWith([[$this->mug, 1], [$card, 1]]);
    $this->withCredentials()->postJson('/checkout/refresh', checkoutInput(['use_points' => '1']))->assertOk()
        ->assertJsonPath('totals.points.amount', 0)
        ->assertJsonPath('points_html', fn (string $html) => str_contains($html, e(idText('commerce::checkout.points.blocked_min_order', ['amount' => 'Rp200.000']))));
});

it('tells shoppers every rule that decides their points: the earning minimum, the steps, nothing about earning when nothing earns', function () {
    loyaltySettings(['min_subtotal' => 500000, 'max_points' => 30000, 'redeem_step' => 1000]);
    $this->get('/account/points')->assertOk()
        ->assertSee(idText('commerce::account.points.min_order', ['amount' => '<strong>Rp500.000</strong>']), false)
        ->assertSee(idText('commerce::account.points.max', ['max' => '<strong>30.000</strong>']), false)
        ->assertSee(idText('commerce::account.points.spend_step', ['points' => '<strong>1.000</strong>']), false)
        ->assertSee(idText('commerce::account.points.spend_rate', ['value' => '<strong>Rp1</strong>']), false);
    // The product page says a smaller order earns nothing.
    $this->get('/products/vase')->assertOk()->assertSee(explode(':points', idText('commerce::storefront.points.earn_min', ['amount' => 'Rp500.000']))[1]);

    // No rate, no rule, no bonus: no "How you earn" at all (points only as a wallet, e.g. gift cards).
    loyaltySettings(['earn_percent' => 0, 'min_subtotal' => 500000, 'bonus_signup' => 0]);
    $this->get('/account/points')->assertOk()->assertDontSee(idText('commerce::account.points.earn_title'))
        ->assertDontSee(idText('commerce::account.points.min_order', ['amount' => '<strong>Rp500.000</strong>']), false)
        ->assertSee(idText('commerce::account.points.spend_title'));
});

it('opens the points page on a summary card: the balance, its value, what expires soon, Shop now and the how-it-works link', function () {
    loyaltySettings(['expiry_days' => 365]);
    app(Wallet::class)->credit($this->customer, 12000, 'earn', expiresAt: now()->addDays(10));
    app(Wallet::class)->credit($this->customer, 30000, 'earn');

    $html = $this->get('/account/points')->assertOk()
        ->assertSeeInOrder([idText('commerce::account.points.available'), '42.000', idText('commerce::account.points.value', ['value' => 'Rp42.000']),
            idText('commerce::account.points.expiring', ['points' => '12.000', 'date' => '']), 'href="#how-points-work"',
            idText('commerce::account.points.activity'), idText('commerce::account.points.how_title'), idText('commerce::account.points.gift_card.title')], false)
        ->assertDontSee(idText('commerce::account.points.expiring_none', ['days' => 30]))
        ->getContent();
    expect(substr_count((string) $html, '<details class="commerce-points__rules"'))->toBe(2)
        ->and((string) $html)->not->toContain('<details class="commerce-points__rules" open');

    // Nothing within 30 days: says so in the same card.
    LoyaltyTransaction::query()->where('points', 12000)->update(['expires_at' => now()->addDays(200)]);
    $this->get('/account/points')->assertOk()->assertSee(idText('commerce::account.points.expiring_none', ['days' => 30]));
});

it('shows a zero balance without a value line, and an empty activity that says how points come', function () {
    $this->get('/account/points')->assertOk()
        ->assertSee('<strong>0</strong>', false)
        ->assertDontSee(idText('commerce::account.points.value', ['value' => 'Rp0']))
        ->assertDontSee(idText('commerce::account.points.expiring_none', ['days' => 30]))
        ->assertSee(idText('commerce::account.points.none').' '.idText('commerce::account.points.none_earn'));

    // A wallet-only store (nothing earns): no promise about earning.
    loyaltySettings(['earn_percent' => 0, 'bonus_signup' => 0]);
    $this->get('/account/points')->assertOk()->assertSee(idText('commerce::account.points.none'))->assertDontSee(idText('commerce::account.points.none_earn'));
});

it('writes each earn and spend rule from its setting and leaves out the ones that are off', function () {
    loyaltySettings(['max_points' => 500000, 'bonus_signup' => 10000, 'bonus_first_order' => 25000, 'bonus_review' => 5000,
        'redeem_min_points' => 10000, 'redeem_min_order' => 3000000, 'redeem_max_percent' => 30, 'redeem_max_points' => 20000, 'redeem_exclude_sale' => true]);
    loyaltyRule(['name' => 'Sofas', 'percent' => 5, 'targets' => categoryTarget($this->sofas)]);
    $this->get('/account/points')->assertOk()
        ->assertSee(idText('commerce::account.points.earn_default', ['percent' => '<strong>2%</strong>']).' ('.idText('commerce::account.points.earn_rule', ['rate' => '5%', 'name' => 'Sofas']).')', false)
        ->assertSee(idText('commerce::account.points.bonus_signup', ['points' => '<strong>+10.000</strong>']), false)
        ->assertSee(idText('commerce::account.points.bonus_first_order', ['points' => '<strong>+25.000</strong>']), false)
        ->assertSee(idText('commerce::account.points.max', ['max' => '<strong>500.000</strong>']), false)
        ->assertSee(idText('commerce::account.points.spend_min_order', ['amount' => '<strong>Rp3.000.000</strong>']), false)
        ->assertSee(idText('commerce::account.points.spend_max_both', ['percent' => '<strong>30%</strong>', 'points' => '<strong>20.000</strong>']), false)
        ->assertSee(idText('commerce::account.points.spend_no_sale'))
        ->assertSee(idText('commerce::account.points.spend_note'))
        // Earning and spending caps never sit in one list: the earn cap is in Earn, the spend cap in Spend.
        ->assertSeeInOrder([idText('commerce::account.points.earn_title'), '500.000', idText('commerce::account.points.spend_title'), '20.000'], false);

    loyaltySettings(['max_points' => 0, 'bonus_signup' => 0, 'bonus_first_order' => 0, 'bonus_review' => 0,
        'redeem_min_points' => 0, 'redeem_min_order' => 0, 'redeem_max_percent' => 0, 'redeem_max_points' => 20000, 'redeem_exclude_sale' => false, 'redeem_step' => 1]);
    LoyaltyRule::query()->delete();
    $html = (string) $this->get('/account/points')->assertOk()
        ->assertSee(idText('commerce::account.points.spend_max_points', ['points' => '<strong>20.000</strong>']), false)
        ->getContent();
    $off = [
        'bonus_signup' => ['points' => '<strong>+10.000</strong>'], 'bonus_first_order' => ['points' => '<strong>+25.000</strong>'],
        'bonus_review' => ['points' => '<strong>+5.000</strong>'], 'max' => ['max' => '<strong>500.000</strong>'],
        'spend_min_points' => ['points' => '<strong>10.000</strong>'], 'spend_min_order' => ['amount' => '<strong>Rp3.000.000</strong>'],
        'spend_max_percent' => ['percent' => '<strong>30%</strong>'], 'spend_step' => ['points' => '<strong>1.000</strong>'], 'spend_no_sale' => [],
    ];
    foreach ($off as $key => $replace) {
        expect($html)->not->toContain(idText('commerce::account.points.'.$key, $replace));
    }
    // What stays: the 2% line, the rate and the one spend cap.
    expect(substr_count($html, '<li>'))->toBe(3);
});

it('lists the newest ten movements and shows more on request, with the expiry of earned points', function () {
    loyaltySettings(['expiry_days' => 365]);
    foreach (range(1, 23) as $i) {
        app(Wallet::class)->credit($this->customer, $i * 1000, 'earn');
    }
    $first = (string) $this->get('/account/points')->assertOk()->getContent();
    expect(substr_count($first, 'class="commerce-points__row"'))->toBe(10)
        ->and($first)->toContain('+23.000')->not->toContain('+13.000')
        ->and($first)->toContain(e('/account/points?history=20#points-row-11'))
        ->and($first)->toContain(idText('commerce::account.points.expires', ['date' => '']));

    $second = (string) $this->get('/account/points?history=20')->assertOk()->getContent();
    expect(substr_count($second, 'class="commerce-points__row"'))->toBe(20)->and($second)->toContain('+4.000')->toContain('id="points-row-11"');
    $last = (string) $this->get('/account/points?history=30')->assertOk()->getContent();
    expect(substr_count($last, 'class="commerce-points__row"'))->toBe(23)->and($last)->not->toContain('?history=40')
        ->and($last)->not->toContain(idText('commerce::account.points.show_more'));

    // A spend is shown neutral, with a minus sign.
    app(Wallet::class)->debit($this->customer, 5000, 'redeem');
    $this->get('/account/points')->assertOk()->assertSee('<span class="commerce-points__change ">−5.000</span>', false);
});

it('answers a gift card code in the gift card box: errors under the field, success above it', function () {
    $this->from('/account/points')->post('/account/points/gift-card', ['code' => 'NOPE-NOPE-NOPE'])
        ->assertRedirect('/account/points#gift-card')->assertSessionHasErrors(['code' => idText('commerce::account.points.gift_card.unknown')])->assertSessionHasInput('code', 'NOPE-NOPE-NOPE');
    $this->get('/account/points')->assertOk()
        ->assertSeeInOrder(['id="gift-card"', 'value="NOPE-NOPE-NOPE"', 'aria-invalid="true"', idText('commerce::account.points.gift_card.unknown')], false);

    $this->post('/account/points/gift-card', ['code' => ''])->assertRedirect('/account/points#gift-card')->assertSessionHasErrors('code');

    $card = app(GiftCards::class)->make(50000);
    $this->post('/account/points/gift-card', ['code' => $card->code])->assertRedirect('/account/points#gift-card');
    $this->get('/account/points')->assertOk()
        ->assertSeeInOrder(['id="gift-card"', idText('commerce::account.points.gift_card.redeemed', ['points' => '50.000', 'value' => 'Rp50.000']), 'name="code"'], false)
        ->assertDontSee('commerce-message--success" role="status">'.e(idText('commerce::account.points.gift_card.redeemed', ['points' => '50.000', 'value' => 'Rp50.000'])).'</p>'."\n".'        ', false);
});

describe('Shop → Loyalty (tabs)', function () {
    it('shows each tab to the staff with its permission', function () {
        actingAsUserWith(['commerce.settings.loyalty'], 'settings@example.com');
        $this->get('/admin/commerce/loyalty/earning')->assertOk()->assertInertia(fn ($p) => $p->component('Commerce/Loyalty/Section')
            ->where('tabs', fn ($t) => collect($t)->pluck('key')->all() === ['earning', 'spending', 'bonuses', 'expiry', 'gift-cards'])
            ->where('form.fields', fn ($f) => collect($f)->pluck('handle')->all() === ['earn_percent', 'min_subtotal', 'max_points', 'include', 'exclude'])
            ->where('form.action', '/admin/commerce/loyalty/settings/earning')->where('rules', null)->where('check.url', 'commerce/loyalty/check'));
        $this->get('/admin/commerce/loyalty/spending')->assertInertia(fn ($p) => $p->where('form.fields', fn ($f) => collect($f)->pluck('handle')->all()
            === ['redeem_min_points', 'redeem_max_points', 'redeem_max_percent', 'redeem_min_order', 'redeem_step', 'redeem_exclude_sale']));
        $this->get('/admin/commerce/loyalty/bonuses')->assertInertia(fn ($p) => $p->where('form.fields', fn ($f) => collect($f)->pluck('handle')->all()
            === ['bonus_signup', 'bonus_first_order', 'bonus_review', 'bonus_review_verified']));
        $this->get('/admin/commerce/loyalty/expiry')->assertInertia(fn ($p) => $p->where('form.fields', fn ($f) => collect($f)->pluck('handle')->all()
            === ['expiry_days', 'expiry_reminder_days', 'show_on_product'])->missing('emails'));
        $this->get('/admin/commerce/loyalty/gift-cards')->assertInertia(fn ($p) => $p->where('giftCards', null)
            ->where('form.fields', fn ($f) => collect($f)->pluck('handle')->all() === ['gift_card_valid_days', 'gift_card_points_expiry_days']));
        $this->get('/admin/commerce/loyalty/customers')->assertForbidden();

        actingAsUserWith(['commerce.loyalty.manage'], 'manager@example.com');
        $this->get('/admin/commerce/loyalty/earning')->assertInertia(fn ($p) => $p->where('form', null)->has('rules.rows')
            ->where('tabs', fn ($t) => collect($t)->pluck('key')->all() === ['earning', 'customers']));
        $this->get('/admin/commerce/loyalty/spending')->assertForbidden();
        $this->put('/admin/commerce/loyalty/settings/spending', ['values' => ['redeem_step' => 1000]])->assertForbidden();

        actingAsUserWith(['commerce.gift-cards.manage'], 'cards@example.com');
        $this->get('/admin/commerce/loyalty')->assertRedirect('/admin/commerce/loyalty/gift-cards');
        $this->get('/admin/commerce/loyalty/earning')->assertForbidden();

        actingAsUserWith(['commerce.settings.loyalty', 'commerce.settings.emails'], 'emails@example.com');
        $this->get('/admin/commerce/loyalty/expiry')->assertInertia(fn ($p) => $p->where('emails', fn ($e) => collect($e)->pluck('href')->all()
            === ['commerce/settings/emails/points_earned', 'commerce/settings/emails/points_expiring']));
        $this->get('/admin/commerce/loyalty/nope')->assertNotFound();
    });

    it('sends the old pages to their tab, and leaves loyalty out of the settings menu', function () {
        actingAsUserWith(['commerce.settings.loyalty', 'commerce.settings.general', 'commerce.loyalty.manage', 'commerce.gift-cards.manage'], 'all@example.com');
        $this->get('/admin/commerce/settings/loyalty')->assertRedirect('/admin/commerce/loyalty/earning');
        $this->get('/admin/commerce/loyalty')->assertRedirect('/admin/commerce/loyalty/earning');
        $this->get('/admin/commerce/loyalty/rules')->assertRedirect('/admin/commerce/loyalty/earning');
        $this->get('/admin/commerce/gift-cards')->assertRedirect('/admin/commerce/loyalty/gift-cards');
        $this->get('/admin/commerce/settings/general')->assertInertia(fn ($p) => $p->where('sections', fn ($s) => ! collect($s)->contains('key', 'loyalty')));
        $this->get('/admin/commerce')->assertInertia(function ($p) {
            $items = collect($p->toArray()['props']['navigation'])->flatMap(fn ($g) => $g['items']);
            expect($items->firstWhere('key', 'commerce-loyalty'))->label->toBe('Loyalty')->url->toEndWith('commerce/loyalty')
                ->and($items->pluck('key'))->not->toContain('commerce-loyalty-rules')
                ->and(collect($items->firstWhere('key', 'commerce-promotions')['children'] ?? [])->pluck('key'))->not->toContain('commerce-gift-cards');
        });
    });

    it('saves a tab into the same loyalty settings, leaving the others as stored', function () {
        loyaltySettings(['redeem_step' => 1000, 'bonus_signup' => 5000, 'expiry_days' => 365, 'gift_card_valid_days' => 30]);
        $before = app(StoreSettings::class)->section('loyalty');
        actingAsUserWith(['commerce.settings.loyalty'], 'settings@example.com');

        $this->put('/admin/commerce/loyalty/settings/spending', ['values' => ['redeem_step' => 500, 'redeem_max_percent' => 30, 'earn_percent' => 9]])
            ->assertSessionHasNoErrors()->assertSessionHas('success', 'Settings saved.');
        app(StoreSettings::class)->flush();
        $after = app(StoreSettings::class)->section('loyalty');
        expect($after['redeem_step'])->toBe(500)->and((float) $after['redeem_max_percent'])->toBe(30.0)
            ->and($after['earn_percent'])->toBe($before['earn_percent'])->and($after['bonus_signup'])->toBe(5000)
            ->and($after['expiry_days'])->toBe(365)->and($after['gift_card_valid_days'])->toBe(30);

        $this->put('/admin/commerce/loyalty/settings/earning', ['values' => ['earn_percent' => 120]])->assertSessionHasErrors('values.earn_percent');
        $this->put('/admin/commerce/loyalty/settings/earning', ['values' => ['earn_percent' => 3, 'min_subtotal' => 100000]])->assertSessionHasNoErrors();
        $this->put('/admin/commerce/loyalty/settings/bonuses', ['values' => ['bonus_signup' => 7000, 'bonus_review_verified' => true]])->assertSessionHasNoErrors();
        $this->put('/admin/commerce/loyalty/settings/expiry', ['values' => ['expiry_days' => 90, 'expiry_reminder_days' => 7, 'show_on_product' => false]])->assertSessionHasNoErrors();
        $this->put('/admin/commerce/loyalty/settings/gift-cards', ['values' => ['gift_card_valid_days' => 60, 'gift_card_points_expiry_days' => 0]])->assertSessionHasNoErrors();
        $this->put('/admin/commerce/loyalty/settings/customers', ['values' => []])->assertNotFound();
        app(StoreSettings::class)->flush();
        expect(app(StoreSettings::class)->section('loyalty'))->toMatchArray([
            'earn_percent' => 3, 'min_subtotal' => 100000, 'redeem_step' => 500, 'bonus_signup' => 7000, 'expiry_days' => 90,
            'expiry_reminder_days' => 7, 'show_on_product' => false, 'gift_card_valid_days' => 60, 'gift_card_points_expiry_days' => 0,
        ]);
        // The old Settings → Loyalty save still takes the whole section.
        $this->put('/admin/commerce/settings/loyalty', ['values' => [...app(StoreSettings::class)->section('loyalty'), 'redeem_step' => 2000]])->assertSessionHasNoErrors();
    });

    it('explains what a product earns and why', function () {
        loyaltyRule(['name' => 'Sofas', 'percent' => 5, 'priority' => 10, 'targets' => categoryTarget($this->sofas)]);
        Role::findOrCreate('vip', 'account');
        loyaltyRule(['name' => 'VIP double', 'type' => 'multiplier', 'multiplier' => 2, 'audience' => 'roles', 'roles' => ['vip']]);
        actingAsUserWith(['commerce.loyalty.manage'], 'rules@example.com');

        $this->getJson('/admin/commerce/loyalty/check?q=Sofa')->assertOk()
            ->assertJsonPath('data.0.label', 'Sofa')->assertJsonPath('data.0.rate', '5%')->assertJsonPath('data.0.points', '50,000')
            ->assertJsonPath('data.0.reason', 'Rule: Sofas (instead of the 2% default)');
        $this->getJson('/admin/commerce/loyalty/check?q=VASE')->assertJsonPath('data.0.rate', '2%')->assertJsonPath('data.0.points', '2,000')
            ->assertJsonPath('data.0.reason', 'The default rate.');
        $this->getJson('/admin/commerce/loyalty/check?q=Vase&role=vip')->assertJsonPath('data.0.rate', '4%')
            ->assertJsonPath('data.0.reason', 'The default rate. ×2 from the rule VIP double.');
        $this->getJson('/admin/commerce/loyalty/check?q=')->assertExactJson(['data' => []]);

        actingAsUserWith(['commerce.customers.view'], 'nope@example.com');
        $this->getJson('/admin/commerce/loyalty/check?q=Sofa')->assertForbidden();
    });

    it('is gone with the loyalty module off', function () {
        actingAsUserWith(['commerce.settings.loyalty', 'commerce.loyalty.manage', 'commerce.gift-cards.manage'], 'all@example.com');
        app(ToggleFeature::class)->handle('loyalty', false);
        foreach (['/admin/commerce/loyalty', '/admin/commerce/loyalty/earning', '/admin/commerce/loyalty/gift-cards', '/admin/commerce/loyalty/rules',
            '/admin/commerce/settings/loyalty', '/admin/commerce/gift-cards', '/admin/commerce/loyalty/check?q=Sofa'] as $url) {
            $this->get($url)->assertNotFound();
        }
        $this->put('/admin/commerce/loyalty/settings/spending', ['values' => ['redeem_step' => 1]])->assertNotFound();
        $this->get('/admin/commerce')->assertInertia(fn ($p) => $p->where('navigation', fn ($nav) => ! collect($nav)->flatMap(fn ($g) => $g['items'])->contains('key', 'commerce-loyalty')));
    });
});

it('lists a dated loyalty rule in a column that lets the page name the zone', function () {
    config(['commerce.timezone' => 'Asia/Jakarta']);
    actingAsSuperAdmin();
    loyaltyRule(['name' => 'Double points', 'type' => 'multiplier', 'multiplier' => 2, 'dates' => ['start' => '2026-10-19T14:30:00', 'end' => null]]);

    $this->get('/admin/commerce/loyalty/earning')->assertOk()->assertInertia(fn ($page) => $page
        ->where('rules.rows.data.0.summary', fn ($line) => str_ends_with($line, '19 Oct 2026, 14:30'))
        ->where('rules.columns', fn ($columns) => collect($columns)->firstWhere('key', 'summary')['type'] === 'datetime'));
});
