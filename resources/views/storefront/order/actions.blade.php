{{--
    The order page's quiet actions (0.6.111): Download invoice, Buy again (finished orders, into the cart) and Cancel.
    Paying has its own card (partials.order-payment) and WhatsApp its own button. A staff preview gets none of the
    customer's actions ($buyAgainUrl and $canCancel are off), only the invoice when staff may see documents.
    $order, $invoiceUrl, $buyAgainUrl, $canCancel. Renders nothing without an action.
--}}
@if (($invoiceUrl ?? null) || ($buyAgainUrl ?? null) || ($canCancel ?? false))
    <div class="commerce-order__actions" role="group" aria-label="{{ __('commerce::checkout.order.actions') }}">
        @if ($buyAgainUrl ?? null)
            <form method="POST" action="{{ $buyAgainUrl }}">@csrf
                <button type="submit" class="commerce-button commerce-button--secondary commerce-order__action">{{ __('commerce::account.orders.buy_again') }}</button></form>
        @endif
        @if ($invoiceUrl ?? null)
            <a href="{{ $invoiceUrl }}" target="_blank" rel="noopener" class="commerce-button commerce-button--secondary commerce-order__action">{{ __('commerce::documents.download') }}</a>
        @endif
        @if ($canCancel ?? false)
            @include(\Sunrice\Commerce\Storefront\Layout::view('partials.order-cancel'), ['cancelUrl' => commerce_url('commerce.order.cancel', ['key' => $order->order_key])])
        @endif
    </div>
@endif
