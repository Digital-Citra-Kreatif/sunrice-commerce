<?php

declare(strict_types=1);

namespace Sunrice\Commerce;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Console\Events\CommandFinished;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Contracts\Foundation\CachesConfiguration;
use Illuminate\Contracts\Http\Kernel as HttpKernel;
use Illuminate\Cookie\Middleware\EncryptCookies;
use Illuminate\Foundation\Events\VendorTagPublished;
use Illuminate\Foundation\Http\Events\RequestHandled;
use Illuminate\Http\Request;
use Illuminate\Queue\Events\JobProcessing;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;
use Spatie\LaravelPackageTools\Package;
use Spatie\LaravelPackageTools\PackageServiceProvider;
use Sunrice\Account\Account;
use Sunrice\Account\Events\Anonymized;
use Sunrice\Account\Events\DeletionRequested;
use Sunrice\Account\Events\ProfileUpdated;
use Sunrice\Account\Events\Registered;
use Sunrice\Account\Events\SignedIn;
use Sunrice\Account\Events\Verified;
use Sunrice\Account\Mail\MailFrames;
use Sunrice\Cms\Content;
use Sunrice\Cms\Events\ContentChanged;
use Sunrice\Cms\Events\EntryDeleted;
use Sunrice\Cms\Events\EntryPublished;
use Sunrice\Cms\Site\Page;
use Sunrice\Notifications\Registry;

class CommerceServiceProvider extends PackageServiceProvider
{
    public function configurePackage(Package $package): void
    {
        $package
            ->name('commerce')
            ->hasConfigFile()
            ->hasViews()
            ->hasTranslations()
            ->discoversMigrations()
            ->runsMigrations();
    }

