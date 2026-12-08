<?php

declare(strict_types=1);

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Str;
use Sunrice\Commerce\Cart\Models\Cart;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Catalog\PriceIndex;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Marketing\Actions\SaveCampaign;
use Sunrice\Commerce\Marketing\Audience;
use Sunrice\Commerce\Marketing\Conversions;
use Sunrice\Commerce\Marketing\Jobs\RunAutomations;
use Sunrice\Commerce\Marketing\Jobs\SendMarketingEmails;
use Sunrice\Commerce\Marketing\MarketingMail;
use Sunrice\Commerce\Marketing\MessageBuilder;
use Sunrice\Commerce\Marketing\Models\Campaign;
use Sunrice\Commerce\Marketing\Models\CampaignLink;
use Sunrice\Commerce\Marketing\Models\CampaignSend;
use Sunrice\Commerce\Marketing\SendingRules;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;
use Sunrice\Commerce\Reviews\Models\Review;
use Sunrice\Commerce\Wishlist\Wishlist;
use Sunrice\Commerce\Wishlist\WishlistItem;
use Symfony\Component\Mime\Email;
use Workbench\App\Models\User;

use function Pest\Laravel\get;
use function Pest\Laravel\post;

beforeEach(function () {
    app(ScaffoldStore::class)->handle();
    app(ToggleFeature::class)->handle('marketing', true);
    Mail::fake();
    // 12:00 UTC = 19:00 in Jakarta: outside the default quiet hours on either clock.
    $this->travelTo(Carbon::parse('2026-12-08 12:00:00', 'UTC'));
});

function autoCustomer(string $email, array $attributes = []): Customer
{
    return Customer::query()->create(['email' => $email, 'name' => ucfirst(strtok($email, '@')).' Example', 'accepts_marketing' => true, 'marketing_consent_at' => now()->subYear(), 'created_at' => now()->subYear(), ...$attributes]);
}

function automation(string $trigger, int $delay, array $config = [], array $content = []): Campaign
{
    return Campaign::query()->create(['type' => 'automation', 'name' => ucfirst($trigger), 'status' => 'active', 'trigger' => $trigger,
        'trigger_config' => ['delay' => $delay, ...$config], 'last_run_at' => now()->subMinutes(10), 'audience' => ['match' => 'all', 'rules' => []],
        'content' => ['id' => ['subject' => 'Hai {first_name}', 'body' => '<p>Hai</p>', ...$content]]]);
}

function mug(): Variant
{
    if (($mug = Variant::query()->where('sku', 'MUG')->first()) !== null) {
        return $mug;
    }
    publishProduct(['variants' => [['id' => 'mug', 'sku' => 'MUG', 'price' => 100000]]], title: 'Mug');

    return Variant::query()->where('sku', 'MUG')->firstOrFail();
}

function leftCart(Customer $customer, int $minutesAgo): Cart
{
    $cart = Cart::query()->create(['token' => Str::random(64), 'status' => 'active', 'customer_id' => $customer->id, 'currency' => 'IDR', 'last_activity_at' => now()->subMinutes($minutesAgo)]);
    $cart->items()->create(['variant_id' => mug()->id, 'quantity' => 2, 'unit_price_seen' => 100000]);

    return $cart;
}

it('keeps quiet hours on the automation\'s clock, over midnight', function () {
    $automation = automation('welcome', 1, ['quiet_hours' => ['enabled' => true, 'start' => '21:00', 'end' => '08:00', 'timezone' => 'Asia/Jakarta']]);

    // 13:59 UTC = 20:59 WIB: may send. 14:00 UTC = 21:00 WIB: quiet until 08:00 WIB = 01:00 UTC.
    expect(SendingRules::waitUntil($automation, Carbon::parse('2026-12-08 13:59', 'UTC')))->toBeNull()
        ->and(SendingRules::waitUntil($automation, Carbon::parse('2026-12-08 14:00', 'UTC'))?->toDateTimeString())->toBe('2026-12-09 01:00:00')
        ->and(SendingRules::waitUntil($automation, Carbon::parse('2026-12-09 00:30', 'UTC'))?->toDateTimeString())->toBe('2026-12-09 01:00:00')
        ->and(SendingRules::waitUntil($automation, Carbon::parse('2026-12-09 01:00', 'UTC')))->toBeNull();

    $automation->trigger_config = [...$automation->trigger_config, 'quiet_hours' => ['enabled' => false]];
    expect(SendingRules::waitUntil($automation, Carbon::parse('2026-12-08 15:00', 'UTC')))->toBeNull();
    // Campaigns staff send by hand go when they say.
    expect(SendingRules::waitUntil(new Campaign(['type' => 'campaign']), Carbon::parse('2026-12-08 15:00', 'UTC')))->toBeNull();
});

