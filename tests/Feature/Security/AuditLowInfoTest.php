<?php

declare(strict_types=1);

use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Cookie;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Sunrice\Cms\Models\Taxonomy;
use Sunrice\Cms\Models\Term;
use Sunrice\Commerce\Cart\CartManager;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\Models\DownloadFile;
use Sunrice\Commerce\Checkout\Actions\PlaceOrder;
use Sunrice\Commerce\Checkout\CheckoutData;
use Sunrice\Commerce\Commerce;
use Sunrice\Commerce\Contracts\Inventory;
use Sunrice\Commerce\Digital\Models\DownloadGrant;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Inventory\Events\StockLow;
use Sunrice\Commerce\Orders\Actions\CreateShipment;
use Sunrice\Commerce\Orders\Actions\UpdateShipment;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\OrderStatus;
use Sunrice\Commerce\Payments\Models\PaymentConfirmation;
use Sunrice\Commerce\Pricing\PricingContext;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;
use Sunrice\Commerce\Promotions\Vouchers\VoucherRedemptions;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Wishlist\WishlistManager;

/*
|--------------------------------------------------------------------------
| COM-014 (Low): Proof/preview CSP & attachment headers, brand website URLs
|--------------------------------------------------------------------------
*/

it('COM-014: sandboxes payment proof PDFs as attachments, sets CSP on previews, and blocks non-HTTP brand links', function () {
    checkoutStore();
    Storage::fake('local');
    Storage::disk('local')->put('commerce/proofs/1/doc.pdf', '%PDF-1.4');
    Storage::disk('local')->put('commerce/proofs/1/pic.jpg', 'imgdata');

    $order = makeOrder();
    $pdfConf = PaymentConfirmation::query()->create([
        'order_id' => $order->id, 'sender_name' => 'A', 'amount' => 1000,
        'proof_disk' => 'local', 'proof_path' => 'commerce/proofs/1/doc.pdf', 'status' => 'submitted',
    ]);
    $imgConf = PaymentConfirmation::query()->create([
        'order_id' => $order->id, 'sender_name' => 'B', 'amount' => 1000,
        'proof_disk' => 'local', 'proof_path' => 'commerce/proofs/1/pic.jpg', 'status' => 'submitted',
    ]);

    actingAsUserWith(['commerce.payments.verify', 'commerce.settings.emails']);

    $pdfRes = $this->get("/admin/commerce/confirmations/{$pdfConf->id}/proof")->assertOk();
    expect($pdfRes->headers->get('Content-Disposition'))->toContain('attachment')
        ->and($pdfRes->headers->get('Content-Security-Policy'))->toBe('sandbox')
        ->and($pdfRes->headers->get('X-Content-Type-Options'))->toBe('nosniff');
    // Opening the PDF to read it shows it inline, still sandboxed; the default stays a download.
    $inline = $this->get("/admin/commerce/confirmations/{$pdfConf->id}/proof?view=1")->assertOk();
    expect($inline->headers->get('Content-Disposition'))->toStartWith('inline')
        ->and($inline->headers->get('Content-Type'))->toBe('application/pdf')
        ->and($inline->headers->get('Content-Security-Policy'))->toBe('sandbox')
        ->and($inline->headers->get('X-Content-Type-Options'))->toBe('nosniff');

    $imgRes = $this->get("/admin/commerce/confirmations/{$imgConf->id}/proof")->assertOk();
    expect($imgRes->headers->get('Content-Security-Policy'))->toContain('sandbox')
        ->and($imgRes->headers->get('Content-Security-Policy'))->toContain("img-src 'self'");

    $this->get('/admin/commerce/settings/emails/order_received/preview')
        ->assertOk()
        ->assertHeader('Content-Security-Policy', 'sandbox');

    // Brand structure requires http(s) URL, and storefront template skips javascript: URLs even on legacy rows.
    $brandDef = collect((require __DIR__.'/../../../resources/structure/commerce.php')['blueprints'])->firstWhere('handle', 'brand');
    $websiteField = collect($brandDef['fields'])->firstWhere('handle', 'website');
    expect($websiteField['validation'])->toContain('url', 'regex:#^https?://#i');

    $taxonomy = Taxonomy::query()->where('handle', 'brands')->first() ?? Taxonomy::query()->create(['handle' => 'brands', 'title' => 'Brands']);
    $term = Term::query()->create(['taxonomy_id' => $taxonomy->id, 'sort_order' => 0]);
    $t = $term->translations()->create(['taxonomy_id' => $taxonomy->id, 'locale' => 'id', 'title' => 'Acme', 'slug' => 'acme', 'data' => ['website' => 'javascript:alert(1)']]);
    $rendered = view('commerce::storefront.brand', ['term' => $t])->render();
    expect($rendered)->not->toContain('javascript:alert(1)');
});

