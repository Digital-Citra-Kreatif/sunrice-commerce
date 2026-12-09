<?php

declare(strict_types=1);

use Illuminate\Mail\Markdown;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Checkout\Actions\PlaceOrder;
use Sunrice\Commerce\Checkout\CheckoutData;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Inventory\Actions\AdjustStock;
use Sunrice\Commerce\Notifications\StockFacts;
use Sunrice\Commerce\Notifications\StoreEmail;
use Sunrice\Commerce\Orders\Actor;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\Models\Shipment;
use Sunrice\Commerce\Orders\OrderStateMachine;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\StockAlerts\Models\StockAlert;

/*
 * The words of the store emails (0.6.130): a specific subject, a preview line that adds the next fact, "Hi Rina,",
 * the context from the order or product (hidden without data), what happens next with the button, and how to reach
 * the store; staff stock emails say what used the stock, the other options and what shoppers see.
 */

beforeEach(function () {
    $this->mug = checkoutStore();
    $settings = app(StoreSettings::class);
    $settings->saveSection('general', [...$settings->section('general'), 'name' => 'Furnishop', 'email' => 'hello@shop.test', 'phone' => '+62 22 420 8890']);
});

/** @return array{0: string, 1: string} the HTML and the text part, entities decoded */
function copyParts(MailMessage $mail): array
{
    return [html_entity_decode((string) $mail->render(), ENT_QUOTES), html_entity_decode((string) app(Markdown::class)->renderText($mail->markdown, $mail->data()), ENT_QUOTES)];
}

function copyOrder(Variant $variant, int $qty = 1, array $input = []): Order
{
    app()->forgetScopedInstances();
    $cart = cartWith([[$variant, $qty]]);

    return app(PlaceOrder::class)->handle($cart, CheckoutData::fromCart($cart)->merge(checkoutInput($input)), null)->order;
}

function storeEmail(string $key, ?Order $order, string $lang = 'en', array $context = [], ?Variant $variant = null): MailMessage
{
    return (new StoreEmail($key, $order, $order?->customer, $variant, $context, $lang))->toMail(null);
}

it('tells a customer who pays by transfer how much, by when and what to press, by first name', function () {
    $order = copyOrder($this->mug, 1, ['name' => 'Rina Wijaya']);
    $mail = storeEmail('order_received', $order);
    [$html, $text] = copyParts($mail);

    expect($mail->subject)->toBe('Your order '.$order->number.': please pay Rp'.number_format($order->total, 0, ',', '.'))
        ->and($mail->viewData['preheader'])->toStartWith('Please pay Rp')->toContain(' by ')
        ->and($mail->viewData['action']['label'])->toBe('View payment details')
        ->and($mail->viewData['action']['url'])->toEndWith('/account/orders/'.$order->id);
    expect($html)->toContain('Hi Rina,')->not->toContain('Hi Rina Wijaya')
        ->toContain('We\'ll start preparing it as soon as your payment is confirmed.')
        ->toContain('How to pay')
        ->toContain('Questions? Just reply to this email');
    expect($text)->toContain('Hi Rina,')->toContain('View payment details: ');
});

it('says what comes next on a paid order, with the delivery address, in Indonesian too', function () {
    $order = copyOrder($this->mug, 1, ['name' => 'Budi Santoso']);
    $order->forceFill(['payment_status' => 'paid', 'status' => 'processing', 'locale' => 'id', 'customer_name' => 'Budi Santoso'])->save();

    [$html] = copyParts($mail = storeEmail('order_received', $order->fresh(), 'id'));
    expect($mail->subject)->toBe('Pesanan '.$order->number.' sudah dikonfirmasi')
        ->and($mail->viewData['preheader'])->toBe('Kami akan mengabari Anda begitu pesanan dikirim.');
    expect($html)->toContain('Hai Budi,')
        ->toContain('Terima kasih sudah berbelanja di Furnishop!')
        ->toContain('Kami akan mengabari Anda begitu pesanan dikirim.')
        ->toContain('Dikirim ke')
        ->not->toContain('Cara membayar');

    [$en] = copyParts(storeEmail('order_received', $order->fresh(), 'en'));
    expect($en)->toContain('We\'ll email you as soon as it ships.')->toContain('Delivering to');
});

