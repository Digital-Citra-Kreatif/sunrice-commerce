<?php

declare(strict_types=1);

use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Queue;
use Sunrice\Commerce\Admin\Dashboard\DashboardCards;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Marketing\Actions\LaunchCampaign;
use Sunrice\Commerce\Marketing\Jobs\StartCampaign;
use Sunrice\Commerce\Marketing\LateSend;
use Sunrice\Commerce\Marketing\MarketingMail;
use Sunrice\Commerce\Marketing\Models\Campaign;
use Sunrice\Commerce\Notifications\StoreEmail;
use Sunrice\Commerce\Promotions\Actions\SendFlashSaleReminders;
use Sunrice\Commerce\Promotions\FlashSales\FlashSale;
use Sunrice\Commerce\Promotions\FlashSales\FlashSaleReminder;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Notifications\Context;
use Sunrice\Notifications\Deliver;

use function Pest\Laravel\get;
use function Pest\Laravel\post;

/*
 * 0.6.69: a scheduled campaign reached late after a scheduler/queue outage is sent when at most
 * commerce.marketing.late_grace_minutes (60) late, else marked missed, not sent, and staff are told.
 */

beforeEach(function () {
    app(ScaffoldStore::class)->handle();
    app(ToggleFeature::class)->handle('marketing', true);
    app(StoreSettings::class)->saveSection('emails', ['staff_campaign_missed' => ['addresses' => 'staff@shop.test', 'roles' => []]]);
    Mail::fake();
    $this->travelTo(now()->setTime(12, 0, 0));
    Customer::query()->create(['email' => 'ana@example.com', 'name' => 'Ana', 'accepts_marketing' => true, 'marketing_consent_at' => now()]);
});

function lateCampaign(int $minutesAgo): Campaign
{
    $campaign = Campaign::query()->create([
        'type' => 'campaign', 'name' => 'Payday', 'status' => 'draft', 'audience' => ['match' => 'all', 'rules' => []],
        'content' => ['id' => ['subject' => 'Halo', 'preheader' => '', 'body' => '<p>Promo</p>', 'button_label' => '', 'button_url' => '']],
    ]);
    app(LaunchCampaign::class)->handle($campaign, now()->addMinute());
    // The scheduler was down: it is due $minutesAgo minutes before now.
    test()->travel($minutesAgo + 1)->minutes();

    return $campaign->fresh();
}

it('still sends a campaign the scheduler reaches 59 minutes late', function () {
    Notification::fake();
    $campaign = lateCampaign(59);

    $this->artisan('commerce:tick')->assertSuccessful();
    $this->artisan('commerce:tick')->assertSuccessful();

    expect($campaign->fresh())->status->toBe('sent')->sent_count->toBe(1)->missed_at->toBeNull();
    Mail::assertSent(MarketingMail::class, 1);
    Notification::assertNothingSent();
});

it('marks a campaign reached 61 minutes late as missed, once, tells staff and lists it', function () {
    Notification::fake();
    $campaign = lateCampaign(61);
    $due = $campaign->scheduled_at;

    // The scheduler catching up runs twice: one mark, one email to staff, nothing to customers.
    $this->artisan('commerce:tick')->assertSuccessful();
    $this->artisan('commerce:tick')->assertSuccessful();

    $campaign->refresh();
    expect($campaign)->status->toBe('missed')->sent_count->toBe(0)->started_at->toBeNull()
        ->and($campaign->scheduled_at->equalTo($due))->toBeTrue()
        ->and($campaign->missed_at)->not->toBeNull()
        ->and($campaign->sends()->count())->toBe(0);
    Mail::assertNothingSent();
    Notification::assertSentOnDemandTimes(StoreEmail::class, 1);
    Notification::assertSentOnDemand(StoreEmail::class, function (StoreEmail $n, array $channels, AnonymousNotifiable $notifiable) use ($campaign) {
        $mail = $n->toMail($notifiable);

        return $n->key === 'staff_campaign_missed' && $notifiable->routes['mail'] === 'staff@shop.test'
            && $mail->subject === 'Kampanye tidak terkirim: Payday'
            && $mail->viewData['action']['url'] === route('sunrice.admin.commerce.marketing.edit', $campaign);
    });

    // The admin: the dashboard's to-do, the list (when it was due, not sent), the editor's notice.
    $user = actingAsUserWith(['commerce.marketing.manage', 'commerce.dashboard.view']);
    $todo = collect(app(DashboardCards::class)->todo($user))->firstWhere('key', 'missed_campaigns');
    expect($todo)->count->toBe(1)->href->toBe('commerce/marketing/campaigns?filters[status]=missed');
    get('/admin/commerce/marketing/campaigns?filters[status]=missed')->assertOk()
        ->assertInertia(fn ($page) => $page->where('rows.data.0.status', 'Missed')
            ->where('rows.data.0.when', fn ($when) => str_starts_with((string) $when, 'Due ') && str_ends_with((string) $when, 'not sent'))
            ->where('rows.data.0.href', "commerce/marketing/{$campaign->id}/edit"));
    get("/admin/commerce/marketing/{$campaign->id}/edit")->assertOk()
        ->assertInertia(fn ($page) => $page->where('campaign.status', 'missed')->where('campaign.grace_minutes', 60)->whereNot('campaign.scheduled_at', null));
    get("/admin/commerce/marketing/{$campaign->id}")->assertOk()->assertInertia(fn ($page) => $page->where('campaign.status', 'missed'));
});