/*
|--------------------------------------------------------------------------
| COM-015 (Low): CheckoutData field allowlist & digital download hardening
|--------------------------------------------------------------------------
*/

it('COM-015: allowlists checkout fields and rejects unsafe digital upload disks/extensions/filenames', function () {
    $mug = checkoutStore(['initial_stock' => 10]);
    $this->withoutMiddleware(ValidateCsrfToken::class);
    app(Commerce::class)->checkoutFieldsUsing(fn () => [
        ['handle' => 'delivery_note', 'label' => 'Delivery Note', 'type' => 'text'],
    ]);
    app(StoreSettings::class)->saveSection('checkout', ['company_fields' => true]);

    $cart = cartWith([[$mug, 1]]);
    $input = checkoutInput([
        'fields' => [
            'delivery_note' => '  Leave at gate  ',
            'company' => 'PT Uji',
            'tax_id' => '01.234',
            'undeclared_secret' => 'should_drop',
            'nested_junk' => ['a' => 'b'],
        ],
    ]);
    $order = app(PlaceOrder::class)->handle($cart, CheckoutData::fromCart($cart)->merge($input), null)->order;
    $fields = $order->fields;
    ksort($fields);
    expect($fields)->toBe([
        'company' => 'PT Uji',
        'delivery_note' => 'Leave at gate',
        'tax_id' => '01.234',
    ]);

    // Upload validation rejects dangerous file types & strips filename hazards.
    app(ToggleFeature::class)->handle('digital', true);
    Storage::fake('local');
    actingAsUserWith(['commerce.inventory.adjust']);

    $this->postJson('/admin/commerce/api/downloads', [
        'file' => UploadedFile::fake()->createWithContent('shell.php', '<?php echo 1; ?>'),
    ])->assertStatus(422);

    $this->postJson('/admin/commerce/api/downloads', [
        'file' => UploadedFile::fake()->createWithContent('shell.phtml', 'x'),
    ])->assertStatus(422);

    // What stores sell (icons, templates, scripts, installers): kept, and only ever sent as attachments.
    foreach (['icons.svg' => '<svg xmlns="http://www.w3.org/2000/svg"/>', 'template.html' => '<!doctype html><p>x</p>', 'widget.js' => 'console.log(1)', 'tool.py' => 'print(1)', 'setup.exe' => "MZ\x90\x00"] as $name => $content) {
        $this->postJson('/admin/commerce/api/downloads', ['file' => UploadedFile::fake()->createWithContent($name, $content)])->assertCreated();
    }

    $ok = $this->postJson('/admin/commerce/api/downloads', [
        'file' => UploadedFile::fake()->create("guide\"\r\n;x.pdf", 10, 'application/pdf'),
    ])->assertCreated()->json('data');
    expect($ok['filename'])->not->toContain('"')->not->toContain("\r")->not->toContain("\n");

    config(['commerce.downloads.disk' => 'public']);
    $this->postJson('/admin/commerce/api/downloads', [
        'file' => UploadedFile::fake()->create('guide.pdf', 10, 'application/pdf'),
    ])->assertStatus(422)->assertJsonPath('errors.file.0', 'Digital downloads need a private disk: set commerce.downloads.disk to one that isn\'t public.');
    config(['commerce.downloads.disk' => 'local']);

    // Download header sanitization strips quotes/CRLF.
    $dirtyFile = DownloadFile::query()->create(['type' => 'file', 'name' => 'G', 'disk' => 'local', 'path' => 'commerce/downloads/g.pdf', 'filename' => "evil\"\r\n;name.pdf"]);
    Storage::disk('local')->put('commerce/downloads/g.pdf', '%PDF-1.4');
    $orderItem = $order->items()->firstOrFail();
    $grant = DownloadGrant::query()->create(['order_id' => $order->id, 'order_item_id' => $orderItem->id, 'download_file_id' => $dirtyFile->id, 'token' => Str::random(64)]);
    $dl = $this->get('/downloads/'.$grant->token)->assertOk();
    expect($dl->headers->get('Content-Disposition'))->not->toContain("\r")->not->toContain("\n")
        ->and($dl->headers->get('X-Content-Type-Options'))->toBe('nosniff');
});

/*
|--------------------------------------------------------------------------
| COM-016 (Info): Voucher lock checks, post-commit inventory events & shipment lock
|--------------------------------------------------------------------------
*/