    public function packageRegistered(): void
    {
        $this->fillAddressAutofillConfig();
        $policy = config('commerce.store-portal');
        if (is_array($policy) && ! $this->app['config']->has(Storefront\StoreAccount::CONFIG)) {
            $this->app['config']->set(Storefront\StoreAccount::CONFIG, $policy);
        }

        $this->app->singleton(Commerce::class);
        $this->app->singleton(Features\FeatureRegistry::class);
        $this->app->singleton(Settings\SettingsRegistry::class);
        $this->app->singleton(Starters\StarterRegistry::class);
        $this->app->singleton(Mcp\StorefrontGuide::class);
        $this->app->singleton(Storefront\PageTemplates::class);
        // Per request (and per queued job): settings and module states.
        $this->app->scoped(Settings\StoreSettings::class);
        $this->app->scoped(Features\Features::class);
        // One per request: a checkout sent as a quote request is one for the validator and PlaceOrder too.
        $this->app->scoped(Checkout\CheckoutMode::class);
        $this->app->scoped(Support\MoneyFormatter::class);
        $this->app->scoped(Webhooks\Webhooks::class);
        // The store's SEO (Seo\StoreSeo): per request, like the page it describes.
        $this->app->scoped(Seo\ListedProducts::class);
        $this->app->scoped(Seo\ProductSchema::class);
        $this->app->scoped(Seo\StoreSeo::class);
        $this->app->singleton(Storefront\Slots::class);
        $this->app->singleton(Storefront\ListingPagination::class);
        $this->app->singleton(Storefront\MegaMenu::class);
        $this->app->singleton(Shipping\ShippingOrigins::class);
        $this->app->singleton(Orders\AdminOrderScopes::class);
        $this->app->singleton(Catalog\CatalogFilters::class);
        $this->app->singleton(Catalog\FilterUrls::class);
        // Filtered listings' robots header, on every site page (served from the page cache too).
        $site = config('sunrice-cms.site.middleware', ['web']);
        $site = is_array($site) ? $site : ['web'];
        if (! in_array(Http\Middleware\FilterRobots::class, $site, true)) {
            $site = [...$site, Http\Middleware\FilterRobots::class];
        }
        // A listing's next page for infinite scroll / Load more: ?fragment=products answers with the products only.
        if (! in_array(Http\Middleware\ListingFragment::class, $site, true)) {
            $site = [...$site, Http\Middleware\ListingFragment::class];
        }
        // Parts a page loads when they come near (<x-commerce::deferred>): ?deferred=1 answers with those parts only.
        if (! in_array(Http\Middleware\DeferredSections::class, $site, true)) {
            $site = [...$site, Http\Middleware\DeferredSections::class];
        }
        config(['sunrice-cms.site.middleware' => $site]);
        $this->app->singleton(Cart\LineDetails::class);
        $this->app->singleton(Health\HealthRegistry::class);
        $this->app->singleton(Admin\Setup\SetupChecklist::class);
        $this->app->singleton(Admin\Dashboard\DashboardCards::class);
        $this->app->singleton(Analytics\Reports\Reports::class, function (): Analytics\Reports\Reports {
            $reports = new Analytics\Reports\Reports;
            foreach ([Analytics\Reports\SalesReport::class, Analytics\Reports\ProductsReport::class, Analytics\Reports\CategoriesReport::class,
                Analytics\Reports\BrandsReport::class, Analytics\Reports\PromotionsReport::class, Analytics\Reports\VouchersReport::class, Analytics\Reports\CustomersReport::class,
                Analytics\Reports\StockReport::class, Analytics\Reports\CtasReport::class, Analytics\Reports\SearchesReport::class] as $report) {
                $reports->register($report);
            }

            return $reports;
        });
        $this->callAfterResolving(Admin\Dashboard\DashboardCards::class, fn (Admin\Dashboard\DashboardCards $cards) => Admin\Dashboard\BuiltinTodos::register($cards));
        $this->app->singleton(Catalog\PriceIndex::class);
        $this->app->scoped(Catalog\Catalog::class);
        $this->app->scoped(Catalog\ProductDefaults::class);
        $this->app->scoped(Catalog\StorefrontStructure::class);
        $this->app->scoped(Cart\CartCount::class);
        $this->app->scoped(Catalog\ProductViewFactory::class);
        $this->app->scoped(Catalog\BundleComponents::class);
        $this->app->singleton(Catalog\ProductViewHooks::class);
        $this->app->scoped(Promotions\PriceRules\RuleMatcher::class);
        $this->app->scoped(Promotions\TierLadder::class);
        $this->app->scoped(Taxes\TaxDisplay::class);
        $this->app->scoped(Promotions\FlashSales\ActiveSales::class);
        $this->app->scoped(Promotions\TargetMatcher::class);
        $this->app->scoped(Loyalty\EarnRules::class);
        $this->app->scoped(Promotions\Vouchers\StoreVouchers::class);
        $this->app->scoped(Promotions\Vouchers\VoucherOffers::class);
        $this->app->scoped(Cart\CartManager::class);
        $this->app->scoped(Customers\CurrentCustomer::class);
        $this->app->scoped(Wishlist\WishlistManager::class);
        $this->app->scoped(Cart\CompareList::class);
        // Optional connections, replaced when their module is built (C4.8, C5.3, C13).
        $this->app->scoped(Contracts\Inventory::class, fn ($app) => $app->make(Features\Features::class)->active('inventory')
            ? $app->make(Inventory\DatabaseInventory::class)
            : $app->make(Support\Nulls\NullInventory::class));
        $this->app->singleton(Pricing\Calculator::class);
        $this->app->singleton(Pricing\PriceProviders::class);
        $this->app->bindIf(Documents\DocumentRenderer::class, Documents\DompdfRenderer::class);
        $this->app->singleton(Payments\PaymentRegistry::class);
        $this->app->singleton(Notifications\Emails::class);
        $this->app->resolving(Registry::class, static function (Registry $registry): void {
            foreach (app(Notifications\Emails::class)->all() as $email) {
                $registry->register(Notifications\EmailEvent::definition($email));
            }
        });
        $this->app->singleton(Marketing\Automations\Triggers::class);
        $this->app->singleton(Notifications\Templates::class);
        $this->app->singleton(Checkout\CheckoutFields::class);
        $this->app->bindIf(Contracts\ReverseGeocoder::class, function ($app): Contracts\ReverseGeocoder {
            $drivers = [
                'google' => Regions\Geocoding\GoogleReverseGeocoder::class,
                'locationiq' => Regions\Geocoding\LocationIqReverseGeocoder::class,
                'pelias' => Regions\Geocoding\PeliasReverseGeocoder::class,
                // Free last fallback (OpenStreetMap), only reached when no provider above is configured.
                'nominatim' => Regions\Geocoding\NominatimReverseGeocoder::class,
            ];
            $driver = config('commerce.address_autofill.driver');
            $candidates = is_string($driver) && $driver !== '' ? array_intersect_key($drivers, [$driver => true]) : $drivers;
            foreach ($candidates as $class) {
                $geocoder = $app->make($class);
                if ($geocoder->available()) {
                    return $geocoder;
                }
            }

            return new Regions\Geocoding\NullReverseGeocoder;
        });
        $this->app->singleton(Orders\OrderPanels::class);
        $this->app->singleton(Checkout\Completion\Completions::class);
        $this->app->scoped(Payments\PaymentManager::class);
        $this->app->singleton(Shipping\ShippingTypes::class);
        $this->app->singleton(Shipping\Couriers::class);
        $this->app->scoped(Shipping\ZoneMatcher::class);
        $this->app->bind(Shipping\Contracts\RouteDistance::class, function ($app): Shipping\Contracts\RouteDistance {
            $key = $app['config']->get('commerce.shipping.google_routes.api_key');

            return is_string($key) && preg_match('/\A[a-zA-Z0-9_-]+\z/', $key)
                ? new Shipping\GoogleRoutes($key)
                : new Support\Nulls\NullRouteDistance;
        });
        $this->app->scoped(Shipping\RouteDistances::class);
        $this->app->bind(Contracts\ShippingQuoter::class, fn ($app) => $app->make(Features\Features::class)->active('shipping')
            ? $app->make(Shipping\ShippingManager::class)
            : $app->make(Support\Nulls\NullShippingQuoter::class));
        $this->app->scoped(Contracts\TaxCalculator::class, fn ($app) => $app->make(Features\Features::class)->active('taxes')
            ? $app->make(Taxes\TableRateTaxCalculator::class)
            : $app->make(Support\Nulls\NullTaxCalculator::class));
        $this->app->singletonIf(Contracts\Tracking::class, Analytics\StatsTracking::class);
        $this->app->bindIf(Contracts\SaleLimits::class, fn ($app) => $app->make(Features\Features::class)->active('flash_sales')
            ? $app->make(Promotions\FlashSales\FlashSaleSaleLimits::class)
            : $app->make(Support\Nulls\NullSaleLimits::class));
    }

    /**
     * Laravel merges package config one level deep, so a published config/commerce.php hides keys added to a
     * block later: stores that published it before 0.6.17 have an `address_autofill` block with only the
     * Pelias keys, and older `storefront` blocks lack newer switches (`live_search_min_chars`, 0.6.23). Fill
     * in the keys these blocks lack.
     */
    private function fillAddressAutofillConfig(): void
    {
        if ($this->app instanceof CachesConfiguration && $this->app->configurationIsCached()) {
            return;
        }
        $config = $this->app['config'];
        $package = require dirname(__DIR__).'/config/commerce.php';
        foreach (['address_autofill', 'maps', 'storefront', 'seo', 'tracking', 'marketing'] as $block) {
            $current = $config->get("commerce.{$block}");
            $defaults = is_array($package) && is_array($package[$block] ?? null) ? $package[$block] : [];
            $config->set("commerce.{$block}", array_replace($defaults, is_array($current) ? $current : []));
        }
    }

