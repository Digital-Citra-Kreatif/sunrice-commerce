{{--
    Staff preview of a customer's order page (Orders\StaffPreview): a slim bar saying so, with
    the way back to the admin's order. Shown by partials.messages when $staffPreview is set.
    The page shows no pay, cancel or download button already; the style below also hides any
    form or action a theme's own order views add, so nothing on the page acts for the customer
    (the routes refuse staff anyway).
--}}
@php($previewNonce = \Sunrice\Commerce\Storefront\ErrorPages::nonce())
<div class="commerce-staff-preview" role="note" data-commerce-staff-preview>
    <span>{{ __('commerce::storefront.staff_preview.title') }}</span>
    @if (! empty($staffPreview['admin_url']))
        <a href="{{ $staffPreview['admin_url'] }}">{{ __('commerce::storefront.staff_preview.back') }}</a>
    @endif
</div>
<style @if ($previewNonce !== '') nonce="{{ $previewNonce }}" @endif>
.commerce-staff-preview{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 16px;margin:0 0 16px;padding:8px 14px;border-radius:6px;background:#fff4d6;color:#5c4300;font-size:14px;line-height:1.4}
.commerce-staff-preview a{color:inherit;font-weight:600;text-decoration:underline}
.commerce-order-page form,.commerce-order-page .commerce-order__payment-actions,.commerce-order-page .commerce-payment__confirm,.commerce-order-page .commerce-payment--gateway .commerce-button,.commerce-order-page .commerce-downloads__action a,.commerce-order-page [data-commerce-whatsapp]{display:none!important}
</style>
