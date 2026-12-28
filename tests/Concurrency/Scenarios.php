<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Tests\Concurrency;

use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\DB;
use Laravel\Socialite\SocialiteServiceProvider;
use Spatie\Honeypot\HoneypotServiceProvider;
use Sunrice\Account\AccountServiceProvider;
use Sunrice\Admin\AdminServiceProvider;
use Sunrice\Cms\CmsServiceProvider;
use Sunrice\Commerce\Cart\Actions\AddToCart;
use Sunrice\Commerce\Cart\CartManager;
use Sunrice\Commerce\Cart\Models\Cart;
use Sunrice\Commerce\Checkout\Actions\PlaceOrder;
use Sunrice\Commerce\Checkout\CheckoutData;
use Sunrice\Commerce\Commerce;
use Sunrice\Commerce\CommerceServiceProvider;
use Sunrice\Commerce\Customers\Actions\SaveAddress;
use Sunrice\Commerce\Customers\CurrentCustomer;
use Sunrice\Commerce\Customers\Models\Address;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Loyalty\Wallet;
use Sunrice\Commerce\Orders\Actions\MarkOrderPaid;
use Sunrice\Commerce\Orders\Actions\RecordRefund;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\OrderStateMachine;
use Sunrice\Commerce\Payments\Actions\RecordPaymentResult;
use Sunrice\Commerce\Payments\Models\Payment;
use Sunrice\Commerce\Payments\PaymentRecheck;
use Sunrice\Commerce\Payments\PaymentResult;
use Sunrice\Commerce\Wishlist\WishlistManager;
use Sunrice\Notifications\NotificationsServiceProvider;
use Workbench\App\Commerce\FakeRedirectGateway;
use Workbench\App\Commerce\TestTransfer;
use Workbench\App\Models\User;
use Workbench\App\Providers\AdminPanelProvider;

/**
 * What one worker of a concurrency test does (worker.php): each method
 * gets the test's arguments and returns something JSON can carry. An
 * exception is the worker's answer too (its class is compared).
 */
final class Scenarios
{
    /** The providers TestCase::getPackageProviders() loads. */
    public const PROVIDERS = [
        AdminServiceProvider::class,
        CmsServiceProvider::class,
        HoneypotServiceProvider::class,
        SocialiteServiceProvider::class,
        AccountServiceProvider::class,
        NotificationsServiceProvider::class,
        CommerceServiceProvider::class,
        AdminPanelProvider::class,
    ];

    /** What checkoutStore() registers in the test's own process. */
    public static function boot(Application $app): void
    {
        $app->make(Commerce::class)->registerPaymentMethod(TestTransfer::class);
    }

    private static function signIn(int $userId): User
    {
        $user = User::query()->findOrFail($userId);
        auth(CurrentCustomer::guard())->setUser($user);

        return $user;
    }

    /** @param  array{cart: int, user: int, input: array<string, mixed>}  $a  @return int the order id */
    public static function placeCart(array $a): int
    {
        self::signIn((int) $a['user']);
        $cart = Cart::query()->findOrFail((int) $a['cart']);

        // `hash`: the totals the shopper saw (a changed total is refused with CheckoutChanged).
        return app(PlaceOrder::class)->handle($cart, CheckoutData::fromCart($cart)->merge($a['input']), $a['hash'] ?? null)->order->id;
    }

    /** @param  array{user: int, variant: int, quantity?: int}  $a  @return int the line's quantity after this add */
    public static function addToCart(array $a): int
    {
        self::signIn((int) $a['user']);
        app(CartManager::class)->refresh();

        return app(AddToCart::class)->handle((int) $a['variant'], (int) ($a['quantity'] ?? 1))->quantity;
    }

    /**
     * A guest's tap of Add to cart in a browser session that has no cart
     * cookie yet (its first add): only the session id is shared.
     *
     * @param  array{session: string, variant: int, quantity?: int}  $a  @return int the cart it went into
     */
    public static function guestAddToCart(array $a): int
    {
        $session = app('session')->driver();
        $session->setId($a['session']);
        $session->start();
        request()->setLaravelSession($session);
        app(CartManager::class)->refresh();

        return app(AddToCart::class)->handle((int) $a['variant'], (int) ($a['quantity'] ?? 1))->cart_id;
    }

