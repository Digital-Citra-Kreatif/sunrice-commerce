<?php

declare(strict_types=1);

use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Spatie\Permission\Models\Role;
use Sunrice\Commerce\Checkout\CheckoutMode;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Pricing\PricingContext;
use Sunrice\Commerce\Promotions\Vouchers\AutoVouchers;
use Sunrice\Commerce\Settings\StoreSettings;
use Workbench\App\Models\User;

// Checkout is for accounts: these tests shop signed in (as Rina, unless a test signs someone else in).
beforeEach(fn () => buyer());

beforeEach(function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    config(['honeypot.enabled' => false]);
    $this->mug = checkoutStore();
});

function offerQuotes(array $values): void
{
    app(StoreSettings::class)->saveSection('checkout', $values);
    app()->forgetScopedInstances();
}

it('sends the cart as a quote request from an Online store checkout when offered', function () {
    offerQuotes(['quote_requests' => 'everyone']);
    $cart = cartWith([[$this->mug, 2]]);
    $this->get('/checkout')->assertOk()->assertSee('value="request_quote"', false)->assertSee(__('commerce::checkout.quote_instead.button'));

    // The payment method chosen and any totals seen don't matter: nothing is paid.
    $this->post('/checkout', [...checkoutInput(), 'totals_hash' => 'stale', 'action' => 'request_quote'])->assertRedirectContains('/quote/');
    $quote = Order::query()->sole();
    expect([$quote->type, $quote->status, $quote->number, $quote->payment_method])->toBe(['quote', 'requested', null, null])
        ->and($quote->quote_number)->toStartWith('Q-')
        ->and($quote->payments()->count())->toBe(0)
        ->and($this->mug->fresh()->stock_quantity)->toBe(5)
        ->and($cart->fresh()->status)->toBe('converted');

    // Place order still places an order.
    $cart = cartWith([[$this->mug, 1]]);
    $input = checkoutInput();
    $this->post('/checkout', [...$input, 'totals_hash' => seenHash($cart, $input), 'action' => 'place'])->assertRedirectContains('/order/');
    expect(Order::query()->where('type', 'order')->count())->toBe(1);
});

it('offers quote requests only when switched on, and with roles only to those customers', function () {
    $cart = cartWith([[$this->mug, 1]]);
    $this->get('/checkout')->assertOk()->assertDontSee('value="request_quote"', false);
    // Not offered: the button's action is refused (nothing placed).
    $this->post('/checkout', [...checkoutInput(), 'action' => 'request_quote'])->assertRedirect('/checkout#shipping');
    expect(Order::query()->count())->toBe(0);

    offerQuotes(['quote_requests' => 'roles', 'quote_request_roles' => ['Wholesale']]);
    $this->get('/checkout')->assertDontSee('value="request_quote"', false);

    Role::findOrCreate('Wholesale', 'web');
    $buyer = User::query()->create(['name' => 'Toko Grosir', 'email' => 'grosir@example.com', 'password' => bcrypt('password'), 'email_verified_at' => now()]);
    $buyer->assignRole('Wholesale');
    $this->actingAs($buyer, 'account');
    app()->forgetScopedInstances();
    expect(app(CheckoutMode::class)->quoteOffered())->toBeTrue();

    // In Quotation mode every checkout is a quote already: no second button.
    app(StoreSettings::class)->saveSection('general', ['selling_mode' => 'quote']);
    app()->forgetScopedInstances();
    expect(app(CheckoutMode::class)->quoteOffered())->toBeFalse()
        ->and(app(CheckoutMode::class)->quotesPossible())->toBeTrue();
});

/** Counts the cart calculations (CartView::for) of the next requests; true: made while placing the order. @return ArrayObject<int, bool> */
function countCartCalculations(): ArrayObject
{
    $calls = new ArrayObject;
    app()->extend(AutoVouchers::class, fn (AutoVouchers $inner) => new class($inner, $calls) extends AutoVouchers
    {
        /** @param  ArrayObject<int, bool>  $calls */
        public function __construct(private AutoVouchers $inner, private ArrayObject $calls) {}

        public function enabled(): bool
        {
            return $this->inner->enabled();
        }

        public function calculate(array $lines, PricingContext $ctx, array $entered, array $declined = []): array
        {
            $this->calls->append($ctx->placing);

            return $this->inner->calculate($lines, $ctx, $entered, $declined);
        }
    });

    return $calls;
}

it('calculates the cart once for an order, under the locks, when quotes are not offered', function () {
    $cart = cartWith([[$this->mug, 1]]);
    $input = checkoutInput();
    $hash = seenHash($cart, $input);
    $calls = countCartCalculations();

    $this->post('/checkout', [...$input, 'totals_hash' => $hash, 'action' => 'place'])->assertRedirectContains('/order/');
    expect($calls->getArrayCopy())->toBe([true])
        ->and(Order::query()->sole()->type)->toBe('order')
        ->and(app(CheckoutMode::class)->quoteRequested())->toBeFalse();
});

it('looks for a price on request before placing when quotes are offered', function () {
    offerQuotes(['quote_requests' => 'everyone']);
    $cart = cartWith([[$this->mug, 1]]);
    $input = checkoutInput();
    $hash = seenHash($cart, $input);
    $calls = countCartCalculations();

    $this->post('/checkout', [...$input, 'totals_hash' => $hash, 'action' => 'place'])->assertRedirectContains('/order/');
    expect($calls->getArrayCopy())->toBe([false, true])
        // Only a quote request switches the checkout to one.
        ->and(app(CheckoutMode::class)->quoteRequested())->toBeFalse();
});

it('makes every checkout a quote in Quotation mode, calculating the cart once', function () {
    app(StoreSettings::class)->saveSection('general', ['selling_mode' => 'quote']);
    app()->forgetScopedInstances();
    $cart = cartWith([[$this->mug, 1]]);
    $input = checkoutInput();
    $hash = seenHash($cart, $input);
    $calls = countCartCalculations();

    $this->post('/checkout', [...$input, 'totals_hash' => $hash, 'action' => 'place'])->assertRedirectContains('/quote/');
    expect($calls->getArrayCopy())->toBe([true])
        ->and(Order::query()->sole()->type)->toBe('quote');
});