it('holds automation emails over the night and sends them in the morning', function () {
    $this->travelTo(Carbon::parse('2026-12-08 15:00', 'UTC')); // 22:00 in Jakarta
    $ana = autoCustomer('ana@example.com');
    leftCart($ana, 65);
    $automation = automation('abandoned_cart', 1, ['quiet_hours' => ['enabled' => true, 'start' => '21:00', 'end' => '08:00', 'timezone' => 'Asia/Jakarta']]);

    RunAutomations::dispatchSync();
    Mail::assertNothingSent();
    expect(CampaignSend::query()->sole()->status)->toBe('queued');

    $this->travelTo(Carbon::parse('2026-12-09 01:05', 'UTC')); // 08:05 WIB
    RunAutomations::dispatchSync();
    Mail::assertSent(MarketingMail::class, fn (MarketingMail $mail) => $mail->hasTo('ana@example.com'));
    expect($automation->fresh()->sent_count)->toBe(1);
});

it('delays queued automation batches until the quiet hours end', function () {
    Queue::fake();
    $this->travelTo(Carbon::parse('2026-12-08 15:00', 'UTC'));
    leftCart(autoCustomer('ana@example.com'), 65);
    automation('abandoned_cart', 1, ['quiet_hours' => ['enabled' => true, 'start' => '21:00', 'end' => '08:00', 'timezone' => 'Asia/Jakarta']]);

    app()->call([new RunAutomations, 'handle']);

    Queue::assertPushed(SendMarketingEmails::class, fn (SendMarketingEmails $job) => $job->delay instanceof DateTimeInterface
        && Carbon::instance($job->delay)->greaterThanOrEqualTo(Carbon::parse('2026-12-09 01:00', 'UTC')));
});

it('caps how many marketing emails one person gets', function () {
    $ana = autoCustomer('ana@example.com');
    $other = Campaign::query()->create(['type' => 'campaign', 'name' => 'Old', 'status' => 'sent', 'content' => []]);
    foreach ([1, 2] as $i) {
        CampaignSend::query()->create(['campaign_id' => $other->id, 'customer_id' => $ana->id, 'email' => 'ana@example.com', 'dedupe_key' => "x{$i}",
            'token' => Str::random(40), 'status' => 'sent', 'sent_at' => now()->subDays(2)]);
    }
    leftCart($ana, 65);
    $automation = automation('abandoned_cart', 1, ['frequency_cap' => ['emails' => 2, 'days' => 7]]);

    RunAutomations::dispatchSync();

    Mail::assertNothingSent();
    expect(CampaignSend::query()->where('campaign_id', $automation->id)->sole()->only(['status', 'error']))->toBe(['status' => 'skipped', 'error' => 'Frequency cap']);

    // Older than the period: counted out.
    CampaignSend::query()->where('campaign_id', $other->id)->update(['sent_at' => now()->subDays(8)]);
    leftCart($ana, 65);
    Campaign::query()->whereKey($automation->id)->update(['last_run_at' => now()->subMinutes(10)]);
    RunAutomations::dispatchSync();
    Mail::assertSent(MarketingMail::class, 1);
});