it('greets "Hi there" without a name, and hides the help line without contacts', function () {
    $order = copyOrder($this->mug);
    $order->forceFill(['customer_name' => ''])->save();
    $order->customer?->forceFill(['name' => null])->save();
    app(StoreSettings::class)->saveSection('general', [...app(StoreSettings::class)->section('general'), 'email' => '', 'phone' => '']);

    [$html] = copyParts(storeEmail('order_completed', $order->fresh()));
    expect($html)->toContain('Hi there,')->not->toContain('Questions?');
});

it('lets a text the store saved win over every state\'s default', function () {
    app(StoreSettings::class)->saveSection('emails', ['order_received' => ['subject' => ['en' => 'Order :number is in, :first_name'], 'preheader' => ['en' => 'Custom preview']]]);
    $order = copyOrder($this->mug, 1, ['name' => 'Rina Wijaya']);

    $mail = storeEmail('order_received', $order);
    expect($mail->subject)->toBe('Order '.$order->number.' is in, Rina')
        ->and($mail->viewData['preheader'])->toBe('Custom preview');
});

it('tracks a shipment with the courier\'s link and keeps the order one step away', function () {
    $order = copyOrder($this->mug, 1, ['name' => 'Rina']);
    $shipment = (new Shipment)->forceFill(['courier' => 'jne', 'courier_name' => 'JNE', 'service' => 'REG', 'tracking_number' => 'JNE123',
        'tracking_url' => 'https://www.jne.co.id/tracking?awb=JNE123']);

    $mail = storeEmail('order_shipped', $order, 'en', ['shipment' => $shipment]);
    [$html, $text] = copyParts($mail);
    expect($mail->subject)->toBe('Your Furnishop order '.$order->number.' is on its way')
        ->and($mail->viewData['preheader'])->toBe('Sent with JNE REG, tracking number JNE123.')
        ->and($mail->viewData['action'])->toBe(['label' => 'Track your order', 'url' => 'https://www.jne.co.id/tracking?awb=JNE123'])
        ->and($mail->viewData['secondary']['url'])->toEndWith('/account/orders/'.$order->id);
    expect($html)->toContain('Tracking number')->toContain('JNE123')->toContain('Please make sure someone is there to receive it.');
    expect($text)->toContain('Track your order: https://www.jne.co.id/tracking?awb=JNE123');

    // Without a tracking link: the order page, no second link.
    $shipment->tracking_url = null;
    $plain = storeEmail('order_shipped', $order, 'en', ['shipment' => $shipment]);
    expect($plain->viewData['action']['label'])->toBe('View your order')->and($plain->viewData['secondary'])->toBeNull();
});

it('tells staff which order sold out a variant, the other options and how many shoppers wait', function () {
    app(ToggleFeature::class)->handle('stock_alerts', true);
    publishProduct(['type' => 'variable', 'options' => [['id' => 'finish', 'name' => 'Finish', 'values' => [['id' => 'n', 'label' => 'Natural Teak'], ['id' => 's', 'label' => 'Smoked Teak'], ['id' => 'w', 'label' => 'Walnut']]]], 'variants' => [
        ['id' => 'cn', 'options' => ['finish' => 'n'], 'sku' => 'CH-N', 'price' => 1950000, 'track_stock' => true, 'initial_stock' => 2],
        ['id' => 'cs', 'options' => ['finish' => 's'], 'sku' => 'CH-S', 'price' => 1950000, 'track_stock' => true, 'initial_stock' => 8],
        ['id' => 'cw', 'options' => ['finish' => 'w'], 'sku' => 'CH-W', 'price' => 1950000, 'track_stock' => true, 'initial_stock' => 0],
    ]], title: 'Aruna Dining Chair');
    $natural = Variant::query()->where('sku', 'CH-N')->sole();
    foreach (['a@example.com', 'b@example.com'] as $email) {
        StockAlert::query()->create(['product_id' => $natural->product_id, 'variant_id' => $natural->id, 'email' => $email]);
    }
    Notification::fake();

    $order = copyOrder($natural, 2, ['name' => 'Rina']);

    $sent = null;
    Notification::assertSentOnDemand(StoreEmail::class, function (StoreEmail $n) use (&$sent) {
        return $n->key === 'staff_out_of_stock' && ($sent = $n) !== null;
    });
    DB::enableQueryLog();
    $mail = (new StoreEmail('staff_out_of_stock', null, null, $sent->variant, $sent->context, 'en'))->toMail(null);
    [$html, $text] = copyParts($mail);
    $queries = count(DB::getQueryLog());
    DB::disableQueryLog();

    expect($mail->subject)->toBe('Sold out: Aruna Dining Chair · Natural Teak')
        ->and($mail->viewData['action']['label'])->toBe('Update stock')
        ->and($mail->viewData['action']['url'])->toContain('/entries/')
        ->and($mail->viewData['secondary']['label'])->toBe('View product on the store');
    expect($html)->toContain('Aruna Dining Chair · Natural Teak just sold out.')
        ->toContain('Order '.$order->number.' · 2 pcs')
        ->toContain('Smoked Teak: 8 left · Walnut: sold out')
        ->toContain('2 people are already waiting')
        ->toContain('/admin/commerce/orders/'.$order->id)
        ->not->toContain('Hi ')
        ->not->toContain('Questions?');
    expect($text)->toContain('Other options: Smoked Teak: 8 left · Walnut: sold out');
    // A few queries for the whole email, whatever the number of options.
    expect($queries)->toBeLessThan(40);
});