it('sends a missed campaign when staff press Send now', function () {
    $campaign = lateCampaign(120);
    $this->artisan('commerce:tick');
    expect($campaign->fresh()->status)->toBe('missed');

    actingAsUserWith(['commerce.marketing.manage']);
    post("/admin/commerce/marketing/{$campaign->id}/send")->assertRedirect("/admin/commerce/marketing/{$campaign->id}");
    post("/admin/commerce/marketing/{$campaign->id}/send")->assertSessionHasErrors('campaign');

    expect($campaign->fresh())->status->toBe('sent')->sent_count->toBe(1)->missed_at->toBeNull();
    Mail::assertSent(MarketingMail::class, 1);
});

it('reschedules a missed campaign, and sends it when it is due', function () {
    $campaign = lateCampaign(120);
    $this->artisan('commerce:tick');

    actingAsUserWith(['commerce.marketing.manage']);
    post("/admin/commerce/marketing/{$campaign->id}/send", ['at' => now()->addMinutes(30)->toIso8601String()])->assertRedirect();
    expect($campaign->fresh())->status->toBe('scheduled')->missed_at->toBeNull();

    $this->travel(31)->minutes();
    $this->artisan('commerce:tick');
    expect($campaign->fresh()->status)->toBe('sent');
    Mail::assertSent(MarketingMail::class, 1);

    // Back to draft is offered too.
    $other = lateCampaign(120);
    $this->artisan('commerce:tick');
    post("/admin/commerce/marketing/{$other->id}/unschedule")->assertRedirect();
    expect($other->fresh())->status->toBe('draft')->scheduled_at->toBeNull();
});

it('marks a campaign missed when the queue worker reaches it too late, but not when it is on time', function () {
    Notification::fake();
    Queue::fake();
    $late = lateCampaign(0);
    $this->artisan('commerce:tick');
    expect($late->fresh()->status)->toBe('sending');
    Queue::assertPushed(StartCampaign::class, 1);

    // The worker was down for 61 minutes.
    $this->travel(61)->minutes();
    app()->call([new StartCampaign($late->id), 'handle']);
    app()->call([new StartCampaign($late->id), 'handle']);
    expect($late->fresh())->status->toBe('missed')->recipients_count->toBe(0);
    // The staff notice now runs inside the shared queue job, which Queue::fake() holds.
    Queue::pushed(Deliver::class)->sole()->handle(app(Context::class));
    Notification::assertSentOnDemandTimes(StoreEmail::class, 1);

    $onTime = lateCampaign(0);
    $this->artisan('commerce:tick');
    $this->travel(59)->minutes();
    app()->call([new StartCampaign($onTime->id), 'handle']);
    expect($onTime->fresh())->status->toBe('sending')->recipients_count->toBe(1);
});

it('follows the grace period setting: 0 only on time, null always', function () {
    expect(LateSend::tooLate(now()->subMinutes(61)))->toBeTrue()
        ->and(LateSend::tooLate(now()->subMinutes(59)))->toBeFalse();

    config(['commerce.marketing.late_grace_minutes' => 0]);
    expect(LateSend::tooLate(now()->subSeconds(90)))->toBeFalse()
        ->and(LateSend::tooLate(now()->subMinutes(3)))->toBeTrue();

    config(['commerce.marketing.late_grace_minutes' => null]);
    expect(LateSend::tooLate(now()->subDays(3)))->toBeFalse();
    $campaign = lateCampaign(600);
    $this->artisan('commerce:tick');
    expect($campaign->fresh()->status)->toBe('sent');
});

it('does not send a "sale starts now" reminder once the sale has ended, but does while it runs', function () {
    Notification::fake();
    $sale = FlashSale::query()->create(['name' => 'Payday', 'slug' => 'payday', 'active' => true, 'starts_at' => now()->addMinute(), 'ends_at' => now()->addHours(2)]);
    FlashSaleReminder::query()->create(['flash_sale_id' => $sale->id, 'email' => 'rina@example.com', 'locale' => 'id']);
    $this->travel(2)->minutes();

    // Claimed and handed to the queue while the sale runs…
    expect(app(SendFlashSaleReminders::class)->handle())->toBe(1);
    $email = null;
    Notification::assertSentOnDemand(StoreEmail::class, function (StoreEmail $n) use (&$email) {
        $email = $n;

        return $n->key === 'flash_sale_reminder';
    });
    $to = new AnonymousNotifiable;
    expect($email->shouldSend($to, 'mail'))->toBeTrue();

    // …a worker that comes back after the sale ended drops it; one switched off meanwhile too.
    $this->travel(3)->hours();
    expect($email->shouldSend($to, 'mail'))->toBeFalse();
    $this->travel(-3)->hours();
    $sale->update(['active' => false]);
    expect($email->shouldSend($to, 'mail'))->toBeFalse();

    // A reminder never claimed before the end is never sent.
    $sale->update(['active' => true]);
    FlashSaleReminder::query()->create(['flash_sale_id' => $sale->id, 'email' => 'budi@example.com', 'locale' => 'id']);
    $this->travel(3)->hours();
    expect(app(SendFlashSaleReminders::class)->handle())->toBe(0);
});

it('drops any store email whose moment passed while the queue was down (send_before)', function () {
    $email = new StoreEmail('points_expiring', context: ['send_before' => now()->addHour()->toIso8601String()]);
    $to = new AnonymousNotifiable;
    expect($email->shouldSend($to, 'mail'))->toBeTrue();
    $this->travel(61)->minutes();
    expect($email->shouldSend($to, 'mail'))->toBeFalse()
        ->and((new StoreEmail('order_shipped'))->shouldSend($to, 'mail'))->toBeTrue();
});
