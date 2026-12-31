<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Settings\Sections;

use Closure;
use Illuminate\Validation\ValidationException;
use Sunrice\Cms\Models\Collection;
use Sunrice\Cms\Models\Taxonomy;
use Sunrice\Cms\Models\Term;
use Sunrice\Cms\Site\WhatsApp;
use Sunrice\Commerce\Admin\PickerOptions;
use Sunrice\Commerce\Admin\SchemaForm;
use Sunrice\Commerce\Catalog\ProductContentFields;
use Sunrice\Commerce\Catalog\ProductDefaults;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Settings\SettingsRegistry;
use Sunrice\Commerce\Settings\SettingsSection;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Support\Coordinates;
use Sunrice\Commerce\Support\MoneyFormatter;
use Sunrice\Commerce\Support\NumberFormat;
use Sunrice\Commerce\Tracking\TrackingSettings;

/**
 * The Settings → Store sections commerce itself provides. Sections of
 * later modules (Payments, Shipping, Taxes, Emails…) are registered by
 * those modules.
 */
final class BuiltinSections
{
    public static function register(SettingsRegistry $registry): void
    {
        $registry->register(new SettingsSection('general', 'General', fn () => self::general(), position: 10, check: self::checkSellingMode()));
        $registry->register(new SettingsSection('catalog', 'Catalog', fn () => self::catalog(), position: 20));
        $registry->register(new SettingsSection('checkout', 'Checkout', fn () => self::checkout(), feature: 'checkout', position: 30, rules: [
            'order_number_format' => [self::formatRule()],
            'quote_number_format' => [self::formatRule()],
        ]));
        $registry->register(new SettingsSection('taxes', 'Taxes', fn () => self::taxes(), feature: 'taxes', position: 50));
        $registry->register(new SettingsSection('loyalty', 'Loyalty', fn () => self::loyalty(), feature: 'loyalty', position: 65));
        $registry->register(new SettingsSection('digital', 'Digital products', fn () => self::digital(), feature: 'digital', permission: 'commerce.settings.catalog', position: 25));
        // Tracking (docs/tracking.md): connectors stay off until an ID is set; staff who manage the store settings manage it.
        $registry->register(new SettingsSection('tracking', 'Tracking', fn () => self::tracking(), permission: 'commerce.settings.general', position: 90));
        $registry->register(new SettingsSection('documents', 'Documents', fn () => self::documents(), feature: 'documents', position: 80, rules: [
            'invoice_number_format' => [self::formatRule()],
        ]));
    }

    /**
     * @param  array<int|string, string>  $labels
     * @return array<int, array{value: string, label: string}>
     */
    protected static function options(array $labels): array
    {
        return array_map(fn ($value, $label) => ['value' => (string) $value, 'label' => $label], array_keys($labels), $labels);
    }

    /** @return array<int, array<string, mixed>> */
    protected static function digital(): array
    {
        return [
            ['handle' => 'delivery', 'type' => 'select', 'label' => 'Delivery', 'instructions' => 'How files reach customers when the product doesn\'t say.', 'config' => ['multiple' => true, 'options' => self::options([
                'attachment' => 'Attached to the email (small files)', 'link' => 'A download link in the email', 'account' => 'In My Account → Downloads',
            ])]],
            ['handle' => 'grant_on', 'type' => 'select', 'label' => 'Give access when the order is', 'config' => ['options' => self::options(['paid' => 'Paid', 'completed' => 'Completed'])]],
            ['handle' => 'download_limit', 'type' => 'number', 'label' => 'Downloads per file', 'instructions' => 'Empty: unlimited.', 'config' => ['min' => 1], 'validation' => ['nullable', 'integer']],
            ['handle' => 'expiry_days', 'type' => 'number', 'label' => 'Links expire after (days)', 'instructions' => 'Empty: never.', 'config' => ['min' => 1], 'validation' => ['nullable', 'integer']],
        ];
    }