it('says when staff set the stock to zero by hand, and hides the lines it has no data for', function () {
    app(ToggleFeature::class)->handle('stock_alerts', false);
    Notification::fake();
    app(AdjustStock::class)->handle($this->mug, 0, true);

    $sent = null;
    Notification::assertSentOnDemand(StoreEmail::class, function (StoreEmail $n) use (&$sent) {
        return $n->key === 'staff_out_of_stock' && ($sent = $n) !== null;
    });
    [$html] = copyParts((new StoreEmail('staff_out_of_stock', null, null, $sent->variant, $sent->context, 'en'))->toMail(null));
    expect($html)->toContain('Stock changed in the admin')
        ->toContain('Shoppers now see Sold out and can\'t order it until you add stock.')
        ->not->toContain('Other options')
        ->not->toContain('waiting')
        ->not->toContain('View order');

    [$id] = copyParts((new StoreEmail('staff_out_of_stock', null, null, $sent->variant, $sent->context, 'id'))->toMail(null));
    expect($id)->toContain('Mug baru saja habis terjual.')->toContain('Stok diubah di admin')->toContain('Perbarui stok');
});

it('gives staff the low-stock threshold and the last week\'s sales', function () {
    app(AdjustStock::class)->handle($this->mug, 7, true);
    Notification::fake();
    copyOrder($this->mug, 2, ['name' => 'Rina']);

    $sent = null;
    Notification::assertSentOnDemand(StoreEmail::class, function (StoreEmail $n) use (&$sent) {
        return $n->key === 'staff_low_stock' && ($sent = $n) !== null;
    });
    $mail = (new StoreEmail('staff_low_stock', null, null, $sent->variant, $sent->context, 'en'))->toMail(null);
    [$html] = copyParts($mail);
    expect($mail->subject)->toBe('Low stock: Mug (5 left)')
        ->and($html)->toContain('Mug is down to 5.')
        ->toContain('Low-stock alert at')
        ->toContain('Sold in the last 7 days')
        ->toContain('Shoppers now see "Only 5 left" on the product page.');
});

it('doesn\'t count a cancelled order as a sale in the last week\'s pace', function () {
    app(AdjustStock::class)->handle($this->mug, 20, true);
    copyOrder($this->mug, 2, ['name' => 'Rina']);
    $cancelled = copyOrder($this->mug, 3, ['name' => 'Rina']);
    app(OrderStateMachine::class)->transition($cancelled, 'cancelled', Actor::admin());

    expect(StockFacts::for($this->mug->fresh(), [], 'en', pace: true)->soldLastWeek)->toBe(2);
});

it('prints the order summary table in the mail\'s language, not the app\'s', function () {
    $order = copyOrder($this->mug, 2, ['name' => 'Rina Wijaya']);
    $order->adjustments()->create(['kind' => 'unique_code', 'source_type' => 'unique_code', 'label' => 'Unique code', 'amount' => 123, 'created_at' => now()]);
    app()->setLocale('en');

    [$html, $text] = copyParts(storeEmail('order_received', $order->fresh(), 'id'));
    foreach ([$html, $text] as $part) {
        expect($part)->toContain('Jml')->toContain('Total')->toContain('Kode unik')
            ->not->toContain('Qty')->not->toContain('Unique code')->not->toContain('>Item<')->not->toContain('>Amount<')
            ->not->toContain('Shipping')->not->toContain('Subtotal');
    }
    expect($html)->toContain('Produk')->toContain('Jumlah');

    [$en] = copyParts(storeEmail('order_received', $order->fresh(), 'en'));
    expect($en)->toContain('Qty')->toContain('Amount');
});
