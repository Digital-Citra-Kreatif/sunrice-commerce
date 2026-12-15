<?php

declare(strict_types=1);

/*
 * Store pages (cart, checkout, order, wishlist…), in the visitor's language.
 * Registered by StorefrontRoutes::localized(); $suffix is '' or '.locale'.
 */

use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\Support\Facades\Route;
use Illuminate\View\Middleware\ShareErrorsFromSession;
use Spatie\Honeypot\ProtectAgainstSpam;
use Sunrice\Commerce\Http\Controllers\Storefront;
use Sunrice\Commerce\Http\Middleware\MergeSessionChanges;
use Sunrice\Commerce\Http\Middleware\OrderViewer;
use Sunrice\Commerce\Http\Middleware\ReadOnlySession;
use Sunrice\Commerce\Storefront\StoreAccount;
use Sunrice\Commerce\Storefront\StorefrontRoutes;

/** @var string $suffix */
Route::get(StorefrontRoutes::path('go').'/{type}/{entry}', Storefront\GoController::class)
    ->whereIn('type', ['whatsapp', 'external', 'inquiry'])->whereNumber('entry')
    ->middleware('commerce.noindex')->name('commerce.go'.$suffix);

Route::get(StorefrontRoutes::path('brands'), Storefront\BrandsController::class)->name('commerce.brands'.$suffix);

Route::get(StorefrontRoutes::path('flash_sale'), [Storefront\FlashSaleController::class, 'index'])->name('commerce.flash-sale'.$suffix);
// 0.6.43: the server's clock for countdowns (no slug has an underscore), and "Remind me".
Route::get(StorefrontRoutes::path('flash_sale').'/_clock', [Storefront\FlashSaleController::class, 'clock'])
    ->withoutMiddleware([StartSession::class, ShareErrorsFromSession::class, PreventRequestForgery::class, ValidateCsrfToken::class])
    ->middleware(['commerce.noindex', 'throttle:commerce-search'])->name('commerce.flash-sale.clock'.$suffix);
Route::post(StorefrontRoutes::path('flash_sale').'/{sale}/remind', [Storefront\FlashSaleController::class, 'remind'])->whereNumber('sale')
    ->withoutMiddleware(StartSession::class)
    ->middleware([MergeSessionChanges::class, 'commerce.feature:flash_sales', 'commerce.noindex', ProtectAgainstSpam::class, 'throttle:commerce-stock-alerts'])->name('commerce.flash-sale.remind'.$suffix);
Route::get(StorefrontRoutes::path('flash_sale').'/{sale}', [Storefront\FlashSaleController::class, 'show'])->name('commerce.flash-sale.show'.$suffix);

Route::middleware(['commerce.feature:cart', 'commerce.noindex'])->prefix(StorefrontRoutes::path('cart'))->group(function () use ($suffix): void {
    Route::get('/', [Storefront\CartController::class, 'show'])->name('commerce.cart'.$suffix);
    Route::post('items', [Storefront\CartController::class, 'add'])->middleware([ProtectAgainstSpam::class, 'throttle:commerce-cart'])->name('commerce.cart.add'.$suffix);
    Route::withoutMiddleware(StartSession::class)->middleware(MergeSessionChanges::class)->group(function () use ($suffix): void {
        Route::patch('items/{item}', [Storefront\CartController::class, 'update'])->whereNumber('item')->middleware('throttle:commerce-cart')->name('commerce.cart.update'.$suffix);
        Route::delete('items/{item}', [Storefront\CartController::class, 'remove'])->whereNumber('item')->middleware('throttle:commerce-cart')->name('commerce.cart.remove'.$suffix);
        Route::post('vouchers', [Storefront\CartController::class, 'applyVoucher'])->middleware(['commerce.feature:vouchers', 'throttle:commerce-voucher'])->name('commerce.cart.voucher'.$suffix);
        Route::delete('vouchers/{code}', [Storefront\CartController::class, 'removeVoucher'])->middleware('throttle:commerce-cart')->name('commerce.cart.voucher.remove'.$suffix);
    });
    Route::post('points', [Storefront\CartController::class, 'usePoints'])->middleware(['commerce.feature:loyalty', 'sunrice.account.auth', 'sunrice.account.verified', 'throttle:commerce-cart'])->name('commerce.cart.points'.$suffix);
    Route::get('restore/{token}', Storefront\CartRestoreController::class)->where('token', '[A-Za-z0-9]{40}')->middleware('throttle:commerce-cart')->name('commerce.cart.restore'.$suffix);
});