    /**
     * A tap of the wishlist heart (add, or remove when `remove` is set): by a
     * guest whose browser has no wishlist cookie yet (`session`) or by an
     * account (`user`).
     *
     * @param  array{session?: string, user?: int, product: int, variant?: int|null, remove?: bool}  $a  @return int the wishlist it used (0 when none)
     */
    public static function tapWishlist(array $a): int
    {
        if (isset($a['user'])) {
            self::signIn((int) $a['user']);
        } else {
            $session = app('session')->driver();
            $session->setId((string) $a['session']);
            $session->start();
            request()->setLaravelSession($session);
        }
        $wishlists = app(WishlistManager::class);
        $variant = isset($a['variant']) ? (int) $a['variant'] : null;
        if (! empty($a['remove'])) {
            $wishlists->remove((int) $a['product'], $variant);

            return $wishlists->current()?->id ?? 0;
        }

        return $wishlists->add((int) $a['product'], $variant)->wishlist_id;
    }

    /** @param  array{payment: int, reference?: string}  $a */
    public static function gatewayPaid(array $a): bool
    {
        $payment = Payment::query()->findOrFail((int) $a['payment']);

        return app(RecordPaymentResult::class)->handle($payment, PaymentResult::paid($payment->amount, $a['reference'] ?? 'GW-1'), Actor::gateway('test_transfer'));
    }

    /**
     * commerce:tick's payment re-check, on a gateway that says the payment is paid (two servers' ticks, or one
     * overlapping the next). @return int how many payments it changed
     */
    public static function recheck(): int
    {
        app(Commerce::class)->registerPaymentMethod(FakeRedirectGateway::class);
        FakeRedirectGateway::$status = 'paid';

        return app(PaymentRecheck::class)();
    }

    /** @param  array{payment: int}  $a */
    public static function expirePayment(array $a): bool
    {
        return app(RecordPaymentResult::class)->handle(Payment::query()->findOrFail((int) $a['payment']), PaymentResult::expired(), Actor::system());
    }

    /** @param  array{order: int}  $a */
    public static function cancel(array $a): string
    {
        return app(OrderStateMachine::class)->transition(Order::query()->findOrFail((int) $a['order']), 'cancelled', Actor::system(), 'race')->status;
    }

    /** @param  array{order: int}  $a */
    public static function markPaid(array $a): int
    {
        return app(MarkOrderPaid::class)->handle(Order::query()->findOrFail((int) $a['order']), Actor::system())->id;
    }

    /** @param  array{order: int, amount: int, restock?: bool}  $a */
    public static function refund(array $a): int
    {
        return app(RecordRefund::class)->handle(Order::query()->findOrFail((int) $a['order']), (int) $a['amount'], [], 'race', (bool) ($a['restock'] ?? false), Actor::system())->id;
    }

    /**
     * Spends points inside a transaction that read the wallet first (as
     * placing an order does): the read pins a MySQL snapshot, then every
     * worker waits for the others before debiting.
     *
     * @param  array{customer: int, points: int, at: float}  $a  @return int points taken
     */
    public static function debitAfterRead(array $a): int
    {
        return DB::transaction(function () use ($a): int {
            DB::table('commerce_customers')->where('id', (int) $a['customer'])->value('loyalty_points');
            while (microtime(true) < (float) $a['at']) {
                usleep(100);
            }

            return app(Wallet::class)->debit((int) $a['customer'], (int) $a['points'], 'redeem');
        });
    }

    /**
     * A bonus with a reference (once per customer), credited by many workers at once.
     *
     * @param  array{customer: int, points: int, reference: string}  $a  @return int points added
     */
    public static function creditBonus(array $a): int
    {
        return app(Wallet::class)->credit((int) $a['customer'], (int) $a['points'], 'bonus', reference: $a['reference']);
    }

    /**
     * An address saved to the address book. Each worker waits just before
     * the insert (or update), so all of them are between reading the address
     * book and writing to it at the same time.
     *
     * @param  array{customer: int, input: array<string, mixed>, address?: int}  $a  @return int the address id
     */
    public static function saveAddress(array $a): int
    {
        Address::saving(function (): void {
            usleep(300_000);
        });
        $address = isset($a['address']) ? Address::query()->findOrFail((int) $a['address']) : null;

        return app(SaveAddress::class)->handle(Customer::query()->findOrFail((int) $a['customer']), $a['input'], $address)->id;
    }

    public static function openHostedPage(array $a): int
    {
        $draft = Order::onlyTrashed()->findOrFail($a['order']);
        app(FakeRedirectGateway::class)->start($draft, $draft->payments()->sole());

        return FakeRedirectGateway::$created;
    }
}
