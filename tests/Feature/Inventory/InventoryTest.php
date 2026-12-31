<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Validation\ValidationException;
use Spatie\Permission\PermissionRegistrar;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\StockMovement;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Contracts\Inventory;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Inventory\Actions\AdjustStock;
use Sunrice\Commerce\Inventory\DatabaseInventory;
use Sunrice\Commerce\Inventory\Events\StockBackIn;
use Sunrice\Commerce\Inventory\Events\StockLow;
use Sunrice\Commerce\Inventory\Events\StockOut;
use Sunrice\Commerce\Inventory\OutOfStock;
use Sunrice\Commerce\Support\Nulls\NullInventory;

it('binds the database inventory while the module is on', function () {
    expect(app(Inventory::class))->toBeInstanceOf(DatabaseInventory::class);
    app(ToggleFeature::class)->handle('inventory', false);
    app()->forgetScopedInstances();
    expect(app(Inventory::class))->toBeInstanceOf(NullInventory::class);
});

it('reserves all or nothing and refuses beyond stock', function () {
    $a = Variant::factory()->tracked(5)->create();
    $b = Variant::factory()->tracked(1)->create();

    expect(fn () => app(Inventory::class)->reserve([[$a, 2], [$b, 2]]))->toThrow(OutOfStock::class);
    expect($a->fresh()->stock_quantity)->toBe(5)->and($b->fresh()->stock_quantity)->toBe(1);

    app(Inventory::class)->reserve([[$a, 2], [$b, 1]]);
    expect($a->fresh()->stock_quantity)->toBe(3)
        ->and($b->fresh()->stock_quantity)->toBe(0)
        ->and($b->fresh()->stock_status)->toBe('out_of_stock')
        ->and(StockMovement::query()->where('variant_id', $a->id)->value('delta'))->toBe(-2);
});

it('sells into backorder when allowed', function () {
    $variant = Variant::factory()->tracked(1, 'allow')->create();

    app(Inventory::class)->reserve([[$variant, 3]]);
    expect($variant->fresh()->stock_quantity)->toBe(-2)->and($variant->fresh()->stock_status)->toBe('backorder');
});

it('releases stock and fires threshold events once per crossing', function () {
    Event::fake([StockLow::class, StockOut::class, StockBackIn::class]);
    $variant = Variant::factory()->tracked(7)->create(['low_stock_threshold' => 5]);
    $inventory = app(Inventory::class);

    $inventory->reserve([[$variant, 2]]); // 5: low
    $inventory->reserve([[$variant, 1]]); // 4: still low, no new event
    $inventory->reserve([[$variant, 4]]); // 0: out
    $inventory->release([[$variant, 4]]); // 4: back in

    Event::assertDispatchedTimes(StockLow::class, 1);
    Event::assertDispatchedTimes(StockOut::class, 1);
    Event::assertDispatchedTimes(StockBackIn::class, 1);
    expect($variant->fresh()->stock_quantity)->toBe(4);
});

it('keeps the listing in_stock flag current', function () {
    $product = Product::factory()->has(Variant::factory()->tracked(1), 'variants')->create(['in_stock' => true]);
    app(Inventory::class)->reserve([[$product->variants->first(), 1]]);

    expect($product->fresh()->in_stock)->toBeFalse();
});

it('adjusts stock from the inventory page with permissions and history', function () {
    $variant = Variant::factory()->tracked(3)->create();
    $user = actingAsUserWith(['commerce.inventory.view']);

    // Long product names wrap, so the row's menu stays in view.
    $this->get('/admin/commerce/inventory')->assertOk()
        ->assertInertia(fn ($page) => $page->where('columns', fn ($columns) => collect($columns)->firstWhere('key', 'product_title')['wrap'] === true));
    $this->post("/admin/commerce/inventory/{$variant->id}/adjust", ['mode' => 'add', 'quantity' => 5, 'reason' => 'manual'])->assertForbidden();

    $user->roles->first()->givePermissionTo('commerce.inventory.adjust');
    app(PermissionRegistrar::class)->forgetCachedPermissions();
    $this->post("/admin/commerce/inventory/{$variant->id}/adjust", ['mode' => 'add', 'quantity' => 5, 'reason' => 'manual', 'note' => 'Restock'])->assertSessionHasNoErrors();
    $this->postJson("/admin/commerce/inventory/{$variant->id}/adjust", ['mode' => 'set', 'quantity' => 2, 'reason' => 'correction'])
        ->assertOk()->assertJsonPath('stock_quantity', 2);

    expect($variant->fresh()->stock_quantity)->toBe(2);
    $this->getJson("/admin/commerce/inventory/{$variant->id}/history")
        ->assertJsonPath('data.0.delta', -6)->assertJsonPath('data.0.reason', 'Correction')
        ->assertJsonPath('data.1.note', 'Restock')->assertJsonPath('data.1.user', 'Staff');
});