    /** @return array<int, array<string, mixed>> */
    protected static function general(): array
    {
        return [
            ['handle' => 'name', 'section' => 'Store', 'width' => 50, 'type' => 'text', 'label' => 'Store name', 'required' => true, 'translatable' => false, 'config' => ['max' => 120],
                'instructions' => 'On invoices, emails and the storefront.'],
            ['handle' => 'logo', 'section' => 'Brand', 'width' => 50, 'type' => 'asset', 'label' => 'Logo', 'config' => ['image_only' => true], 'instructions' => 'For invoices and emails.'],
            ['handle' => 'brand_color', 'section' => 'Brand', 'width' => 50, 'type' => 'text', 'label' => 'Brand color', 'translatable' => false, 'instructions' => 'A hex color like #b45309 for email buttons, headings and links. Empty: the default.',
                'validation' => ['nullable', 'regex:/^#[0-9a-fA-F]{6}$/']],
            ['handle' => 'email', 'section' => 'Store', 'width' => 50, 'type' => 'text', 'label' => 'Store email', 'translatable' => false, 'validation' => ['email:rfc', 'max:190'],
                'instructions' => 'Order notifications go here; customers reply to it.'],
            ['handle' => 'phone', 'section' => 'Store', 'width' => 50, 'type' => 'text', 'label' => 'Phone', 'translatable' => false, 'config' => ['max' => 40]],
            ['handle' => 'tax_id', 'section' => 'Store', 'width' => 50, 'type' => 'text', 'label' => 'Tax number (NPWP)', 'translatable' => false, 'config' => ['max' => 40]],
            ['handle' => 'address', 'section' => 'Address', 'type' => 'group', 'label' => 'Store address', 'instructions' => 'Printed on invoices and documents.', 'config' => ['fields' => self::addressFields()]],
            // On unless switched off (also for apps whose published config predates it).
            ['handle' => 'ship_from_store', 'section' => 'Address', 'type' => 'toggle', 'label' => 'Ship from the store address',
                'instructions' => 'Off: orders ship from another address (a warehouse), set below.', 'config' => ['default' => true]],
            ['handle' => 'origin', 'section' => 'Address', 'type' => 'group', 'label' => 'Shipping origin', 'instructions' => 'Where couriers pick up and shipping rates are worked out from.',
                'condition' => ['field' => 'ship_from_store', 'operator' => 'equals', 'value' => false],
                'config' => ['fields' => [
                    ['handle' => 'name', 'width' => 50, 'type' => 'text', 'label' => 'Contact name (optional)', 'translatable' => false, 'config' => ['max' => 120]],
                    ['handle' => 'phone', 'width' => 50, 'type' => 'text', 'label' => 'Contact phone (optional)', 'translatable' => false, 'config' => ['max' => 40]],
                    ...self::addressFields(),
                ]]],
            ['handle' => 'selling_mode', 'section' => 'Selling', 'type' => 'select', 'label' => 'Selling mode', 'required' => true, 'config' => ['options' => self::options([
                'shop' => 'Online store: customers check out and pay',
                'quote' => 'Quotation: customers request a quote, you send prices',
                'whatsapp' => 'WhatsApp order: the cart is sent to you on WhatsApp',
                'catalog' => 'Catalog: no cart; products show a call to action',
            ])]],
            ['handle' => 'pause_orders', 'section' => 'Selling', 'type' => 'toggle', 'label' => 'Pause orders', 'instructions' => 'The store stays open, but checkout is closed (holidays, stocktaking).'],
            ['handle' => 'pause_message', 'section' => 'Selling', 'condition' => ['field' => 'pause_orders', 'operator' => 'equals', 'value' => true], 'type' => 'textarea', 'label' => 'Message while paused', 'config' => ['max' => 500]],
            ['handle' => 'whatsapp', 'section' => 'WhatsApp', 'type' => 'group', 'label' => 'WhatsApp', 'config' => ['fields' => [
                ['handle' => 'numbers', 'type' => 'repeater', 'label' => 'Numbers', 'config' => ['max' => 10, 'item_label' => 'WhatsApp number', 'fields' => [
                    ['handle' => 'number', 'type' => 'text', 'label' => 'WhatsApp number', 'required' => true, 'translatable' => false, 'validation' => ['regex:/^\+?[0-9 ()-]{8,20}$/']],
                    ['handle' => 'name', 'type' => 'text', 'label' => 'Name (e.g. Sales Jakarta)', 'translatable' => false, 'config' => ['max' => 60]],
                ]]],
                ['handle' => 'rotation', 'type' => 'select', 'label' => 'With several numbers', 'config' => ['options' => self::options([
                    'random' => 'Pick one at random', 'round_robin' => 'Take turns (round-robin)',
                ])]],
                self::perLanguage('product_message', 'Message about a product',
                    'Placeholders: {product}, {variant}, {options}, {price}, {sku}, {quantity}, {url}; a line whose placeholders are all empty is left out. Empty: the default message.'),
                self::perLanguage('order_message', 'Message for an order',
                    'Placeholders: {order_number}, {items}, {total}, {name}, {phone}, {address}, {shipping}, {notes}, {url}. Empty: the default message.'),
            ]]],
            ['handle' => 'currency', 'section' => 'Currency and units', 'type' => 'group', 'label' => 'Currency', 'instructions' => "Can't be changed once there are orders.", 'config' => ['fields' => [
                ['handle' => 'code', 'width' => 33, 'type' => 'text', 'label' => 'Currency code', 'required' => true, 'translatable' => false, 'validation' => ['regex:/^[A-Z]{3}$/']],
                ['handle' => 'symbol', 'width' => 33, 'type' => 'text', 'label' => 'Symbol', 'required' => true, 'translatable' => false, 'config' => ['max' => 8]],
                ['handle' => 'position', 'width' => 33, 'type' => 'select', 'label' => 'Symbol position', 'config' => ['options' => self::options(['left' => 'Before the amount', 'right' => 'After the amount'])]],
                ['handle' => 'space', 'type' => 'toggle', 'label' => 'Space between symbol and amount'],
                ['handle' => 'thousands', 'width' => 33, 'type' => 'select', 'label' => 'Thousands separator', 'config' => ['options' => self::options(['.' => 'Dot (1.000)', ',' => 'Comma (1,000)', ' ' => 'Space (1 000)', '' => 'None (1000)'])]],
                ['handle' => 'decimal', 'width' => 33, 'type' => 'select', 'label' => 'Decimal separator', 'config' => ['options' => self::options([',' => 'Comma', '.' => 'Dot'])]],
                ['handle' => 'decimals', 'width' => 33, 'type' => 'number', 'label' => 'Decimals', 'required' => true, 'config' => ['min' => 0, 'max' => 3], 'validation' => ['integer']],
            ]]],
            ['handle' => 'weight_unit', 'section' => 'Currency and units', 'width' => 50, 'type' => 'select', 'label' => 'Weight unit',
                'instructions' => 'How weights are shown and typed. Saved weights are kept and show in the new unit; nothing needs converting.', 'config' => ['options' => self::options(['kg' => 'Kilograms', 'g' => 'Grams'])]],
            ['handle' => 'dimension_unit', 'section' => 'Currency and units', 'width' => 50, 'type' => 'select', 'label' => 'Dimension unit',
                'instructions' => 'How sizes are shown and typed. Saved sizes are kept and show in the new unit.', 'config' => ['options' => self::options(['cm' => 'Centimeters', 'm' => 'Meters', 'mm' => 'Millimeters'])]],
        ];
    }

