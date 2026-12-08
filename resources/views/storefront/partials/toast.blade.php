{{--
    The toast commerce.js shows after Add to cart, a wishlist or compare change and a copy:
    it clones this template, puts the message in [data-commerce-toast-message] and, for a
    confirmation, appends the form's action link (data-commerce-add-success-action). Restyle
    it with the commerce-toast* classes; turn it off with commerce.storefront.add_toast, or
    replace it by cancelling the `commerce:toast` event (see docs/theming.md#build-your-own).
    commerce.storefront.toast_position 'bottom' adds commerce-toast--bottom: the add-to-cart
    and wishlist toasts then sit above the sticky bottom bars instead of under the header.
    One toast at a time, appended to <body>, always at that one spot (0.6.105).
--}}
<template data-commerce-toast>
    <div @class(['commerce-toast', 'commerce-toast--bottom' => config('commerce.storefront.toast_position', 'top') === 'bottom'])><span class="commerce-toast__message" data-commerce-toast-message></span></div>
</template>