    public function packageBooted(): void
    {
        $this->registerCommands();
        $this->registerAdminAssets();
        $this->registerFeatureGates();
        $this->registerStorefront();
        $this->registerHealthAndSchedule();
        $this->registerAdmin();
        $this->registerCatalog();
        $this->registerPromotions();
        $this->registerCart();
        $this->registerCustomers();
        $this->registerOrders();
        // Every email's frame (store, marketing and account emails): the store's logo, color, address and contacts.
        $this->callAfterResolving(MailFrames::class, fn (MailFrames $frames) => Notifications\StoreMailFrame::register($frames));
        $this->registerMarketing();
        Event::listen(JobProcessing::class, function (): void {
            $this->app->forgetScopedInstances();
        });
    }

    /**
     * Store routes in every language (registered after the app has booted,
     * once Sunrice's saved languages apply; Sunrice's catch-all is a
     * fallback route, so these always win), Blade components and body
     * classes.
     */
    protected function registerStorefront(): void
    {
        $router = $this->app['router'];
        $router->aliasMiddleware('commerce.noindex', Http\Middleware\NoIndex::class);
        // ?voucher=CODE links on any page (Promotions\Vouchers\VoucherLinks); their notice cookie is read by commerce.js.
        // Through the HTTP kernel, which keeps its own copy of the groups and syncs the router's from it.
        app()->make(HttpKernel::class)->appendMiddlewareToGroup('web', Http\Middleware\ApplyVoucherLink::class);
        EncryptCookies::except(Promotions\Vouchers\VoucherLinks::COOKIE);
        // Shopping events for the data layer (docs/tracking.md): recorded per request, handed to commerce.js in
        // JSON answers or through the cache + the plain `commerce_track` flag cookie; connector origins join the CSP.
        $this->app->scoped(Tracking\Tracker::class);
        $kernel = app()->make(HttpKernel::class);
        // ReadOnlySession and MergeSessionChanges replace StartSession on background routes, so they
        // must occupy the same middleware priority slot (right after EncryptCookies / AddQueuedCookiesToResponse).
        $kernel->addToMiddlewarePriorityAfter(StartSession::class, Http\Middleware\ReadOnlySession::class);
        $kernel->addToMiddlewarePriorityAfter(StartSession::class, Http\Middleware\MergeSessionChanges::class);
        $kernel->appendMiddlewareToGroup('web', Http\Middleware\DeliverTrackingEvents::class);
        EncryptCookies::except(Tracking\Tracker::COOKIE);
        Tracking\RecordTrackingEvents::register();
        // Smaller storefront HTML (Http\Middleware\CompactHtml, commerce.storefront.compact_html): last in the group, so
        // the whole-page cache keeps the compact page.
        $this->app->booted(fn () => $router->pushMiddlewareToGroup('web', Http\Middleware\CompactHtml::class));
        // Titles, descriptions, share cards, structured data and sitemap images for the store's pages.
        Seo\StoreSeo::register();
        // One address per category, brand and tag page; no hidden sold-out products in the sitemap.
        $this->app->singleton(Seo\TermAddresses::class);
        Seo\TermAddresses::register();
        // 403, 404, 419, 429, 500 and 503 on store pages: the store's error pages (not the panel, JSON or the API).
        Storefront\ErrorPages::register();

        $this->app->booted(function (): void {
            if ($this->app->routesAreCached()) {
                return;
            }
            Storefront\StorefrontRoutes::localized(function (string $suffix): void {
                require __DIR__.'/../routes/api.php';
                require __DIR__.'/../routes/storefront.php';
            });
            Route::group([], __DIR__.'/../routes/webhooks.php');
            Route::group([], __DIR__.'/../routes/marketing.php');
        });

        Blade::component(View\Components\Slot::class, 'commerce::slot');
        Blade::component(View\Components\Product::class, 'commerce::product');
        Blade::component(View\Components\Price::class, 'commerce::price');
        Blade::component(View\Components\ProductGallery::class, 'commerce::product-gallery');
        Blade::component(View\Components\ProductCard::class, 'commerce::product-card');
        Blade::component(View\Components\Products::class, 'commerce::products');
        Blade::component(View\Components\ProductFilter::class, 'commerce::product-filter');
        Blade::component(View\Components\FlashSale::class, 'commerce::flash-sale');
        Blade::component(View\Components\Cart::class, 'commerce::cart');
        Blade::component(View\Components\MiniCart::class, 'commerce::mini-cart');
        Blade::component(View\Components\BottomNav::class, 'commerce::bottom-nav');
        Blade::component(View\Components\MegaMenu::class, 'commerce::mega-menu');
        Blade::component(View\Components\WishlistButton::class, 'commerce::wishlist-button');
        Blade::component(View\Components\CompareButton::class, 'commerce::compare-button');
        Blade::component(View\Components\Reviews::class, 'commerce::reviews');
        Blade::component(View\Components\Deferred::class, 'commerce::deferred');
        Blade::component(View\Components\Vouchers::class, 'commerce::vouchers');
        Blade::component(View\Components\FreeShippingProgress::class, 'commerce::free-shipping-progress');
        Blade::component(View\Components\DiscountProgress::class, 'commerce::discount-progress');
        Blade::component(View\Components\WhatsApp::class, 'commerce::whatsapp');
        if (config('commerce.storefront.free_shipping_progress.cart', true)) {
            app(Storefront\Slots::class)->register('cart.summary_before_totals', 'commerce::storefront.partials.cart-free-shipping', 'shipping');
        }
        if (config('commerce.storefront.discount_progress.cart', true)) {
            app(Storefront\Slots::class)->register('cart.summary_before_totals', 'commerce::storefront.partials.cart-discount-progress', 'vouchers');
        }
        if (config('commerce.storefront.free_shipping_progress.buy_bar', false)) {
            app(Storefront\Slots::class)->register('product.buy_bar', 'commerce::storefront.partials.cart-free-shipping', 'shipping');
        }
        if (is_string($slot = config('commerce.storefront.vouchers_slot')) && $slot !== '') {
            app(Storefront\Slots::class)->register($slot, 'commerce::storefront.partials.product-vouchers', 'vouchers');
        }
        Blade::anonymousComponentPath(__DIR__.'/../resources/views/components', 'commerce');

        // Product pages (and the shop's listings) when the app has no template of its own.
        // Old and untidy filter addresses redirect to the clean one first (Catalog\FilterUrls).
        Content::resolveTemplateUsing(function (Page $page): ?string {
            Storefront\FilterPages::handle($page);

            return Storefront\TemplateFallback::resolve($page->view, $page);
        });
        Catalog\TermSlugs::register();

    }