    /** @return array<int, array<string, mixed>> */
    protected static function catalog(): array
    {
        $roles = PickerOptions::roles();
        $taxonomies = Taxonomy::query()->orderBy('title')->get()->map(fn (Taxonomy $t) => ['value' => $t->handle, 'label' => $t->title])->all();
        $choosePage = ['field' => 'continue_shopping_mode', 'operator' => 'equals', 'value' => 'page'];
        $target = fn (string $kind): array => ['match' => 'all', 'rules' => [
            $choosePage, ['field' => 'continue_shopping_target', 'operator' => 'equals', 'value' => $kind],
        ]];

        return [
            // "Add to cart" until changed (apps whose published config predates the default too); empty also means it.
            ['handle' => 'default_purchase_mode', 'type' => 'select', 'label' => 'Default storefront button',
                'instructions' => 'Category rules can override the store. Brand rules take priority over category rules. A product can override both.',
                'config' => ['default' => 'cart', 'options' => self::options(ProductDefaults::MODES)]],
            ['handle' => 'price_visibility', 'type' => 'select', 'label' => 'Who sees prices', 'config' => ['options' => self::options([
                'everyone' => 'Everyone', 'signed_in' => 'Signed-in customers', 'roles' => 'Customers with certain roles', 'nobody' => 'Nobody (prices on request)',
            ])]],
            ['handle' => 'price_visibility_roles', 'type' => 'select', 'label' => 'Roles that see prices', 'config' => ['options' => $roles, 'multiple' => true]],
            ...array_map(fn (array $field) => [...$field, 'section' => 'Store product content'], ProductContentFields::defaults()),
            self::scopedDefaults('category', 'Category'),
            self::scopedDefaults('brand', 'Brand'),
            ['handle' => 'call_to_action', 'type' => 'select', 'label' => 'Call to action in Catalog mode', 'instructions' => 'Used by Follow selling mode in Catalog mode and when the cart is unavailable.', 'config' => ['options' => self::options([
                'inquiry' => 'Inquiry form', 'whatsapp' => 'Ask on WhatsApp', 'external' => 'Links to other shops (set per product)', 'none' => 'None',
            ])]],
            ['handle' => 'show_stock', 'type' => 'select', 'label' => 'Show stock', 'config' => ['options' => self::options([
                'always' => 'Always ("12 in stock")', 'low' => 'Only when low ("Only 3 left")', 'never' => 'Never (in stock / out of stock)',
            ])]],
            ['handle' => 'low_stock_threshold', 'type' => 'number', 'label' => 'Low stock at', 'config' => ['min' => 0, 'max' => 100000], 'validation' => ['integer']],
            ['handle' => 'hide_out_of_stock', 'type' => 'toggle', 'label' => 'Hide out-of-stock products from listings'],
            ['handle' => 'continue_shopping_mode', 'section' => 'Continue shopping', 'type' => 'select', 'label' => 'Destination',
                'instructions' => 'Automatic opens the catalog in the shopper’s language, or the homepage if there is no catalog listing.',
                'config' => ['options' => self::options(['auto' => 'Automatic', 'page' => 'Choose a page'])]],
            ['handle' => 'continue_shopping_target', 'section' => 'Continue shopping', 'type' => 'select', 'label' => 'Page type', 'condition' => $choosePage,
                'config' => ['options' => self::options(['entry' => 'CMS page', 'collection' => 'Collection listing'])]],
            ['handle' => 'continue_shopping_page', 'section' => 'Continue shopping', 'type' => 'entries', 'label' => 'CMS page',
                'condition' => $target('entry'), 'required' => true,
                'config' => ['collections' => Collection::query()->whereNotNull('route')->orderBy('title')->pluck('handle')->all()],
                'instructions' => 'Choose a published page. If it becomes unavailable, this link uses the automatic destination.'],
            ['handle' => 'continue_shopping_collection', 'section' => 'Continue shopping', 'type' => 'select', 'label' => 'Collection listing',
                'condition' => $target('collection'), 'required' => true, 'config' => ['options' => Collection::query()->whereNotNull('listing_route')
                    ->orderBy('title')->get()->map(fn (Collection $collection) => ['value' => $collection->handle, 'label' => $collection->title])->all()]],
            ['handle' => 'new_badge_days', 'type' => 'number', 'label' => '"New" badge for (days)', 'instructions' => '0: no badge.', 'config' => ['min' => 0, 'max' => 365], 'validation' => ['integer']],
            ['handle' => 'price_range', 'type' => 'select', 'label' => 'Price of variable products', 'config' => ['options' => self::options([
                'range' => 'Range (Rp10.000 – Rp25.000)', 'from' => 'From the lowest (From Rp10.000)', 'min' => 'Lowest only',
            ])]],
            ['handle' => 'store_vouchers', 'section' => 'Store vouchers', 'type' => 'select', 'label' => 'Show store vouchers',
                'instructions' => 'Vouchers marked "Show on product pages" (Shop → Vouchers), for the products and shoppers they apply to.',
                'config' => ['options' => self::options(['product' => 'On product pages', 'product_and_cards' => 'On product pages and product cards', 'off' => 'Nowhere'])]],
            ['handle' => 'store_vouchers_card_limit', 'section' => 'Store vouchers', 'type' => 'number', 'label' => 'Vouchers per product card',
                'instructions' => 'More show as "+2".', 'condition' => ['field' => 'store_vouchers', 'operator' => 'equals', 'value' => 'product_and_cards'],
                'config' => ['min' => 1, 'max' => 5], 'validation' => ['integer']],
            ['handle' => 'attribute_taxonomies', 'type' => 'select', 'label' => 'Attribute taxonomies', 'instructions' => 'Taxonomies that can be used as product options (e.g. Colors) and filters.', 'config' => ['options' => $taxonomies, 'multiple' => true]],
            ['handle' => 'compare_max', 'type' => 'number', 'label' => 'Products to compare at most', 'config' => ['min' => 2, 'max' => 6], 'validation' => ['integer']],
            ['handle' => 'compare_fields', 'type' => 'select', 'label' => 'Compare also', 'config' => ['multiple' => true, 'options' => self::options([
                'sku' => 'SKU', 'brand' => 'Brand', 'categories' => 'Categories', 'stock' => 'Stock', 'weight' => 'Weight', 'dimensions' => 'Dimensions', 'attributes' => 'Attributes', 'excerpt' => 'Summary',
            ])]],
            ['handle' => 'reviews_approval', 'section' => 'Reviews', 'type' => 'select', 'label' => 'Reviews show',
                'instructions' => 'Only verified buyers can submit reviews on the storefront.',
                'config' => ['options' => self::options(['manual' => 'Once approved in Shop → Reviews', 'none' => 'Immediately', 'buyers' => 'Immediately (legacy buyer setting)'])]],
            ['handle' => 'reviews_on_product', 'section' => 'Reviews', 'type' => 'number', 'label' => 'Reviews shown on the product page',
                'instructions' => 'The newest approved reviews. With more, a "See all reviews" link opens the rest.',
                'config' => ['min' => 1, 'max' => 50], 'validation' => ['integer', 'min:1', 'max:50']],
            // What Seo\StoreSeo writes when a product or listing has no SEO of its own (each entry's Search and sharing card wins).
            ['handle' => 'seo_product_title', 'section' => 'Search and sharing', 'type' => 'select', 'label' => 'Product titles in search results',
                'instructions' => 'When a product has no SEO title of its own. The category is left out when the title would pass 60 characters.',
                'config' => ['default' => 'product_category', 'options' => self::options([
                    'product_category' => 'Product — Category | Store', 'product' => 'Product | Store',
                ])]],
            ['handle' => 'seo_descriptions', 'section' => 'Search and sharing', 'type' => 'toggle', 'label' => 'Write descriptions for pages without one',
                'instructions' => 'Products: the summary, else the price, brand and category. Categories and the shop: how many products and a few names. Off: the site description (Settings → Site).',
                'config' => ['default' => true]],
            ['handle' => 'seo_noindex_out_of_stock', 'section' => 'Search and sharing', 'type' => 'toggle', 'label' => 'Hide sold-out products from search engines',
                'instructions' => 'Sold-out product pages ask not to be indexed until they are back in stock. Usually better off: the page keeps its ranking.'],
        ];
    }

