<?php

declare(strict_types=1);

namespace Sunrice\Commerce;

use Closure;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Sunrice\Account\Account;
use Sunrice\Commerce\Analytics\Reports\Report;
use Sunrice\Commerce\Analytics\Reports\Reports;
use Sunrice\Commerce\Features\Feature;
use Sunrice\Commerce\Features\FeatureRegistry;
use Sunrice\Commerce\Features\Features;
use Sunrice\Commerce\Health\HealthCheck;
use Sunrice\Commerce\Health\HealthRegistry;
use Sunrice\Commerce\Settings\SettingsRegistry;
use Sunrice\Commerce\Settings\SettingsSection;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Storefront\Slots;
use Sunrice\Commerce\Support\Money;

/**
 * The Sunrice Commerce registration API. Extension packages call it from
 * their service providers (payment methods, shipping types, features,
 * settings sections…); templates and code read the store through it.
 *
 * See docs/extending.md for every method.
 */
class Commerce
{
    public const VERSION = '1.0.0-dev';

    public function version(): string
    {
        return self::VERSION;
    }

    // ---- Modules and settings ----------------------------------------------

    /** Add a module of your own to Settings → Store → Features. */
    public function registerFeature(Feature $feature): void
    {
        app(FeatureRegistry::class)->register($feature);
    }

    public function features(): Features
    {
        return app(Features::class);
    }

    /** Is a module active (switched on, in its selling modes, requirements active)? */
    public function active(string $feature): bool
    {
        return $this->features()->active($feature);
    }

    /** Add a section to Settings → Store. */
    public function registerSettingsSection(SettingsSection $section): void
    {
        app(SettingsRegistry::class)->register($section);
    }

    public function settings(): StoreSettings
    {
        return app(StoreSettings::class);
    }

    // ---- Storefront ------------------------------------------------------------

    /**
     * Render a partial in a slot of the store templates (e.g.
     * "checkout.before_submit"); only while $feature is active, when given.
     */
    public function registerStorefrontSlot(string $slot, string $view, ?string $feature = null): void
    {
        app(Slots::class)->register($slot, $view, $feature);
    }

    /**
     * Choose how a product listing pages, per listing: return 'infinite',
     * 'load_more' or 'pages', or null to leave it to the config
     * (commerce.storefront.listing_pagination). See docs/listing-pagination.md.
     *
     *     Commerce::listingPagination(fn (Listing $listing) => $listing->isSearch() ? 'pages' : null);
     *
     * @param  Closure(Storefront\Listing): (string|null)  $resolver
     */
    public function listingPagination(Closure $resolver): void
    {
        app(Storefront\ListingPagination::class)->using($resolver);
    }

    // ---- Health and scheduled work ---------------------------------------

    /** @param  class-string<HealthCheck>  $class */
    public function registerHealthCheck(string $class): void
    {
        app(HealthRegistry::class)->register($class);
    }

    /** @param  class-string<Report>  $class  a report on Shop → Reports */
    public function registerReport(string $class): void
    {
        app(Reports::class)->register($class);
    }

    /** @var array<string, Closure(): mixed> */
    protected array $tickSteps = [];

    /** @var array<string, Closure(): mixed> */
    protected array $pruneSteps = [];

    /**
     * @internal Work for commerce:tick (every minute); modules register theirs.
     *
     * @param  Closure(): mixed  $step
     */
    public function onTick(string $name, Closure $step): void
    {
        $this->tickSteps[$name] = $step;
    }

    /** @return array<string, Closure(): mixed> */
    public function tickSteps(): array
    {
        return $this->tickSteps;
    }

    /**
     * @internal Work for commerce:prune (daily); a step may return how many rows it removed.
     *
     * @param  Closure(): mixed  $step
     */
    public function onPrune(string $name, Closure $step): void
    {
        $this->pruneSteps[$name] = $step;
    }

    /** @return array<string, Closure(): mixed> */
    public function pruneSteps(): array
    {
        return $this->pruneSteps;
    }

    // ---- Pricing ------------------------------------------------------------