    /** Customer accounts: sign-in merges, My Account pages, the Users list scope. */
    protected function registerCustomers(): void
    {
        Event::listen(SignedIn::class, Customers\Listeners\MergeOnSignIn::class);
        Event::listen([Cart\Events\CartItemAdded::class, Cart\Events\CartItemUpdated::class, Cart\Events\CartMerged::class], Promotions\Vouchers\Listeners\ApplyPendingVoucher::class);
        // An account is a customer from the start, and its record follows the account's profile.
        Event::listen([Registered::class, ProfileUpdated::class,
            SignedIn::class, DeletionRequested::class], Customers\Listeners\SyncCustomerFromAccount::class);
        // After the sync, so a first sign-in finds its customer: "Last sign-in" on the admin's customer page.
        Event::listen(SignedIn::class, Customers\Listeners\RecordLastSignIn::class);
        Event::listen(Verified::class, function (Verified $event): void {
            $customer = Customers\Listeners\SyncCustomerFromAccount::sync($event->user);
            Customers\Listeners\MergeOnSignIn::claimVerifiedOrders($event->user, $customer);
        });
        // An account named after its email (a sign-in code): the profile's name field starts empty, the greeting uses the email.
        \Illuminate\Support\Facades\View::composer(Customers\AccountNameView::VIEWS, Customers\AccountNameView::class);

        // A user deleted outright: refused while they have open orders, else their customer is anonymised and unlinked.
        Customers\Listeners\ForgetDeletedUser::register();

        // Staff removed an account's personal data (Administration → Accounts, or Shop → Customers): the store's records follow.
        Event::listen(Anonymized::class, function (Anonymized $event): void {
            $customer = Customers\Models\Customer::query()->where('user_id', $event->user->getAuthIdentifier())->first();
            if ($customer !== null && $customer->anonymized_at === null) {
                app()->make(Customers\Actions\AnonymizeCustomer::class)->handle($customer);
            }
        });

        // The store's pages in My Account (the account package draws the menu, the profile and the sign-in pages).
        $account = app()->make(Account::class);
        $account->routes(function (string $suffix): void {
            require __DIR__.'/../routes/account.php';
        }, signedIn: false);
        // /account opens commerce.storefront.account_home (Orders by default); the empty dashboard leaves the menu meanwhile.
        $account->landingUsing(fn (): ?string => Storefront\AccountHome::url());
        $this->app->booted(fn () => Storefront\AccountHome::register());
        $page = fn (string $key, \Closure $label, string $route, string|\Closure|null $feature, int $position) => $account->page($key, $label, $route,
            fn (): bool => commerce_feature('accounts') && match (true) {
                $feature instanceof \Closure => $feature(),
                $feature === null => true,
                default => commerce_feature($feature),
            }, $position);
        $page('orders', fn () => __('commerce::account.orders.title'), 'commerce.account.orders', 'orders', 20);
        $page('quotes', fn () => __('commerce::account.orders.quotes'), 'commerce.account.quotes',
            fn (): bool => commerce_feature('orders') && app()->make(Checkout\CheckoutMode::class)->quotesPossible(), 25);
        $page('downloads', fn () => __('commerce::digital.title'), 'commerce.account.downloads',
            fn (): bool => Digital\Models\DownloadGrant::query()->whereHas('order', fn ($q) => $q->where('user_id', commerce_customer()?->getAuthIdentifier()))->exists(), 30);
        $page('points', fn () => __('commerce::account.points.title'), 'commerce.account.points', 'loyalty', 35);
        $page('wishlist', fn () => __('commerce::storefront.wishlist.title'), 'commerce.wishlist', 'wishlist', 60);
        $page('addresses', fn () => __('commerce::account.addresses.title'), 'commerce.account.addresses', null, 70);

    }

