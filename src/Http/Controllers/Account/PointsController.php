<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Account;

use Carbon\CarbonImmutable;
use Illuminate\Contracts\View\View;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Sunrice\Commerce\Customers\CurrentCustomer;
use Sunrice\Commerce\Loyalty\Bonuses;
use Sunrice\Commerce\Loyalty\EarnRules;
use Sunrice\Commerce\Loyalty\GiftCards;
use Sunrice\Commerce\Loyalty\Models\LoyaltyRule;
use Sunrice\Commerce\Loyalty\Models\LoyaltyTransaction;
use Sunrice\Commerce\Loyalty\Redemption;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Storefront\ErrorPages;
use Sunrice\Commerce\Storefront\StorefrontRoutes;
use Sunrice\Commerce\Support\MoneyFormatter;
use Sunrice\Commerce\Support\StoreTime;
use Sunrice\Commerce\Support\ValidationMessages;

/** My Account → Points: the balance, what expires soon, how points are earned and spent, the history and redeeming a gift card. */
class PointsController
{
    /** Points expiring within this many days (or the reminder's, when longer) are listed as expiring soon. */
    public const EXPIRING_DAYS = 30;

    /** History rows shown at first; each "Show more" adds as many (`?history=N`, up to HISTORY_MAX). */
    public const HISTORY_PAGE = 10;

    public const HISTORY_MAX = 500;

    /**
     * A gift card code becomes points (GiftCards::redeem). The answer, good or bad, is shown in the gift
     * card's own box (`#gift-card`): the success as `commerce.gift_card`, a refusal under the field.
     */
    public function redeem(Request $request, GiftCards $cards, MoneyFormatter $money): RedirectResponse
    {
        $back = StorefrontRoutes::url('commerce.account.points').'#gift-card';
        $customer = app(CurrentCustomer::class)->get();
        try {
            $data = $request->validate(['code' => ['required', 'string', 'max:40']], ValidationMessages::all());
            abort_if($customer === null, 403);
            $card = $cards->redeem($customer, $data['code']);
        } catch (ValidationException $e) {
            return redirect($back)->withErrors($e->errors())->withInput($request->only('code'));
        }

        return redirect($back)
            ->with('commerce.gift_card', __('commerce::account.points.gift_card.redeemed', ['points' => number_format($card->value, 0, ',', '.'), 'value' => $money->format($card->value)]));
    }

    public function index(Request $request, AccountController $account, StoreSettings $settings, EarnRules $rules, Redemption $redemption, Bonuses $bonuses): View
    {
        $customer = app(CurrentCustomer::class)->get();
        // The newest rows; "Show more" asks for the next HISTORY_PAGE on top (one extra row tells if there are more).
        $shown = min(self::HISTORY_MAX, max(self::HISTORY_PAGE, (int) ceil(max(0, (int) $request->query('history', 0)) / self::HISTORY_PAGE) * self::HISTORY_PAGE));
        $rows = $customer === null ? collect() : LoyaltyTransaction::query()->with('order')->where('customer_id', $customer->id)->latest('id')->limit($shown + 1)->get();
        $history = $rows->take($shown)->values();
        $more = $rows->count() > $shown && $shown < self::HISTORY_MAX
            ? StorefrontRoutes::url('commerce.account.points').'?history='.($shown + self::HISTORY_PAGE).'#points-row-'.($shown + 1) : null;
        $days = max(self::EXPIRING_DAYS, (int) $settings->get('loyalty.expiry_reminder_days', 14));
        $soon = $customer === null ? collect() : LoyaltyTransaction::query()->where('customer_id', $customer->id)->where('remaining', '>', 0)
            ->whereNotNull('expires_at')->where('expires_at', '<=', now()->addDays($days))->orderBy('expires_at')->get(['id', 'remaining', 'expires_at']);
        $user = $customer?->user();
        $roles = $user !== null && method_exists($user, 'getRoleNames') ? $user->getRoleNames()->all() : [];
        $now = CarbonImmutable::now();
        // Rules running now or starting within a month, for this customer's roles.
        $earning = $rules->all()->filter(fn (LoyaltyRule $r) => $r->forRoles($roles) && ($r->ends_at === null || $r->ends_at > $now)
            && ($r->starts_at === null || $r->starts_at <= $now->addDays(30)) && ($r->type === 'multiplier' || $r->percent > 0))->values();

        return $account->page('points', __('commerce::account.points.title'), [
            'balance' => (int) ($customer->loyalty_points ?? 0),
            'history' => $history,
            'historyMore' => $more,
            'shopUrl' => ErrorPages::shopUrl(),
            // The next lot to expire (kept for themes that show only that), and every lot expiring soon, by day.
            'expiring' => $soon->first(),
            'expiringSoon' => $soon->groupBy(fn (LoyaltyTransaction $l) => StoreTime::local($l->expires_at)?->toDateString())
                ->map(fn ($lots) => ['points' => (int) $lots->sum('remaining'), 'date' => $lots->first()->expires_at])->values(),
            'expiringDays' => $days,
            'expires' => (int) $settings->get('loyalty.expiry_days', 0) > 0,
            'percent' => $rules->defaultRate() / 100,
            'restricted' => (array) $settings->get('loyalty.include', []) !== [],
            'rules' => $earning,
            'bonuses' => ['signup' => $bonuses->amount('signup'), 'first_order' => $bonuses->amount('first_order'), 'review' => $bonuses->amount('review'),
                'review_verified' => (bool) $settings->get('loyalty.bonus_review_verified', true)],
            'spending' => $redemption->rules(),
            'max' => (int) $settings->get('loyalty.max_points', 0),
            'min' => (int) $settings->get('loyalty.min_subtotal', 0),
        ]);
    }
}