it('COM-016: rechecks voucher state under lock, defers stock events until commit, and locks/protects shipments', function () {
    $mug = checkoutStore(['initial_stock' => 10]);

    // 1) Inactive or expired vouchers refused in VoucherRedemptions::redeem().
    $expired = Voucher::query()->create(['name' => 'Exp', 'code' => 'EXP', 'type' => 'fixed_cart', 'value' => 1000, 'ends_at' => now()->subMinute()]);
    $inactive = Voucher::query()->create(['name' => 'Off', 'code' => 'OFF', 'type' => 'fixed_cart', 'value' => 1000, 'active' => false]);
    $firstOrderVoucher = Voucher::query()->create(['name' => 'First', 'code' => 'FIRST1', 'type' => 'fixed_cart', 'value' => 1000, 'audience' => 'first_order']);
    $priorOrder = makeOrder(['email' => 'repeat@example.com']);
    $redemptions = app(VoucherRedemptions::class);
    expect($redemptions->redeem($expired, 1, 1000, PricingContext::guest()))->toBeFalse()
        ->and($redemptions->redeem($inactive, 1, 1000, PricingContext::guest()))->toBeFalse()
        ->and($redemptions->redeem($firstOrderVoucher, $priorOrder->id + 1, 1000, new PricingContext(email: 'repeat@example.com')))->toBeFalse()
        ->and($redemptions->redeem($firstOrderVoucher, $priorOrder->id, 1000, new PricingContext(email: 'repeat@example.com')))->toBeTrue();

    // 2) Inventory events inside a rolled-back savepoint do not dispatch.
    Event::fake([StockLow::class]);
    try {
        DB::transaction(function () use ($mug): void {
            app(Inventory::class)->adjust($mug, 1, set: true, reason: 'manual');
            throw new RuntimeException('rollback');
        });
    } catch (RuntimeException) {
    }
    Event::assertNotDispatched(StockLow::class);

    // 3) Delivered & cancelled shipments cannot be modified; cancelling rolls back fulfilled_quantity.
    $order = makeOrder(['status' => OrderStatus::PROCESSING, 'payment_status' => OrderStatus::PAID, 'paid_total' => 50000, 'total' => 50000]);
    $item = $order->items()->create(['product_id' => $mug->product_id, 'variant_id' => $mug->id, 'name' => 'Mug', 'quantity' => 2, 'requires_shipping' => true, 'unit_price' => 25000, 'subtotal' => 50000, 'total' => 50000]);

    $createShipment = app(CreateShipment::class);
    $updateShipment = app(UpdateShipment::class);
    $shipment = $createShipment->handle($order, ['courier_name' => 'JNE'], [['order_item_id' => $item->id, 'quantity' => 2]], Actor::system());
    expect($order->fresh()->fulfillment_status)->toBe(OrderStatus::SHIPPED);

    $updateShipment->delivered($shipment, Actor::system());
    expect(fn () => $updateShipment->handle($shipment->fresh(), ['tracking_number' => 'TAMPER'], Actor::system()))
        ->toThrow(ValidationException::class);

    $order2 = makeOrder(['status' => OrderStatus::PROCESSING, 'payment_status' => OrderStatus::PAID, 'paid_total' => 50000, 'total' => 50000]);
    $item2 = $order2->items()->create(['product_id' => $mug->product_id, 'variant_id' => $mug->id, 'name' => 'Mug', 'quantity' => 2, 'requires_shipping' => true, 'unit_price' => 25000, 'subtotal' => 50000, 'total' => 50000]);
    $s2 = $createShipment->handle($order2, ['courier_name' => 'JNE'], [['order_item_id' => $item2->id, 'quantity' => 2]], Actor::system());
    $updateShipment->handle($s2, ['status' => 'cancelled'], Actor::system());
    expect($item2->fresh()->fulfilled_quantity)->toBe(0)
        ->and($order2->fresh()->fulfillment_status)->toBe(OrderStatus::UNFULFILLED);
    expect(fn () => $updateShipment->delivered($s2->fresh(), Actor::system()))
        ->toThrow(ValidationException::class);
});

/*
|--------------------------------------------------------------------------
| COM-017 (Info): Cookie secure flag & pinned GitHub Actions SHAs
|--------------------------------------------------------------------------
*/

it('COM-017: honours session.secure for guest cookies and pins GitHub Actions workflows to 40-char SHAs', function () {
    app(ScaffoldStore::class)->handle();
    config(['session.secure' => true]);

    app(CartManager::class)->current(create: true);
    app(WishlistManager::class)->current(create: true);

    $queued = collect(Cookie::getQueuedCookies())->keyBy(fn ($c) => $c->getName());
    expect($queued->get(app(CartManager::class)->cookieName())?->isSecure())->toBeTrue()
        ->and($queued->get(WishlistManager::COOKIE)?->isSecure())->toBeTrue();

    foreach (['tests.yml', 'assets.yml', 'release.yml'] as $workflow) {
        $yaml = (string) file_get_contents(__DIR__.'/../../../.github/workflows/'.$workflow);
        preg_match_all('/uses:\s*([^\s]+)/', $yaml, $matches);
        expect($matches[1])->not->toBeEmpty();
        foreach ($matches[1] as $ref) {
            expect($ref)->toMatch('/^[^@]+@[0-9a-f]{40}$/');
        }
    }
});