it('sends an abandoned cart reminder after 1 hour and a follow-up after 24, and stops once they order', function () {
    $ana = autoCustomer('ana@example.com');
    $budi = autoCustomer('budi@example.com');
    $anaCart = leftCart($ana, 61);
    $budiCart = leftCart($budi, 61);
    $first = automation('abandoned_cart', 1);
    $second = automation('abandoned_cart', 24, ['voucher_code' => 'KEMBALI10'], ['body' => '<p>Kode {voucher_code}</p>{cart_items}']);

    RunAutomations::dispatchSync();
    Mail::assertSent(MarketingMail::class, 2);
    expect($first->fresh()->sent_count)->toBe(2)->and($second->fresh()->sent_count)->toBe(0);

    // Budi orders before the follow-up: his cart is converted, he gets nothing more.
    $budiCart->forceFill(['status' => 'converted'])->save();
    $this->travel(23)->hours();
    Mail::fake();
    RunAutomations::dispatchSync();

    Mail::assertSent(MarketingMail::class, 1);
    Mail::assertSent(MarketingMail::class, function (MarketingMail $mail) {
        $html = $mail->render();

        return $mail->hasTo('ana@example.com') && str_contains($html, 'KEMBALI10') && str_contains($html, 'Mug');
    });
    expect($second->fresh()->sent_count)->toBe(1);

    // Ordered from another device after the email was queued: skipped at sending.
    Queue::fake();
    $carol = autoCustomer('carol@example.com');
    leftCart($carol, 61);
    Campaign::query()->whereKey($first->id)->update(['last_run_at' => now()->subMinutes(10)]);
    app()->call([new RunAutomations, 'handle']);
    $batch = Queue::pushed(SendMarketingEmails::class)->first();
    makeOrder(['customer_id' => $carol->id, 'email' => 'carol@example.com']);
    Mail::fake();
    app()->call([$batch, 'handle']);
    Mail::assertNothingSent();
    expect(CampaignSend::query()->where('email', 'carol@example.com')->sole()->only(['status', 'error']))->toBe(['status' => 'skipped', 'error' => 'No longer due']);
});

it('applies the automation\'s voucher when the cart link is opened', function () {
    app(ToggleFeature::class)->handle('vouchers', true);
    Voucher::query()->create(['name' => 'Kembali', 'code' => 'KEMBALI10', 'type' => 'percent', 'value' => 1000]);
    Customer::query()->create(['email' => 'someone-else@example.com']); // the account's id isn't its customer's
    $user = User::query()->create(['name' => 'Ana', 'email' => 'ana@example.com', 'password' => 'secret-pass', 'email_verified_at' => now()]);
    $ana = Customer::forUser($user);
    $ana->forceFill(['accepts_marketing' => true, 'marketing_consent_at' => now()])->save();
    $cart = leftCart($ana, 61);
    automation('abandoned_cart', 1, ['voucher_code' => 'kembali10'], ['button_label' => 'Lanjut', 'button_url' => '{cart_url}']);
    RunAutomations::dispatchSync();
    $send = CampaignSend::query()->sole();

    // Signed out: sign in first, then back to this link (so the voucher still applies).
    get("/cart/restore/{$send->token}")->assertRedirect('/account/login');
    expect(session('account.intended'))->toEndWith("/cart/restore/{$send->token}");

    buyer('ana@example.com');
    get("/cart/restore/{$send->token}")->assertRedirect('/cart#cart-vouchers')->assertSessionHas('voucherMessage', fn ($m) => str_contains((string) $m, 'KEMBALI10'));
    expect($cart->fresh()->vouchers)->toBe(['KEMBALI10']);
    // Opened again: nothing to add.
    get("/cart/restore/{$send->token}")->assertRedirect('/cart');
});

it('welcomes new customers and later newsletter sign-ups once, only with consent', function () {
    autoCustomer('new@example.com', ['created_at' => now()->subMinutes(65), 'marketing_consent_at' => now()->subMinutes(65)]);
    autoCustomer('subscriber@example.com', ['created_at' => now()->subYear(), 'marketing_consent_at' => now()->subMinutes(62)]);
    Customer::query()->create(['email' => 'quiet@example.com', 'created_at' => now()->subMinutes(65)]);
    autoCustomer('old@example.com', ['created_at' => now()->subYear(), 'marketing_consent_at' => now()->subYear()]);
    automation('welcome', 1, ['voucher_code' => 'WELCOME10'], ['body' => '<p>Kode {voucher_code}</p>']);

    RunAutomations::dispatchSync();
    RunAutomations::dispatchSync();

    Mail::assertSent(MarketingMail::class, 2);
    Mail::assertSent(MarketingMail::class, fn (MarketingMail $mail) => $mail->hasTo('new@example.com') && str_contains($mail->render(), 'WELCOME10'));
    Mail::assertSent(MarketingMail::class, fn (MarketingMail $mail) => $mail->hasTo('subscriber@example.com'));
});

