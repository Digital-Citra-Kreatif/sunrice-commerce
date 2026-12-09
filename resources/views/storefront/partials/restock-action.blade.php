{{--
    0.6.129: "Notify me when it's back" under a sold-out cart notice (CartView::removedLineNotices()['action'],
    StockAlerts\CartRestock). $action: mode subscribe (a signed-in shopper: one click, a POST that works without
    JavaScript; commerce.js sends it in place and [data-commerce-stock-alert-done] confirms), subscribed (already
    asked) or link (a guest: the product page's form with the variant chosen). $named: several notices, so the
    link says which product.
--}}
@php($named = (bool) ($named ?? false))
@php($label = $named ? __('commerce::storefront.stock_alert.notify_named', ['product' => $action['title'] ?? '']) : __('commerce::storefront.stock_alert.notify'))
@if ($action['mode'] === 'subscribe')
    <form class="commerce-line-notice__action" method="POST" action="{{ commerce_url('commerce.stock-alerts.store') }}" data-commerce-stock-alert>
        @csrf <x-honeypot />
        <input type="hidden" name="variant" value="{{ $action['variant'] }}">
        <input type="hidden" name="compact" value="1">
        <button type="submit" class="commerce-line-notice__link">{{ $label }}</button>
        <span class="commerce-line-notice__done" data-commerce-stock-alert-done role="status" hidden></span>
    </form>
@elseif ($action['mode'] === 'subscribed')
    <p class="commerce-line-notice__action commerce-line-notice__action--done">{{ __('commerce::storefront.stock_alert.subscribed') }}</p>
@else
    <p class="commerce-line-notice__action"><a class="commerce-line-notice__link" href="{{ $action['url'] }}">{{ $label }}</a></p>
@endif
