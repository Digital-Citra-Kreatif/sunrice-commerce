<?php

declare(strict_types=1);

use Illuminate\Http\UploadedFile;
use Spatie\Permission\PermissionRegistrar;
use Sunrice\Admin\Media\Media;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Commerce\Catalog\Csv\ProductCsv;
use Sunrice\Commerce\Catalog\Models\StockMovement;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Catalog\ProductProjector;
use Sunrice\Commerce\Contracts\Inventory;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Settings\StoreSettings;

beforeEach(function () {
    $this->mug = checkoutStore(['price' => 50000, 'cost' => 20000]);
    $this->collection = productCollection()->handle;
});

function csvUpload(string $csv): UploadedFile
{
    return UploadedFile::fake()->createWithContent('products.csv', $csv);
}

it('requires product export permission and collection access for cost exports', function () {
    actingAsUserWith(['commerce.orders.view']);
    $this->get('/admin/commerce/products/export')->assertForbidden();

    actingAsUserWith(["cms.entries.{$this->collection}.view"], 'viewer@example.com');
    $this->get('/admin/commerce/products')->assertOk()->assertInertia(fn ($page) => $page->where('canExport', false));
    $this->get('/admin/commerce/products/export')->assertForbidden();

    actingAsUserWith(['commerce.products.export'], 'export-only@example.com');
    $this->get('/admin/commerce/products/export')->assertForbidden();

    actingAsUserWith(['commerce.products.export', "cms.entries.{$this->collection}.view"], 'exporter@example.com');
    $csv = $this->get('/admin/commerce/products/export')->assertOk()->streamedContent();

    expect($csv)->toContain(implode(',', ProductCsv::COLUMNS))
        ->toContain('MUG,Mug,,,,,,,,50000,,20000,5,500,yes,,');
});

it('previews the changes a CSV makes, then applies them', function () {
    actingAsUserWith(["cms.entries.{$this->collection}.update", 'commerce.inventory.adjust']);
    $page = $this->post('/admin/commerce/products/import', ['file' => csvUpload("\u{FEFF}sku,price,compare_at_price,cost,stock,active\nMUG,45000,60000,0,12,yes\nNOPE,1,,,,\nMUG2,abc,,,,\n")])
        ->assertOk()->assertInertia(fn ($p) => $p->component('Commerce/Products/Import')
        ->where('preview.0.changes', ['price' => ['from' => 50000, 'to' => 45000], 'compare_at_price' => ['from' => null, 'to' => 60000], 'cost' => ['from' => 20000, 'to' => null], 'stock' => ['from' => 5, 'to' => 12]])
        ->where('preview.1.error', 'No product has this SKU.')
        ->where('preview.2.error', 'No product has this SKU.'));
    expect($this->mug->fresh()->price)->toBe(50000);

    $this->post('/admin/commerce/products/import/apply', ['token' => $page->viewData('page')['props']['token']])
        ->assertRedirect('/admin/commerce/products')->assertSessionHas('success', '1 variant updated.');
    expect($this->mug->fresh())->price->toBe(45000)->compare_at_price->toBe(60000)->cost->toBeNull()->stock_quantity->toBe(12);
    // The product value changed too (the editor and the next publish keep it), and the stock movement says why.
    expect(ProductProjector::liveValue($this->mug->product->entry()->first())['variants'][0])->toMatchArray(['price' => 45000, 'compare_at_price' => 60000, 'cost' => null])
        ->and(StockMovement::query()->latest('id')->first())->reason->toBe('import');

    $this->post('/admin/commerce/products/import/apply', ['token' => $page->viewData('page')['props']['token']])->assertSessionHasErrors('file');
});

