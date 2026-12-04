<?php

declare(strict_types=1);

use Illuminate\Support\Str;
use Laravel\Mcp\Server\Testing\TestResponse;
use Spatie\Permission\Models\Role;
use Sunrice\Admin\Actions\Permissions\SyncPermissions;
use Sunrice\Admin\Activity\ActivityLog;
use Sunrice\Admin\Ai\PanelServer;
use Sunrice\Admin\Panel;
use Sunrice\Cms\Actions\Entries\CreateEntry;
use Sunrice\Cms\Actions\Entries\PublishEntry;
use Sunrice\Cms\Actions\Entries\SaveDraft;
use Sunrice\Cms\Models\Blueprint;
use Sunrice\Cms\Models\Collection;
use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Cms\Models\Taxonomy;
use Sunrice\Cms\Models\Term;
use Sunrice\Cms\Support\Locales;
use Sunrice\Commerce\Cart\CartView;
use Sunrice\Commerce\Cart\Models\Cart;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Checkout\CheckoutData;
use Sunrice\Commerce\Commerce;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Regions\RegionImporter;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Shipping\Models\ShippingMethod;
use Sunrice\Commerce\Shipping\Models\ShippingZone;
use Sunrice\Commerce\Tests\TestCase;
use Workbench\App\Commerce\TestTransfer;
use Workbench\App\Models\User;

uses(TestCase::class)->in('Feature', 'Unit');

/*
|--------------------------------------------------------------------------
| Test helpers
|--------------------------------------------------------------------------
*/

/** Sign in to the admin as a user with Sunrice's Super Admin role. */
function actingAsSuperAdmin(): User
{
    $user = User::query()->create(['name' => 'Admin', 'email' => 'admin@example.com', 'password' => bcrypt('password')]);
    $user->assignRole(Role::findOrCreate((string) config('sunrice-admin.super_admin_role', 'super-admin'), 'web'));
    test()->actingAs($user, 'web');

    return $user;
}

/**
 * Sign in to the admin as a user whose role has these permissions (plus
 * sunrice.access, to open the panel).
 *
 * @param  array<int, string>  $permissions
 */
function actingAsUserWith(array $permissions, string $email = 'staff@example.com'): User
{
    app(SyncPermissions::class)->handle();
    $role = Role::findOrCreate('Role '.md5($email), 'web');
    $role->givePermissionTo([Panel::ACCESS, ...$permissions]);
    $user = User::query()->create(['name' => 'Staff', 'email' => $email, 'password' => bcrypt('password')]);
    $user->assignRole($role);
    test()->actingAs($user, 'web');

    return $user;
}

/** The products collection with the store's product blueprint. */
function productCollection(): Collection
{
    $existing = Collection::query()->where('handle', 'products')->first();
    if ($existing !== null) {
        return $existing;
    }
    // The store's own product blueprint (resources/structure/commerce.php): product data, excerpt, gallery, specifications…
    $definition = collect((require __DIR__.'/../resources/structure/commerce.php')['blueprints'])->firstWhere('handle', 'product');
    Blueprint::query()->firstOrCreate(['handle' => 'product'], ['title' => 'Product', 'fields' => $definition['fields']]);

    return Collection::query()->create(['handle' => 'products', 'title' => 'Products', 'blueprint' => 'product', 'route' => '/products/{slug}']);
}

/**
 * Save a product entry's draft and publish it (Sunrice's own actions), or
 * only save the draft.
 *
 * @param  array<string, mixed>  $value  the product field value
 */
function publishProduct(array $value, ?Entry $entry = null, string $title = 'T-shirt', bool $publish = true): Entry
{
    $collection = productCollection();
    $input = ['title' => $title, 'slug' => Str::slug($title), 'data' => ['product' => $value]];
    $translation = $entry?->translations()->where('locale', Locales::default())->first();
    $translation = $translation === null
        ? app(CreateEntry::class)->handle($collection, $input)
        : app(SaveDraft::class)->handle($translation, $input);
    if ($publish) {
        app(PublishEntry::class)->handle($translation->fresh());
    }
    $entry = $translation->entry;

    return $entry->fresh();
}