Route::middleware(['commerce.feature:wishlist', 'commerce.noindex'])->prefix(StorefrontRoutes::path('wishlist'))->group(function () use ($suffix): void {
    Route::get('/', [Storefront\WishlistController::class, 'show'])->name('commerce.wishlist'.$suffix);
    Route::withoutMiddleware(StartSession::class)->middleware(MergeSessionChanges::class)->group(function () use ($suffix): void {
        Route::post('items', [Storefront\WishlistController::class, 'add'])->middleware('throttle:commerce-cart')->name('commerce.wishlist.add'.$suffix);
        Route::delete('items/{product}', [Storefront\WishlistController::class, 'remove'])->whereNumber('product')->middleware('throttle:commerce-cart')->name('commerce.wishlist.remove'.$suffix);
        Route::post('share', [Storefront\WishlistController::class, 'share'])->middleware('throttle:commerce-cart')->name('commerce.wishlist.share'.$suffix);
    });
    Route::get('shared/{token}', [Storefront\WishlistController::class, 'shared'])->name('commerce.wishlist.shared'.$suffix);
});

Route::middleware(['commerce.feature:compare', 'commerce.noindex'])->prefix(StorefrontRoutes::path('compare'))->group(function () use ($suffix): void {
    Route::get('/', [Storefront\CompareController::class, 'show'])->name('commerce.compare'.$suffix);
    Route::withoutMiddleware(StartSession::class)->middleware(MergeSessionChanges::class)->group(function () use ($suffix): void {
        Route::post('items', [Storefront\CompareController::class, 'add'])->middleware('throttle:commerce-cart')->name('commerce.compare.add'.$suffix);
        Route::delete('items/{product}', [Storefront\CompareController::class, 'remove'])->whereNumber('product')->middleware('throttle:commerce-cart')->name('commerce.compare.remove'.$suffix);
    });
});

// Visitors sign in and come back to checkout with their cart.
Route::middleware(['commerce.feature:checkout', 'commerce.noindex', StoreAccount::middleware(), 'sunrice.account.verified'])->prefix(StorefrontRoutes::path('checkout'))->group(function () use ($suffix): void {
    Route::get('/', [Storefront\CheckoutController::class, 'show'])->name('commerce.checkout'.$suffix);
    Route::post('/', [Storefront\CheckoutController::class, 'submit'])->middleware('throttle:commerce-checkout')->name('commerce.checkout.submit'.$suffix);
    Route::withoutMiddleware(StartSession::class)->middleware(MergeSessionChanges::class)->group(function () use ($suffix): void {
        Route::post('location', Storefront\CheckoutLocationController::class)->middleware('throttle:commerce-checkout-location')->name('commerce.checkout.location'.$suffix);
        Route::post('refresh', [Storefront\CheckoutController::class, 'refresh'])->middleware('throttle:commerce-cart')->name('commerce.checkout.refresh'.$suffix);
        Route::post('voucher', [Storefront\CheckoutController::class, 'voucher'])->middleware(['commerce.feature:vouchers', 'throttle:commerce-voucher'])->name('commerce.checkout.voucher'.$suffix);
    });
});

