<?php

declare(strict_types=1);

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia;
use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Models\Taxonomy;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\CallToAction;
use Sunrice\Commerce\Catalog\Catalog;
use Sunrice\Commerce\Catalog\Models\DownloadFile;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Catalog\ProductValue;
use Sunrice\Commerce\Http\Controllers\Admin\TargetLabels;
use Sunrice\Commerce\Promotions\PriceRules\PriceRule;
use Sunrice\Commerce\Settings\StoreSettings;

beforeEach(function () {
    app(ScaffoldStore::class)->handle();
    actingAsSuperAdmin();
});

it('creates, drafts and publishes a variable product through the entry editor', function () {
    $value = [
        'type' => 'variable',
        'options' => [['id' => 'opt1', 'name' => 'Size', 'values' => [['id' => 'val1', 'label' => 'S'], ['id' => 'val2', 'label' => 'M']]]],
        'variants' => [
            ['id' => 'var1', 'options' => ['opt1' => 'val1'], 'sku' => 'KAOS-S', 'price' => 99000, 'track_stock' => true, 'initial_stock' => 5],
            ['id' => 'var2', 'options' => ['opt1' => 'val2'], 'sku' => 'KAOS-M', 'price' => 109000],
        ],
    ];
    $this->post('/admin/cms/collections/products/entries', ['title' => 'Kaos', 'slug' => 'kaos', 'data' => ['product' => $value]])
        ->assertSessionHasNoErrors()->assertRedirect();
    $entry = Entry::query()->latest('id')->firstOrFail();
    expect(Product::query()->where('entry_id', $entry->id)->exists())->toBeFalse(); // drafts aren't projected

    $this->post("/admin/cms/entries/{$entry->id}/publish", ['locale' => 'id'])->assertSessionHasNoErrors();

    $product = Product::query()->where('entry_id', $entry->id)->firstOrFail();
    expect($product->variants->pluck('sku')->all())->toBe(['KAOS-S', 'KAOS-M'])
        ->and($product->variants->first()->stock_quantity)->toBe(5);

    $this->getJson("/admin/commerce/api/products/{$entry->id}")->assertOk()
        ->assertJsonPath('data.sync_status', 'ok')
        ->assertJsonPath('data.variants.var1.stock_quantity', 5)
        ->assertJsonPath('data.stock_adjustment.reasons.0', ['value' => 'manual', 'label' => 'Manual change']);

    $this->get("/admin/cms/collections/products/entries/{$entry->id}/edit")->assertOk()
        ->assertInertia(function (AssertableInertia $page) {
            $shop = collect($page->toArray()['props']['navigation'])->firstWhere('group', 'Shop');
            $products = collect($shop['items'])->firstWhere('key', 'commerce-products');

            expect($products['url'])->toBe('commerce/products')
                ->and($products['matches'])->toBe(['cms/collections/products/entries']);
        });
});

it('inherits storefront button settings across store, category, brand and product', function () {
    $category = Taxonomy::query()->where('handle', config('commerce.catalog.category_taxonomy'))->firstOrFail()->terms()->create();
    $brand = Taxonomy::query()->where('handle', config('commerce.catalog.brand_taxonomy'))->firstOrFail()->terms()->create();
    $plain = publishProduct(['variants' => [['id' => 'plain', 'price' => 50000]]], title: 'Plain');
    $categoryOnly = publishProduct(['variants' => [['id' => 'category', 'price' => 50000]]], title: 'Category only');
    $both = publishProduct(['variants' => [['id' => 'both', 'price' => 50000]]], title: 'Both');
    $explicit = publishProduct(['purchase_mode' => 'cart', 'variants' => [['id' => 'explicit', 'price' => 50000]]], title: 'Explicit');
    $categoryOnly->terms()->attach($category->id);
    $both->terms()->attach([$category->id, $brand->id]);
    $explicit->terms()->attach([$category->id, $brand->id]);

    $this->put('/admin/commerce/settings/catalog', ['values' => [
        'default_purchase_mode' => 'cart',
        'category_defaults' => [['term' => (string) $category->id, 'purchase_mode' => 'inquiry']],
        'brand_defaults' => [['term' => (string) $brand->id, 'purchase_mode' => 'none']],
    ]])->assertSessionHasNoErrors();

    $projected = fn (Entry $entry) => Product::query()->where('entry_id', $entry->id)->firstOrFail();
    foreach ([[$plain, 'cart'], [$categoryOnly, 'inquiry'], [$both, 'none'], [$explicit, 'cart']] as [$entry, $type]) {
        $product = $projected($entry);
        expect(app(CallToAction::class)->for($product)['type'])->toBe($type)
            ->and(app(Catalog::class)->check($product->variants()->firstOrFail(), 1)->isOk())->toBe($type === 'cart');
    }

    $this->getJson("/admin/commerce/api/products/{$both->id}")->assertOk()
        ->assertJsonPath('purchase_default.without_links.type', 'none')
        ->assertJsonPath('purchase_default.without_links.source', 'brand');
});

