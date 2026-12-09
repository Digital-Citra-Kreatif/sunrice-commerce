<?php

declare(strict_types=1);

use Illuminate\Mail\Markdown;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\Facades\View;
use Sunrice\Account\Notifications\LoginCodeNotification;
use Sunrice\Account\Notifications\NewRegistrationNotification;
use Sunrice\Admin\Media\Media;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Facades\Commerce;
use Sunrice\Commerce\Loyalty\Models\GiftCard;
use Sunrice\Commerce\Marketing\MessageBuilder;
use Sunrice\Commerce\Marketing\Models\Campaign;
use Sunrice\Commerce\Notifications\StoreEmail;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Settings\StoreSettings;
use Workbench\App\Models\User;

/*
 * The shared email design (0.6.113): store, staff, marketing and account emails in one frame (Sunrice Account's
 * x-sunrice-mail::layout) with the store's logo, brand color, address and contacts. SUNRICE_MAIL_DUMP=<dir>
 * writes each rendered email there, for screenshots.
 */

beforeEach(function () {
    $this->mug = checkoutStore();
    $logo = Media::query()->create(['disk' => 'public', 'path' => 'media/shop-email-logo.png', 'filename' => 'shop-email-logo.png', 'mime_type' => 'image/png',
        'size' => 10, 'sizes' => [], 'width' => 450, 'height' => 132]);
    $settings = app(StoreSettings::class);
    $settings->saveSection('general', [...$settings->section('general'), 'name' => 'Furnishop', 'email' => 'hello@shop.test', 'phone' => '+62 22 420 8890',
        'logo' => [$logo->id], 'brand_color' => '#6D6059',
        'address' => ['line1' => 'Jl. Ir. H. Juanda No. 108, Dago', 'postal_code' => '40135', 'region' => ['country' => 'ID']]]);
});

/** @return array{0: string, 1: string} HTML and plain text, as Laravel sends them */
function designParts(MailMessage $mail): array
{
    return [(string) $mail->render(), (string) app(Markdown::class)->renderText($mail->markdown, $mail->data())];
}

function designDump(string $name, string $html): void
{
    if (is_string($dir = getenv('SUNRICE_MAIL_DUMP')) && $dir !== '' && is_dir($dir)) {
        file_put_contents($dir.'/'.$name.'.html', $html);
    }
}

function designOrder(): Order
{
    return Order::query()->create([
        'number' => 'FS-1042', 'order_key' => 'design-'.uniqid(), 'status' => 'pending', 'payment_status' => 'unpaid', 'fulfillment_status' => 'unfulfilled',
        'email' => 'rina@example.test', 'customer_name' => 'Rina [Approve](https://evil.test)', 'currency' => 'IDR', 'locale' => 'en',
        'payment_method' => 'bank_transfer', 'payment_method_title' => 'Bank transfer (BCA)', 'shipping_method' => ['label' => 'Store courier'],
        'subtotal' => 4200000, 'shipping_total' => 0, 'total' => 4200000, 'placed_at' => now(),
    ]);
}

it('frames store emails in a centred 600px card with the store logo, color, address and contacts', function () {
    [$html, $text] = designParts((new StoreEmail('order_received', designOrder(), lang: 'en'))->toMail(null));
    designDump('order-received', $html);

    expect($html)
        ->toContain('max-width:600px;margin:0 auto')
        ->toContain('<table role="presentation" align="center" width="600"')
        ->toContain('border-top:4px solid #6d6059')
        ->toMatch('~<img class="sm-logo" src="[^"]*shop-email-logo\.png[^"]*"[^>]*width="164"[^>]*height="48"~')
        ->toContain('© '.date('Y').' Furnishop · Jl. Ir. H. Juanda No. 108, Dago, 40135')
        ->toContain('+62 22 420 8890 · hello@shop.test')
        ->toContain('>Shop</a>')
        ->toContain('>My account</a>')
        ->toContain('Thank you for your order</h1>')
        ->toMatch('~bgcolor="#6d6059"[^>]*>\s*<a class="sm-btn" href="[^"]*/account/orders/\d+"~')
        ->not->toContain('Unsubscribe')
        ->not->toContain('class="inner-body"');
    // No signature line: in text the store's name shows only in the opening ("…your order … at Furnishop") and the footer (the header is the logo).
    expect(substr_count(strip_tags((string) preg_replace('~<(title|style)[^>]*>.*?</\1>~s', '', $html)), 'Furnishop'))->toBe(2);

    expect($text)->toContain('Thank you for your order')
        ->toMatch('~View your order: http\S*/account/orders/\d+~')
        ->toContain('Total: Rp')
        ->toContain('© '.date('Y').' Furnishop · Jl. Ir. H. Juanda')
        ->not->toContain('<')
        ->not->toContain('# Thank');
});

it('gives staff a new order at a glance: number, customer, when, total, payment, delivery, and View order', function () {
    $order = designOrder();
    [$html, $text] = designParts((new StoreEmail('staff_new_order', $order, lang: 'en'))->toMail(null));
    designDump('staff-new-order', $html);

    expect($html)->toContain('New order</h1>')
        ->toContain('>Order</td>')->toContain('>FS-1042</td>')
        ->toContain('Rina [Approve](https://evil.test) · rina@example.test</td>')
        ->not->toContain('href="https://evil.test"')
        ->toContain('>Total</td>')
        ->toContain('Unpaid · Bank transfer (BCA)</td>')
        ->toContain('Store courier</td>')
        ->toContain('>View order</a>')
        ->toContain(route('sunrice.admin.commerce.orders.show', $order));
    // The button comes before the items.
    expect(strpos($html, '>View order</a>'))->toBeLessThan((int) strpos($html, 'commerce-mail-lines'));

    expect($text)->toContain('Order: FS-1042')
        ->toContain('Payment: Unpaid · Bank transfer (BCA)')
        ->toContain('View order: '.route('sunrice.admin.commerce.orders.show', $order));
});