    /** Orders: the currency lock, lifecycle listeners and scheduled expiry. */
    protected function registerOrders(): void
    {
        // Amounts are stored in the currency's minor units: changing it would change every order.
        $commerce = app()->make(Commerce::class);
        $commerce->registerFeeProvider(Payments\PaymentFeeProvider::class);
        $commerce->registerPaymentMethod(Payments\Methods\BankTransfer::class);
        $commerce->registerPaymentMethod(Payments\Methods\PaymentInstructions::class);
        $commerce->registerPaymentMethod(Payments\Methods\CashOnDelivery::class);
        Event::listen(Orders\Events\OrderCancelled::class, Orders\Listeners\ReleaseReservations::class);
        Event::listen(Orders\Events\OrderPaid::class, Orders\Listeners\AutoCompleteOrder::class);
        Event::listen(Orders\Events\ShipmentCreated::class, Orders\Listeners\AutoCompleteOrder::class);
        // 0.6.67: status changes too (cash on delivery counts once Processing), as the reports count orders.
        foreach ([Orders\Events\OrderPaid::class, Orders\Events\OrderRefunded::class, Orders\Events\OrderCancelled::class, Orders\Events\OrderStatusChanged::class, Orders\Events\OrderPlaced::class] as $event) {
            Event::listen($event, Orders\Listeners\UpdateCustomerStats::class);
        }
        Event::listen(Orders\Events\OrderPaid::class, Orders\Listeners\RecordSalesCount::class);
        Event::listen(Orders\Events\OrderRefunded::class, Orders\Listeners\RecordSalesCount::class);
        app()->make(Commerce::class)->onTick('checkout session expiry', fn () => app()->make(Checkout\Actions\ResolveCheckoutSession::class)->expire());
        // A missed gateway notification can't leave a paid order unpaid: waiting gateway payments are asked again.
        app()->make(Commerce::class)->onTick('payment re-check', fn () => app()->make(Payments\PaymentRecheck::class)());
        app()->make(Commerce::class)->onTick('order expiry', fn () => (new Orders\Expiry)());
        app()->make(Commerce::class)->onTick('release retries', fn () => (new Orders\ReleaseRetries)());
        app()->make(Commerce::class)->onTick('confirmation reminders', fn () => commerce_feature('manual_payments') ? (new Payments\ConfirmationReminders)() : 0);
        app()->make(Commerce::class)->onTick('balances', fn () => commerce_feature('payments') ? (new Orders\Balances)() : 0);
        app()->make(Commerce::class)->onTick('shipment tracking', fn () => app()->make(Shipping\ShipmentTracker::class)());
        RateLimiter::for('commerce-confirm', function (Request $request): array {
            $order = $request->input('order');
            $orderKey = is_scalar($order) ? (string) $order : '';

            return [
                Limit::perHour(10)->by($orderKey.'|'.$request->ip()),
                Limit::perHour(30)->by('ip:'.$request->ip()),
            ];
        });
        // Personal data with a shelf life: IP addresses (and user agents) on orders, downloads and confirmations.
        $commerce->onPrune('ip addresses', function (): int {
            $before = now()->subDays((int) config('commerce.privacy.ip_retention_days', 365));
            $count = DB::table('commerce_orders')->whereNotNull('ip_address')->where('created_at', '<', $before)->update(['ip_address' => null, 'user_agent' => null]);
            $count += DB::table('commerce_download_logs')->whereNotNull('ip_address')->where('created_at', '<', $before)->update(['ip_address' => null, 'user_agent' => null]);

            $count += DB::table('commerce_reviews')->whereNotNull('ip_address')->where('created_at', '<', $before)->update(['ip_address' => null]);

            return $count + DB::table('commerce_payment_confirmations')->whereNotNull('ip_address')->where('created_at', '<', $before)->update(['ip_address' => null]);
        });
        // Stock alerts: a month after they were sent, half a year when the product never came back.
        // Loyalty points past their expiry leave the wallets.
        $commerce->onPrune('loyalty points', fn (): int => commerce_feature('loyalty') ? app()->make(Loyalty\Wallet::class)->expireDue() : 0);
        // "Your points expire soon" emails (Settings → Loyalty → Remind customers before points expire).
        $commerce->onTick('loyalty expiry reminders', fn (): int => commerce_feature('loyalty') ? app()->make(Loyalty\ExpiryReminders::class)() : 0);
        // The search log keeps analytics.search_log.keep_days days (365 by default).
        $commerce->onPrune('search terms', fn (): int => app()->make(Analytics\SearchLog::class)->prune());
        $commerce->onPrune('webhook deliveries', fn (): int => Webhooks\Models\WebhookDelivery::query()
            ->where('created_at', '<', now()->subDays(max(1, (int) config('commerce.webhooks.keep_days', 30))))->delete());
        $commerce->onPrune('payment webhook calls', function (): int {
            $days = max(1, (int) config('commerce.webhooks.keep_calls_days', 90));

            return Payments\Models\WebhookCall::query()
                ->where('received_at', '<', now()->subDays($days))
                ->orWhere(fn ($q) => $q->where('status', 'failed')->whereNull('event_id')->whereNull('payment_id')->where('received_at', '<', now()->subDay()))
                ->delete();
        });
        $commerce->onPrune('stock alerts', fn (): int => StockAlerts\Models\StockAlert::query()
            ->where(fn ($q) => $q->where('notified_at', '<', now()->subDays(30))->orWhere(fn ($q) => $q->whereNull('notified_at')->where('created_at', '<', now()->subDays(180))))
            ->delete());
        // 0.6.43: reminders once their sale is over (sent or not).
        $commerce->onPrune('flash sale reminders', fn (): int => Promotions\FlashSales\FlashSaleReminder::query()
            ->whereIn('flash_sale_id', Promotions\FlashSales\FlashSale::query()->where('ends_at', '<', now()->subDays(7))->select('id'))
            ->delete());
        $commerce->onPrune('payment proofs', function (): int {
            $count = 0;
            Payments\Models\PaymentConfirmation::query()->whereNotNull('proof_path')
                ->where('created_at', '<', now()->subDays((int) config('commerce.payments.proof_retention_days', 365)))
                ->each(function (Payments\Models\PaymentConfirmation $c) use (&$count): void {
                    app(Payments\ProofFiles::class)->delete($c->proof_disk, $c->proof_path);
                    $c->forceFill(['proof_path' => null])->save();
                    $count++;
                });

            return $count;
        });
        Event::listen(Orders\Events\OrderPaid::class, Digital\Listeners\GrantDownloads::class);
        Event::subscribe(Notifications\SendStoreEmails::class);
        Event::subscribe(Analytics\Listeners\QueueStatsRecompute::class);
        $this->app->singleton(Analytics\Listeners\RecordProductView::class);
        // Octane: resolved in the request's container (app()), as is the terminating flush below — the event
        // dispatcher would build the listener in the worker's long-lived one, and the flush would find another copy.
        Event::listen(RequestHandled::class, fn (RequestHandled $event) => app(Analytics\Listeners\RecordProductView::class)->handle($event));
        $this->app->terminating(fn () => app()->make(Analytics\Listeners\RecordProductView::class)->flush());
        // Searches (Reports → Searches): a search page counts its search after the response is sent.
        $this->app->singleton(Analytics\Listeners\RecordSearchPage::class);
        Event::listen(RequestHandled::class, fn (RequestHandled $event) => app(Analytics\Listeners\RecordSearchPage::class)->handle($event));
        $this->app->singleton(Analytics\SearchLog::class);
        $this->app->terminating(function (): void {
            app()->make(Analytics\Listeners\RecordSearchPage::class)->flush();
            app()->make(Analytics\SearchLog::class)->flush();
        });
        Event::listen(Orders\Events\OrderPlaced::class, Documents\AssignInvoiceNumber::class);
        Event::listen(Orders\Events\OrderPaid::class, Documents\AssignInvoiceNumber::class);
        $this->publishes([__DIR__.'/../resources/views/documents' => resource_path('views/vendor/commerce/documents')], 'commerce-documents');
        Event::listen(Orders\Events\OrderCompleted::class, Digital\Listeners\GrantDownloads::class);
        Event::listen(Orders\Events\OrderCompleted::class, Loyalty\Listeners\EarnPoints::class);
        Event::listen(Orders\Events\OrderRefunded::class, Loyalty\Listeners\RevokePoints::class);
        Event::listen(Orders\Events\OrderPaid::class, Loyalty\Listeners\IssueGiftCards::class);
        // A gift card line says who it is for, and the message, wherever the line shows.
        app()->make(Cart\LineDetails::class)->register(fn (array $meta): array => Loyalty\GiftCardRecipient::describe($meta));
        Event::listen([Orders\Events\OrderCancelled::class, Orders\Events\OrderRefunded::class], Loyalty\Listeners\DisableGiftCards::class);
        Event::listen(Payments\Events\PaymentRecorded::class, Loyalty\Listeners\RevokePoints::class);
        // Bonus points: a new account once its email is verified, an approved review (Settings → Loyalty → Bonus points).
        Event::listen([Registered::class, Verified::class], fn (Registered|Verified $event) => app()->make(Loyalty\Bonuses::class)->signup($event->user));
        Reviews\Models\Review::saved(function (Reviews\Models\Review $review): void {
            if ($review->status === 'approved' && ($review->wasRecentlyCreated || $review->wasChanged('status'))) {
                app()->make(Loyalty\Bonuses::class)->review($review);
            }
        });
        Event::listen(array_keys(Webhooks\Listeners\SendWebhooks::MAP), Webhooks\Listeners\SendWebhooks::class);
        RateLimiter::for('commerce-feeds', fn (Request $request) => Limit::perMinute(30)->by($request->ip()));
        RateLimiter::for('commerce-stock-alerts', fn (Request $request) => Limit::perHour(20)->by($request->ip()));
        RateLimiter::for('commerce-search', fn (Request $request) => Limit::perMinute(60)->by($request->ip()));
        RateLimiter::for('commerce-reviews', fn (Request $request) => Limit::perHour(5)->by($request->ip()));
        RateLimiter::for('commerce-downloads', fn (Request $request) => Limit::perMinute(30)->by($request->ip()));
        RateLimiter::for('commerce-webhooks', fn (Request $request) => Limit::perMinute(300)->by($request->ip()));
        RateLimiter::for('commerce-checkout-location', function (Request $request): array {
            $id = $request->user(Customers\CurrentCustomer::guard())?->getAuthIdentifier() ?? $request->ip();

            return [
                // The address popup's map also checks its pin's area (one lookup per pin position, cached).
                Limit::perMinute(20)->by('location-account:'.$id),
                Limit::perMinute(30)->by('location-ip:'.$request->ip()),
            ];
        });
        RateLimiter::for('commerce-checkout', fn (Request $request) => Limit::perMinute(20)->by($request->ip()));
        // Guessing gift card codes: 10 tries an hour per account (and per IP).
        RateLimiter::for('commerce-gift-card', fn (Request $request) => [Limit::perHour(10)->by('gift-card:'.($request->user(Customers\CurrentCustomer::guard())?->getAuthIdentifier() ?? $request->ip())), Limit::perHour(30)->by('gift-card-ip:'.$request->ip())]);
        Settings\Actions\SaveStoreSettings::guardUsing(function (string $section, array $values, Settings\StoreSettings $settings): array {
            $code = $values['currency']['code'] ?? null;
            if ($section !== 'general' || $code === null || $code === $settings->get('general.currency.code')) {
                return [];
            }

            return Orders\Models\Order::withTrashed()->exists() ? ['currency.code' => __('commerce::orders.currency_locked')] : [];
        }, 'currency');
    }

