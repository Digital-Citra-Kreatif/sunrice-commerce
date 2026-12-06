{{-- $cart and $state: used on both the checkout page and checkout refresh. data-commerce-total: the total shown (commerce.js
     compares it before and after an update to place an order pressed meanwhile). --}}
<aside class="commerce-checkout__summary" id="summary" data-commerce-summary @unless ($state->onRequest()) data-commerce-total="{{ $state->totals['total'] }}" @endunless>
    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.checkout-summary'))
</aside>