it('puts a gift card code in a large panel', function () {
    $card = new GiftCard(['code' => 'ABCD2345EFGH', 'value' => 500000, 'status' => 'active']);
    $mail = (new StoreEmail('gift_card_received', designOrder(), lang: 'en', context: ['gift_card' => $card, 'from' => 'Budi']))->toMail(null);
    [$html, $text] = designParts($mail);
    designDump('gift-card', $html);

    expect($html)->toMatch('~class="sm-code[^"]*"[^>]*>ABCD-2345-EFGH</div>~');
    expect($text)->toContain('ABCD-2345-EFGH')->not->toContain('<div');
});

it('shows the unsubscribe link only in promotional and marketing emails', function () {
    $customer = Customer::query()->create(['email' => 'ana@example.test', 'name' => 'Ana', 'accepts_marketing' => true, 'marketing_consent_at' => now(), 'loyalty_points' => 1200]);
    $expiring = (new StoreEmail('points_expiring', null, $customer, lang: 'en', context: ['points' => 300, 'date' => now()->addDays(7)->toDateString(), 'balance' => 1200,
        'unsubscribe_url' => 'https://shop.test/mail/u/token']))->toMail(null);
    [$html, $text] = designParts($expiring);
    designDump('points-expiring', $html);
    expect($html)->toContain('href="https://shop.test/mail/u/token"')->toContain('>Unsubscribe</a>')
        ->toContain('You get this reminder because you accept news from Furnishop.')
        ->and(substr_count($html, 'https://shop.test/mail/u/token'))->toBe(1);
    expect($text)->toContain('Unsubscribe: https://shop.test/mail/u/token');

    $earned = (string) (new StoreEmail('points_earned', designOrder(), $customer, lang: 'en', context: ['points' => 42]))->toMail(null)->render();
    designDump('points-earned', $earned);
    expect($earned)->not->toContain('Unsubscribe')->toContain('class="sm-panel');

    $campaign = Campaign::query()->create(['type' => 'campaign', 'name' => 'N', 'status' => 'draft', 'content' => ['en' => [
        'subject' => 'Hi', 'preheader' => 'Year-end sale', 'body' => '<p>Hello <a href="https://shop.test/a">sale</a></p>', 'button_label' => 'Shop now', 'button_url' => '/sale']]]);
    $message = app(MessageBuilder::class)->build($campaign, $customer, $customer->email, 'en', str_repeat('b', 40), [], track: false);
    designDump('marketing', $message['html']);
    expect($message['html'])->toContain('/mail/u/'.str_repeat('b', 40).'"')->toContain('max-width:600px')->toContain('>Shop now</a>')
        ->toContain('You get this email because you agreed to hear from Furnishop.');
});

it('frames the account emails with the store too, and sends staff to the customer page', function () {
    $user = User::query()->create(['name' => 'Rina', 'email' => 'rina@example.test', 'password' => bcrypt('x-'.uniqid())]);
    $customer = Customer::query()->create(['email' => 'rina@example.test', 'name' => 'Rina', 'user_id' => $user->id]);

    $mail = (new NewRegistrationNotification('Rina', 'rina@example.test', 'en', $user->id, 'google'))->toMail(new AnonymousNotifiable);
    [$html, $text] = designParts($mail);
    designDump('account-staff-registration', $html);
    expect($mail->actionUrl)->toBe(route('sunrice.admin.commerce.customers.show', $customer))
        ->and($html)->toContain('New customer account</h1>')->toContain('shop-email-logo.png')->toContain('border-top:4px solid #6d6059')
        ->toContain('Furnishop · Jl. Ir. H. Juanda')->toContain('>Google</td>')
        ->and($text)->toContain('How: Google');

    $code = (string) (new LoginCodeNotification('482913', 10, 'id'))->toMail(new AnonymousNotifiable)->render();
    designDump('account-login-code', $code);
    expect($code)->toContain('Kode masuk Anda</h1>')->toMatch('~class="sm-code[^"]*"[^>]*>482913</div>~')->toContain('>Belanja</a>');
});

it('keeps a site\'s own frame made for Laravel\'s mail layout on the old theme', function () {
    View::addNamespace('designtest', __DIR__.'/../../Fixtures/views/custom');
    file_put_contents($path = sys_get_temp_dir().'/designtest-frame-'.getmypid().'.blade.php', "<x-mail::layout>\n# {{ \$heading }}\n\nOld frame\n</x-mail::layout>\n");
    View::addLocation(dirname($path));
    Commerce::emailTemplate(basename($path, '.blade.php'));

    $html = (string) (new StoreEmail('order_received', designOrder(), lang: 'en'))->toMail(null)->render();
    @unlink($path);

    expect($html)->toContain('Old frame')->toContain('class="inner-body"')->not->toContain('sm-card');
});