/**
 * An order row with sensible defaults (no items), for state and admin tests.
 *
 * @param  array<string, mixed>  $attributes
 */
function makeOrder(array $attributes = []): Order
{
    static $n = 0;
    $n++;

    return Order::query()->create([
        'type' => 'order',
        'number' => 'ORD-TEST-'.$n.'-'.Str::random(4),
        'order_key' => Str::random(40),
        'status' => 'pending',
        'payment_status' => 'unpaid',
        'fulfillment_status' => 'unfulfilled',
        'email' => 'buyer@example.com',
        'customer_name' => 'Buyer',
        'currency' => 'IDR',
        'subtotal' => 100000,
        'total' => 100000,
        'placed_at' => now(),
        ...$attributes,
    ]);
}

/**
 * A store ready for checkout: regions, a "Mug" (50.000, 500 g, 5 in
 * stock), shipping to Indonesia at a flat 10.000, and the test transfer
 * payment method. Returns the mug variant.
 */
function checkoutStore(array $mug = []): Variant
{
    (new RegionImporter(__DIR__.'/Fixtures/regions'))->import(4);
    app(ScaffoldStore::class)->handle();
    publishProduct(['variants' => [['id' => 'mug', 'sku' => 'MUG', 'price' => 50000, 'weight' => 500, 'track_stock' => true, 'initial_stock' => 5, ...$mug]]], title: 'Mug');
    $zone = ShippingZone::query()->create(['name' => 'Indonesia']);
    $zone->regions()->create(['country' => 'ID']);
    $zone->methods()->create(['type' => 'flat', 'title' => ['id' => 'Reguler', 'en' => 'Regular'], 'settings' => ['cost' => 10000], 'active' => true]);
    app(Commerce::class)->registerPaymentMethod(TestTransfer::class);
    app(StoreSettings::class)->saveSection('payments', ['methods' => ['test_transfer' => ['active' => true, 'title' => ['id' => 'Transfer', 'en' => 'Transfer'], 'deadline_hours' => 24]]]);
    app()->forgetScopedInstances();

    return Variant::query()->where('sku', 'MUG')->firstOrFail();
}

/** Simulate access earned by a guest through checkout or email verification. */
/**
 * Signs in on the site as a customer with this address (made on first use, verified): every
 * order belongs to an account, so the storefront's tests shop as one.
 */
function buyer(string $email = 'rina@example.com', string $name = 'Rina'): User
{
    $email = mb_strtolower($email);
    $user = User::query()->where('email', $email)->first()
        ?? User::query()->create(['name' => $name, 'email' => $email, 'password' => 'secret-pass', 'email_verified_at' => now()]);
    // Signed in on the site's guard only, as a visitor is: the default guard stays the admin's (actingAs() would switch it).
    auth('account')->setUser($user);

    return $user;
}

/** Signs in as the account these orders belong to (giving them one, by their email, when they have none). */
function actAsOwnerOf(Order ...$orders): User
{
    $first = $orders[0];
    $user = $first->user_id !== null ? User::query()->findOrFail($first->user_id) : null;
    $user ??= User::query()->where('email', mb_strtolower((string) $first->email))->first()
        ?? User::query()->create(['name' => $first->customer_name ?? 'Buyer', 'email' => mb_strtolower((string) $first->email), 'password' => 'secret-pass', 'email_verified_at' => now()]);
    foreach ($orders as $order) {
        $order->forceFill(['user_id' => $user->id, 'customer_id' => Customer::forUser($user)->id])->save();
    }
    auth('account')->setUser($user);

    return $user;
}