it('asks for a review some days after delivery or pickup, with a link per product', function () {
    $mug = mug();
    $ana = autoCustomer('ana@example.com');
    $delivered = makeOrder(['customer_id' => $ana->id, 'email' => 'ana@example.com', 'status' => 'processing', 'payment_status' => 'paid']);
    $delivered->items()->create(['product_id' => $mug->product_id, 'variant_id' => $mug->id, 'name' => 'Mug', 'quantity' => 1, 'unit_price' => 100000, 'subtotal' => 100000, 'total' => 100000]);
    $delivered->shipments()->create(['courier_name' => 'JNE', 'status' => 'delivered', 'shipped_at' => now()->subDays(7), 'delivered_at' => now()->subDays(5)->subMinutes(5)]);

    $budi = autoCustomer('budi@example.com');
    $unpaid = makeOrder(['customer_id' => $budi->id, 'email' => 'budi@example.com', 'status' => 'processing', 'payment_status' => 'unpaid', 'completed_at' => now()->subDays(5)->subMinutes(5)]);
    $unpaid->items()->create(['product_id' => $mug->product_id, 'variant_id' => $mug->id, 'name' => 'Mug', 'quantity' => 1, 'unit_price' => 100000, 'subtotal' => 100000, 'total' => 100000]);

    $automation = automation('review_request', 5, [], ['subject' => 'Ulas {order_number}', 'body' => '<p>Hai</p><p>{review_items}</p>']);
    RunAutomations::dispatchSync();

    Mail::assertSent(MarketingMail::class, 1);
    Mail::assertSent(MarketingMail::class, function (MarketingMail $mail) use ($delivered) {
        $mail->build();
        $html = $mail->render();
        $text = $mail->plain;

        return $mail->hasTo('ana@example.com') && $mail->subject === 'Ulas '.$delivered->displayNumber()
            && str_contains($html, 'Tulis ulasan') && str_contains($html, '<table role="presentation"') && ! str_contains($html, '<p><table')
            && str_contains($text, 'Tulis ulasan (') && str_contains($text, '#reviews');
    });

    // Already reviewed by the time it goes out: skipped.
    Queue::fake();
    $carol = autoCustomer('carol@example.com');
    $pickup = makeOrder(['customer_id' => $carol->id, 'email' => 'carol@example.com', 'status' => 'completed', 'payment_status' => 'paid', 'meta' => ['pickup' => ['name' => 'Toko']]]);
    $pickup->items()->create(['product_id' => $mug->product_id, 'variant_id' => $mug->id, 'name' => 'Mug', 'quantity' => 1, 'unit_price' => 100000, 'subtotal' => 100000, 'total' => 100000]);
    $pickup->shipments()->create(['courier_name' => 'Toko', 'status' => 'shipped', 'shipped_at' => now()->subDays(5)->subMinutes(2)]);
    Campaign::query()->whereKey($automation->id)->update(['last_run_at' => now()->subMinutes(10)]);
    app()->call([new RunAutomations, 'handle']);
    $batch = Queue::pushed(SendMarketingEmails::class)->first();
    expect($batch)->not->toBeNull();
    Review::query()->create(['product_id' => $mug->product_id, 'customer_id' => $carol->id, 'name' => 'Carol', 'rating' => 5, 'body' => 'Bagus', 'status' => 'approved']);
    Mail::fake();
    app()->call([$batch, 'handle']);
    Mail::assertNothingSent();
});

it('tells wishlist owners when a saved product gets cheaper, once per price', function () {
    $mug = mug();
    $product = Product::query()->findOrFail($mug->product_id);
    $ana = autoCustomer('ana@example.com');
    $wishlist = Wishlist::query()->create(['customer_id' => $ana->id, 'share_token' => Str::random(40)]);
    $item = $wishlist->items()->create(['product_id' => $product->id]);
    expect($item->fresh()->price_seen)->toBe(100000);
    $automation = automation('price_drop', 10, [], ['body' => '<p>Turun!</p>{wishlist_items}']);

    RunAutomations::dispatchSync();
    Mail::assertNothingSent();

    // 5% off: below the automation's 10%.
    $mug->forceFill(['price' => 95000, 'compare_at_price' => 100000])->save();
    app(PriceIndex::class)->refresh($product->fresh());
    RunAutomations::dispatchSync();
    Mail::assertNothingSent();

    $mug->forceFill(['price' => 80000])->save();
    app(PriceIndex::class)->refresh($product->fresh());
    RunAutomations::dispatchSync();
    RunAutomations::dispatchSync();
    Mail::assertSent(MarketingMail::class, 1);
    Mail::assertSent(MarketingMail::class, fn (MarketingMail $mail) => str_contains($mail->render(), 'Rp80.000') && str_contains($mail->render(), '<del'));

    // A deeper cut is news again; once bought, it isn't.
    $mug->forceFill(['price' => 70000])->save();
    app(PriceIndex::class)->refresh($product->fresh());
    RunAutomations::dispatchSync();
    Mail::assertSent(MarketingMail::class, 2);

    $order = makeOrder(['customer_id' => $ana->id, 'status' => 'processing', 'created_at' => now()->addMinute()]);
    $order->items()->create(['product_id' => $product->id, 'variant_id' => $mug->id, 'name' => 'Mug', 'quantity' => 1, 'unit_price' => 60000, 'subtotal' => 60000, 'total' => 60000]);
    $this->travel(2)->minutes();
    $mug->forceFill(['price' => 60000])->save();
    app(PriceIndex::class)->refresh($product->fresh());
    RunAutomations::dispatchSync();
    Mail::assertSent(MarketingMail::class, 2);
    expect($automation->fresh()->sent_count)->toBe(2);
});

