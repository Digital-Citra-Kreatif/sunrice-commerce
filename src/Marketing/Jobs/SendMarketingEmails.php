<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Marketing\Jobs;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\Mail;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Features\Features;
use Sunrice\Commerce\Marketing\Automations\ChecksStillDue;
use Sunrice\Commerce\Marketing\Automations\Triggers;
use Sunrice\Commerce\Marketing\Consent;
use Sunrice\Commerce\Marketing\MarketingMail;
use Sunrice\Commerce\Marketing\MessageBuilder;
use Sunrice\Commerce\Marketing\Models\Campaign;
use Sunrice\Commerce\Marketing\Models\CampaignSend;
use Sunrice\Commerce\Marketing\ProductBlock;
use Sunrice\Commerce\Marketing\SendingRules;
use Throwable;

/**
 * Sends a batch of a marketing email's queued rows. Each row is claimed
 * before it is sent, so a retried job never sends twice; consent is
 * checked again at sending (someone may have unsubscribed meanwhile).
 */
class SendMarketingEmails implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable;

    public int $tries = 3;

    /** @param  array<int, int>  $sendIds */
    public function __construct(public int $campaignId, public array $sendIds) {}

    public function handle(MessageBuilder $builder): void
    {
        // Product names and links are cached per job only: a long-running worker never shows stale ones.
        ProductBlock::flush();
        $campaign = Campaign::query()->find($this->campaignId);
        if ($campaign === null || ! app(Features::class)->active('marketing') || in_array($campaign->status, ['cancelled', 'paused'], true)) {
            // Left queued: a paused automation's emails go when it is resumed.
            if ($campaign !== null && $campaign->status === 'cancelled') {
                CampaignSend::query()->where('campaign_id', $campaign->id)->whereIn('id', $this->sendIds)->where('status', 'queued')->update(['status' => 'skipped', 'error' => 'Cancelled']);
            }

            return;
        }
        // Quiet hours (automations): nothing is claimed; a queue sends them when the hours end
        // (a sync queue can't wait: RunAutomations picks the rows up again in the morning).
        if (($until = SendingRules::waitUntil($campaign)) !== null) {
            if ($this->job !== null && $this->job->getConnectionName() !== 'sync') {
                self::dispatch($this->campaignId, $this->sendIds)->onQueue(config('commerce.marketing.queue'))->delay($until);
            }

            return;
        }
        $trigger = $campaign->isAutomation() ? app(Triggers::class)->get($campaign->trigger) : null;
        $mailer = config('commerce.marketing.mailer');
        $previous = App::getLocale();
        try {
            // Dispatcher bounds the batch. Only read the queued envelopes together,
            // never the consent or frequency cap that may change between recipients.
            $queued = CampaignSend::query()->where('campaign_id', $campaign->id)
                ->whereIn('id', $this->sendIds)->where('status', 'queued')->get()->keyBy('id');
            foreach ($this->sendIds as $id) {
                $send = $queued->get($id);
                if ($send === null) {
                    continue;
                }
                // The claim still decides ownership, even on a retry or overlapping batch.
                $claimed = CampaignSend::query()->whereKey($id)->where('campaign_id', $campaign->id)
                    ->where('token', $send->token)->where('email', $send->email)->where('customer_id', $send->customer_id)
                    ->where('status', 'queued')->update(['status' => 'sending']);
                if ($claimed !== 1) {
                    continue;
                }
                $send->setAttribute('status', 'sending')->syncOriginalAttribute('status');
                $context = (array) $send->context;
                $customer = $send->customer_id === null ? null : $send->customer()->first();
                $customer ??= Customer::query()->where('email', $send->email)->first();
                if (! Consent::allows($customer, (bool) ($context['ticked'] ?? false))) {
                    $send->forceFill(['status' => 'skipped', 'error' => 'No longer accepts marketing'])->save();

                    continue;
                }
                // The reason went away (the cart was ordered, they ordered again…): an automation stops there.
                if ($trigger instanceof ChecksStillDue && ! $trigger->stillDue($customer, (string) $send->dedupe_key, $context)) {
                    $send->forceFill(['status' => 'skipped', 'error' => 'No longer due'])->save();

                    continue;
                }
                if (SendingRules::capReached($campaign, $send->email)) {
                    $send->forceFill(['status' => 'skipped', 'error' => 'Frequency cap'])->save();

                    continue;
                }
                try {
                    App::setLocale((string) $send->locale);
                    $message = $builder->build($campaign, $customer, $send->email, (string) $send->locale, $send->token, $context);
                    Mail::mailer(is_string($mailer) && $mailer !== '' ? $mailer : null)
                        ->to($send->email)->send(new MarketingMail($message['subject'], $message['html'], $message['text'], $message['unsubscribe_url']));
                    $send->forceFill(['status' => 'sent', 'sent_at' => now(), 'error' => null])->save();
                    Campaign::query()->whereKey($campaign->id)->increment('sent_count');
                } catch (Throwable $e) {
                    report($e);
                    $send->forceFill(['status' => 'failed', 'error' => mb_substr($e->getMessage(), 0, 250)])->save();
                    Campaign::query()->whereKey($campaign->id)->increment('failed_count');
                }
            }
        } finally {
            App::setLocale($previous);
        }

        // The last batch of a campaign closes it.
        if ($campaign->type === Campaign::CAMPAIGN && $campaign->status === 'sending'
            && ! CampaignSend::query()->where('campaign_id', $campaign->id)->whereIn('status', ['queued', 'sending'])->exists()) {
            Campaign::query()->whereKey($campaign->id)->where('status', 'sending')->update(['status' => 'sent', 'finished_at' => now()]);
        }
    }
}