    /** Marketing emails: scheduled campaigns, automations, pruning, tracking links' rate limit. */
    protected function registerMarketing(): void
    {
        $commerce = app()->make(Commerce::class);
        $commerce->onTick('marketing', function (): void {
            if (! commerce_feature('marketing')) {
                return;
            }
            // Due scheduled campaigns start; one the scheduler reaches too late (an outage) is marked missed instead.
            foreach (Marketing\Models\Campaign::query()->where('type', 'campaign')->where('status', 'scheduled')->where('scheduled_at', '<=', now())->get() as $campaign) {
                app()->make(Marketing\Actions\LaunchCampaign::class)->start($campaign);
            }
            if (Marketing\Models\Campaign::query()->where('type', 'automation')->where('status', 'active')->exists()) {
                Marketing\Jobs\RunAutomations::dispatch()->onQueue(config('commerce.marketing.queue'));
            }
        });
        $commerce->onPrune('marketing emails', fn (): int => Marketing\Models\CampaignSend::query()
            ->whereNotIn('status', ['queued', 'sending'])->where('created_at', '<', now()->subDays((int) config('commerce.marketing.keep_days', 365)))->delete());
        RateLimiter::for('commerce-tracking', fn (Request $request) => Limit::perMinute(120)->by($request->ip()));
        // An order after clicking a marketing email is its conversion (the results' orders and revenue).
        Event::listen(Orders\Events\OrderPlaced::class, function (Orders\Events\OrderPlaced $event): void {
            if (commerce_feature('marketing')) {
                app()->make(Marketing\Conversions::class)->record($event->order);
            }
        });
    }

    /** Carts: pruning abandoned ones. */
    protected function registerCart(): void
    {
        app()->make(Commerce::class)->onPrune('abandoned carts', function (): int {
            $days = (int) config('commerce.cart.prune_days', 30);
            $marked = Cart\Models\Cart::query()->where('status', 'active')->where('last_activity_at', '<', now()->subDays($days))->update(['status' => 'abandoned']);
            $deleted = Cart\Models\Cart::query()->whereIn('status', ['abandoned', 'merged'])->where('last_activity_at', '<', now()->subDays($days * 2))->delete();

            return $marked + $deleted;
        });
    }

