<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Support\Facades\Blade;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Cms\Settings\SiteSettings;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Features\Features;
use Sunrice\Commerce\Health\Checks\StoreReadinessCheck;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Storefront\WhatsApp;

// <x-commerce::whatsapp>: Sunrice CMS's WhatsApp button that knows the product. On a product page its link goes
// through /go/whatsapp/{entry} (the click counted, the store's number), whose message has the product, the chosen
// variant and options, price, SKU, quantity and address. Numbers: the store's, else the site's (Settings → Site).

beforeEach(function () {
    app(ScaffoldStore::class)->handle();
    $this->entry = publishProduct([
        'type' => 'variable',
        'options' => [['id' => 'color', 'name' => 'Warna', 'values' => [['id' => 'sage', 'label' => 'Sage Linen'], ['id' => 'grey', 'label' => 'Charcoal']]]],
        'variants' => [
            ['id' => 'sofa-sage', 'options' => ['color' => 'sage'], 'sku' => 'SOFA-SAGE', 'price' => 1000000],
            ['id' => 'sofa-grey', 'options' => ['color' => 'grey'], 'sku' => 'SOFA-GREY', 'price' => 1200000],
        ],
    ], title: 'Senja Sofa');
    $this->grey = Variant::query()->where('sku', 'SOFA-GREY')->firstOrFail();
});

function storeNumbers(array $numbers, array $extra = []): void
{
    app(StoreSettings::class)->saveSection('general', ['whatsapp' => ['numbers' => array_map(fn ($n) => ['number' => $n], $numbers), 'rotation' => 'random', ...$extra]]);
    app()->forgetScopedInstances();
}

function siteWhatsApp(array $values): void
{
    app(SiteSettings::class)->fill($values)->save();
    app()->forgetInstance(SiteSettings::class);
}

/** Where /go/whatsapp sends the visitor: the number and the decoded message. */
function goWhatsApp(string $query = ''): array
{
    $location = (string) test()->get('/go/whatsapp/'.test()->entry->id.$query)->assertRedirect()->headers->get('Location');
    preg_match('#^https://wa\.me/(\d+)\?text=(.*)$#', $location, $m);

    return [$m[1] ?? null, rawurldecode($m[2] ?? '')];
}

it('takes the store\'s numbers first, else the site\'s', function () {
    $whatsapp = app(WhatsApp::class);
    expect($whatsapp->numbers())->toBe([])->and($whatsapp->available())->toBeFalse();

    siteWhatsApp(['whatsapp' => '0811-2222-3333']);
    expect(app(WhatsApp::class)->numbers())->toBe(['6281122223333'])->and(app(WhatsApp::class)->storeNumbers())->toBe([]);

    storeNumbers(['0812 0000 0000', '+65 9123 4567', '12']);
    expect(app(WhatsApp::class)->numbers())->toBe(['6281200000000', '6591234567'])
        ->and(WhatsApp::normalize('0812-3456 7890'))->toBe('6281234567890');
});

it('writes the product message with the chosen variant, its options, price, SKU, quantity and address', function () {
    storeNumbers(['0812 0000 0000']);

    [$number, $text] = goWhatsApp("?variant={$this->grey->id}&qty=2");
    expect($number)->toBe('6281200000000')
        ->and($text)->toBe("Halo, saya tertarik dengan Senja Sofa (Charcoal) — Rp1.200.000\nJumlah: 2\nSKU: SOFA-GREY\n".url('/products/senja-sofa')."?variant={$this->grey->id}");

    // A variant of another product, or none: the product without one; no quantity asked, no quantity line.
    [, $text] = goWhatsApp('?variant=999999');
    expect($text)->toStartWith('Halo, saya tertarik dengan Senja Sofa')->not->toContain('Jumlah')->not->toContain('999999');

    // The store's own template, in the visitor's language, with {options}.
    storeNumbers(['0812 0000 0000'], ['product_message' => ['id' => "Hi! {product}\n{options}\nPrice: {price}"]]);
    [, $text] = goWhatsApp("?variant={$this->grey->id}");
    expect($text)->toBe("Hi! Senja Sofa\nWarna: Charcoal\nPrice: Rp1.200.000");
});

it('leaves the price out when this visitor may not see prices', function () {
    storeNumbers(['0812 0000 0000']);
    app(StoreSettings::class)->saveSection('catalog', ['price_visibility' => 'signed_in']);
    app()->forgetScopedInstances();

    [, $text] = goWhatsApp("?variant={$this->grey->id}");
    expect($text)->toBe("Halo, saya tertarik dengan Senja Sofa (Charcoal)\nSKU: SOFA-GREY\n".url('/products/senja-sofa')."?variant={$this->grey->id}");
});