it('remembers the price a wishlist item was saved at', function () {
    $mug = mug();
    $wishlist = Wishlist::query()->create(['share_token' => Str::random(40)]);

    expect($wishlist->items()->create(['product_id' => $mug->product_id, 'variant_id' => $mug->id])->price_seen)->toBe(100000)
        ->and(WishlistItem::priceNow($mug->product_id, null))->toBe(100000);
});

it('counts an order after a click as the email\'s conversion', function () {
    $ana = autoCustomer('ana@example.com');
    leftCart($ana, 61);
    $automation = automation('abandoned_cart', 1, [], ['body' => '<p><a href="https://shop.test/x">x</a></p>']);
    RunAutomations::dispatchSync();
    $send = CampaignSend::query()->sole();
    get("/mail/c/{$send->token}/".CampaignLink::hashFor('https://shop.test/x'))->assertRedirect('https://shop.test/x');

    $order = makeOrder(['customer_id' => $ana->id, 'email' => 'ana@example.com', 'total' => 250000]);
    app(Conversions::class)->record($order);
    app(Conversions::class)->record($order);

    expect($automation->fresh()->only(['converted_count', 'revenue']))->toBe(['converted_count' => 1, 'revenue' => 250000])
        ->and($send->fresh()->order_id)->toBe($order->id);
});

it('stops a win-back email when the customer ordered again meanwhile', function () {
    Queue::fake();
    $ana = autoCustomer('ana@example.com', ['orders_count' => 2, 'last_order_at' => now()->subDays(60)->subMinutes(5)]);
    automation('win_back', 60);
    app()->call([new RunAutomations, 'handle']);
    $batch = Queue::pushed(SendMarketingEmails::class)->first();
    $ana->forceFill(['orders_count' => 3, 'last_order_at' => now()])->save();

    app()->call([$batch, 'handle']);

    Mail::assertNothingSent();
    expect(CampaignSend::query()->sole()->error)->toBe('No longer due');
});

it('narrows an audience by part of the email address', function () {
    autoCustomer('qa-email@furnishop.test');
    autoCustomer('rina@gmail.com');
    autoCustomer('qa_x@example.com');

    expect(app(Audience::class)->query(['rules' => [['rule' => 'email_contains', 'value' => '@Furnishop.test']]])->pluck('email')->all())->toBe(['qa-email@furnishop.test'])
        ->and(app(Audience::class)->query(['rules' => [['rule' => 'email_contains', 'value' => 'a_x']]])->pluck('email')->all())->toBe(['qa_x@example.com']);
});