    /** @return array<string, mixed> */
    private static function scopedDefaults(string $scope, string $label): array
    {
        $taxonomy = Taxonomy::query()->where('handle', config("commerce.catalog.{$scope}_taxonomy"))->first();
        $terms = $taxonomy?->terms()->with('translations')->get()->sortBy(fn (Term $term) => $term->title())
            ->mapWithKeys(fn (Term $term) => [$term->id => $term->title()])->all() ?? [];

        return [
            'handle' => "{$scope}_defaults", 'section' => 'Category and brand defaults', 'type' => 'repeater', 'label' => __(':label rules', ['label' => __($label)]),
            'instructions' => 'Leave fields empty to inherit. For each field, the first matching rule with a value wins. Brand rules take priority.',
            'config' => ['max' => 200, 'item_label' => 'rule', 'fields' => [
                ['handle' => 'term', 'type' => 'select', 'label' => $label, 'width' => 50, 'required' => true, 'config' => ['options' => self::options($terms)]],
                ['handle' => 'purchase_mode', 'type' => 'select', 'label' => 'Storefront button', 'width' => 50,
                    'config' => ['options' => self::options(array_diff_key(ProductDefaults::MODES, ['default' => true]))]],
                ...ProductContentFields::defaults(scoped: true),
            ]],
        ];
    }