it('takes stock off with a minus and refuses what is not a whole number', function () {
    $variant = Variant::factory()->tracked(206)->create();
    actingAsUserWith(['commerce.inventory.view', 'commerce.inventory.adjust']);
    $adjust = fn (mixed $quantity) => $this->postJson("/admin/commerce/inventory/{$variant->id}/adjust", ['mode' => 'add', 'quantity' => $quantity, 'reason' => 'manual']);

    $adjust('-5')->assertOk()->assertJsonPath('stock_quantity', 201);
    $adjust(5)->assertOk()->assertJsonPath('stock_quantity', 206);
    foreach (['', '-', '1.5', '5 pcs', null] as $typed) {
        $adjust($typed)->assertUnprocessable()->assertJsonPath('errors.quantity.0', 'Type a whole number.');
    }
    expect($variant->fresh()->stock_quantity)->toBe(206);
});

it('needs the inventory permission and module', function () {
    actingAsUserWith(['commerce.dashboard.view']);
    $this->get('/admin/commerce/inventory')->assertForbidden();

    actingAsSuperAdmin();
    app(ToggleFeature::class)->handle('inventory', false);
    $this->get('/admin/commerce/inventory')->assertNotFound();
});

it('links to the product editor only when staff can edit the entry', function () {
    $entry = publishProduct(['variants' => [['price' => 1000, 'sku' => 'TEST-EDIT']]], title: 'Stock product');
    actingAsUserWith(['commerce.inventory.view']);
    $this->get('/admin/commerce/inventory?q=TEST-EDIT')->assertOk()->assertInertia(fn ($p) => $p
        ->where('rows.data.0.edit_url', null));

    actingAsUserWith(['commerce.inventory.view', 'cms.entries.products.view', 'cms.entries.products.update'], 'editor@example.test');
    $url = "/admin/cms/collections/products/entries/{$entry->id}/edit";
    $this->get('/admin/commerce/inventory?q=TEST-EDIT')->assertOk()->assertInertia(fn ($p) => $p
        ->where('rows.data.0.edit_url', $url)->where('can.adjust', false));
    $this->get($url)->assertOk();
});

it('refuses to adjust a variant whose stock is not tracked', function () {
    publishProduct(['variants' => [['id' => 'free', 'sku' => 'FREE', 'price' => 1000, 'track_stock' => false]]], title: 'Untracked');
    $variant = Variant::query()->where('sku', 'FREE')->firstOrFail();

    expect(fn () => app(AdjustStock::class)->handle($variant, 5))
        ->toThrow(ValidationException::class)
        ->and($variant->fresh()->track_stock)->toBeFalse();
});

it('batches product and active variant reads on reserve and release', function (int $count, int $batches) {
    $lines = Variant::factory()->count($count)->tracked(100)->create()->map(fn ($v) => [$v, 1])->all();
    foreach (['reserve', 'release'] as $method) {
        foreach ($lines as [$variant]) {
            $variant->unsetRelation('product');
        }
        DB::flushQueryLog();
        DB::enableQueryLog();
        try {
            app(Inventory::class)->$method($lines);
            $queries = collect(DB::getQueryLog())->pluck('query');
        } finally {
            DB::disableQueryLog();
        }
        expect($queries->filter(fn ($sql) => preg_match('/^select .* from .commerce_products./i', $sql)))->toHaveCount(1)
            ->and($queries->filter(fn ($sql) => preg_match('/^select .* from .commerce_variants.*product_id/i', $sql)))->toHaveCount($batches);
    }
    expect(StockMovement::query()->count())->toBe(2 * $count);
})->with([[10, 1], [51, 2]]);

it('indexes fresh active siblings without changing the caller’s loaded relation', function () {
    $a = Variant::factory()->tracked(1)->create();
    $b = Variant::factory()->tracked(1)->create();
    Variant::factory()->for($a->product)->tracked(3)->create(['active' => false]);
    Variant::factory()->for($b->product)->tracked(3)->create();
    $loaded = $a->product->activeVariants;
    app(Inventory::class)->reserve([[$a, 1], [$b, 1]]);
    expect($a->product->fresh()->in_stock)->toBeFalse()
        ->and($b->product->fresh()->in_stock)->toBeTrue()
        ->and($a->product->activeVariants)->toBe($loaded);
    app(Inventory::class)->release([[$a, 1], [$b, 1]]);
    expect($a->product->fresh()->in_stock)->toBeTrue();
});