it('skips a stale stock row after a reservation and keeps changes to other variants', function () {
    actingAsUserWith(["cms.entries.{$this->collection}.update", 'commerce.inventory.adjust']);
    $this->mug->update(['stock_quantity' => 1]);
    publishProduct(['variants' => [['id' => 'other', 'sku' => 'OTHER', 'price' => 30000]]], title: 'Other');
    $token = $this->post('/admin/commerce/products/import', [
        'file' => csvUpload("sku,price,stock\nMUG,45000,12\nOTHER,25000,\n"),
    ])->viewData('page')['props']['token'];

    app(Inventory::class)->reserve([[$this->mug, 1]]);

    $report = "/admin/commerce/products/import?report={$token}";
    $this->post('/admin/commerce/products/import/apply', ['token' => $token])->assertRedirect($report);
    $this->get($report)->assertInertia(fn ($page) => $page
        ->where('result.summary', '1 variant updated.')
        ->where('result.skipped.0.line', 2)
        ->where('result.skipped.0.sku', 'MUG')
        ->where('result.skipped.0.reason', 'The stock changed since preview. Preview the file again.'));
    expect($this->mug->fresh())->price->toBe(50000)->stock_quantity->toBe(0)
        ->and(Variant::query()->where('sku', 'OTHER')->firstOrFail()->price)->toBe(25000)
        ->and(StockMovement::query()->where('variant_id', $this->mug->id)->where('reason', 'import')->exists())->toBeFalse();

    actingAsUserWith(["cms.entries.{$this->collection}.update"], 'other@example.com');
    $this->get($report)->assertInertia(fn ($page) => $page->where('result', null));
});

it('rechecks the compare-at price when a different field changed after preview', function () {
    actingAsUserWith(["cms.entries.{$this->collection}.update"]);
    $this->mug->update(['compare_at_price' => 70000]);
    $token = $this->post('/admin/commerce/products/import', [
        'file' => csvUpload("sku,price\nMUG,65000\n"),
    ])->viewData('page')['props']['token'];

    $this->mug->update(['compare_at_price' => 60000]);

    $report = "/admin/commerce/products/import?report={$token}";
    $this->post('/admin/commerce/products/import/apply', ['token' => $token])->assertRedirect($report);
    $this->get($report)->assertInertia(fn ($page) => $page
        ->where('result.summary', '0 variants updated.')
        ->where('result.skipped.0.reason', 'The compare-at price must be above the current price. Preview the file again.'));
    expect($this->mug->fresh())->price->toBe(50000)->compare_at_price->toBe(60000);
});

it('refuses bad values and stock changes without the permission', function () {
    actingAsUserWith(["cms.entries.{$this->collection}.update"]);
    $this->post('/admin/commerce/products/import', ['file' => csvUpload("sku,price,stock,active\nMUG,12.5,3,maybe\n")])
        ->assertInertia(fn ($p) => $p->where('preview.0.error', 'price: "12.5" isn\'t an amount (digits, no separators).'));
    $this->post('/admin/commerce/products/import', ['file' => csvUpload("sku,stock\nMUG,3\n")])
        ->assertInertia(fn ($p) => $p->where('preview.0.error', 'You may not adjust stock.'));
    $this->post('/admin/commerce/products/import', ['file' => csvUpload("sku,compare_at_price\nMUG,40000\n")])
        ->assertInertia(fn ($p) => $p->where('preview.0.error', 'The compare-at price must be above the price.'));
    $this->post('/admin/commerce/products/import', ['file' => csvUpload("price\n1\n")])->assertSessionHasErrors(['file' => 'The file needs a "sku" column.']);

    actingAsUserWith(["cms.entries.{$this->collection}.view"], 'viewer@example.com');
    $this->get('/admin/commerce/products/import')->assertForbidden();
    $this->post('/admin/commerce/products/import', ['file' => csvUpload("sku,price\nMUG,1\n")])->assertForbidden();
    expect(Variant::query()->sole()->price)->toBe(50000);
});

it('keeps a preview to the user who made it', function () {
    actingAsUserWith(["cms.entries.{$this->collection}.update"]);
    $token = $this->post('/admin/commerce/products/import', ['file' => csvUpload("sku,price\nMUG,40000\n")])->viewData('page')['props']['token'];

    actingAsUserWith(["cms.entries.{$this->collection}.update"], 'other@example.com');
    $this->post('/admin/commerce/products/import/apply', ['token' => $token])->assertSessionHasErrors('file');
    expect($this->mug->fresh()->price)->toBe(50000);
});