    /** Pricing rules, flash sales and vouchers. */
    protected function registerPromotions(): void
    {
        $commerce = app()->make(Commerce::class);
        $commerce->registerPriceCandidateProvider(Pricing\Providers\ProductTierPrice::class, 10);
        $commerce->registerPriceCandidateProvider(Pricing\Providers\PriceRulePrice::class, 20);
        $commerce->registerPriceCandidateProvider(Pricing\Providers\FlashSalePrice::class, 5);

        // Running flash sales lower everyone's price on listings and product pages. The sale starts from
        // the product's own price (a bundle's from its pricing mode; its variant price is 0), never
        // from a price another adjuster already lowered, so discounts don't stack.
        $flashPrice = function (Catalog\Models\Variant $variant, int $price): int {
            $item = app()->make(Promotions\FlashSales\ActiveSales::class)->for($variant);
            if ($item === null || ($item->remaining() ?? 1) <= 0) {
                return $price;
            }
            $product = $variant->product;
            $base = $product->isBundle() ? app()->make(Catalog\Bundles::class)->price($product, $variant) : (int) $variant->price;

            return min($price, $item->priceFor($base));
        };
        app()->make(Catalog\PriceIndex::class)->adjustUsing(fn (Catalog\Models\Product $product, Catalog\Models\Variant $variant, int $price) => $flashPrice($variant, $price));
        Catalog\ProductViewFactory::adjustPricesUsing($flashPrice);
        // 0.6.37: a pricing rule's price from one unit (a role's wholesale price, a rule for everyone) is the
        // visitor's price on product pages and cards too, not only in the cart. Signed-in visitors never get a
        // kept page (Storefront\PageCache::personal()), so a role price is never shown to anyone else.
        Catalog\ProductViewFactory::adjustPricesUsing(function (Catalog\Models\Variant $variant, int $price): int {
            if (! app()->make(Features\Features::class)->active('pricing_rules')) {
                return $price;
            }
            $product = $variant->product;
            // A quantity break above one cannot change a card's unit price.
            // Leave unloaded tiers and any audience rules to the normal matcher.
            if ($product->relationLoaded('tiers')
                && ! app(Promotions\PriceRules\RuleMatcher::class)->hasRules()
                && ! $product->tiers->contains(fn (Catalog\Models\PriceTier $tier) => $tier->min_qty <= 1)) {
                return $price;
            }
            $base = $product->isBundle() ? app()->make(Catalog\Bundles::class)->price($product, $variant) : (int) $variant->price;
            $single = app()->make(Promotions\TierLadder::class)->singleUnitPrice($product, $variant, Pricing\PricingContext::current(), $base);

            return $single === null ? $price : min($price, $single);
        });
        Catalog\ProductViewFactory::extendUsing(fn (Catalog\ProductView $view) => Promotions\FlashSales\FlashSaleView::extend($view));
        $commerce->registerDiscountProvider(Promotions\Vouchers\AutomaticDiscountProvider::class);
        $commerce->registerDiscountProvider(Promotions\Vouchers\VoucherDiscountProvider::class);
        $commerce->registerShippingDiscountProvider(Promotions\Vouchers\FreeShippingProvider::class);
        // Cart, wishlist, compare and account writes: 120 a minute per shopper (their account, else their session), so
        // shoppers behind one address (a mobile carrier's, an office's) don't share a budget; 600 a minute per IP address.
        RateLimiter::for('commerce-cart', function (Request $request): array {
            $user = $request->user(Customers\CurrentCustomer::guard())?->getAuthIdentifier();
            $shopper = is_scalar($user) ? 'u:'.$user : ($request->hasSession() ? 's:'.$request->session()->getId() : 'ip:'.$request->ip());

            return [
                Limit::perMinute(120)->by('cart:'.$shopper.'|'.$request->ip()),
                Limit::perMinute(600)->by('cart-ip:'.$request->ip()),
            ];
        });
        // Voucher code attempts: 10 a minute per cart and IP address, capped globally at 20/min per IP.
        RateLimiter::for('commerce-voucher', function (Request $request): array {
            $cookie = $request->cookie((string) config('commerce.cart.cookie', 'commerce_cart'));
            $cartKey = is_scalar($cookie) ? (string) $cookie : '';

            return [
                Limit::perMinute(10)->by($cartKey.'|'.$request->ip()),
                Limit::perMinute(20)->by('ip:'.$request->ip()),
            ];
        });
        $commerce->onTick('flash sales', fn () => (new Promotions\FlashSales\FlashSaleBoundaries)());
        // 0.6.43: "Remind me" emails for sales that started (after the boundaries step, which saw them start).
        $commerce->onTick('flash sale reminders', fn (): int => commerce_feature('flash_sales') ? app()->make(Promotions\Actions\SendFlashSaleReminders::class)->handle() : 0);
        $commerce->onTick('stock alerts', fn (): int => commerce_feature('stock_alerts') ? app()->make(StockAlerts\Actions\SendStockAlerts::class)->handle() : 0);
    }

    /** Product projection on publish. */
    protected function registerCatalog(): void
    {
        Event::listen(EntryPublished::class, [Catalog\Listeners\ProjectProducts::class, 'published']);
        Event::listen(EntryDeleted::class, [Catalog\Listeners\ProjectProducts::class, 'deleted']);

        // Uploaded digital files never attached to a published product.
        app()->make(Commerce::class)->onPrune('unattached downloads', function (): int {
            $count = 0;
            Catalog\Models\DownloadFile::query()->whereNull('product_id')->where('attached', false)->where('created_at', '<', now()->subDays(7))
                ->each(function (Catalog\Models\DownloadFile $file) use (&$count): void {
                    if ($file->disk !== null && $file->path !== null) {
                        Storage::disk($file->disk)->delete($file->path);
                    }
                    $file->forceDelete();
                    $count++;
                });

            return $count;
        });
    }

