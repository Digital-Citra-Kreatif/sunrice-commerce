{{--
    The store's own "are you sure?" box for a form that does something final (decline a quote, delete an address),
    in place of the browser's own popup. Put it inside the form, after the trigger button, and mark the form
    data-commerce-confirm and the trigger data-commerce-confirm-open. With JavaScript the trigger opens this native
    <dialog> and only its confirm button submits; without JavaScript the trigger submits the form directly (like the
    cart's remove). $title, $text, $confirm = the button text, named after the action, and $id (unique on the page).
--}}
<dialog class="commerce-cart__remove-dialog" data-commerce-confirm-dialog aria-labelledby="commerce-confirm-{{ $id }}-title" aria-describedby="commerce-confirm-{{ $id }}-text">
    <h2 id="commerce-confirm-{{ $id }}-title">{{ $title }}</h2>
    <p id="commerce-confirm-{{ $id }}-text">{{ $text }}</p>
    <div class="commerce-cart__remove-actions">
        <button type="button" class="commerce-link commerce-link--action" data-commerce-confirm-cancel autofocus>{{ __('commerce::storefront.cart.remove_cancel') }}</button>
        <button type="submit" class="commerce-button commerce-button--accent">{{ $confirm }}</button>
    </div>
</dialog>