it('refuses an invalid product value with a readable message', function () {
    $this->post('/admin/cms/collections/products/entries', ['title' => 'Bad', 'slug' => 'bad']);
    $entry = Entry::query()->latest('id')->firstOrFail();

    $this->put("/admin/cms/entries/{$entry->id}", ['locale' => 'id', 'title' => 'Bad', 'slug' => 'bad', 'data' => ['product' => ['variants' => [['price' => -1]]]]])
        ->assertSessionHasErrors(['data.product' => 'Enter 0 or more.']);
});

it('checks SKUs and searches variants for bundles', function () {
    $taken = publishProduct(['variants' => [['id' => 'a', 'sku' => 'MUG-01', 'price' => 50000]]], title: 'Mug');

    $this->getJson('/admin/commerce/api/sku-check?sku=mug-01&entry=0')->assertJson(['available' => false, 'product' => 'Mug']);
    $this->getJson("/admin/commerce/api/sku-check?sku=MUG-01&entry={$taken->id}")->assertJson(['available' => true]);
    $this->getJson('/admin/commerce/api/variants?q=mug')->assertJsonPath('data.0.sku', 'MUG-01')->assertJsonPath('data.0.label', 'Mug');
});

it('identifies a saved bundle component after its variant was removed, while keeping it out of search', function () {
    publishProduct(['variants' => [['id' => 'mug', 'sku' => 'OLD-MUG', 'price' => 50000]]], title: 'Gelas Kopi');
    $variant = Variant::query()->where('sku', 'OLD-MUG')->firstOrFail();
    $variant->delete();

    $this->getJson("/admin/commerce/api/variants?bundle_components=1&ids[]={$variant->id}")
        ->assertJsonPath('data.0.label', 'Gelas Kopi')->assertJsonPath('data.0.available', false)->assertJsonPath('data.0.price', 50000);
    $this->getJson('/admin/commerce/api/variants?q=OLD-MUG')->assertJsonCount(0, 'data');
});

it('supplies product editor wording and active catalog context for categories and brands', function () {
    $this->get('/admin/cms/collections/products/entries/create')->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
        ->where('cmsEditor.entry.create', 'New product')
        ->where('cmsEditor.entry.pickers.brands.select', 'Select brand'));
    $category = term('product_categories', 'Women');
    $child = term('product_categories', 'Outerwear', $category);
    $brand = term('brands', 'KAIN');
    app(StoreSettings::class)->saveSection('catalog', ['category_defaults' => [['term' => $child->id, 'purchase_mode' => 'inquiry']]]);
    $rule = PriceRule::query()->create(['name' => 'Women deal', 'scope' => 'categories', 'tiers' => [], 'active' => true]);
    $rule->targets()->create(['target_type' => 'term', 'target_id' => $category->id]);
    PriceRule::query()->create(['name' => 'Upcoming', 'scope' => 'all', 'tiers' => [], 'active' => true, 'starts_at' => now()->addWeek()]);

    $this->get("/admin/cms/taxonomies/product_categories/terms/{$child->id}/edit")->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
        ->where('cmsEditor.term.0.items.0.detail', 'Inquiry form · Override on this category')
        ->where('cmsEditor.term.1.items.0.label', 'Women deal')
        ->has('cmsEditor.term.1.items', 2));
    $this->get("/admin/cms/taxonomies/brands/terms/{$brand->id}/edit")->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
        ->where('cmsEditor.term.1.items.0.label', 'No active pricing rules target this brand.'));
});