it('puts the preview text first, and sends a text part and one-click unsubscribe headers', function () {
    $ana = autoCustomer('ana@example.com');
    $campaign = Campaign::query()->create(['type' => 'campaign', 'name' => 'N', 'status' => 'draft', 'content' => ['id' => [
        'subject' => 'Halo', 'preheader' => 'Diskon akhir tahun', 'body' => '<p>Hai <a href="https://shop.test/a">promo</a></p>', 'button_label' => 'Belanja', 'button_url' => '/sale']]]);
    $message = app(MessageBuilder::class)->build($campaign, $ana, $ana->email, 'id', str_repeat('a', 40), [], track: false);

    $body = substr($message['html'], (int) strpos($message['html'], '<body'));
    expect(strip_tags(substr($body, 0, (int) strpos($body, 'Diskon akhir tahun') + 20)))->toContain('Diskon akhir tahun')
        ->and(strpos($body, 'Diskon akhir tahun'))->toBeLessThan((int) strpos($body, 'class="sm-card"'))
        ->and($message['text'])->toContain('promo (https://shop.test/a)')->toContain('Belanja: '.url('/sale'))->toContain('/mail/u/'.str_repeat('a', 40));

    $mail = new MarketingMail('Halo', $message['html'], $message['text'], $message['unsubscribe_url']);
    $mail->build();
    $email = new Email;
    foreach ($mail->callbacks as $callback) {
        $callback($email);
    }
    expect($email->getHeaders()->get('List-Unsubscribe')?->getBodyAsString())->toBe('<'.url('/mail/u/'.str_repeat('a', 40)).'>')
        ->and($email->getHeaders()->get('List-Unsubscribe-Post')?->getBodyAsString())->toBe('List-Unsubscribe=One-Click')
        ->and($email->getTextBody())->toContain('promo (https://shop.test/a)');
});

it('saves an automation\'s quiet hours and frequency cap from the editor', function () {
    actingAsUserWith(['commerce.marketing.manage']);
    get('/admin/commerce/marketing/automations/create?trigger=review_request')->assertOk()
        ->assertInertia(fn ($page) => $page->where('campaign.trigger', 'review_request')->where('campaign.delay', 5)
            ->where('campaign.quiet_hours.start', '21:00')->where('campaign.frequency_cap.emails', 3)
            ->where('campaign.content.en.subject', 'How do you like it, {first_name|there}?'));

    $content = ['id' => ['subject' => 'Ulas', 'body' => '<p>{review_items}</p>']];
    post('/admin/commerce/marketing/automations', ['name' => 'Ulasan', 'trigger' => 'review_request', 'delay' => 5, 'content' => $content,
        'quiet_hours' => ['enabled' => true, 'start' => '25:00', 'end' => '08:00', 'timezone' => 'Mars/Base']])
        ->assertSessionHasErrors(['quiet_hours.start', 'quiet_hours.timezone']);
    post('/admin/commerce/marketing/automations', ['name' => 'Ulasan', 'trigger' => 'review_request', 'delay' => 5, 'content' => $content,
        'quiet_hours' => ['enabled' => true, 'start' => '20:30', 'end' => '07:00', 'timezone' => 'Asia/Jakarta'], 'frequency_cap' => ['emails' => 2, 'days' => 3]])
        ->assertRedirect();
    // toEqual: MySQL's JSON type stores an object's keys in its own order.
    expect(Campaign::query()->where('name', 'Ulasan')->sole()->trigger_config)->toEqual([
        'delay' => 5,
        'quiet_hours' => ['enabled' => true, 'start' => '20:30', 'end' => '07:00', 'timezone' => 'Asia/Jakarta'],
        'frequency_cap' => ['emails' => 2, 'days' => 3],
    ]);

    post('/admin/commerce/marketing/automations', ['name' => 'Murah', 'trigger' => 'price_drop', 'delay' => 95, 'content' => $content])->assertSessionHasErrors('delay');
});

it('previews an automation with a recent real case of its trigger', function () {
    $ana = autoCustomer('ana@example.com', ['name' => 'Ana Putri']);
    leftCart($ana, 5);
    actingAsUserWith(['commerce.marketing.manage']);

    post('/admin/commerce/marketing/preview', ['trigger' => 'abandoned_cart', 'content' => ['id' => ['subject' => 'Hai', 'body' => '<p>Isi:</p>{cart_items}']]])
        ->assertOk()->assertSee('Mug', false)->assertSee('Jumlah 2', false);
});

it('saves automations made with the action, with the default sending rules', function () {
    $automation = app(SaveCampaign::class)->handle(new Campaign(['type' => 'automation', 'status' => 'draft']), [
        'name' => 'Turun harga', 'trigger' => 'price_drop', 'delay' => 10, 'content' => ['id' => ['subject' => 'Turun', 'body' => '<p>{wishlist_items}</p>']],
    ]);

    expect(SendingRules::settings($automation)['quiet_hours'])->toMatchArray(['enabled' => true, 'start' => '21:00', 'end' => '08:00'])
        ->and(SendingRules::settings($automation)['frequency_cap'])->toBe(['emails' => 3, 'days' => 7]);
});