    /**
     * An address's fields: street, region, postal code and an optional map point.
     *
     * @return array<int, array<string, mixed>>
     */
    protected static function addressFields(): array
    {
        return [
            ['handle' => 'line1', 'type' => 'text', 'label' => 'Street address', 'translatable' => false, 'config' => ['max' => 190]],
            ['handle' => 'line2', 'type' => 'text', 'label' => 'Building, floor (optional)', 'translatable' => false, 'config' => ['max' => 190]],
            ['handle' => 'region', 'type' => 'commerce_region', 'label' => 'Region', 'config' => ['depth' => 'district']],
            ['handle' => 'postal_code', 'width' => 50, 'type' => 'text', 'label' => 'Postal code', 'translatable' => false, 'config' => ['max' => 12]],
            ['handle' => 'coordinates', 'type' => 'commerce_map_point', 'label' => 'Map pin (optional)', 'translatable' => false,
                'instructions' => 'Where couriers pick up: needed for instant and same-day couriers. Pick it on the map, or type latitude, longitude (in Google Maps, right-click the spot and click the numbers to copy them).',
                'config' => ['placeholder' => '-6.2297, 106.8166'], 'validation' => ['nullable', 'regex:'.Coordinates::PATTERN]],
        ];
    }

    /** @return array<int, array<string, mixed>> */
    protected static function checkout(): array
    {
        $resets = self::options(['never' => 'Never', 'yearly' => 'Every year', 'monthly' => 'Every month', 'daily' => 'Every day']);

        return [
            ['handle' => 'quote_requests', 'type' => 'select', 'label' => 'Customers can also request a quote',
                'instructions' => 'In Online store mode: checkout shows "Request a quote" beside Place order, sending the cart as a quote request you price and send. In Quotation mode every checkout is one.',
                'config' => ['default' => 'off', 'options' => self::options(['off' => 'No', 'everyone' => 'Everyone', 'roles' => 'Customers with certain roles'])]],
            ['handle' => 'quote_request_roles', 'type' => 'commerce_choices', 'label' => 'Roles that can request a quote', 'translatable' => false,
                'condition' => ['field' => 'quote_requests', 'operator' => 'equals', 'value' => 'roles'],
                'config' => ['source' => 'roles', 'creatable' => false, 'placeholder' => 'Choose roles']],
            ['handle' => 'require_phone', 'type' => 'toggle', 'label' => 'Require a phone number'],
            ['handle' => 'company_fields', 'type' => 'toggle', 'label' => 'Ask for a company name and tax number'],
            ['handle' => 'address_line2', 'type' => 'toggle', 'label' => 'Second address line'],
            ['handle' => 'require_postal_code', 'type' => 'toggle', 'label' => 'Require a postal code'],
            ['handle' => 'village_level', 'type' => 'toggle', 'label' => 'Ask for the village (kelurahan/desa)'],
            ['handle' => 'order_notes', 'type' => 'toggle', 'label' => 'Order notes'],
            ['handle' => 'dropshipper', 'type' => 'toggle', 'label' => 'Dropshipper details (sender name and phone)'],
            ['handle' => 'minimum_order', 'type' => 'commerce_money', 'label' => 'Minimum order', 'instructions' => 'Compared with the subtotal after discounts (before shipping); 0 for none.', 'config' => ['allow_null' => false]],
            ['handle' => 'terms_page', 'type' => 'entries', 'label' => 'Terms page', 'instructions' => 'Customers must accept it to check out.',
                // A page of the site's: any collection but the products.
                'config' => ['collections' => Collection::query()->whereNotIn('handle', (array) config('commerce.catalog.collections', ['products']))->orderBy('title')->pluck('handle')->all()]],
            ['handle' => 'free_shipping_combines', 'type' => 'toggle', 'label' => 'A free-shipping code can be used with one other code', 'instructions' => 'Even when neither is marked combinable.'],
            ['handle' => 'auto_vouchers', 'type' => 'toggle', 'label' => 'Apply the best listed voucher automatically',
                'instructions' => 'In the cart and at checkout, the vouchers shown to shoppers that save them the most are applied for them. Shoppers can remove one. Private codes never apply by themselves.',
                'config' => ['default' => true]],
            ['handle' => 'customer_cancel', 'type' => 'toggle', 'label' => 'Customers can cancel unpaid orders'],
            ['handle' => 'confirmation_reminder_hours', 'type' => 'number', 'label' => 'Remind staff of a payment confirmation not reviewed after (hours)', 'instructions' => 'Once, by the "Payment confirmation to verify" email. 0: no reminder.', 'config' => ['min' => 0, 'max' => 720], 'validation' => ['integer']],
            ['handle' => 'balance_reminder_days', 'type' => 'number', 'label' => 'Remind of an unpaid balance (days before it is due)', 'instructions' => 'For orders paid with a deposit. 0: no reminder.', 'config' => ['min' => 0, 'max' => 60], 'validation' => ['integer']],
            ['handle' => 'returns_days', 'type' => 'number', 'label' => 'Returns accepted for (days)', 'instructions' => 'After an order is completed, with the Returns module on. 0: none.', 'config' => ['min' => 0, 'max' => 365], 'validation' => ['integer']],
            ['handle' => 'order_number_format', 'type' => 'text', 'label' => 'Order number', 'required' => true, 'translatable' => false,
                'instructions' => '{Y} year, {y} 2-digit year, {m} month, {d} day, {seq:4} counter with 4 digits.', 'config' => ['max' => 60]],
            ['handle' => 'order_number_reset', 'type' => 'select', 'label' => 'Restart the order counter', 'config' => ['options' => $resets]],
            ['handle' => 'quote_number_format', 'type' => 'text', 'label' => 'Quote number', 'required' => true, 'translatable' => false, 'config' => ['max' => 60]],
            ['handle' => 'quote_number_reset', 'type' => 'select', 'label' => 'Restart the quote counter', 'config' => ['options' => $resets]],
            ['handle' => 'quote_valid_days', 'type' => 'number', 'label' => 'Quotes are valid for (days)', 'config' => ['min' => 1, 'max' => 365], 'validation' => ['integer']],
            ['handle' => 'auto_complete_shipped', 'type' => 'toggle', 'label' => 'Complete orders when shipped'],
            ['handle' => 'auto_complete_digital', 'type' => 'toggle', 'label' => 'Complete digital-only orders when paid'],
        ];
    }

