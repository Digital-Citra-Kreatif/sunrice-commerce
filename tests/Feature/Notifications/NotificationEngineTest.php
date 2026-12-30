<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Queue;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Notifications\Emails;
use Sunrice\Commerce\Notifications\Notifier;
use Sunrice\Commerce\Orders\Events\OrderPlaced;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Notifications\Context;
use Sunrice\Notifications\Deliver;
use Sunrice\Notifications\Registry;
use Sunrice\Notifications\Store;

beforeEach(function () {
    checkoutStore();
    app(StoreSettings::class)->saveSection('general', ['name' => 'Toko Contoh', 'email' => 'team@example.org']);
    $this->order = Order::query()->create([
        'number' => 'ORD-001', 'order_key' => 'private-key', 'status' => 'pending', 'payment_status' => 'unpaid', 'fulfillment_status' => 'unfulfilled',
        'email' => 'ayu@example.org', 'customer_name' => 'Ayu [klik](https://evil.test)', 'currency' => 'IDR', 'locale' => 'id',
        'subtotal' => 125000, 'total' => 125000, 'placed_at' => now(),
    ]);
    $this->transport = Mail::mailer('array')->getSymfonyTransport();
    $this->store = app(Store::class);
});

it('runs the package queue once per audience and preserves translated merchant copy and order details', function () {
    app(StoreSettings::class)->saveSection('emails', ['order_received' => ['subject' => ['id' => 'Terima kasih atas pesanan :number']]]);
    DB::transaction(function () {
        OrderPlaced::dispatch($this->order);
        expect($this->transport->messages())->toBeEmpty();
    });
    OrderPlaced::dispatch($this->order);
    $messages = $this->transport->messages();
    expect($messages)->toHaveCount(2)
        ->and($messages[0]->getOriginalMessage()->getSubject())->toBe('Terima kasih atas pesanan ORD-001')
        ->and($messages[0]->getOriginalMessage()->getHtmlBody())->toContain('Toko Contoh', 'ORD-001')->not->toContain('href="https://evil.test')
        ->and($messages[1]->getOriginalMessage()->getTo()[0]->getAddress())->toBe('team@example.org')
        ->and($this->store->table('sn_deliveries')->where('status', 'sent')->whereNull('payload')->count())->toBe(2)
        ->and($this->order->events()->where('type', 'email')->count())->toBe(2);
});

it('renders a conditional editor rule with a real invoice and keeps private values out of the editor', function () {
    $registry = app(Registry::class);
    foreach (app(Emails::class)->all() as $email) {
        $definition = $registry->get('commerce.'.$email->key);
        expect($definition->providersOnly)->toBeTrue()
            ->and(array_keys($definition->types))->not->toContain('url', 'email', 'token', 'code', 'note', 'tracking', 'unsubscribe_url');
    }
    $key = 'commerce.order_received';
    $rule = $registry->get($key)->defaults();
    $this->store->save('system:'.$key, [...$rule, 'enabled' => false]);
    $rule['conditions'] = [['field' => 'total_minor', 'op' => '>=', 'value' => 100000], ['field' => 'paid', 'op' => '=', 'value' => false]];
    $rule['messages']['id']['subject'] = 'Pesanan {number} kami terima';
    $rule['messages']['id']['body'] = '<p><strong>Terima kasih</strong>, {name}!</p>';
    $rule['files'] = ['invoice'];
    expect(fn () => $this->store->save(null, [...$rule, 'addresses' => ['wrong@example.org']]))->toThrow(InvalidArgumentException::class);
    $this->store->save(null, $rule);
    $send = fn (string $id) => app(Notifier::class)->send('order_received', $this->order, ['occurrence_id' => $id]);
    expect($send('first'))->toBe(1)->and($send('first'))->toBe(0);
    $this->order->total = 99;
    expect($send('small'))->toBe(0);
    $message = $this->transport->messages()->sole()->getOriginalMessage();
    expect($message->getSubject())->toBe('Pesanan ORD-001 kami terima')
        ->and($message->getHtmlBody())->toContain('Terima kasih', 'Ayu')->not->toContain('href="https://evil.test', '&lt;strong')
        ->and($message->getAttachments())->toHaveCount(1);
});

it('restores the tenant and skips stale addresses without replaying a claimed delivery', function () {
    Queue::fake();
    $context = new class extends Context
    {
        public string $current = 'shop-a';

        public function tenant(): string
        {
            return $this->current;
        }
    };
    app()->instance(Context::class, $context);
    app(Notifier::class)->send('payment_link', $this->order);
    $job = Queue::pushed(Deliver::class)->sole();
    $context->current = 'shop-b';
    expect(fn () => $job->handle($context))->toThrow(RuntimeException::class)
        ->and(app(Store::class)->table('sn_deliveries')->count())->toBe(0);
    $context->current = 'shop-a';
    $this->order->update(['email' => 'new@example.org']);
    $job->handle($context);
    $job->handle($context);
    expect($this->transport->messages())->toBeEmpty()
        ->and(app(Store::class)->table('sn_deliveries')->value('status'))->toBe('skipped');
});

it('checks a promotional opt-out again before sending and honours the direct address only once', function () {
    app(ToggleFeature::class)->handle('loyalty', true);
    $customer = Customer::query()->create(['email' => 'rina@example.org', 'accepts_marketing' => true]);
    $notifier = app(Notifier::class);
    $context = ['occurrence_id' => 'one', 'product' => 'Cangkir'];
    app(ToggleFeature::class)->handle('stock_alerts', true);
    expect($notifier->sendTo('back_in_stock', 'Rina@example.org', 'id', context: $context))->toBe(1)
        ->and($notifier->sendTo('back_in_stock', 'rina@example.org', 'id', context: $context))->toBe(0);
    Queue::fake();
    expect($notifier->send('points_expiring', $customer, ['points' => 10, 'unsubscribe_url' => 'https://example.org/private']))->toBe(1);
    $customer->update(['accepts_marketing' => false]);
    Queue::pushed(Deliver::class)->sole()->handle(app(Context::class));
    expect($this->transport->messages())->toHaveCount(1)
        ->and($this->store->table('sn_deliveries')->where('status', 'skipped')->count())->toBe(1);
});

it('offers the registered Commerce providers in the panel and refuses address overrides even for administrators', function () {
    actingAsSuperAdmin();
    $response = $this->get('/admin/email-notifications')->assertOk();
    // Builder up to Notifications 0.1.1, Index from 0.1.2.
    expect($response->inertiaPage()['component'])->toBeIn(['Notifications/Builder', 'Notifications/Index']);
    $response->assertInertia(fn ($page) => $page
        ->where('events', fn ($events) => $events['commerce.order_received']['recipients'] === ['customer']
            && $events['commerce.staff_new_order']['attachments'] === ['packing_slip']
            && $events['commerce.downloads_ready']['providersOnly']));
    $rule = app(Registry::class)->get('commerce.gift_card_received')->defaults();
    $rule['addresses'] = ['outside@example.org'];
    $this->postJson('/admin/email-notifications', ['action' => 'save', 'rule' => $rule])->assertUnprocessable();
});