    /**
     * A source of unit prices (the lowest candidate wins).
     *
     * @param  class-string<Pricing\Contracts\PriceCandidateProvider>  $class
     */
    public function registerPriceCandidateProvider(string $class, int $order = 100): void
    {
        app(Pricing\PriceProviders::class)->price($class, $order);
    }

    /** @param  class-string<Pricing\Contracts\DiscountProvider>  $class */
    public function registerDiscountProvider(string $class): void
    {
        app(Pricing\PriceProviders::class)->discount($class);
    }

    /** @param  class-string<Pricing\Contracts\ShippingDiscountProvider>  $class */
    public function registerShippingDiscountProvider(string $class): void
    {
        app(Pricing\PriceProviders::class)->shippingDiscount($class);
    }

    /** @param  class-string<Pricing\Contracts\FeeProvider>  $class */
    public function registerFeeProvider(string $class): void
    {
        app(Pricing\PriceProviders::class)->fee($class);
    }

    /**
     * A step in the calculation pipeline (priorities: lines 10, unit prices 20,
     * subtotals 30, discounts 40, shipping 50, shipping discounts 60, fees 70,
     * taxes 80, totals 90).
     *
     * @param  class-string<Pricing\Contracts\CalculationStage>  $class
     */
    public function registerCalculationStage(string $class, int $priority): void
    {
        app(Pricing\Calculator::class)->registerStage($class, $priority);
    }

    /**
     * A page in My Account's menu (a route of yours, behind `sunrice.account.auth`), shown while
     * the module `$feature` is on. The same as the account package's `Account::page()`.
     *
     * @param  string|Closure(): string  $label
     */
    public function registerAccountPage(string $key, string|Closure $label, string $route, ?string $feature = null, int $position = 100): void
    {
        app(Account::class)->page($key, $label, $route, $feature === null ? null : fn (): bool => commerce_feature($feature), $position);
    }

    // ---- Checkout -------------------------------------------------------------

    /**
     * Extra checkout fields (stored on the order in `fields`).
     *
     * @param  Closure(Checkout\CheckoutData, Pricing\CalculationState): array<int, array<string, mixed>>  $fields
     */
    public function checkoutFieldsUsing(Closure $fields): void
    {
        app(Checkout\CheckoutFields::class)->add($fields);
    }

    /** @param  class-string<Checkout\Completion\CheckoutCompletion>  $class */
    public function registerCheckoutCompletion(string $class): void
    {
        app(Checkout\Completion\Completions::class)->register($class);
    }

    /**
     * Replace order numbering entirely.
     *
     * @param  Closure(Orders\Models\Order|null): string  $generator
     */
    public function orderNumberUsing(Closure $generator): void
    {
        Orders\Numbering::orderNumbersUsing($generator);
    }

    /**
     * A panel on the admin order page; its bundle renders it with
     * SunriceCommerce.registerOrderPanel(key, Component), receiving `data`.
     * Return null for an order the panel has nothing for: the page leaves it out.
     *
     * @param  (Closure(Orders\Models\Order): (array<string, mixed>|null))|null  $data
     */
    public function registerOrderPanel(string $key, string $label, ?Closure $data = null, ?string $permission = null, int $position = 100): void
    {
        app(Orders\OrderPanels::class)->register($key, $label, $data, $permission, $position);
    }

    // ---- Payments -------------------------------------------------------------

    /** @param  class-string<Payments\Contracts\PaymentMethod>  $class */
    public function registerPaymentMethod(string $class): void
    {
        app(Payments\PaymentRegistry::class)->register($class);
    }

    // ---- Emails ---------------------------------------------------------------

    /**
     * Limit the orders a staff member sees in the admin: the closure narrows
     * an orders query for the signed-in user (a branch's staff to their
     * branch's orders, say). Applied to the orders list, export and bulk
     * actions, the dashboard, a customer's orders and the payment
     * confirmations; an order outside it is "not found" on its pages.
     *
     * @param  Closure(Builder<Orders\Models\Order>, Authenticatable): void  $scope
     */
    public function scopeAdminOrders(Closure $scope): void
    {
        app(Orders\AdminOrderScopes::class)->register($scope);
    }