    /** @return array<int, array<string, mixed>> */
    protected static function taxes(): array
    {
        return [
            ['handle' => 'prices_include_tax', 'type' => 'toggle', 'label' => 'Prices include tax', 'instructions' => 'On: tax is part of the prices you enter (usual in Indonesia). Off: tax is added at checkout.'],
            ['handle' => 'display_prices', 'type' => 'select', 'label' => 'Show prices', 'config' => ['options' => self::options(['incl' => 'Including tax', 'excl' => 'Excluding tax', 'none' => 'Without a tax note'])]],
            ['handle' => 'based_on', 'type' => 'select', 'label' => 'Tax by', 'config' => ['options' => self::options(['shipping' => 'The shipping address', 'billing' => 'The billing address', 'store' => 'The store address'])]],
            ['handle' => 'classes', 'type' => 'select', 'label' => 'Tax classes', 'instructions' => 'Products choose one; "standard" always exists. Type to add (e.g. "exempt").', 'config' => ['multiple' => true, 'options' => array_map(
                fn (string $c) => ['value' => $c, 'label' => $c], array_values(array_unique(['standard', 'reduced', 'exempt', ...(array) app(StoreSettings::class)->get('taxes.classes', [])])),
            )]],
        ];
    }

    /** What one loyalty point is worth, in the store currency. */
    protected static function point(): string
    {
        return app(MoneyFormatter::class)->format(1);
    }

