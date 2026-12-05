<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\Facades\Notification;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Inventory\Actions\AdjustStock;
use Sunrice\Commerce\Notifications\StoreEmail;
use Sunrice\Commerce\StockAlerts\Models\StockAlert;

// 0.6.21: a sold-out variant (or product) shows the sold-out block with the back-in-stock form in place
// of the quantity and Add to cart; listing cards are sold out only when no variant can be bought; the
// low-stock count is said once.

beforeEach(function () {
    config(['honeypot.enabled' => false]);
    $this->mug = checkoutStore();
});

function soldOutPage(string $html): HTMLDocument
{
    return HTMLDocument::createFromString($html, LIBXML_NOERROR);
}

/** A sofa in two finishes; $finishes: variant id => [stock, backorders]. */
function soldOutSofa(array $finishes, string $title = 'Sofa'): void
{
    $values = array_map(fn (string $id) => ['id' => $id, 'label' => ucfirst($id).' Linen'], array_keys($finishes));
    $variants = [];
    foreach ($finishes as $id => [$stock, $backorders]) {
        $variants[] = ['id' => 'v-'.$id, 'options' => ['finish' => $id], 'sku' => strtoupper($title.'-'.$id), 'price' => 900000,
            'track_stock' => true, 'initial_stock' => $stock, 'backorders' => $backorders];
    }
    publishProduct(['type' => 'variable', 'options' => [['id' => 'finish', 'name' => 'Finish', 'values' => $values]], 'variants' => $variants], title: $title);
}

it('shows the sold-out block instead of the quantity and Add to cart for a sold-out product', function () {
    app(AdjustStock::class)->handle($this->mug, 0, set: true);
    $doc = soldOutPage($this->get('/products/mug')->assertOk()->getContent());

    $buy = $doc->querySelector('.commerce-buy');
    expect($buy->classList->contains('commerce-buy--sold-out'))->toBeTrue();
    $block = $doc->querySelector('[data-commerce-sold-out]');
    expect($block)->not->toBeNull()
        ->and($block->hasAttribute('hidden'))->toBeFalse()
        ->and($block->querySelector('.commerce-sold-out__title')->textContent)->toBe('Habis')
        ->and($block->querySelector('.commerce-sold-out__note')->textContent)->toContain('Produk ini sedang habis.')->toContain('Kami bisa mengabari Anda')
        ->and($block->getAttribute('data-notify-label'))->toBe('Kabari saya');
    // The back-in-stock form lives in the block, as its primary action, with no second "Sold out?" title.
    $form = $block->querySelector('[data-commerce-stock-alert]');
    expect($form)->not->toBeNull()
        ->and($form->querySelector('.commerce-stock-alert__title'))->toBeNull()
        ->and($form->querySelector('button[type=submit]')->classList->contains('commerce-button--primary'))->toBeTrue()
        ->and($form->querySelector('[data-commerce-stock-alert-done]'))->not->toBeNull()
        ->and($doc->querySelectorAll('[data-commerce-stock-alert]')->length)->toBe(1)
        ->and($doc->querySelector('button.commerce-add__button'))->toBeNull();

    // Back in stock: no block, the buying block is plain again.
    app(AdjustStock::class)->handle($this->mug, 3, set: true);
    $doc = soldOutPage($this->get('/products/mug')->assertOk()->getContent());
    expect($doc->querySelector('[data-commerce-sold-out]'))->toBeNull()
        ->and($doc->querySelector('.commerce-buy')->classList->contains('commerce-buy--sold-out'))->toBeFalse()
        ->and($doc->querySelector('button.commerce-add__button'))->not->toBeNull();
});

it('follows the chosen variant: the block for a sold-out finish, the controls for one in stock', function () {
    soldOutSofa(['ivory' => [0, 'no'], 'sage' => [2, 'no']]);

    $doc = soldOutPage($this->get('/products/sofa?variant=v-ivory')->assertOk()->getContent());
    expect($doc->querySelector('.commerce-buy')->classList->contains('commerce-buy--sold-out'))->toBeTrue();
    $note = $doc->querySelector('[data-commerce-sold-out-note]');
    expect($note->textContent)->toBe('Ivory Linen sedang habis.')
        ->and($note->getAttribute('data-template'))->toBe(':variant sedang habis.')
        ->and($doc->querySelector('[data-commerce-sold-out]')->hasAttribute('hidden'))->toBeFalse()
        // Add to cart stays in the markup (another finish can be bought); CSS hides it while sold out.
        ->and($doc->querySelector('button.commerce-add__button'))->not->toBeNull();

    $doc = soldOutPage($this->get('/products/sofa?variant=v-sage')->assertOk()->getContent());
    expect($doc->querySelector('.commerce-buy')->classList->contains('commerce-buy--sold-out'))->toBeFalse()
        ->and($doc->querySelector('[data-commerce-sold-out]')->hasAttribute('hidden'))->toBeTrue();

    // The picker rows carry the low count the stock line names, for the one-message rule.
    $rows = json_decode((string) $doc->querySelector('[data-commerce-picker]')->getAttribute('data-commerce-picker'), true)['variants'];
    expect(collect($rows)->firstWhere('uid', 'v-sage')['low_count'])->toBe(2)
        ->and(collect($rows)->firstWhere('uid', 'v-ivory')['low_count'])->toBeNull()
        ->and($doc->querySelector('[data-commerce-stock]')->getAttribute('data-low-count'))->toBe('2');
});