// Back from a payment gateway, perhaps in another browser (an e-wallet app): the payment is checked for anyone,
// and the order is shown to its account only (a visitor signs in first and lands on it).
Route::get(StorefrontRoutes::path('order').'/{key}/payment/return', [Storefront\PayController::class, 'return'])->middleware(['commerce.feature:orders', 'commerce.feature:payments', 'commerce.noindex', 'throttle:commerce-cart'])->name('commerce.order.payment-return'.$suffix);
// An order's pages are its account's. Staff signed in to the admin may also look at the order and quote pages and
// the invoice, read-only (Orders\StaffPreview, "Preview as customer"); every action stays the account's.
Route::middleware(['commerce.feature:orders', 'commerce.noindex', OrderViewer::class])->group(function () use ($suffix): void {
    Route::get(StorefrontRoutes::path('order').'/{key}', [Storefront\OrderController::class, 'show'])->name('commerce.order'.$suffix);
    Route::get(StorefrontRoutes::path('order').'/{key}/invoice', [Storefront\OrderController::class, 'invoice'])->name('commerce.order.invoice'.$suffix);
    Route::get(StorefrontRoutes::path('quote').'/{key}', [Storefront\QuoteController::class, 'show'])->name('commerce.quote'.$suffix);
});
Route::middleware(['commerce.feature:orders', 'commerce.noindex', StoreAccount::middleware()])->group(function () use ($suffix): void {
    Route::get(StorefrontRoutes::path('order').'/{key}/pay', [Storefront\PayController::class, 'show'])->middleware('commerce.feature:payments')->name('commerce.order.pay'.$suffix);
    Route::post(StorefrontRoutes::path('order').'/{key}/pay', [Storefront\PayController::class, 'pay'])->middleware(['commerce.feature:payments', 'throttle:commerce-checkout'])->name('commerce.order.pay.submit'.$suffix);
    Route::post(StorefrontRoutes::path('order').'/{key}/cancel', [Storefront\OrderController::class, 'cancel'])->middleware('throttle:commerce-cart')->name('commerce.order.cancel'.$suffix);
    Route::post(StorefrontRoutes::path('quote').'/{key}/accept', [Storefront\QuoteController::class, 'accept'])->middleware('throttle:commerce-cart')->name('commerce.quote.accept'.$suffix);
    Route::post(StorefrontRoutes::path('quote').'/{key}/decline', [Storefront\QuoteController::class, 'decline'])->middleware('throttle:commerce-cart')->name('commerce.quote.decline'.$suffix);
});

Route::middleware(['commerce.feature:manual_payments', 'commerce.noindex', StoreAccount::middleware()])->prefix(StorefrontRoutes::path('confirm_payment'))->group(function () use ($suffix): void {
    Route::get('/', [Storefront\ConfirmPaymentController::class, 'show'])->name('commerce.confirm-payment'.$suffix);
    Route::post('/', [Storefront\ConfirmPaymentController::class, 'submit'])->middleware([ProtectAgainstSpam::class, 'throttle:commerce-confirm'])->name('commerce.confirm-payment.submit'.$suffix);
});

// Every approved review of a product ("See all reviews"), and one page of them for the All reviews dialog.
Route::get(StorefrontRoutes::path('reviews').'/{product}', [Storefront\ReviewsController::class, 'index'])->whereNumber('product')
    ->middleware('commerce.feature:reviews')->name('commerce.reviews.index'.$suffix);
Route::get(StorefrontRoutes::path('reviews').'/{product}/list', [Storefront\ReviewsController::class, 'list'])->whereNumber('product')
    ->withoutMiddleware([StartSession::class, ShareErrorsFromSession::class, PreventRequestForgery::class, ValidateCsrfToken::class])
    ->middleware([ReadOnlySession::class, 'commerce.feature:reviews'])->name('commerce.reviews.list'.$suffix);
Route::post(StorefrontRoutes::path('reviews').'/{product}', [Storefront\ReviewsController::class, 'store'])->whereNumber('product')
    ->middleware(['commerce.feature:reviews', 'commerce.noindex', ProtectAgainstSpam::class, 'throttle:commerce-reviews'])->name('commerce.reviews.store'.$suffix);

Route::get(StorefrontRoutes::path('feeds').'/products.xml', Storefront\FeedController::class)
    ->middleware(['commerce.feature:product_feeds', 'throttle:commerce-feeds'])->name('commerce.feeds.products'.$suffix);
Route::post(StorefrontRoutes::path('stock_alerts'), [Storefront\StockAlertsController::class, 'store'])
    ->withoutMiddleware(StartSession::class)
    ->middleware([MergeSessionChanges::class, 'commerce.feature:stock_alerts', 'commerce.noindex', ProtectAgainstSpam::class, 'throttle:commerce-stock-alerts'])->name('commerce.stock-alerts.store'.$suffix);

// Downloads keep working while the digital module is off: what was bought stays available.
Route::get(StorefrontRoutes::path('downloads').'/{token}', Storefront\DownloadController::class)
    ->middleware(['commerce.noindex', 'throttle:commerce-downloads'])->name('commerce.download'.$suffix);
