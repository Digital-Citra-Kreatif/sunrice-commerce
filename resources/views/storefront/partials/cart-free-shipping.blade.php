{{--
    The free-shipping progress for a storefront slot ($cart: CartView, when the slot has one). Commerce
    puts it in cart.summary_before_totals (commerce.storefront.free_shipping_progress.cart) and, as an
    option, in product.buy_bar (free_shipping_progress.buy_bar), where it renders even before a rule
    applies so adding to the cart can fill it in. Register it in another slot to move it:
    Commerce::registerStorefrontSlot('cart.after_items', 'commerce::storefront.partials.cart-free-shipping').
--}}
<x-commerce::free-shipping-progress :cart="$cart ?? null" :live="! isset($cart)" />