it('treats a variant on backorder as available: no sold-out block', function () {
    soldOutSofa(['ivory' => [0, 'notify'], 'sage' => [0, 'no']]);

    $doc = soldOutPage($this->get('/products/sofa?variant=v-ivory')->assertOk()->getContent());
    expect($doc->querySelector('.commerce-buy')->classList->contains('commerce-buy--sold-out'))->toBeFalse()
        ->and($doc->querySelector('[data-commerce-sold-out]')->hasAttribute('hidden'))->toBeTrue();
    expect(soldOutPage($this->get('/products/sofa?variant=v-sage')->getContent())->querySelector('.commerce-buy')->classList->contains('commerce-buy--sold-out'))->toBeTrue();
});

it('marks a card sold out only when no variant can be bought', function (array $finishes, bool $soldOut) {
    soldOutSofa($finishes, 'Card Sofa');
    $translation = EntryTranslation::query()->where('entry_id', Variant::query()->where('sku', 'CARD SOFA-IVORY')->sole()->product->entry_id)->firstOrFail();

    expect(commerce_product($translation)->soldOut())->toBe($soldOut);
    $card = soldOutPage('<!doctype html><body>'.Blade::render('<x-commerce::product-card :entry="$entry" />', ['entry' => $translation]))->querySelector('.commerce-card');
    expect($card->classList->contains('commerce-card--sold-out'))->toBe($soldOut)
        ->and($card->querySelector('.commerce-badge--out_of_stock') !== null)->toBe($soldOut);
})->with([
    'one finish left' => [['ivory' => [0, 'no'], 'sage' => [3, 'no']], false],
    'every finish out' => [['ivory' => [0, 'no'], 'sage' => [0, 'no']], true],
    'one on backorder' => [['ivory' => [0, 'no'], 'sage' => [0, 'notify']], false],
]);

it('refreshes the card when stock comes back', function () {
    soldOutSofa(['ivory' => [0, 'no'], 'sage' => [0, 'no']], 'Back Sofa');
    expect($this->get('/products')->assertOk()->getContent())->toContain('commerce-card--sold-out');

    app(AdjustStock::class)->handle(Variant::query()->where('sku', 'BACK SOFA-SAGE')->sole(), 2, set: true);
    expect($this->get('/products')->assertOk()->getContent())->not->toContain('commerce-card--sold-out');
});

it('emails the waiting shopper a link to the variant that is back, once', function () {
    Notification::fake();
    soldOutSofa(['ivory' => [0, 'no'], 'sage' => [3, 'no']]);
    $ivory = Variant::query()->where('sku', 'SOFA-IVORY')->sole();

    $this->post('/stock-alerts', ['variant' => $ivory->id, 'email' => 'qa@example.com'], ['Accept' => 'application/json'])
        ->assertOk()->assertJson(['message' => __('commerce::storefront.stock_alert.saved')]);

    app(AdjustStock::class)->handle($ivory, 4, set: true);
    $this->artisan('commerce:tick')->assertSuccessful();
    $this->artisan('commerce:tick')->assertSuccessful();

    Notification::assertSentOnDemandTimes(StoreEmail::class, 1);
    Notification::assertSentOnDemand(StoreEmail::class, function (StoreEmail $n, array $channels, AnonymousNotifiable $notifiable) {
        $mail = $n->toMail($notifiable);

        return $notifiable->routes['mail'] === 'qa@example.com' && str_contains((string) $mail->subject, 'Sofa — Ivory Linen')
            && $mail->viewData['action']['url'] === url('/products/sofa').'?variant=v-ivory';
    });
    expect(StockAlert::query()->sole()->notified_at)->not->toBeNull();
});