it('reads back what it exports, and refuses a SKU twice or a price at or above the compare-at price', function () {
    actingAsUserWith(["cms.entries.{$this->collection}.update", 'commerce.inventory.adjust']);
    // An oversold mug exports its stock as '-2 (so spreadsheets don't read a formula): read back as -2, no change.
    $this->mug->update(['stock_quantity' => -2]);
    $this->post('/admin/commerce/products/import', ['file' => csvUpload("sku,stock,price\nMUG,'-2,45000\n")])
        ->assertInertia(fn ($p) => $p->where('preview.0.changes', ['price' => ['from' => 50000, 'to' => 45000]])->where('preview.0.error', null));
    // Stock is only ever set to 0 or more.
    $this->post('/admin/commerce/products/import', ['file' => csvUpload("sku,stock\nMUG,-3\n")])
        ->assertInertia(fn ($p) => $p->where('preview.0.error', "stock can't be set below 0."));
    $this->mug->update(['stock_quantity' => 5]);
    $this->post('/admin/commerce/products/import', ['file' => csvUpload("sku,price\nMUG,40000\nMUG,30000\n")])
        ->assertInertia(fn ($p) => $p->where('preview.0.error', null)->where('preview.1.error', 'This SKU is on line 2 too.'));

    $this->mug->update(['compare_at_price' => 60000]);
    $this->post('/admin/commerce/products/import', ['file' => csvUpload("sku,price\nMUG,60000\n")])
        ->assertInertia(fn ($p) => $p->where('preview.0.error', 'The compare-at price must be above the price.'));
});

it('refuses amounts above the price limit, and stock while the inventory module is off', function () {
    actingAsUserWith(["cms.entries.{$this->collection}.update", 'commerce.inventory.adjust']);
    $this->post('/admin/commerce/products/import', ['file' => csvUpload("sku,price\nMUG,100000000000001\n")])
        ->assertInertia(fn ($p) => $p->where('preview.0.error', 'price: "100000000000001" is too high.'));

    app(ToggleFeature::class)->handle('inventory', false);
    $this->post('/admin/commerce/products/import', ['file' => csvUpload("sku,stock\nMUG,3\n")])
        ->assertInertia(fn ($p) => $p->where('preview.0.error', 'Stock tracking is switched off (Settings → Modules).'));
});

it('checks the stock permission again when a preview is applied', function () {
    $user = actingAsUserWith(["cms.entries.{$this->collection}.update", 'commerce.inventory.adjust']);
    $token = $this->post('/admin/commerce/products/import', ['file' => csvUpload("sku,price,stock\nMUG,45000,12\n")])->viewData('page')['props']['token'];

    $user->roles->first()->revokePermissionTo('commerce.inventory.adjust');
    app(PermissionRegistrar::class)->forgetCachedPermissions();
    $report = "/admin/commerce/products/import?report={$token}";
    $this->actingAs($user->fresh(), 'web')->post('/admin/commerce/products/import/apply', ['token' => $token])->assertRedirect($report);
    $this->get($report)->assertInertia(fn ($page) => $page
        ->where('result.summary', '1 variant updated.')
        ->where('result.skipped.0.reason', 'Stock was skipped because inventory is off or you no longer have permission.'));

    expect($this->mug->fresh())->price->toBe(45000)->stock_quantity->toBe(5);
});

it('reads the SKU "0", and refuses an amount too big for an integer', function () {
    actingAsUserWith(["cms.entries.{$this->collection}.update"]);
    $this->mug->update(['sku' => '0']);
    // 2^64: cast to an int, it would come out as 0 or negative.
    $this->post('/admin/commerce/products/import', ['file' => csvUpload("sku,price\n0,18446744073709551616\n")])
        ->assertInertia(fn ($p) => $p->where('preview.0.error', 'price: "18446744073709551616" is too high.'));
    $page = $this->post('/admin/commerce/products/import', ['file' => csvUpload("sku,price\n0,45000\n")])
        ->assertInertia(fn ($p) => $p->where('preview.0.changes.price', ['from' => 50000, 'to' => 45000])->where('preview.0.error', null));
    $this->post('/admin/commerce/products/import/apply', ['token' => $page->viewData('page')['props']['token']])->assertSessionHas('success', '1 variant updated.');
    expect($this->mug->fresh()->price)->toBe(45000);

});

