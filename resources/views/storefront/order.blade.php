{{--
    The order or quote page (by its key), also the thank-you page after checkout.
    $order, $payment, $instructionsView, $payUrl, $whatsappUrl, $openWhatsApp, $downloads, $invoiceUrl,
    $canCancel, $lines (Orders\OrderLines), $thumbnails, $progress (Orders\OrderProgress), $justPlaced,
    $buyAgainUrl, $staffPreview.
    0.6.111, regrouped in 0.6.141: the site's standard container. A short confirmation header (order.confirmation:
    thank-you or "Order …", and the actions), then on desktop two columns: the main one with the step tracker, how
    to pay, the items, the shipments (order.shipments) and the Delivery card (order.details); a sticky side column
    (order.summary) with the summary (the order's facts and totals), the payment and the loyalty points. One column
    on phones: the side column comes right after the items' section ends. Spacing from --commerce-order-gap.
    Slots: order.after_payment, order.after_summary, order.after_shipments, order.aside_after, order.after.
    (Theme overrides of order.sidebar are no longer used here.)
--}}
@extends(\Sunrice\Commerce\Storefront\Layout::name())

@section('content')
    @php($L = \Sunrice\Commerce\Storefront\Layout::class)
    @include($L::view('partials.assets'))
    @php($S = \Sunrice\Commerce\Orders\OrderStatus::class)
    @php($cancelled = in_array($order->status, [$S::CANCELLED, $S::FAILED, $S::DECLINED, $S::EXPIRED], true))
    <section class="commerce-order-page" data-commerce-order="{{ $order->order_key }}">
        @include($L::view('partials.messages'))
        @include($L::view('order.confirmation'))

        <div class="commerce-order__layout">
            <div class="commerce-order__main">
                @if ($whatsappUrl)
                    <p class="commerce-order__whatsapp">
                        <a class="commerce-button commerce-button--whatsapp" href="{{ $whatsappUrl }}" target="_blank" rel="noopener" data-commerce-whatsapp @if ($openWhatsApp) data-open="1" @endif>{{ __('commerce::checkout.order.whatsapp') }}</a>
                    </p>
                    @if ($openWhatsApp)
                        @push('scripts')<script>(function(){var a=document.querySelector('[data-commerce-whatsapp][data-open]');if(a){window.location.href=a.href;}})();</script>@endpush
                    @endif
                @endif

                @include($L::view('order.progress'))

                @include($L::view('partials.order-payment'))
                <x-commerce::slot name="order.after_payment" />

                @if ($downloads->isNotEmpty())
                    <div class="commerce-order__box">
                        <h2>{{ __('commerce::digital.ready') }}</h2>
                        @include($L::view('partials.downloads'), ['grants' => $downloads])
                    </div>
                @endif

                <section class="commerce-order__box commerce-order__items-box" aria-labelledby="commerce-order-items-title">
                    <h2 id="commerce-order-items-title">{{ __('commerce::checkout.order.items') }}</h2>
                    @include($L::view('partials.order-lines'))
                    <x-commerce::slot name="order.after_summary" :order="$order" />
                </section>

                @include($L::view('order.shipments'))

                @include($L::view('order.details'))
            </div>

            @include($L::view('order.summary'))
        </div>
        <x-commerce::slot name="order.after" />
        <p class="commerce-order__continue"><a class="commerce-link commerce-link--action" href="{{ app(\Sunrice\Commerce\Storefront\ShoppingDestination::class)->url() }}">{{ __('commerce::storefront.cart.continue') }}</a></p>
    </section>
@endsection
