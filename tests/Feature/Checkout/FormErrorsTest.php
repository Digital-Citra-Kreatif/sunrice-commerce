<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Support\Facades\Lang;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\MessageBag;
use Illuminate\Support\ViewErrorBag;
use Sunrice\Commerce\Inventory\Actions\AdjustStock;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Support\AddressRules;
use Sunrice\Commerce\Support\ValidationMessages;

beforeEach(fn () => buyer());

beforeEach(function () {
    $this->withoutMiddleware(ValidateCsrfToken::class);
    $this->mug = checkoutStore();
});

function formErrorsPage(string $html): HTMLDocument
{
    return HTMLDocument::createFromString($html, LIBXML_NOERROR);
}

it('ties each checkout field to its message and shows every message without JavaScript', function () {
    cartWith([[$this->mug, 1]]);
    app(StoreSettings::class)->saveSection('checkout', ['terms_page' => 1]);
    $this->post('/checkout', [...checkoutInput(['shipping_address' => ['name' => '', 'province_code' => '', 'city_code' => '', 'district_code' => '', 'line1' => '']]), 'action' => 'place'])
        ->assertRedirect('/checkout')
        ->assertSessionHasErrors(['shipping_address.name', 'shipping_address.province_code', 'shipping_address.line1', 'terms']);

    $page = formErrorsPage($this->get('/checkout')->assertOk()->getContent());
    foreach (['shipping_address[name]' => 'shipping_address-name', 'shipping_address[province_code]' => 'shipping_address-province_code',
        'shipping_address[line1]' => 'shipping_address-line1', 'terms' => 'terms'] as $name => $id) {
        $input = $page->querySelector('[name="'.$name.'"]');
        expect($input?->getAttribute('aria-invalid'))->toBe('true', $name)
            ->and($input->getAttribute('aria-describedby'))->toBe('commerce-error-'.$id);
        $message = $page->getElementById('commerce-error-'.$id);
        expect($message)->not->toBeNull($id)
            ->and($message->getAttribute('class'))->toBe('commerce-field__error')
            ->and($message->hasAttribute('data-commerce-field-error'))->toBeTrue()
            ->and($message->hasAttribute('role'))->toBeFalse();
    }
    // Fields without an error stay unmarked; the address editor reopens its dialog for the errors.
    expect($page->querySelector('[name="shipping_address[phone]"]')->hasAttribute('aria-invalid'))->toBeFalse()
        ->and($page->querySelector('[data-commerce-address-editor]')->hasAttribute('data-commerce-address-errors'))->toBeTrue()
        ->and($page->querySelectorAll('[data-commerce-field-error][role]')->length)->toBe(0);
    // Friendly wording, not Laravel's "… is required when shipping address.country is ID".
    expect($page->getElementById('commerce-error-shipping_address-name')->textContent)->toBe('Masukkan nama penerima.')
        ->and($page->getElementById('commerce-error-shipping_address-province_code')->textContent)->toBe('Pilih provinsi.')
        ->and($page->getElementById('commerce-error-terms')->textContent)->toBe('Centang kotaknya untuk menyetujui ketentuan.');
});

it('words common messages for shoppers in English and Indonesian', function (string $locale, array $expected) {
    app()->setLocale($locale);
    $validator = Validator::make(['shipping_address' => ['country' => 'ID'], 'email' => 'nope', 'terms' => null], [
        ...AddressRules::rules('shipping_address', ['phone' => true]),
        'email' => ['required', 'email'],
        'terms' => ['accepted'],
    ], ValidationMessages::all());

    expect($validator->errors()->first('shipping_address.name'))->toBe($expected[0])
        ->and($validator->errors()->first('shipping_address.phone'))->toBe($expected[1])
        ->and($validator->errors()->first('shipping_address.province_code'))->toBe($expected[2])
        ->and($validator->errors()->first('shipping_address.district_code'))->toBe($expected[3])
        ->and($validator->errors()->first('email'))->toBe($expected[4])
        ->and($validator->errors()->first('terms'))->toBe($expected[5])
        ->and(implode(' ', $validator->errors()->all()))->not->toContain(' when ')->not->toContain('apabila');
})->with([
    'en' => ['en', ['Enter the recipient\'s name.', 'Enter a phone number for the courier.', 'Choose a province.', 'Choose a district.',
        'Enter an email address like name@example.com.', 'Tick the box to agree to the terms.']],
    'id' => ['id', ['Masukkan nama penerima.', 'Masukkan nomor telepon untuk kurir.', 'Pilih provinsi.', 'Pilih kecamatan.',
        'Masukkan alamat email seperti nama@contoh.com.', 'Centang kotaknya untuk menyetujui ketentuan.']],
]);

it('lets the app\'s own validation.custom line win over Commerce\'s wording', function () {
    app()->setLocale('en');
    Lang::addLines(['validation.custom.email.required' => 'We need your email.'], 'en');

    expect(ValidationMessages::all())->not->toHaveKey('email.required')->toHaveKey('email.email')
        ->and(Validator::make([], ['email' => ['required']], ValidationMessages::all())->errors()->first('email'))->toBe('We need your email.');
});

it('prints the error attributes only for a field with an error', function () {
    expect(commerce_field_error_id('shipping_address.name'))->toBe('commerce-error-shipping_address-name')
        ->and(commerce_field_error_id('fields[gift note]'))->toBe('commerce-error-fields-gift-note')
        ->and((string) commerce_field_error_attributes('email'))->toBe('')
        ->and((string) commerce_field_error_attributes('email', 'email-hint'))->toBe('aria-describedby="email-hint"');

    view()->share('errors', (new ViewErrorBag)->put('default', new MessageBag(['email' => ['Enter your email address.']])));
    expect((string) commerce_field_error_attributes('email'))->toBe('aria-invalid="true" aria-describedby="commerce-error-email"')
        ->and((string) commerce_field_error_attributes('email', 'email-hint', 'stock-email'))->toBe('aria-invalid="true" aria-describedby="email-hint stock-email"')
        ->and((string) commerce_field_error_attributes('phone'))->toBe('');
});

it('ties the stock alert email to its message on the product page', function () {
    config(['honeypot.enabled' => false]);
    auth('account')->logout();
    app(AdjustStock::class)->handle($this->mug, 0, set: true);
    $this->from('/products/mug')->post('/stock-alerts', ['variant' => $this->mug->id, 'email' => 'not-an-email'])->assertRedirect('/products/mug');

    $page = formErrorsPage($this->get('/products/mug')->assertOk()->getContent());
    $email = $page->querySelector('.commerce-stock-alert [name=email]');
    expect($email->getAttribute('aria-invalid'))->toBe('true')
        ->and($email->getAttribute('aria-describedby'))->toBe('commerce-error-stock-alert-email')
        ->and($page->getElementById('commerce-error-stock-alert-email')?->textContent)->toBe('Masukkan alamat email seperti nama@contoh.com.');
});