it('creates products for new SKUs when asked: variants by row, drafts by default', function () {
    $category = term((string) config('commerce.catalog.category_taxonomy'), 'Gaun Pesta');
    actingAsUserWith(["cms.entries.{$this->collection}.create", "cms.entries.{$this->collection}.update", "cms.entries.{$this->collection}.publish"]);
    $csv = "sku,product,variant,option,price,stock,weight,category\n"
        ."GM-S,Gaun Merah,S,Ukuran,150000,,800,Gaun Pesta\n"
        ."GM-M,Gaun Merah,M,Ukuran,160000,,800,gaun-pesta\n"
        ."KB-1,Kebaya Biru,,,250000,3,,\n"
        ."KX-1,Kebaya X,,,,,,\n"
        ."GM-S,Gaun Merah,L,Ukuran,1,,,\n"
        ."MUG,,,,45000,,,\n";

    // Without the option, an unknown SKU is still refused.
    $this->post('/admin/commerce/products/import', ['file' => csvUpload($csv)])->assertInertia(fn ($p) => $p->where('preview.0.error', 'No product has this SKU.'));

    $page = $this->post('/admin/commerce/products/import', ['file' => csvUpload($csv), 'create' => '1'])->assertOk()
        ->assertInertia(fn ($p) => $p->where('canCreate', true)
            ->where('preview.0.create.product', 'Gaun Merah')->where('preview.0.create.price', 150000)->where('preview.0.create.category', $category->id)
            ->where('preview.0.error', null)
            ->where('preview.2.create.stock', 3)
            ->where('preview.3.error', 'A new product needs a price.')
            ->where('preview.4.error', 'This SKU is on line 2 too.')
            ->where('preview.5.changes.price', ['from' => 50000, 'to' => 45000]));

    $this->post('/admin/commerce/products/import/apply', ['token' => $page->viewData('page')['props']['token']])
        ->assertSessionHas('success', '1 variant updated. 2 products created.');

    $translation = EntryTranslation::query()->where('draft_title', 'Gaun Merah')->firstOrFail();
    $gown = $translation->entry;
    $value = $translation->draft_data['product'];
    expect($translation->status)->toBe('draft')
        ->and($translation->draft_slug)->toBe('gaun-merah')
        ->and($value['type'])->toBe('variable')
        ->and($value['options'][0]['name'])->toBe('Ukuran')
        ->and(array_column($value['options'][0]['values'], 'label'))->toBe(['S', 'M'])
        ->and(array_column($value['variants'], 'sku'))->toBe(['GM-S', 'GM-M'])
        ->and(array_map('intval', (array) ($gown->draft_terms ?? $gown->terms()->pluck('sunrice_terms.id')->all())))->toBe([$category->id])
        ->and(Variant::query()->where('sku', 'GM-S')->exists())->toBeFalse(); // a draft isn't in the store yet
    expect($this->mug->fresh()->price)->toBe(45000);
});

it('publishes the new products when asked, so their SKUs are in the store', function () {
    actingAsUserWith(["cms.entries.{$this->collection}.create", "cms.entries.{$this->collection}.update", "cms.entries.{$this->collection}.publish", 'commerce.inventory.adjust']);
    $page = $this->post('/admin/commerce/products/import', ['file' => csvUpload("sku,product,price,stock\nKB-1,Kebaya Biru,250000,3\n"), 'create' => '1', 'publish' => '1']);

    $this->post('/admin/commerce/products/import/apply', ['token' => $page->viewData('page')['props']['token']])->assertSessionHas('success', '0 variants updated. 1 product created.');

    expect(Variant::query()->where('sku', 'KB-1')->first())->not->toBeNull()
        ->price->toBe(250000)->track_stock->toBeTrue()->stock_quantity->toBe(3);
});

it('creates nothing for users who may not create products', function () {
    actingAsUserWith(["cms.entries.{$this->collection}.update"]);

    $this->post('/admin/commerce/products/import', ['file' => csvUpload("sku,product,price\nKB-1,Kebaya Biru,250000\n"), 'create' => '1'])
        ->assertInertia(fn ($p) => $p->where('canCreate', false)->where('preview.0.error', 'You may not create products.'));
});

