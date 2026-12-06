{{--
    The discount progress for a storefront slot ($cart: CartView). Commerce puts it in
    cart.summary_before_totals (commerce.storefront.discount_progress.cart); register it in another
    slot to move it: Commerce::registerStorefrontSlot('cart.after_items', 'commerce::storefront.partials.cart-discount-progress').
--}}
@if (isset($cart))
    <x-commerce::discount-progress :cart="$cart" />
@endif
