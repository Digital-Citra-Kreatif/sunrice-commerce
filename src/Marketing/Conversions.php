<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Marketing;

use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Marketing\Models\Campaign;
use Sunrice\Commerce\Marketing\Models\CampaignSend;
use Sunrice\Commerce\Orders\Models\Order;

/**
 * An order placed within commerce.marketing.attribution_days (7) of
 * clicking a marketing email is that email's conversion (the latest click
 * wins, once per email): the recipient row keeps the order, the campaign
 * or automation counts its orders and revenue for its results.
 */
final class Conversions
{
    public function record(Order $order): void
    {
        if ($order->type !== 'order' || ($order->customer_id === null && $order->email === null)) {
            return;
        }
        $days = max(0, (int) config('commerce.marketing.attribution_days', 7));
        if ($days === 0) {
            return;
        }
        $at = $order->placed_at ?? $order->created_at ?? now();
        $send = CampaignSend::query()->where('status', 'sent')->whereNull('converted_at')->whereNotNull('clicked_at')
            ->where('clicked_at', '>=', $at->copy()->subDays($days))->where('clicked_at', '<=', $at)
            ->where(fn ($q) => $q->when($order->customer_id !== null, fn ($w) => $w->where('customer_id', $order->customer_id))
                ->when($order->email !== null, fn ($w) => $w->orWhere('email', mb_strtolower((string) $order->email))))
            ->latest('clicked_at')->first();
        if ($send === null) {
            return;
        }
        // Claimed once: a retried event never counts twice.
        if (CampaignSend::query()->whereKey($send->id)->whereNull('converted_at')->update(['converted_at' => now(), 'order_id' => $order->id]) === 1) {
            Campaign::query()->whereKey($send->campaign_id)->update([
                'converted_count' => DB::raw('converted_count + 1'),
                'revenue' => DB::raw('revenue + '.(int) $order->total),
            ]);
        }
    }
}