    /**
     * A catalog filter of an extension's: $read takes its value from the
     * listing's query string (null when not set), $apply narrows the products
     * query (Builder<Product>) to the products matching it. Listings, search
     * and facet counts use it; ProductQuery::filter($key, $value) sets it in code.
     *
     * @param  Closure(Request): mixed  $read
     * @param  Closure(Builder<Catalog\Models\Product>, mixed): void  $apply
     */
    public function registerCatalogFilter(string $key, Closure $read, Closure $apply): void
    {
        app(Catalog\CatalogFilters::class)->register($key, $read, $apply);
    }

    /**
     * Say what a line's meta means, in a few short lines shown under it in the
     * cart, at checkout, on the order page, in emails, documents and the admin.
     * The closure gets the meta (a cart line's, or an order item's `meta.line`)
     * and returns strings in the current language; return none for meta that
     * isn't yours.
     *
     * @param  Closure(array<string, mixed>): iterable<mixed>  $describer
     */
    public function describeLinesUsing(Closure $describer): void
    {
        app(Cart\LineDetails::class)->register($describer);
    }

    /**
     * Where a cart ships from, when it isn't the store address: the closure
     * gets the calculation and returns an Address (or its array), or null to
     * leave it to the next resolver and then the store. Rates are quoted from
     * it, and the order keeps it (Order::shippingOrigin()) for booking.
     *
     * @param  Closure(Pricing\CalculationState): (Support\Address|array<string, mixed>|null)  $resolver
     */
    public function shippingOriginUsing(Closure $resolver): void
    {
        app(Shipping\ShippingOrigins::class)->register($resolver);
    }

    /** An email of a package's own, listed in Settings → Emails and sent with Notifier::send(). */
    public function registerEmail(Notifications\EmailDefinition $email): void
    {
        app(Notifications\Emails::class)->register($email);
    }

    /** Add an automation trigger (Marketing → Automations): who becomes due, and when. */
    public function registerMarketingTrigger(Marketing\Automations\Trigger $trigger): void
    {
        app(Marketing\Automations\Triggers::class)->register($trigger);
    }

    /**
     * Replace an email's view: with a key, that email's body (the part between
     * the heading and the order summary, or the whole message of an account
     * email); without, the frame of every store email.
     */
    public function emailTemplate(string $view, ?string $key = null): void
    {
        app(Notifications\Templates::class)->email($view, $key);
    }

    /** Replace the CSS view emails are inlined with (default commerce::emails.theme). */
    public function emailTheme(string $view): void
    {
        app(Notifications\Templates::class)->theme($view);
    }

    // ---- Documents ------------------------------------------------------------

    /** Replace a document's view: "invoice", "packing_slip", "quotation", or "layout" (the page around them). */
    public function documentTemplate(string $type, string $view): void
    {
        app(Notifications\Templates::class)->document($type, $view);
    }

    // ---- Shipping -------------------------------------------------------------

    /** @param  class-string<Shipping\Contracts\ShippingMethodType>  $class */
    public function registerShippingMethodType(string $class): void
    {
        app(Shipping\ShippingTypes::class)->register($class);
    }

    /** A courier preset for shipments; {tracking} in the URL is replaced with the tracking number. */
    public function registerCourier(string $key, string $name, ?string $trackingUrl = null): void
    {
        app(Shipping\Couriers::class)->register($key, $name, $trackingUrl);
    }

    /**
     * A widget on the store dashboard: the component comes from the admin
     * bundle (window.SunriceCommerce.registerDashboardWidget), the props
     * from here.
     *
     * @param  Closure(mixed, Analytics\Period): array<string, mixed>  $props  gets the user and the dashboard's period
     */
    public function registerDashboardWidget(string $name, Closure $props, ?string $can = null, ?string $feature = null): void
    {
        app(Admin\Dashboard\DashboardCards::class)->widget($name, $props, $can, $feature);
    }

    /** The visitor's cart (null when they have none yet). */
    public function cart(): ?Cart\Models\Cart
    {
        return app(Cart\CartManager::class)->current();
    }

    /** The signed-in customer (null for guests and staff without a customer record). */
    public function customer(): ?Customers\Models\Customer
    {
        return app(Cart\CartManager::class)->customer();
    }

    public function money(int $amount): Money
    {
        return Money::of($amount);
    }
}
