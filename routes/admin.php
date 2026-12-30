<?php

declare(strict_types=1);

use Illuminate\Routing\Middleware\SubstituteBindings;
use Illuminate\Support\Facades\Route;
use Sunrice\Commerce\Admin\ShopNavigation;
use Sunrice\Commerce\Http\Controllers\Admin;
use Sunrice\Commerce\Http\Middleware\BindAdminModels;
use Sunrice\Commerce\Http\Middleware\ScopeAdminOrders;

/*
| Shop admin pages, under Sunrice's admin path and middleware
| (names sunrice.admin.commerce.*).
*/

Route::prefix('commerce')->name('commerce.')->withoutMiddleware(SubstituteBindings::class)
    ->middleware([BindAdminModels::class, ScopeAdminOrders::class])->group(function (): void {
        Route::get('/', Admin\DashboardController::class)->name('dashboard');
        Route::get('promotions', [ShopNavigation::class, 'promotions'])->name('promotions');

        Route::get('api/sku-check', [Admin\ProductApiController::class, 'skuCheck'])->name('api.sku-check');
        Route::get('api/products/{entry}', [Admin\ProductApiController::class, 'show'])->whereNumber('entry')->name('api.products.show');
        Route::post('api/downloads', Admin\DownloadUploadController::class)->name('api.downloads.store');
        Route::get('api/targets', Admin\TargetsApiController::class)->name('api.targets');
        Route::get('api/variants', [Admin\ProductApiController::class, 'variants'])->name('api.variants');

        Route::get('products', [Admin\ProductsController::class, 'index'])->name('products');
        Route::post('products/bulk', [Admin\ProductsController::class, 'bulk'])->name('products.bulk');
        Route::get('products/export', [Admin\ProductCsvController::class, 'export'])->name('products.export');
        Route::get('products/import/template', [Admin\ProductCsvController::class, 'template'])->name('products.import.template');
        Route::get('products/import', [Admin\ProductCsvController::class, 'form'])->name('products.import');
        Route::post('products/import', [Admin\ProductCsvController::class, 'preview'])->name('products.import.preview');
        Route::post('products/import/apply', [Admin\ProductCsvController::class, 'apply'])->name('products.import.apply');

        Route::get('inventory', [Admin\InventoryController::class, 'index'])->name('inventory');
        Route::post('inventory/{variant}/adjust', [Admin\InventoryController::class, 'adjust'])->name('inventory.adjust');
        Route::get('inventory/{variant}/history', [Admin\InventoryController::class, 'history'])->name('inventory.history');

        Route::get('pricing-rules', [Admin\PricingRulesController::class, 'index'])->name('pricing-rules');
        Route::get('pricing-rules/create', [Admin\PricingRulesController::class, 'create'])->name('pricing-rules.create');
        Route::post('pricing-rules', [Admin\PricingRulesController::class, 'store'])->name('pricing-rules.store');
        Route::get('pricing-rules/{rule}/edit', [Admin\PricingRulesController::class, 'edit'])->name('pricing-rules.edit');
        Route::put('pricing-rules/{rule}', [Admin\PricingRulesController::class, 'update'])->name('pricing-rules.update');
        Route::delete('pricing-rules/{rule}', [Admin\PricingRulesController::class, 'destroy'])->name('pricing-rules.destroy');

        Route::get('flash-sales', [Admin\FlashSalesController::class, 'index'])->name('flash-sales');
        Route::get('flash-sales/create', [Admin\FlashSalesController::class, 'create'])->name('flash-sales.create');
        Route::post('flash-sales', [Admin\FlashSalesController::class, 'store'])->name('flash-sales.store');
        Route::get('flash-sales/{sale}/edit', [Admin\FlashSalesController::class, 'edit'])->name('flash-sales.edit');
        Route::put('flash-sales/{sale}', [Admin\FlashSalesController::class, 'update'])->name('flash-sales.update');
        Route::delete('flash-sales/{sale}', [Admin\FlashSalesController::class, 'destroy'])->name('flash-sales.destroy');
        Route::post('flash-sales/{sale}/end', [Admin\FlashSalesController::class, 'end'])->name('flash-sales.end');

        Route::get('gift-cards', [Admin\GiftCardsController::class, 'index'])->name('gift-cards');
        Route::get('gift-cards/create', [Admin\GiftCardsController::class, 'create'])->name('gift-cards.create');
        Route::post('gift-cards', [Admin\GiftCardsController::class, 'store'])->name('gift-cards.store');
        Route::get('gift-cards/{giftCard}', [Admin\GiftCardsController::class, 'show'])->whereNumber('giftCard')->name('gift-cards.show');
        Route::put('gift-cards/{giftCard}', [Admin\GiftCardsController::class, 'update'])->whereNumber('giftCard')->name('gift-cards.update');
        Route::get('vouchers', [Admin\VouchersController::class, 'index'])->name('vouchers');
        Route::get('vouchers/create', [Admin\VouchersController::class, 'create'])->name('vouchers.create');
        Route::post('vouchers', [Admin\VouchersController::class, 'store'])->name('vouchers.store');
        Route::get('vouchers/{voucher}/edit', [Admin\VouchersController::class, 'edit'])->name('vouchers.edit');
        Route::put('vouchers/{voucher}', [Admin\VouchersController::class, 'update'])->name('vouchers.update');
        Route::delete('vouchers/{voucher}', [Admin\VouchersController::class, 'destroy'])->name('vouchers.destroy');
        Route::post('vouchers/{voucher}/codes', [Admin\VouchersController::class, 'generateCodes'])->name('vouchers.codes.generate');
        Route::get('vouchers/{voucher}/codes.csv', [Admin\VouchersController::class, 'exportCodes'])->name('vouchers.codes.export');
        Route::post('vouchers/{voucher}/codes/bulk', [Admin\VouchersController::class, 'bulkCodes'])->name('vouchers.codes.bulk');
        Route::delete('vouchers/{voucher}/codes', [Admin\VouchersController::class, 'destroyUnusedCodes'])->name('vouchers.codes.destroy-unused');
        Route::patch('vouchers/{voucher}/codes/{code}', [Admin\VouchersController::class, 'updateCode'])->whereNumber('code')->name('vouchers.codes.update');
        Route::delete('vouchers/{voucher}/codes/{code}', [Admin\VouchersController::class, 'destroyCode'])->whereNumber('code')->name('vouchers.codes.destroy');

        // Shop → Loyalty (0.6.129): one page per tab; the older pages' URLs lead to their tab.
        Route::get('loyalty', [Admin\LoyaltyController::class, 'index'])->name('loyalty');
        Route::get('loyalty/check', [Admin\LoyaltySectionController::class, 'check'])->name('loyalty.check');
        Route::put('loyalty/settings/{tab}', [Admin\LoyaltySectionController::class, 'update'])->name('loyalty.settings');
        Route::get('loyalty/{tab}', [Admin\LoyaltySectionController::class, 'show'])
            ->whereIn('tab', array_keys(Admin\LoyaltySectionController::TABS))->name('loyalty.tab');
        Route::get('loyalty/{customer}', [Admin\LoyaltyController::class, 'edit'])->whereNumber('customer')->name('loyalty.edit');
        Route::put('loyalty/{customer}', [Admin\LoyaltyController::class, 'update'])->whereNumber('customer')->name('loyalty.update');
        Route::get('loyalty/rules', [Admin\LoyaltyRulesController::class, 'index'])->name('loyalty.rules');
        Route::get('loyalty/rules/create', [Admin\LoyaltyRulesController::class, 'create'])->name('loyalty.rules.create');
        Route::post('loyalty/rules', [Admin\LoyaltyRulesController::class, 'store'])->name('loyalty.rules.store');
        Route::get('loyalty/rules/{rule}/edit', [Admin\LoyaltyRulesController::class, 'edit'])->whereNumber('rule')->name('loyalty.rules.edit');
        Route::put('loyalty/rules/{rule}', [Admin\LoyaltyRulesController::class, 'update'])->whereNumber('rule')->name('loyalty.rules.update');
        Route::delete('loyalty/rules/{rule}', [Admin\LoyaltyRulesController::class, 'destroy'])->whereNumber('rule')->name('loyalty.rules.destroy');

        Route::get('marketing', fn () => redirect()->route('sunrice.admin.commerce.marketing.campaigns'))->name('marketing');
        Route::prefix('marketing')->name('marketing.')->group(function (): void {
            foreach (['campaigns' => 'campaign', 'automations' => 'automation'] as $path => $type) {
                Route::get($path, [Admin\MarketingController::class, 'index'])->defaults('type', $type)->name($path);
                Route::get("{$path}/create", [Admin\MarketingController::class, 'create'])->defaults('type', $type)->name("{$path}.create");
                Route::post($path, [Admin\MarketingController::class, 'store'])->defaults('type', $type)->name("{$path}.store");
            }
            Route::post('audience', [Admin\MarketingController::class, 'audience'])->name('audience');
            Route::post('preview', [Admin\MarketingController::class, 'preview'])->name('preview');
            Route::post('test', [Admin\MarketingController::class, 'test'])->name('test');
            Route::get('{campaign}', [Admin\MarketingController::class, 'show'])->whereNumber('campaign')->name('show');
            Route::get('{campaign}/edit', [Admin\MarketingController::class, 'edit'])->whereNumber('campaign')->name('edit');
            Route::put('{campaign}', [Admin\MarketingController::class, 'update'])->whereNumber('campaign')->name('update');
            Route::delete('{campaign}', [Admin\MarketingController::class, 'destroy'])->whereNumber('campaign')->name('destroy');
            Route::post('{campaign}/send', [Admin\MarketingController::class, 'send'])->whereNumber('campaign')->name('send');
            Route::post('{campaign}/unschedule', [Admin\MarketingController::class, 'unschedule'])->whereNumber('campaign')->name('unschedule');
            Route::post('{campaign}/cancel', [Admin\MarketingController::class, 'cancel'])->whereNumber('campaign')->name('cancel');
            Route::post('{campaign}/status', [Admin\MarketingController::class, 'status'])->whereNumber('campaign')->name('status');
            Route::post('{campaign}/duplicate', [Admin\MarketingController::class, 'duplicate'])->whereNumber('campaign')->name('duplicate');
        });

        Route::get('orders', [Admin\OrdersController::class, 'index'])->name('orders');
        Route::get('orders/export', [Admin\OrdersController::class, 'export'])->name('orders.export');
        Route::post('orders/bulk', [Admin\OrdersController::class, 'bulk'])->name('orders.bulk');
        Route::get('orders/packing-slips', [Admin\OrdersController::class, 'packingSlips'])->name('orders.packing-slips');
        Route::get('orders/{order}/documents/{type}', [Admin\OrdersController::class, 'document'])->whereNumber('order')->name('orders.document');
        Route::get('orders/create', [Admin\OrdersController::class, 'create'])->name('orders.create');
        Route::post('orders', [Admin\OrdersController::class, 'store'])->name('orders.store');
        Route::post('orders/preview', [Admin\OrdersController::class, 'preview'])->name('orders.preview');
        Route::get('orders/{order}/edit', [Admin\OrdersController::class, 'edit'])->whereNumber('order')->name('orders.edit');
        Route::put('orders/{order}', [Admin\OrdersController::class, 'update'])->whereNumber('order')->name('orders.update');
        Route::get('orders/{order}/quote', [Admin\OrdersController::class, 'editQuote'])->whereNumber('order')->name('orders.quote');
        Route::put('orders/{order}/quote', [Admin\OrdersController::class, 'updateQuote'])->whereNumber('order')->name('orders.quote.update');
        Route::post('orders/{order}/payment-link', [Admin\OrdersController::class, 'sendLink'])->whereNumber('order')->name('orders.payment-link');
        Route::get('orders/{order}', [Admin\OrdersController::class, 'show'])->whereNumber('order')->withTrashed()->name('orders.show');
        Route::post('orders/{order}/transition', [Admin\OrdersController::class, 'transition'])->whereNumber('order')->name('orders.transition');
        Route::post('orders/{order}/notes', [Admin\OrdersController::class, 'note'])->whereNumber('order')->name('orders.notes');
        Route::get('orders/{order}/addresses', [Admin\OrdersController::class, 'editAddresses'])->whereNumber('order')->name('orders.addresses.edit');
        Route::put('orders/{order}/addresses', [Admin\OrdersController::class, 'addresses'])->whereNumber('order')->name('orders.addresses');
        Route::post('orders/{order}/mark-paid', [Admin\OrdersController::class, 'markPaid'])->whereNumber('order')->name('orders.mark-paid');
        Route::post('orders/{order}/shipments', [Admin\OrdersController::class, 'storeShipment'])->whereNumber('order')->name('orders.shipments.store');
        Route::post('orders/{order}/pickup-ready', [Admin\OrdersController::class, 'pickupReady'])->whereNumber('order')->name('orders.pickup-ready');
        Route::post('orders/{order}/picked-up', [Admin\OrdersController::class, 'pickedUp'])->whereNumber('order')->name('orders.picked-up');
        Route::put('orders/{order}/shipments/{shipment}', [Admin\OrdersController::class, 'updateShipment'])->whereNumber('order')->name('orders.shipments.update');
        Route::post('orders/{order}/shipments/{shipment}/delivered', [Admin\OrdersController::class, 'deliveredShipment'])->whereNumber('order')->name('orders.shipments.delivered');
        Route::post('orders/{order}/refunds', [Admin\OrdersController::class, 'storeRefund'])->whereNumber('order')->name('orders.refunds.store');
        Route::post('orders/{order}/refunds/{refund}/settle', [Admin\OrdersController::class, 'settleRefund'])->whereNumber(['order', 'refund'])->name('orders.refunds.settle');
        Route::post('orders/{order}/downloads/{grant}', [Admin\DownloadGrantsController::class, 'update'])->whereNumber('order')->name('orders.downloads.update');
        Route::delete('orders/{order}', [Admin\OrdersController::class, 'destroy'])->whereNumber('order')->name('orders.destroy');
        Route::post('orders/{order}/restore', [Admin\OrdersController::class, 'restore'])->whereNumber('order')->name('orders.restore');
        Route::delete('orders/{order}/force', [Admin\OrdersController::class, 'forceDelete'])->whereNumber('order')->name('orders.force-delete');

        Route::get('returns', [Admin\ReturnsController::class, 'index'])->name('returns');
        Route::get('returns/{return}', [Admin\ReturnsController::class, 'edit'])->whereNumber('return')->name('returns.edit');
        Route::put('returns/{return}', [Admin\ReturnsController::class, 'update'])->whereNumber('return')->name('returns.update');
        Route::get('reviews', [Admin\ReviewsController::class, 'index'])->name('reviews');
        Route::get('reviews/create', [Admin\ReviewsController::class, 'create'])->name('reviews.create');
        Route::post('reviews', [Admin\ReviewsController::class, 'store'])->name('reviews.store');
        Route::post('reviews/bulk', [Admin\ReviewsController::class, 'bulk'])->name('reviews.bulk');
        Route::get('reviews/{review}', [Admin\ReviewsController::class, 'edit'])->whereNumber('review')->name('reviews.edit');
        Route::put('reviews/{review}', [Admin\ReviewsController::class, 'update'])->whereNumber('review')->name('reviews.update');
        Route::delete('reviews/{review}', [Admin\ReviewsController::class, 'destroy'])->whereNumber('review')->name('reviews.destroy');
        Route::get('confirmations', [Admin\ConfirmationsController::class, 'index'])->name('confirmations');
        Route::get('confirmations/{confirmation}/proof', [Admin\ConfirmationsController::class, 'proof'])->name('confirmations.proof');
        Route::post('confirmations/{confirmation}/approve', [Admin\ConfirmationsController::class, 'approve'])->name('confirmations.approve');
        Route::post('confirmations/{confirmation}/reject', [Admin\ConfirmationsController::class, 'reject'])->name('confirmations.reject');

        Route::get('reports', [Admin\ReportsController::class, 'index'])->name('reports');
        Route::get('reports/{report}', [Admin\ReportsController::class, 'show'])->name('reports.show');
        Route::get('reports/{report}/export', [Admin\ReportsController::class, 'export'])->name('reports.export');

        Route::get('customers', [Admin\CustomersController::class, 'index'])->name('customers');
        Route::get('customers/export', [Admin\CustomersController::class, 'export'])->name('customers.export');
        Route::get('customers/{customer}', [Admin\CustomersController::class, 'show'])->name('customers.show');
        Route::put('customers/{customer}', [Admin\CustomersController::class, 'update'])->name('customers.update');
        Route::post('customers/{customer}/password-reset', [Admin\CustomersController::class, 'sendPasswordReset'])->name('customers.password-reset');
        Route::post('customers/{customer}/verify', [Admin\CustomersController::class, 'markVerified'])->name('customers.verify');
        Route::post('customers/{customer}/anonymize', [Admin\CustomersController::class, 'anonymize'])->name('customers.anonymize');

        Route::get('settings', [Admin\SettingsController::class, 'index'])->name('settings');
        Route::get('settings/webhooks', [Admin\WebhooksController::class, 'index'])->name('settings.webhooks');
        Route::get('settings/webhooks/create', [Admin\WebhooksController::class, 'create'])->name('settings.webhooks.create');
        Route::post('settings/webhooks', [Admin\WebhooksController::class, 'store'])->name('settings.webhooks.store');
        Route::get('settings/webhooks/{webhook}/edit', [Admin\WebhooksController::class, 'edit'])->whereNumber('webhook')->name('settings.webhooks.edit');
        Route::put('settings/webhooks/{webhook}', [Admin\WebhooksController::class, 'update'])->whereNumber('webhook')->name('settings.webhooks.update');
        Route::post('settings/webhooks/{webhook}/secret', [Admin\WebhooksController::class, 'secret'])->whereNumber('webhook')->name('settings.webhooks.secret');
        Route::post('settings/webhooks/{webhook}/secret/renew', [Admin\WebhooksController::class, 'renewSecret'])->whereNumber('webhook')->name('settings.webhooks.secret.renew');
        Route::delete('settings/webhooks/{webhook}', [Admin\WebhooksController::class, 'destroy'])->whereNumber('webhook')->name('settings.webhooks.destroy');
        Route::get('settings/features', [Admin\FeaturesController::class, 'index'])->name('settings.features');
        Route::put('settings/features/{feature}', [Admin\FeaturesController::class, 'update'])->name('settings.features.update');
        Route::get('settings/tax-rates', [Admin\TaxRatesController::class, 'edit'])->name('settings.tax-rates');
        Route::put('settings/tax-rates', [Admin\TaxRatesController::class, 'update'])->name('settings.tax-rates.update');
        Route::get('settings/emails', [Admin\EmailsSettingsController::class, 'index'])->name('settings.emails');
        Route::get('settings/emails/{key}', [Admin\EmailsSettingsController::class, 'edit'])->name('settings.emails.edit');
        Route::put('settings/emails/{key}', [Admin\EmailsSettingsController::class, 'update'])->name('settings.emails.update');
        Route::put('settings/emails/{key}/enabled', [Admin\EmailsSettingsController::class, 'toggle'])->name('settings.emails.toggle');
        Route::get('settings/emails/{key}/preview', [Admin\EmailsSettingsController::class, 'preview'])->name('settings.emails.preview');
        Route::post('settings/emails/{key}/test', [Admin\EmailsSettingsController::class, 'test'])->name('settings.emails.test');
        Route::get('settings/payments', [Admin\PaymentsSettingsController::class, 'index'])->name('settings.payments');
        Route::post('settings/payments/move', [Admin\PaymentsSettingsController::class, 'move'])->name('settings.payments.move');
        Route::post('settings/payments/instances', [Admin\PaymentsSettingsController::class, 'addInstance'])->name('settings.payments.instances.store');
        Route::get('settings/payments/{method}', [Admin\PaymentsSettingsController::class, 'edit'])->name('settings.payments.edit');
        Route::put('settings/payments/{method}', [Admin\PaymentsSettingsController::class, 'update'])->name('settings.payments.update');
        Route::put('settings/payments/{method}/active', [Admin\PaymentsSettingsController::class, 'toggle'])->name('settings.payments.toggle');
        Route::delete('settings/payments/{method}', [Admin\PaymentsSettingsController::class, 'destroyInstance'])->name('settings.payments.destroy');
        Route::get('settings/shipping', [Admin\ShippingController::class, 'index'])->name('settings.shipping');
        Route::post('settings/shipping/move', [Admin\ShippingController::class, 'move'])->name('settings.shipping.move');
        Route::get('settings/shipping/couriers', [Admin\ShippingController::class, 'editCouriers'])->name('settings.shipping.couriers');
        Route::put('settings/shipping/couriers', [Admin\ShippingController::class, 'updateCouriers'])->name('settings.shipping.couriers.update');
        Route::get('settings/shipping/zones/create', [Admin\ShippingController::class, 'createZone'])->name('settings.shipping.zones.create');
        Route::post('settings/shipping/zones', [Admin\ShippingController::class, 'storeZone'])->name('settings.shipping.zones.store');
        Route::get('settings/shipping/zones/{zone}/edit', [Admin\ShippingController::class, 'editZone'])->name('settings.shipping.zones.edit');
        Route::put('settings/shipping/zones/{zone}', [Admin\ShippingController::class, 'updateZone'])->name('settings.shipping.zones.update');
        Route::delete('settings/shipping/zones/{zone}', [Admin\ShippingController::class, 'destroyZone'])->name('settings.shipping.zones.destroy');
        Route::get('settings/shipping/zones/{zone}/methods/create', [Admin\ShippingController::class, 'createMethod'])->name('settings.shipping.methods.create');
        Route::post('settings/shipping/zones/{zone}/methods', [Admin\ShippingController::class, 'storeMethod'])->name('settings.shipping.methods.store');
        Route::get('settings/shipping/methods/{method}/edit', [Admin\ShippingController::class, 'editMethod'])->name('settings.shipping.methods.edit');
        Route::put('settings/shipping/methods/{method}', [Admin\ShippingController::class, 'updateMethod'])->name('settings.shipping.methods.update');
        Route::delete('settings/shipping/methods/{method}', [Admin\ShippingController::class, 'destroyMethod'])->name('settings.shipping.methods.destroy');
        Route::get('settings/loyalty', [Admin\SettingsController::class, 'loyalty'])->name('settings.loyalty');
        Route::get('settings/{section}', [Admin\SettingsController::class, 'show'])->name('settings.show');
        Route::put('settings/{section}', [Admin\SettingsController::class, 'update'])->name('settings.update');
    });