it('downloads a template with every column and two examples, for whoever may open the import page', function () {
    actingAsUserWith(['commerce.orders.view']);
    $this->get('/admin/commerce/products/import/template')->assertForbidden();

    actingAsUserWith(["cms.entries.{$this->collection}.view"], 'viewer@example.com');
    $this->get('/admin/commerce/products/import/template')->assertForbidden();

    // No export permission needed: the template holds no store data.
    actingAsUserWith(["cms.entries.{$this->collection}.update"], 'updater@example.com');
    $response = $this->get('/admin/commerce/products/import/template')->assertOk()->assertDownload('products-template.csv');
    $csv = $response->streamedContent();

    expect(str_starts_with($csv, "\u{FEFF}"))->toBeTrue();
    $stream = fopen('php://memory', 'r+');
    fwrite($stream, substr($csv, 3));
    rewind($stream);
    $rows = [];
    while (($r = fgetcsv($stream, escape: '')) !== false) {
        $rows[] = $r;
    }
    $rows = array_map(fn (array $r) => array_combine($rows[0], $r), array_slice($rows, 1));
    expect(array_keys($rows[0]))->toBe(ProductCsv::COLUMNS)
        ->and($rows)->toHaveCount(5)
        ->and(array_column($rows, 'product'))->toBe(['Example mug', 'Example T-shirt', 'Example T-shirt', 'Example T-shirt', 'Example T-shirt'])
        ->and(array_column($rows, 'value1'))->toBe(['', 'Black', 'Black', 'White', 'White'])
        ->and(array_column($rows, 'value2'))->toBe(['', 'S', 'M', 'S', 'M'])
        ->and($rows[1]['option1'].'/'.$rows[1]['option2'])->toBe('Color/Size')
        ->and($rows[1]['description'])->toContain("\n\n")
        ->and(array_filter(array_column($rows, 'images')))->toBe([])
        // Rupiah-sized amounts with 0 decimals (the default), not 100 = Rp100.
        ->and($rows[0]['price'])->toBe('150000')->and($rows[1]['price'])->toBe('120000');
});

it('scales the template prices to a 2-decimal currency', function () {
    $general = app(StoreSettings::class)->section('general');
    app(StoreSettings::class)->saveSection('general', ['currency' => [...$general['currency'], 'decimals' => 2]]);
    actingAsUserWith(["cms.entries.{$this->collection}.update"]);
    $csv = $this->get('/admin/commerce/products/import/template')->streamedContent();

    expect($csv)->toContain(',15.00,18.00,9.00,')->toContain(',12.00,,6.00,');
});

it('previews the unchanged template in create mode with every row usable, filed under the first category', function () {
    $category = term((string) config('commerce.catalog.category_taxonomy'), 'Gaun Pesta');
    actingAsUserWith(["cms.entries.{$this->collection}.create", "cms.entries.{$this->collection}.update"]);
    $csv = $this->get('/admin/commerce/products/import/template')->streamedContent();
    expect($csv)->toContain('Gaun Pesta');

    $this->post('/admin/commerce/products/import', ['file' => csvUpload($csv), 'create' => '1'])->assertOk()
        ->assertInertia(fn ($p) => $p->has('preview', 5)
            ->where('preview', fn ($rows) => collect($rows)->every(fn ($r) => $r['error'] === null && $r['create'] !== null && $r['create']['category'] === $category->id))
            ->where('preview.1.product', 'Example T-shirt — Black / S'));
});

it('creates a product with two options from Color × Size rows, with its description as paragraphs', function () {
    actingAsUserWith(["cms.entries.{$this->collection}.create", "cms.entries.{$this->collection}.update", "cms.entries.{$this->collection}.publish"]);
    $csv = "sku,product,option1,value1,option2,value2,price,description\n"
        ."KA-H-S,Kaos,Warna,Hitam,Ukuran,S,150000,\"Katun lembut.\nNyaman.\n\nCuci dingin & <b>jemur</b>.\"\n"
        ."KA-H-M,Kaos,Warna,Hitam,Ukuran,M,150000,\n"
        ."KA-P-S,Kaos,warna,Putih,ukuran,S,150000,\n"
        ."KA-P-M,Kaos,Warna,Putih,Ukuran,M,160000,\n";
    $page = $this->post('/admin/commerce/products/import', ['file' => csvUpload($csv), 'create' => '1', 'publish' => '1'])
        ->assertInertia(fn ($p) => $p->where('preview', fn ($rows) => collect($rows)->every(fn ($r) => $r['error'] === null)));
    $this->post('/admin/commerce/products/import/apply', ['token' => $page->viewData('page')['props']['token']])->assertSessionHas('success', '0 variants updated. 1 product created.');

    $data = EntryTranslation::query()->where('title', 'Kaos')->firstOrFail()->data;
    // Published: the store has its 4 variants.
    expect(Variant::query()->where('sku', 'like', 'KA-%')->orderBy('id')->pluck('price', 'sku')->all())->toBe(['KA-H-S' => 150000, 'KA-H-M' => 150000, 'KA-P-S' => 150000, 'KA-P-M' => 160000]);
    $value = $data['product'];
    expect(array_column($value['options'], 'name'))->toBe(['Warna', 'Ukuran'])
        ->and(array_column($value['options'][0]['values'], 'label'))->toBe(['Hitam', 'Putih'])
        ->and(array_column($value['options'][1]['values'], 'label'))->toBe(['S', 'M'])
        ->and($value['variants'])->toHaveCount(4);
    $labels = fn (array $variant) => array_map(fn (array $option) => collect($option['values'])->firstWhere('id', $variant['options'][$option['id']])['label'], $value['options']);
    expect(array_map(fn ($v) => $v['sku'].'='.implode('/', $labels($v)), $value['variants']))->toBe(['KA-H-S=Hitam/S', 'KA-H-M=Hitam/M', 'KA-P-S=Putih/S', 'KA-P-M=Putih/M'])
        // Two paragraphs, a line break inside the first, and typed HTML kept as text.
        ->and(preg_replace('/\s+/', '', $data['description']))->toBe('<p>Katunlembut.<br/>Nyaman.</p><p>Cucidingin&amp;&lt;b&gt;jemur&lt;/b&gt;.</p>');
});

