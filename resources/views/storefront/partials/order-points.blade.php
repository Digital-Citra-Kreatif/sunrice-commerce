{{--
    The order pages' Loyalty points card (0.6.141; pattern `order-points`, `commerce.storefront.order_points`): "You earned
    858 points from this transaction" once the order is completed, "You'll earn … once the order is completed" before,
    with what they are worth; the first order bonus; the points the order was paid with; points given back or taken back
    after a refund; to the signed-in customer their balance and a link to My Account → Points. Nothing when the order has nothing to say
    (Loyalty\OrderPoints::for() is null). $order; optional $points (that array). Restyle with .commerce-order-points*.
--}}
@if (\Sunrice\Commerce\Storefront\Patterns::enabled('order-points'))
    @php($points ??= app(\Sunrice\Commerce\Loyalty\OrderPoints::class)->for($order))
    @if ($points !== null)
        @php($n = fn (int $value): string => \Sunrice\Commerce\Loyalty\OrderPoints::number($value))
        <section class="commerce-order__card commerce-order-points commerce-order-points--{{ $points['state'] }}" data-commerce-order-points aria-labelledby="commerce-order-points-title">
            <h2 id="commerce-order-points-title">{{ __('commerce::storefront.points.order_title') }}</h2>
            @if ($points['state'] !== 'none')
                <p class="commerce-order-points__earn">
                    <span class="commerce-points-earn__icon" aria-hidden="true"></span>
                    <span>{!! str_replace(':points', '<strong>'.e($n($points['earn'])).'</strong>', e(__('commerce::storefront.points.order_'.$points['state']))) !!}</span>
                </p>
                <p class="commerce-order-points__worth commerce-muted">{{ __('commerce::storefront.points.order_worth', ['value' => $points['earn_value']]) }}</p>
            @endif
            @if ($points['bonus'] > 0)
                <p class="commerce-order-points__bonus">{{ __('commerce::storefront.points.order_bonus', ['points' => $n($points['bonus'])]) }}</p>
            @endif
            @if ($points['used'] > 0)
                <p class="commerce-order-points__used">{{ __('commerce::storefront.points.order_used', ['points' => $n($points['used']), 'value' => $points['used_value']]) }}</p>
            @endif
            @if ($points['returned'] > 0)
                <p class="commerce-order-points__returned commerce-muted">{{ __('commerce::storefront.points.order_returned', ['points' => $n($points['returned'])]) }}</p>
            @endif
            @if ($points['revoked'] > 0)
                <p class="commerce-order-points__revoked commerce-muted">{{ __('commerce::storefront.points.order_revoked', ['points' => $n($points['revoked'])]) }}</p>
            @endif
            {{-- The balance only to the customer signed in (the order page also opens from its emailed link). --}}
            @if ($points['balance'] !== null && commerce_customer() !== null && (string) commerce_customer()->getAuthIdentifier() === (string) $order->customer?->user_id)
                <p class="commerce-order-points__balance">
                    <span>{{ __('commerce::storefront.points.order_balance', ['points' => $n($points['balance'])]) }}</span>
                    @if (commerce_feature('accounts') && \Illuminate\Support\Facades\Route::has('commerce.account.points'))
                        <a class="commerce-link commerce-link--action" href="{{ commerce_url('commerce.account.points') }}">{{ __('commerce::storefront.points.order_link') }}</a>
                    @endif
                </p>
            @endif
        </section>
    @endif
@endif