    /** @return array<int, array<string, mixed>> */
    protected static function loyalty(): array
    {
        return [
            ['section' => 'Earning', 'handle' => 'earn_percent', 'type' => 'number', 'label' => 'Points earned (%)', 'instructions' => __('The default rate: of each completed order\'s products, after discounts (not shipping or tax). 1 point = :price. 0: none. Earning rules (Loyalty → Earning) can give some products, dates or customer roles another rate.', ['price' => self::point()]),
                'config' => ['min' => 0, 'max' => 100, 'step' => 0.01], 'validation' => ['numeric', 'decimal:0,2', 'min:0', 'max:100']],
            ['section' => 'Earning', 'handle' => 'include', 'type' => 'commerce_targets', 'label' => 'Only for', 'instructions' => 'Products, variants, categories or brands that earn the default rate. Empty: every product.'],
            ['section' => 'Earning', 'handle' => 'exclude', 'type' => 'commerce_targets', 'label' => 'Except'],
            ['section' => 'Earning', 'handle' => 'min_subtotal', 'type' => 'commerce_money', 'label' => 'Minimum order', 'instructions' => 'Products after discounts. Empty: any order.'],
            ['section' => 'Earning', 'handle' => 'max_points', 'type' => 'commerce_money', 'label' => 'Maximum points per order', 'instructions' => __('The most one order earns (1 point = :price). Empty: no limit.', ['price' => self::point()])],
            ['section' => 'Earning', 'handle' => 'expiry_days', 'type' => 'number', 'label' => 'Points expire after (days)', 'instructions' => 'From when they are earned or given back. 0: never.',
                'config' => ['min' => 0, 'max' => 3650], 'validation' => ['integer', 'min:0', 'max:3650']],
            ['section' => 'Earning', 'handle' => 'expiry_reminder_days', 'type' => 'number', 'label' => 'Remind customers before points expire (days)',
                'instructions' => 'The "Points expiring soon" email, once per batch of points, to customers who accept marketing emails. 0: no reminder.',
                'config' => ['min' => 0, 'max' => 365, 'default' => 14], 'validation' => ['integer', 'min:0', 'max:365']],
            ['section' => 'Earning', 'handle' => 'show_on_product', 'type' => 'toggle', 'label' => 'Show "Earn N points" on product pages', 'instructions' => 'With the cart and checkout\'s "You\'ll earn N points".', 'config' => ['default' => true]],
            ['handle' => 'redeem_min_points', 'section' => 'Spending', 'width' => 50, 'type' => 'commerce_money', 'label' => 'Minimum points to redeem',
                'instructions' => 'A smaller balance can\'t be used yet, and less can\'t be used at once. Empty: any.'],
            ['handle' => 'redeem_max_points', 'section' => 'Spending', 'width' => 50, 'type' => 'commerce_money', 'label' => 'Maximum points per order', 'instructions' => 'Empty: no limit.'],
            ['handle' => 'redeem_max_percent', 'section' => 'Spending', 'width' => 50, 'type' => 'number', 'label' => 'Maximum share of the order (%)',
                'instructions' => 'Of the order total (with shipping and tax). Empty or 0: the whole order.', 'config' => ['min' => 0, 'max' => 100, 'step' => 0.01], 'validation' => ['nullable', 'numeric', 'decimal:0,2', 'min:0', 'max:100']],
            ['handle' => 'redeem_min_order', 'section' => 'Spending', 'width' => 50, 'type' => 'commerce_money', 'label' => 'Minimum order to redeem', 'instructions' => 'Products after discounts. Empty: any order.'],
            ['handle' => 'redeem_step', 'section' => 'Spending', 'width' => 50, 'type' => 'commerce_money', 'label' => 'Use points in steps of',
                'instructions' => 'E.g. 1.000: points are used in whole thousands (rounded down). Empty: any amount.'],
            ['handle' => 'redeem_exclude_sale', 'section' => 'Spending', 'width' => 50, 'type' => 'toggle', 'label' => 'Not for sale items', 'instructions' => 'Products on sale (flash sales, below the compare-at price) are paid otherwise.'],
            ['handle' => 'bonus_signup', 'section' => 'Bonus points', 'width' => 50, 'type' => 'commerce_money', 'label' => 'For signing up', 'instructions' => 'When the new account confirms its email. Once per customer. Empty: none.'],
            ['handle' => 'bonus_first_order', 'section' => 'Bonus points', 'width' => 50, 'type' => 'commerce_money', 'label' => 'For the first order', 'instructions' => 'When the first order is completed; refunding it in full takes it back.'],
            ['handle' => 'bonus_review', 'section' => 'Bonus points', 'width' => 50, 'type' => 'commerce_money', 'label' => 'For a review', 'instructions' => 'When a review is approved, once per product.'],
            ['handle' => 'bonus_review_verified', 'section' => 'Bonus points', 'width' => 50, 'type' => 'toggle', 'label' => 'Only for reviews of a purchase', 'instructions' => 'Recommended: a review of something not bought earns nothing.', 'config' => ['default' => true]],
            ['handle' => 'gift_card_valid_days', 'section' => 'Gift cards', 'type' => 'number', 'label' => 'Gift card codes can be redeemed for (days)',
                'instructions' => 'From when a code is made. 0: any time.', 'config' => ['min' => 0, 'max' => 3650], 'validation' => ['integer', 'min:0', 'max:3650']],
            ['handle' => 'gift_card_points_expiry_days', 'section' => 'Gift cards', 'type' => 'number', 'label' => 'Points from a gift card expire after (days)',
                'instructions' => 'From when the code is redeemed; separate from the points customers earn. 0: never.', 'config' => ['min' => 0, 'max' => 3650], 'validation' => ['integer', 'min:0', 'max:3650']],
        ];
    }