it('keeps the product and target lookups to users who manage them', function () {
    publishProduct(['variants' => [['id' => 'a', 'sku' => 'MUG-01', 'price' => 50000]]], title: 'Mug');
    actingAsUserWith([], 'editor@example.com');
    $this->getJson('/admin/commerce/api/sku-check?sku=mug-01&entry=0')->assertForbidden();
    $this->getJson('/admin/commerce/api/variants?q=mug')->assertForbidden();
    $this->getJson('/admin/commerce/api/targets?q=mug')->assertForbidden();

    $collection = productCollection();
    actingAsUserWith(["cms.entries.{$collection->handle}.update"], 'catalog@example.com');
    $this->getJson('/admin/commerce/api/sku-check?sku=mug-01&entry=0')->assertOk();
    $this->getJson('/admin/commerce/api/variants?q=mug')->assertOk();

    actingAsUserWith(['commerce.vouchers.manage'], 'promo@example.com');
    $this->getJson('/admin/commerce/api/targets?q=mug')->assertOk()->assertJsonFragment(['label' => 'Mug']);
});

it('uploads digital files privately and attaches them on publish', function () {
    Storage::fake('local');
    $id = $this->post('/admin/commerce/api/downloads', ['file' => UploadedFile::fake()->create('ebook.pdf', 100, 'application/pdf')])
        ->assertCreated()->json('data.id');
    $file = DownloadFile::query()->findOrFail($id);
    expect($file->attached)->toBeFalse();
    Storage::disk('local')->assertExists($file->path);

    $entry = publishProduct(['downloadable' => true, 'requires_shipping' => false, 'variants' => [['id' => 'e', 'price' => 30000]],
        'downloads' => [['id' => 'd1', 'type' => 'file', 'file_id' => $id, 'name' => 'E-book']]]);
    expect($file->fresh()->attached)->toBeTrue()
        ->and($file->fresh()->product_id)->toBe(Product::query()->where('entry_id', $entry->id)->value('id'));

    publishProduct(['downloadable' => true, 'requires_shipping' => false, 'variants' => [['id' => 'e', 'price' => 30000]], 'downloads' => []], $entry);
    expect($file->fresh()->attached)->toBeFalse()->and($file->fresh()->trashed())->toBeFalse();

    // Unattached uploads without a product are pruned after 7 days.
    $orphan = DownloadFile::query()->create(['type' => 'file', 'name' => 'x', 'disk' => 'local', 'path' => 'x.pdf', 'attached' => false]);
    $this->travel(8)->days();
    $this->artisan('commerce:prune')->assertSuccessful();
    expect(DownloadFile::withTrashed()->find($orphan->id))->toBeNull()
        ->and($file->fresh())->not->toBeNull();
});

it('finds and labels category targets by their title', function () {
    $kitchen = term((string) config('commerce.catalog.category_taxonomy'), 'Kitchen');
    actingAsUserWith(['commerce.vouchers.manage'], 'promo@example.com');

    $this->getJson('/admin/commerce/api/targets?q=kitch&types[]=term')->assertOk()->assertJsonFragment(['type' => 'term', 'id' => $kitchen->id, 'label' => 'Kitchen']);
    expect(TargetLabels::for([['type' => 'term', 'id' => $kitchen->id]]))->toContain(['type' => 'term', 'id' => $kitchen->id, 'label' => 'Kitchen']);
});

it('uses the source taxonomy title for an unnamed option and keeps an explicit name', function () {
    Taxonomy::query()->create(['handle' => 'colours', 'title' => 'Colours']);
    $value = ['type' => 'variable', 'options' => [
        ['id' => 'colour', 'name' => '', 'taxonomy' => 'colours'],
        ['id' => 'second', 'name' => 'Finish', 'taxonomy' => 'colours'],
        ['id' => 'custom', 'name' => ''],
    ]];

    expect(array_column(ProductValue::normalize($value)['options'], 'name'))
        ->toBe(['Colours', 'Finish', '']);
});