it('still reads older files: option and variant are option1 and value1', function () {
    actingAsUserWith(["cms.entries.{$this->collection}.create", "cms.entries.{$this->collection}.update"]);
    $page = $this->post('/admin/commerce/products/import', ['file' => csvUpload("sku,product,variant,price\nGM-S,Gaun Merah,S,150000\nGM-M,Gaun Merah,M,150000\n"), 'create' => '1'])
        ->assertInertia(fn ($p) => $p->where('preview.0.error', null)->where('preview.0.create.options', [['name' => 'Size', 'value' => 'S']]));
    $this->post('/admin/commerce/products/import/apply', ['token' => $page->viewData('page')['props']['token']]);

    $value = EntryTranslation::query()->where('draft_title', 'Gaun Merah')->firstOrFail()->draft_data['product'];
    expect($value['options'])->toHaveCount(1)->and($value['options'][0]['name'])->toBe('Size')
        ->and(array_column($value['options'][0]['values'], 'label'))->toBe(['S', 'M']);
});

it('refuses rows that do not fit their product, and creates none of that product', function () {
    actingAsUserWith(["cms.entries.{$this->collection}.create", "cms.entries.{$this->collection}.update"]);
    $csv = "sku,product,option1,value1,option2,value2,option4,value4,price,description\n"
        // the same combination twice
        ."A-1,Alpha,Color,Black,Size,S,,,100000,\n"
        ."A-2,Alpha,Color,black,Size,S,,,100000,\n"
        // a row missing a value the product's other rows have
        ."B-1,Beta,Color,Black,Size,S,,,100000,\n"
        ."B-2,Beta,Color,White,,,,,100000,\n"
        // option names that differ
        ."C-1,Gamma,Color,Black,,,,,100000,\n"
        ."C-2,Gamma,Finish,Oak,,,,,100000,\n"
        // more than 3 options
        ."D-1,Delta,Color,Black,Size,S,Fit,Slim,100000,\n"
        // two different descriptions
        ."E-1,Epsilon,Size,S,,,,,100000,One\n"
        ."E-2,Epsilon,Size,M,,,,,100000,Two\n"
        // fine
        ."F-1,Phi,Size,S,,,,,100000,Same\n"
        ."F-2,Phi,Size,M,,,,,100000,Same\n";
    $this->post('/admin/commerce/products/import', ['file' => csvUpload($csv), 'create' => '1'])
        ->assertInertia(fn ($p) => $p
            ->where('preview.1.error', '"black / S" is on line 2 too.')
            ->where('preview.0.error', "Line 3 of this product can't be used, so the product isn't created.")
            ->where('preview.3.error', 'No Size value: every row of this product needs one (line 4 has one).')
            ->where('preview.5.error', 'The options are Finish here and Color on line 6: use the same names on every row.')
            ->where('preview.6.error', 'A product can have at most 3 options.')
            ->where('preview.8.error', 'Line 9 gives this product another description: give it on one row.')
            ->where('preview.9.error', null)->where('preview.10.error', null));
});

