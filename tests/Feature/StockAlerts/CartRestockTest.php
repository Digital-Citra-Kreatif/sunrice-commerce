<?php

declare(strict_types=1);

use Dom\Element;
use Dom\HTMLDocument;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\StockAlerts\Models\StockAlert;
use Workbench\App\Models\User;

beforeEach(function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    config(['honeypot.enabled' => false]);
    $this->mug = checkoutStore();
    // A second line that stays, so checkout still opens.
    $this->kaos = Variant::factory()->create(['product_id' => $this->mug->product_id, 'sku' => 'MUG-L', 'title' => 'Large', 'price' => 60000, 'uid' => 'mug-l']);
    $this->cart = cartWith([[$this->mug, 1], [$this->kaos, 1]]);
    $this->mug->update(['stock_quantity' => 0, 'backorders' => 'no']);
});

function removedNotice(string $html): ?Element
{
    return HTMLDocument::createFromString($html, LIBXML_NOERROR)->querySelector('[data-commerce-removed-lines]');
}

it('keeps a guest on the notice with a link to the product page form, variant chosen', function () {
    $notice = removedNotice($this->get('/cart')->assertOk()->getContent());
    $link = $notice->querySelector('a.commerce-line-notice__link');

    expect($notice->textContent)->toContain('habis dan sudah dihapus dari keranjang Anda')
        ->and(trim($link->textContent))->toBe('Beri tahu saya saat tersedia lagi')
        ->and($link->getAttribute('href'))->toEndWith('#commerce-stock-alert')->toContain('/products/mug');
    $this->get('/products/mug')->assertSee('id="commerce-stock-alert"', false);
});

it('subscribes a signed-in shopper in one click, and then says so instead of offering the link', function () {
    $user = User::query()->create(['name' => 'Ana', 'email' => 'ana@example.com', 'password' => 'secret-pass', 'email_verified_at' => now()]);
    $this->actingAs($user, 'account');
    cartWith([[$this->mug, 1], [$this->kaos, 1]]);
    $this->mug->update(['stock_quantity' => 0]);

    $notice = removedNotice($this->get('/cart')->getContent());
    $form = $notice->querySelector('form[data-commerce-stock-alert]');
    expect($form)->not->toBeNull()->and($form->querySelector('input[name=email]'))->toBeNull()
        ->and($form->querySelector('input[name=variant]')->getAttribute('value'))->toBe((string) $this->mug->id);

    $this->postJson('/stock-alerts', ['variant' => $this->mug->id, 'compact' => 1])->assertOk()->assertJsonPath('message', 'Kami akan mengirim email saat tersedia lagi.');
    expect(StockAlert::query()->sole())->email->toBe('ana@example.com')->customer_id->toBe(Customer::forUser($user)->id);

    $after = removedNotice($this->get('/cart')->getContent());
    expect($after->querySelector('form, a.commerce-line-notice__link'))->toBeNull()
        ->and($after->textContent)->toContain('Kami akan mengirim email saat tersedia lagi.');
});

it('shows the plain notice when the module is off', function () {
    app(ToggleFeature::class)->handle('stock_alerts', false);
    $notice = removedNotice($this->get('/cart')->getContent());

    expect($notice->textContent)->toContain('dihapus dari keranjang')->not->toContain('Beri tahu saya')
        ->and($notice->querySelector('form, a'))->toBeNull();
});

it('has it in the drawer and at checkout too, and with both languages', function () {
    expect($this->withCredentials()->getJson('/commerce/api/cart?drawer=1')->json('drawer.body'))->toContain('Beri tahu saya saat tersedia lagi');
    $this->actingAs(User::query()->create(['name' => 'Ana', 'email' => 'ana@example.com', 'password' => 'secret-pass', 'email_verified_at' => now()]), 'account');
    cartWith([[$this->mug, 1], [$this->kaos, 1]]);
    $this->mug->update(['stock_quantity' => 0]);
    expect($this->get('/checkout')->assertOk()->getContent())->toContain('Beri tahu saya saat tersedia lagi');
    expect(__('commerce::storefront.stock_alert.notify', [], 'en'))->toBe("Notify me when it's back")
        ->and(__('commerce::storefront.stock_alert.subscribed', [], 'en'))->toBe("We'll email you when it's back.");
});