/** Checkout input for a Bandung address with the flat rate and the test transfer. @return array<string, mixed> */
function checkoutInput(array $overrides = []): array
{
    $method = ShippingMethod::query()->where('type', 'flat')->value('id');

    // The order goes to the signed-in account: shop as the address the input names.
    $email = mb_strtolower((string) ($overrides['email'] ?? 'rina@example.com'));
    if (auth('account')->user()?->email !== $email) {
        buyer($email, (string) ($overrides['name'] ?? 'Rina'));
    }

    return array_replace_recursive([
        'name' => 'Rina', 'email' => 'rina@example.com', 'phone' => '0812 3456 7890',
        'shipping_address' => ['name' => 'Rina', 'phone' => '0812 3456 7890', 'country' => 'ID', 'province_code' => '32', 'city_code' => '32.73',
            'district_code' => '32.73.01', 'line1' => 'Jl. Sarijadi 1'],
        'billing_same' => '1',
        'shipping_rate' => "flat:{$method}:default",
        'payment_method' => 'test_transfer',
    ], $overrides);
}

/** A visitor's cart with these lines, sent as their cookie on the next requests. Checking out needs an account: checkoutInput() signs in, or call buyer(). */
function cartWith(array $lines): Cart
{
    $cart = Cart::query()->create(['token' => Str::random(64), 'status' => 'active', 'currency' => 'IDR', 'last_activity_at' => now()]);
    foreach ($lines as [$variant, $qty]) {
        $cart->items()->create(['variant_id' => $variant->id, 'quantity' => $qty]);
    }
    test()->withCookie((string) config('commerce.cart.cookie', 'commerce_cart'), $cart->token);

    return $cart;
}

/** The totals hash of what the cart would cost with this input. */
function seenHash(Cart $cart, array $input): string
{
    app()->forgetScopedInstances();

    return CartView::for($cart->fresh(), CheckoutData::fromCart($cart->fresh())->merge($input)->context())->state->hash();
}

function term(string $taxonomy, string $name, ?Term $parent = null): Term
{
    $taxonomyId = Taxonomy::query()->where('handle', $taxonomy)->value('id') ?? Taxonomy::query()->create(['handle' => $taxonomy, 'title' => ucfirst($taxonomy)])->id;
    $term = Term::query()->create(['taxonomy_id' => $taxonomyId, 'parent_id' => $parent?->id, 'sort_order' => 0]);
    $term->translations()->create(['taxonomy_id' => $taxonomyId, 'locale' => 'id', 'title' => $name, 'slug' => Str::slug($name), 'data' => []]);

    return $term->fresh();
}

/** A store MCP tool's result: its JSON, or ['error' => message]. */
function mcpTool(string $tool, array $arguments = [], mixed $user = null): array
{
    // As the token middleware does: what the tool changes is the agent's.
    $response = app(ActivityLog::class)->withSource('ai', 'Claude', fn () => PanelServer::actingAs($user ?? auth()->user())->tool($tool, $arguments));
    $result = (new ReflectionProperty(TestResponse::class, 'response'))->getValue($response)->toArray();
    if (isset($result['error'])) {
        return ['error' => (string) ($result['error']['message'] ?? 'error')];
    }
    $result = $result['result'] ?? [];
    $text = (string) ($result['content'][0]['text'] ?? '');

    return ($result['isError'] ?? false) ? ['error' => $text] : (json_decode($text, true) ?? ['text' => $text]);
}

/** Take an entry off the site in every language, as if it had never been published (no events). */
function unpublishEntry(Entry|int $entry): void
{
    EntryTranslation::query()->where('entry_id', $entry instanceof Entry ? $entry->id : $entry)->update(['status' => 'draft']);
}

/** Move an entry's publication date (every language), without events. */
function publishEntryAt(Entry|int $entry, DateTimeInterface $at): void
{
    EntryTranslation::query()->where('entry_id', $entry instanceof Entry ? $entry->id : $entry)->update(['published_at' => $at]);
}

/**
 * The sign-in page's visible heading when an emailed code also creates an account (Account 0.2.3+):
 * the page offers codes as the way in for new addresses, with no separate signup form.
 */
function codeSignupHeading(): string
{
    return '<h1 class="account-auth__title">'.e(__('account::auth.login.title_open')).'</h1>';
}
