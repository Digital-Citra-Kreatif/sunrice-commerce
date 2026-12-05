{{--
    What to say about one cart line, under its quantity: $messages (CartView::lineMessages(): the
    answer to its last change, "Only 2 of Kaos Kopi (M) left.", a sale's limit, a new price) and $id,
    which the quantity input points at with aria-describedby. A polite live region, so a change made
    without leaving the page (the drawer) is announced. Used by cart.line and partials.mini-cart-line.
    tabindex="-1": back on the cart page after a change on a touch screen, commerce.js focuses this
    message (rather than the quantity, which would open the keyboard) so it is read out. The "updated"
    confirmation (--done) fades out after a few seconds; limits and refusals stay.
--}}
@php($L = \Sunrice\Commerce\Storefront\Layout::class)
<div class="commerce-line-notice" id="{{ $id }}" role="status" tabindex="-1" data-commerce-line-message @if ($messages === []) hidden @endif>
    @foreach ($messages as $message)
        <p @class(['commerce-line-notice__message', 'commerce-line-notice__message--'.$message['code'],
            'commerce-line-notice__message--error' => $message['error'], 'commerce-line-notice__message--done' => $message['code'] === 'updated'])>
            @include($L::view('partials.icon'), ['name' => $message['code'] === 'updated' ? 'check' : 'alert']){{ $message['message'] }}
        </p>
    @endforeach
</div>
