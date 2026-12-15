<?php

declare(strict_types=1);

use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\Support\Facades\Route;
use Illuminate\View\Middleware\ShareErrorsFromSession;
use Sunrice\Commerce\Http\Controllers\Api;
use Sunrice\Commerce\Http\Middleware\JsonResponseHeaders;
use Sunrice\Commerce\Http\Middleware\MergeSessionChanges;
use Sunrice\Commerce\Http\Middleware\ReadOnlySession;
use Sunrice\Commerce\Storefront\StorefrontRoutes;

/*
 * JSON endpoints for commerce.js, in the visitor's language (web group:
 * session + CSRF). Registered by StorefrontRoutes::localized(); $suffix is
 * '' or '.locale'.
 */

/** @var string $suffix */
Route::prefix(StorefrontRoutes::path('api'))->middleware(JsonResponseHeaders::class)->group(function () use ($suffix): void {
    // Background reads and fire-and-forget beacons must never write the session back: a slow
    // background XHR finishing after a concurrent navigation (e.g. GET /checkout → /account/login)
    // would overwrite `account.intended` or flash data with its pre-navigation session snapshot.
    $noSessionWrite = [StartSession::class, ShareErrorsFromSession::class, PreventRequestForgery::class, ValidateCsrfToken::class];

    Route::get('regions', Api\RegionsController::class)
        ->withoutMiddleware($noSessionWrite)
        ->name('commerce.api.regions'.$suffix);
    Route::get('product-search/count', Api\ProductSearchCountController::class)
        ->withoutMiddleware($noSessionWrite)
        ->middleware([ReadOnlySession::class, 'commerce.feature:catalog', 'commerce.noindex', 'throttle:commerce-search'])
        ->name('commerce.api.product-search.count'.$suffix);
    // The search log's beacon (navigator.sendBeacon from commerce.js): a counter, so no CSRF token or session is needed.
    Route::post('search-log', Api\SearchLogController::class)
        ->middleware(['commerce.feature:analytics', 'commerce.noindex', 'throttle:commerce-tracking'])
        ->withoutMiddleware($noSessionWrite)
        ->name('commerce.api.search-log'.$suffix);

    // Tracking (docs/tracking.md): catalog items for view_item / view_item_list, and the events kept for the next page.
    Route::get('track/items', [Api\TrackingController::class, 'items'])
        ->withoutMiddleware($noSessionWrite)
        ->middleware([ReadOnlySession::class, 'commerce.noindex', 'throttle:commerce-tracking'])->name('commerce.api.track.items'.$suffix);
    Route::get('track/events', [Api\TrackingController::class, 'events'])
        ->withoutMiddleware($noSessionWrite)
        ->middleware([ReadOnlySession::class, 'commerce.noindex', 'throttle:commerce-tracking'])->name('commerce.api.track.events'.$suffix);

    Route::middleware(['commerce.feature:cart', 'throttle:commerce-cart', 'commerce.noindex'])->group(function () use ($suffix, $noSessionWrite): void {
        Route::get('cart', [Api\CartApiController::class, 'show'])
            ->withoutMiddleware($noSessionWrite)
            ->middleware(ReadOnlySession::class)
            ->name('commerce.api.cart'.$suffix);
        Route::withoutMiddleware(StartSession::class)->middleware(MergeSessionChanges::class)->group(function () use ($suffix): void {
            Route::post('cart/items', [Api\CartApiController::class, 'add'])->name('commerce.api.cart.add'.$suffix);
            Route::patch('cart/items/{item}', [Api\CartApiController::class, 'update'])->whereNumber('item')->name('commerce.api.cart.update'.$suffix);
            Route::delete('cart/items/{item}', [Api\CartApiController::class, 'remove'])->whereNumber('item')->name('commerce.api.cart.remove'.$suffix);
            Route::post('cart/vouchers', [Api\CartApiController::class, 'applyVoucher'])->middleware(['commerce.feature:vouchers', 'throttle:commerce-voucher'])->name('commerce.api.cart.voucher'.$suffix);
            Route::delete('cart/vouchers/{code}', [Api\CartApiController::class, 'removeVoucher'])->name('commerce.api.cart.voucher.remove'.$suffix);
        });
        // 0.6.75: the sets holding a piece, per variant of it, for its page's Add set to cart (product.bundles).
        Route::get('sets/{product}', Api\BundleSetsController::class)
            ->withoutMiddleware($noSessionWrite)
            ->middleware(ReadOnlySession::class)
            ->name('commerce.api.sets'.$suffix);
    });
});
