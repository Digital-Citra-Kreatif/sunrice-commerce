<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Support\Facades\Blade;

// Every storefront popup uses one shell (docs/dialogs.md).

it('renders the dialog component with the shell and an optional footer', function () {
    $html = Blade::render('<x-commerce::dialog id="info" title="Care"><p>Text</p><x-slot:footer class="extra"><button>Close</button></x-slot:footer></x-commerce::dialog>');
    $dialog = HTMLDocument::createFromString('<!doctype html><body>'.$html, LIBXML_NOERROR)->querySelector('dialog#info');

    expect($dialog->querySelector('header.commerce-dialog__header > h2')?->textContent)->toBe('Care')
        ->and($dialog->querySelector('header.commerce-dialog__header > button.commerce-dialog__close[data-commerce-dialog-close]'))->not->toBeNull()
        ->and($dialog->querySelector('.commerce-dialog__body[data-commerce-dialog-body]')?->textContent)->toBe('Text')
        ->and($dialog->querySelector('footer.commerce-dialog__footer.extra button')?->textContent)->toBe('Close');

    $plain = Blade::render('<x-commerce::dialog id="plain" title="T">x</x-commerce::dialog>');
    expect($plain)->not->toContain('<footer');
});

it('gives the address popup the same header and footer classes', function () {
    $html = view('commerce::storefront.partials.address-dialog', ['id' => 'a-dialog', 'title' => 'Address', 'apply' => 'Save'])->render();

    expect($html)->toContain('class="commerce-dialog__header commerce-address-dialog__header"')
        ->toContain('<footer class="commerce-dialog__footer">')
        ->toContain('commerce-dialog__close commerce-address-dialog__close');
});

it('styles every popup from one shell: full screen on phones for forms and long text, sheets for short ones', function () {
    $css = file_get_contents(__DIR__.'/../../../stubs/theme/commerce.css');

    expect($css)->toContain('.commerce-dialog:not(.commerce-dialog--sheet, .commerce-dialog--compact) { width: 100%; max-width: 100%; height: 100%; height: 100dvh;')
        // 0.6.36: product information and the size guide stay a compact card sized to their content.
        ->toContain('.commerce-dialog.commerce-dialog--compact { width: calc(100% - 24px);')
        ->toContain(':is(.commerce-dialog, .commerce-checkout-address-dialog) .commerce-prose :is(h1, h2, h3, h4, h5, h6) { margin: 22px 0 6px; font-size: var(--commerce-dialog-heading-size);')
        ->toContain('.commerce-cart__remove-dialog { width: 100%; max-width: 100%; margin: auto 0 0;')
        ->and(file_get_contents(__DIR__.'/../../../resources/views/storefront/partials/vouchers.blade.php'))->toContain('commerce-dialog--sheet commerce-vouchers__dialog');
});
