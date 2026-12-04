{{--
    The toast commerce.js shows after Add to cart, a wishlist or compare change and a copy:
    it clones this template, puts the message in [data-commerce-toast-message] and, for a
    confirmation, appends the form's action link (data-commerce-add-success-action). Restyle
    it with the commerce-toast* classes; turn it off with commerce.storefront.add_toast, or
    replace it by cancelling the `commerce:toast` event (see docs/theming.md#build-your-own).
--}}
<template data-commerce-toast>
    <div class="commerce-toast"><span class="commerce-toast__message" data-commerce-toast-message></span></div>
</template>
