<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Marketing\Actions;

use Carbon\CarbonInterface;
use Illuminate\Validation\ValidationException;
use Sunrice\Commerce\Marketing\Audience;
use Sunrice\Commerce\Marketing\Jobs\StartCampaign;
use Sunrice\Commerce\Marketing\LateSend;
use Sunrice\Commerce\Marketing\MissedCampaigns;
use Sunrice\Commerce\Marketing\Models\Campaign;

/**
 * Sends a campaign now, or schedules it (commerce:tick starts it when due); or takes it back to draft.
 * A scheduled campaign the scheduler reaches more than commerce.marketing.late_grace_minutes late is
 * marked missed instead of sent (MissedCampaigns); staff can then send it now or schedule it again.
 */
class LaunchCampaign
{
    /** @throws ValidationException */
    public function handle(Campaign $campaign, ?CarbonInterface $at = null): Campaign
    {
        if ($campaign->isAutomation() || ! in_array($campaign->status, Campaign::LAUNCHABLE, true)) {
            throw ValidationException::withMessages(['campaign' => __('Only a draft or scheduled campaign can be sent.')]);
        }
        if (app(Audience::class)->count($campaign->audience) === 0) {
            throw ValidationException::withMessages(['campaign' => __('Nobody matches the audience yet. Only customers who accept marketing can be emailed.')]);
        }
        if ($at !== null && $at->isFuture()) {
            Campaign::query()->whereKey($campaign->id)->whereIn('status', Campaign::LAUNCHABLE)
                ->update(['status' => 'scheduled', 'scheduled_at' => $at, 'missed_at' => null]);
            $campaign->refresh();

            return $campaign;
        }
        $this->start($campaign, now: true);

        return $campaign;
    }

    /**
     * Start sending: now (staff pressed Send now: $now), or because a scheduled campaign is due. A due one
     * more than the grace period late is marked missed instead, once (a conditional update), and staff are told.
     */
    public function start(Campaign $campaign, bool $now = false): void
    {
        if (! $now && $campaign->status === 'scheduled' && LateSend::tooLate($campaign->scheduled_at)) {
            app(MissedCampaigns::class)->miss($campaign, 'scheduled');

            return;
        }
        $started = Campaign::query()->whereKey($campaign->id)->whereIn('status', $now ? Campaign::LAUNCHABLE : ['scheduled'])
            ->update(['status' => 'sending', 'started_at' => now(), 'missed_at' => null,
                // Sent now: this is its send moment (StartCampaign measures lateness from it).
                'scheduled_at' => $now ? now() : ($campaign->scheduled_at ?? now())]);
        if ($started === 1) {
            StartCampaign::dispatch($campaign->id)->onQueue(config('commerce.marketing.queue'));
        }
        $campaign->refresh();
    }

    public function unschedule(Campaign $campaign): void
    {
        Campaign::query()->whereKey($campaign->id)->whereIn('status', ['scheduled', 'missed'])->update(['status' => 'draft', 'scheduled_at' => null, 'missed_at' => null]);
    }

    /** Stop a campaign that is sending: emails not yet sent are skipped. */
    public function cancel(Campaign $campaign): void
    {
        Campaign::query()->whereKey($campaign->id)->where('status', 'sending')->update(['status' => 'cancelled', 'finished_at' => now()]);
        $campaign->sends()->where('status', 'queued')->update(['status' => 'skipped', 'error' => 'Cancelled']);
    }
}