    /** Shop navigation, Settings → Store, admin routes and field types. */
    protected function registerAdmin(): void
    {
        Settings\Sections\BuiltinSections::register(app()->make(Settings\SettingsRegistry::class));
        Admin\Setup\SetupChecklist::registerBuiltin(app()->make(Admin\Setup\SetupChecklist::class));
        // The store-pin map in Settings → General loads tiles (or Google Maps) the panel's CSP would block.
        $csp = (array) config('sunrice-admin.security.csp.sources', []);
        foreach (Storefront\MapPins::adminCspSources() as $directive => $sources) {
            $csp[$directive] = array_values(array_unique([...(array) ($csp[$directive] ?? []), ...$sources]));
        }
        config(['sunrice-admin.security.csp.sources' => $csp]);

    }

    protected function registerHealthAndSchedule(): void
    {
        Storefront\PageCache::register();
        // A product entry published, edited or taken off (and anything else the site shows): the feed is built again.
        Event::listen(ContentChanged::class, fn () => Feeds\ProductFeed::forget());
        // Any stock change (a bundle's availability moves with its components' stock, past no threshold): the feed is built again.
        Event::listen(Inventory\Events\StockChanged::class, fn () => Feeds\ProductFeed::forget());
        // Product pages show availability and "only a few left": clear them when it changes.
        foreach ([Inventory\Events\StockOut::class, Inventory\Events\StockLow::class, Inventory\Events\StockBackIn::class] as $event) {
            Event::listen($event, fn () => Storefront\PageCache::forget('stock_changed'));
        }
        $health = app()->make(Health\HealthRegistry::class);
        foreach ([Health\Checks\MailCheck::class, Health\Checks\QueueCheck::class, Health\Checks\SchedulerCheck::class, Health\Checks\FullPageCacheCheck::class, Health\Checks\StoreReadinessCheck::class, Health\Checks\CatalogDataCheck::class, Health\Checks\ProductFeedCheck::class, Health\Checks\StorefrontAssetsCheck::class, Health\Checks\SecurityDefaultsCheck::class] as $check) {
            $health->register($check);
        }

        $this->callAfterResolving(Schedule::class, function (Schedule $schedule): void {
            $schedule->command('commerce:tick')->everyMinute()->withoutOverlapping();
            $schedule->command('commerce:prune')->daily();
            // After the store's midnight (commerce.timezone), when its day is over, not the server's.
            $schedule->command('commerce:stats')->dailyAt('00:20')->timezone(Support\StoreTime::zone());
        });
    }

    /** `commerce.feature:<key>` route middleware and @commerceFeature('<key>') … @endcommerceFeature. */
    protected function registerFeatureGates(): void
    {
        $this->app['router']->aliasMiddleware('commerce.feature', Features\Http\EnsureFeatureActive::class);
        Blade::if('commerceFeature', fn (string $feature) => app()->make(Features\Features::class)->active($feature));
        Event::listen(Events\StoreSettingsSaved::class, fn () => app()->make(Features\Features::class)->flush());
    }

    protected function registerCommands(): void
    {
        if (! $this->app->runningInConsole()) {
            return;
        }

        $this->commands([
            Console\PublishAssetsCommand::class,
            Console\SeedRolesCommand::class,
            Console\ImportRegionsCommand::class,
            Console\TickCommand::class,
            Console\PruneCommand::class,
            Console\DoctorCommand::class,
            Console\QueueStatusCommand::class,
            Console\SyncProductsCommand::class,
            Console\ScaffoldCommand::class,
            Console\StatsCommand::class,
            Console\InstallCommand::class,
            Console\StarterCommand::class,
            Console\OverridesCommand::class,
            Console\VoucherCodesCommand::class,
        ]);
    }

    protected function registerAdminAssets(): void
    {
        // The admin bundle, and the storefront theme as it ships (a published, customized copy in public/commerce-theme wins).
        // Side by side, never one inside the other: sunrice:assets empties the admin bundle's folder before copying it.
        $this->publishes([__DIR__.'/../dist' => public_path(Storefront\ThemeAssets::ADMIN_DIRECTORY), __DIR__.'/../stubs/theme' => public_path(Storefront\ThemeAssets::DIRECTORY)], ['commerce-assets', 'laravel-assets']);
        // sunrice:assets (every Sunrice deploy runs it) publishes the plugins' admin bundles: refresh the theme with them.
        Event::listen(CommandFinished::class, function (CommandFinished $event): void {
            if ($event->command === 'sunrice:assets' && $event->exitCode === 0 && Storefront\ThemeAssets::publish()) {
                $event->output->writeln('  Published the Sunrice Commerce storefront theme to public/'.Storefront\ThemeAssets::DIRECTORY.'.');
            }
        });
        // vendor:publish copies the theme in place: give it fresh gzip/Brotli copies (nginx gzip_static would serve stale ones).
        Event::listen(VendorTagPublished::class, function (VendorTagPublished $event): void {
            if (in_array(public_path(Storefront\ThemeAssets::DIRECTORY), array_map(fn ($path) => rtrim((string) $path, '/'), $event->paths), true)) {
                Storefront\ThemeAssets::precompress(public_path(Storefront\ThemeAssets::DIRECTORY));
            }
        });
        $this->publishes(Storefront\Templates::publishable(), 'commerce-templates');
        // Remember which package version each published template came from (commerce:overrides).
        Event::listen(VendorTagPublished::class, fn (VendorTagPublished $event) => app()->make(Storefront\Overrides::class)->recordPublished($event->paths));
        $this->publishes([__DIR__.'/../stubs/config/store-portal.php' => config_path('commerce/store-portal.php')], 'commerce-store-portal');
        $this->publishes([__DIR__.'/../resources/lang' => $this->app->langPath('vendor/commerce')], 'commerce-translations');
    }
}