it('falls back to the site\'s number for the product link, and to the CMS button away from a product', function () {
    siteWhatsApp(['whatsapp' => '0811 2222 3333']);
    [$number] = goWhatsApp();
    expect($number)->toBe('6281122223333');

    $html = Blade::render('<x-commerce::whatsapp variant="link" />');
    expect($html)->toContain('href="https://wa.me/6281122223333?text=')->toContain('class="sunrice-whatsapp sunrice-whatsapp--link commerce-whatsapp"')
        ->not->toContain('data-commerce-whatsapp');
});

it('renders nothing without a number', function () {
    $translation = EntryTranslation::query()->where('entry_id', $this->entry->id)->firstOrFail();
    expect(trim(Blade::render('<x-commerce::whatsapp :entry="$entry" />', ['entry' => $translation])))->toBe('');
});

it('puts a button on the product page that links through the store and follows the chosen variant', function () {
    storeNumbers(['0812 0000 0000']);
    $translation = EntryTranslation::query()->where('entry_id', $this->entry->id)->firstOrFail();
    $productId = $this->grey->product_id;
    $default = Variant::query()->where('sku', 'SOFA-SAGE')->value('id');

    $html = Blade::render('<x-commerce::whatsapp :entry="$entry" class="fs-wa" />', ['entry' => $translation]);
    $link = HTMLDocument::createFromString('<!doctype html><body>'.$html, LIBXML_NOERROR)->querySelector('a');
    expect($link->getAttribute('href'))->toEndWith("/go/whatsapp/{$this->entry->id}?variant={$default}")
        ->and($link->getAttribute('class'))->toBe('sunrice-whatsapp sunrice-whatsapp--button commerce-whatsapp fs-wa')
        ->and($link->getAttribute('data-commerce-whatsapp'))->toBe((string) $productId)
        ->and($link->getAttribute('rel'))->toBe('noopener nofollow')
        ->and($link->getAttribute('target'))->toBe('_blank')
        ->and($link->hasAttribute('data-sunrice-whatsapp'))->toBeFalse()
        ->and($link->textContent)->toContain(__('commerce::storefront.whatsapp.ask'));

    $floating = Blade::render('<x-commerce::whatsapp :entry="$entry" variant="floating" position="left" />', ['entry' => $translation]);
    expect($floating)->toContain('sunrice-whatsapp--floating sunrice-whatsapp--left commerce-whatsapp');
});

it('shows the store\'s WhatsApp button as the call to action in catalog mode', function () {
    storeNumbers(['0812 0000 0000']);
    app(StoreSettings::class)->saveSection('general', [...app(StoreSettings::class)->section('general'), 'selling_mode' => 'catalog']);
    app(StoreSettings::class)->saveSection('catalog', ['call_to_action' => 'whatsapp']);
    app(Features::class)->flush();
    app()->forgetScopedInstances();

    $page = HTMLDocument::createFromString((string) $this->get('/products/senja-sofa')->assertOk()->getContent(), LIBXML_NOERROR);
    $cta = $page->querySelector('.commerce-cta [data-commerce-cta="whatsapp"]');
    expect($cta)->not->toBeNull()
        ->and($cta->getAttribute('class'))->toBe('sunrice-whatsapp sunrice-whatsapp--plain commerce-whatsapp commerce-cta__button')
        ->and($cta->getAttribute('href'))->toContain("/go/whatsapp/{$this->entry->id}?variant=")
        ->and($cta->querySelector('.sunrice-whatsapp__icon'))->not->toBeNull()
        ->and($cta->textContent)->toContain('Pesan lewat WhatsApp')
        ->and($page->querySelector('[data-commerce-add]'))->toBeNull();
});

it('makes the site\'s floating button on product pages one that knows the product', function () {
    siteWhatsApp(['whatsapp' => '0811 2222 3333', 'whatsappFloating' => true]);

    $html = (string) $this->get('/products/senja-sofa')->assertOk()->getContent();
    $page = HTMLDocument::createFromString($html, LIBXML_NOERROR);
    $floating = $page->querySelectorAll('.sunrice-whatsapp--floating');
    expect($floating->length)->toBe(1)
        ->and($floating->item(0)->getAttribute('href'))->toContain("/go/whatsapp/{$this->entry->id}")
        ->and($floating->item(0)->getAttribute('data-commerce-whatsapp'))->toBe((string) $this->grey->product_id)
        ->and($floating->item(0)->closest('.commerce-buy'))->toBeNull();
});

it('counts the site\'s number for WhatsApp orders', function () {
    $settings = app(StoreSettings::class);
    $settings->saveSection('general', [...$settings->section('general'), 'selling_mode' => 'whatsapp', 'whatsapp' => ['numbers' => []]]);
    app(Features::class)->flush();
    expect((new StoreReadinessCheck)->run()->message)->toContain('no WhatsApp number');

    siteWhatsApp(['whatsapp' => '0811 2222 3333']);
    expect((new StoreReadinessCheck)->run()->message)->not->toContain('WhatsApp');
});