    /** @return array<int, array<string, mixed>> */
    protected static function tracking(): array
    {
        $id = fn (string $handle, string $label, string $placeholder, string $instructions): array => ['handle' => $handle, 'section' => 'Connectors', 'width' => 50, 'type' => 'text',
            'label' => $label, 'translatable' => false, 'instructions' => $instructions, 'config' => ['max' => 40, 'placeholder' => $placeholder],
            'validation' => ['nullable', 'regex:'.TrackingSettings::PATTERNS[$handle].'i']];

        return [
            ['handle' => 'enabled', 'section' => 'Events', 'type' => 'toggle', 'label' => 'Send shopping events', 'config' => ['default' => true],
                'instructions' => 'Views, cart, checkout and purchase events in the GA4 format for the data layer (Google Tag Manager) and the connectors below. No personal data. Off: none at all.'],
            $id('ga4_id', 'Google Analytics 4 measurement ID', 'G-XXXXXXXXXX', 'Empty: off. Not needed when GA4 runs inside your Tag Manager container.'),
            $id('gtm_id', 'Google Tag Manager container', 'GTM-XXXXXXX', 'Empty: off. The container reads the data layer events.'),
            $id('meta_pixel_id', 'Meta Pixel ID', '123456789012345', 'Empty: off. Facebook and Instagram ads.'),
            $id('tiktok_pixel_id', 'TikTok Pixel ID', 'C0XXXXXXXXXXXXXXXXXX', 'Empty: off.'),
            ['handle' => 'require_consent', 'section' => 'Privacy', 'type' => 'toggle', 'label' => 'Ask for consent first',
                'instructions' => 'Analytics and ad cookies stay off (Google Consent Mode v2: denied) until your cookie banner calls commerceConsent.update(). See docs/tracking.md.'],
        ];
    }

    /** @return array<int, array<string, mixed>> */
    protected static function documents(): array
    {
        return [
            ['handle' => 'invoice_number_format', 'type' => 'text', 'label' => 'Invoice number', 'required' => true, 'translatable' => false, 'config' => ['max' => 60],
                'instructions' => '{Y} year, {y} 2-digit year, {m} month, {d} day, {seq:4} counter with 4 digits.'],
            ['handle' => 'invoice_number_reset', 'type' => 'select', 'label' => 'Restart the invoice counter', 'config' => ['options' => self::options(['never' => 'Never', 'yearly' => 'Every year', 'monthly' => 'Every month', 'daily' => 'Every day'])]],
            ['handle' => 'invoice_assigned_on', 'type' => 'select', 'label' => 'Give the invoice number', 'config' => ['options' => self::options(['placed' => 'When the order is placed', 'paid' => 'When it is paid'])]],
            ['handle' => 'customer_invoice_download', 'type' => 'toggle', 'label' => 'Customers can download invoices'],
            ['handle' => 'customer_invoice_before_payment', 'type' => 'toggle', 'label' => 'Also before payment',
                'instructions' => 'The invoice shows "Unpaid" and the bank accounts to transfer to. Off: only once paid.'],
            ['handle' => 'footer', 'type' => 'textarea', 'label' => 'Invoice footer', 'instructions' => 'Bank details, thank-you note…', 'config' => ['max' => 1000]],
        ];
    }

    /**
     * A textarea per site language: {id: "…", en: "…"}.
     *
     * @return array<string, mixed>
     */
    protected static function perLanguage(string $handle, string $label, string $instructions): array
    {
        return SchemaForm::perLanguage($handle, $label, 'textarea', 1000, ['instructions' => $instructions]);
    }

    protected static function formatRule(): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail): void {
            if (is_string($value) && ! NumberFormat::valid($value)) {
                $fail(__('Include a counter ({seq} or {seq:4}).'));
            }
        };
    }

    /**
     * The selling mode needs its essential modules (e.g. Online store needs
     * Payments), WhatsApp orders a number, and switching to the online
     * store an active payment method.
     */
    protected static function checkSellingMode(): Closure
    {
        return function (array $values, StoreSettings $current): ?string {
            $mode = (string) ($values['selling_mode'] ?? $current->get('general.selling_mode'));
            try {
                ToggleFeature::ensureModeUsable($mode, (array) $current->get('features', []));
            } catch (ValidationException $e) {
                return (string) collect($e->errors())->flatten()->first();
            }
            if ($mode === 'whatsapp') {
                $numbers = array_filter(array_map(fn ($n) => trim((string) (is_array($n) ? ($n['number'] ?? '') : $n)), (array) data_get($values, 'whatsapp.numbers', $current->get('general.whatsapp.numbers', []))));
                // The site's number (Settings → Site → WhatsApp) stands in for a store without its own.
                if ($numbers === [] && app(WhatsApp::class)->number() === null) {
                    return 'Add a WhatsApp number to take orders by WhatsApp.';
                }
            }
            $changed = $mode !== (string) $current->get('general.selling_mode', 'shop');
            if ($mode === 'shop' && $changed) {
                // The stored switches: methods register only while the mode takes payments.
                if (! collect((array) $current->get('payments.methods', []))->contains(fn ($method) => (bool) data_get($method, 'active'))) {
                    return 'Turn on a payment method (Settings → Store → Payments) before switching to the online store.';
                }
            }

            return null;
        };
    }
}
