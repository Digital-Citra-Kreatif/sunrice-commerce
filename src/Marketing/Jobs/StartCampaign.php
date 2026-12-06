<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Marketing\Jobs;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Sunrice\Cms\Support\Locales;
use Sunrice\Commerce\Marketing\Audience;
use Sunrice\Commerce\Marketing\Dispatcher;
use Sunrice\Commerce\Marketing\LateSend;
use Sunrice\Commerce\Marketing\MissedCampaigns;
use Sunrice\Commerce\Marketing\Models\Campaign;
use Sunrice\Commerce\Marketing\Recipient;

/**
 * Finds a campaign's audience when it starts sending and queues an email for each. A queue worker
 * that was down picks this up late: more than the grace period after the send moment (LateSend),
 * before anyone was queued, the campaign is marked missed instead of sent.
 */
class StartCampaign implements ShouldBeUnique, ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable;

    public function __construct(public int $campaignId) {}

    public function uniqueId(): string
    {
        return (string) $this->campaignId;
    }

    public function handle(Audience $audience, Dispatcher $dispatcher): void
    {
        $campaign = Campaign::query()->find($this->campaignId);
        if ($campaign === null || $campaign->status !== 'sending') {
            return;
        }
        if (LateSend::tooLate($campaign->scheduled_at) && ! $campaign->sends()->exists()) {
            app(MissedCampaigns::class)->miss($campaign, 'sending');

            return;
        }
        $recipients = (function () use ($audience, $campaign) {
            foreach ($audience->query($campaign->audience)->lazyById(500, 'commerce_customers.id', 'id') as $customer) {
                yield new Recipient($customer, $customer->email, (string) ($customer->locale ?? Locales::default()));
            }
        })();
        $dispatcher->queue($campaign, $recipients);

        // Nobody to send to: done at once.
        if (! $campaign->sends()->whereIn('status', ['queued', 'sending'])->exists()) {
            Campaign::query()->whereKey($campaign->id)->where('status', 'sending')->update(['status' => 'sent', 'finished_at' => now()]);
        }
    }
}
