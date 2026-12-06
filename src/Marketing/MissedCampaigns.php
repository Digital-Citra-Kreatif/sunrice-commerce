<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Marketing;

use Sunrice\Commerce\Marketing\Models\Campaign;
use Sunrice\Commerce\Notifications\Notifier;
use Sunrice\Commerce\Support\ActivityRecorder;
use Sunrice\Commerce\Support\StoreTime;
use Throwable;

/**
 * A scheduled campaign reached too late (LateSend) is marked missed instead of sent: once (a
 * conditional update, so a scheduler or worker running twice doesn't repeat it), noted in the
 * activity log and emailed to staff (staff_campaign_missed, Settings → Emails). The dashboard's
 * "Campaigns not sent" to-do lists them until staff send, reschedule or delete them.
 */
class MissedCampaigns
{
    /** @param  string  $from  the status it is missed from: scheduled (the tick) or sending (StartCampaign, before anyone was queued) */
    public function miss(Campaign $campaign, string $from): bool
    {
        $marked = Campaign::query()->whereKey($campaign->id)->where('status', $from)
            ->when($from === 'sending', fn ($q) => $q->whereDoesntHave('sends'))
            ->update(['status' => 'missed', 'missed_at' => now(), 'started_at' => null]);
        if ($marked !== 1) {
            return false;
        }
        $campaign->refresh();
        try {
            app(ActivityRecorder::class)->record('missed', 'Campaign: '.$campaign->name, [
                'due' => $campaign->scheduled_at?->toIso8601String(),
            ], 'marketing');
            app(Notifier::class)->send('staff_campaign_missed', null, [
                'campaign' => $campaign->name,
                'due' => StoreTime::format($campaign->scheduled_at),
                'url' => route('sunrice.admin.commerce.marketing.edit', $campaign),
            ]);
        } catch (Throwable $e) {
            // The campaign stays missed (and on the dashboard) even when the email can't go out.
            report($e);
        }

        return true;
    }
}