it('puts photos from Media into the gallery by file name or id, main photo first, and refuses names it cannot use', function () {
    $photo = fn (string $name, string $mime = 'image/jpeg') => Media::query()->create(['disk' => 'public', 'path' => 'media/'.uniqid().$name, 'filename' => $name, 'mime_type' => $mime, 'size' => 10, 'sizes' => []]);
    $front = $photo('kaos-front.jpg');
    $back = $photo('kaos-back.jpg');
    $photo('twin.jpg');
    $photo('twin.jpg');
    $photo('manual.pdf', 'application/pdf');
    actingAsUserWith(["cms.entries.{$this->collection}.create", "cms.entries.{$this->collection}.update"]);

    $csv = "sku,product,price,images\n"
        ."K-1,Kaos,150000,{$back->id} | kaos-front.jpg\n"
        ."N-1,Missing,150000,nope.jpg\n"
        ."T-1,Twin,150000,twin.jpg\n"
        ."P-1,Pdf,150000,manual.pdf\n"
        ."U-1,Url,150000,https://example.com/a.jpg\n";
    $page = $this->post('/admin/commerce/products/import', ['file' => csvUpload($csv), 'create' => '1'])
        ->assertInertia(fn ($p) => $p->where('preview.0.error', null)->where('preview.0.create.images', [$back->id, $front->id])
            ->where('preview.1.error', 'images: no file in Media is called "nope.jpg". Upload it to Media first.')
            ->where('preview.2.error', 'images: two files in Media are called "twin.jpg": use the media id.')
            ->where('preview.3.error', 'images: "manual.pdf" isn\'t an image.')
            ->where('preview.4.error', 'images: "https://example.com/a.jpg" is a web address. Upload the photo to Media and give its file name.'));
    $this->post('/admin/commerce/products/import/apply', ['token' => $page->viewData('page')['props']['token']])->assertSessionHas('success', '0 variants updated. 1 product created.');

    expect(EntryTranslation::query()->where('draft_title', 'Kaos')->firstOrFail()->draft_data['gallery'])->toBe([$back->id, $front->id]);
});

it('exports each variant\'s option names and values', function () {
    publishProduct(['type' => 'variable', 'options' => [
        ['id' => 'c', 'name' => 'Color', 'values' => [['id' => 'bk', 'label' => 'Black'], ['id' => 'wh', 'label' => 'White']]],
        ['id' => 's', 'name' => 'Size', 'values' => [['id' => 's', 'label' => 'S']]],
    ], 'variants' => [
        ['id' => 'v1', 'sku' => 'TS-BK-S', 'price' => 100000, 'options' => ['c' => 'bk', 's' => 's']],
        ['id' => 'v2', 'sku' => 'TS-WH-S', 'price' => 100000, 'options' => ['c' => 'wh', 's' => 's']],
    ]], title: 'Tee');
    actingAsUserWith(['commerce.products.export', "cms.entries.{$this->collection}.view"]);
    $csv = $this->get('/admin/commerce/products/export')->assertOk()->streamedContent();

    expect($csv)->toContain('TS-BK-S,Tee,,Color,Black,Size,S,,,100000')->toContain('TS-WH-S,Tee,,Color,White,Size,S,,,100000');
});

it('lists every column once under Columns on the import page', function () {
    actingAsUserWith(["cms.entries.{$this->collection}.update"]);
    $this->get('/admin/commerce/products/import')->assertOk()->assertInertia(fn ($p) => $p->where('columns', function ($notes) {
        $listed = collect($notes)->flatMap(fn ($n) => preg_split('/[ ,…]+/', $n['columns'], -1, PREG_SPLIT_NO_EMPTY))->all();
        $expected = array_values(array_diff(ProductCsv::COLUMNS, ['option2', 'value2']));

        return $listed === $expected && collect($notes)->every(fn ($n) => $n['note'] !== '');
    }));
});

it('writes the header row when an export has no products', function () {
    Variant::query()->delete();
    actingAsUserWith(['commerce.products.export', "cms.entries.{$this->collection}.view"]);
    $csv = $this->get('/admin/commerce/products/export')->assertOk()->streamedContent();

    expect(trim(substr($csv, 3)))->toBe(implode(',', ProductCsv::COLUMNS));
});
