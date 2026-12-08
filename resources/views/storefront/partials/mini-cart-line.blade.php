{{--
    One line of the mini-cart drawer. $row (line, item, entry, product), $cart (CartView),
    $image (thumbnail URL or null), $money, $taxDisplay, $feedback (Cart\LineFeedback: the answer
    to the last change, shown under this line when it's about it). Copy this partial to change a line's
    layout; keep data-commerce-drawer-line, the two forms with their data-commerce-drawer-*
    hooks and the quantity input's name. commerce.js sends the forms through the cart API and
    swaps the drawer for the server's new HTML; the forms also post on their own.
--}}
@php
    $L = \Sunrice\Commerce\Storefront\Layout::class;
    $line = $row['line'];
    $url = $cart->lineUrl($row) ?? commerce_url('commerce.cart');
    $productName = (string) ($row['entry']->title ?? $row['entry']->draft_title ?? '');
    // 0.6.108: as every line list names it (Cart\LineSummary).
    $summary = \Sunrice\Commerce\Cart\LineSummary::fromCart($line, $productName);
    $variantName = $summary->variant;
    $itemName = implode(' · ', array_filter([$productName, $variantName]));
    $min = max(1, $line->variant->minOrderQuantity());
    $lineMax = $cart->lineMax($row);
    $lineMessages = $cart->lineMessages($row, $feedback ?? null);
    $messageId = 'drawer-line-'.$row['item']->id.'-message';
@endphp
<li class="commerce-drawer__line" data-commerce-drawer-line="{{ $row['item']->id }}">
    <a class="commerce-drawer__thumb" href="{{ $url }}" tabindex="-1" aria-hidden="true">@if ($image)<img src="{{ $image }}" alt="" width="72" height="72" loading="lazy">@endif</a>
    <div class="commerce-drawer__info">
        <a class="commerce-drawer__title" href="{{ $url }}">{{ $productName }}</a>
        @if ($variantName)<span class="commerce-drawer__variant">{{ $variantName }}</span>@endif
        @foreach ($summary->details as $detail)<span class="commerce-drawer__variant">{{ $detail }}</span>@endforeach
        @include($L::view('partials.line-split'), ['line' => $line, 'modifier' => 'drawer'])
        @include($L::view('partials.cart-line-tier'), ['tier' => $cart->lineTier($row)])
        @include(\Sunrice\Commerce\Storefront\Layout::view('partials.bundle-contents'), ['components' => $cart->components($row), 'modifier' => 'drawer'])
        <div class="commerce-drawer__qty">
            <form method="POST" action="{{ commerce_url('commerce.cart.update', ['item' => $row['item']->id]) }}" data-commerce-drawer-quantity novalidate>
                @csrf @method('PATCH')
                <span class="commerce-stepper commerce-stepper--small">
                    <button type="submit" class="commerce-stepper__button" name="step" value="-1" aria-label="− {{ __('commerce::storefront.cart.quantity') }} {{ $itemName }}" @disabled($line->quantity <= $min)>−</button>
                    <input type="number" name="quantity" value="{{ $line->quantity }}" min="{{ $min }}" step="{{ $line->variant->qty_step }}" @if ($lineMax) max="{{ $lineMax }}" @endif
                        aria-label="{{ __('commerce::storefront.cart.quantity') }} {{ $itemName }}" @if ($lineMessages !== []) aria-describedby="{{ $messageId }}" @endif>
                    <button type="submit" class="commerce-stepper__button" name="step" value="1" aria-label="+ {{ __('commerce::storefront.cart.quantity') }} {{ $itemName }}" @disabled($lineMax && $line->quantity >= $lineMax)>+</button>
                </span>
            </form>
            <form method="POST" action="{{ commerce_url('commerce.cart.remove', ['item' => $row['item']->id]) }}" data-commerce-drawer-remove>
                @csrf @method('DELETE')
                <button type="submit" class="commerce-drawer__remove" aria-label="{{ __('commerce::storefront.cart.remove_item', ['item' => $itemName]) }}" title="{{ __('commerce::storefront.cart.remove') }}">@include($L::view('partials.icon'), ['name' => 'trash'])</button>
            </form>
        </div>
        @include($L::view('partials.cart-line-messages'), ['messages' => $lineMessages, 'id' => $messageId])
    </div>
    <span class="commerce-drawer__price">
        @if ($line->onRequest)
            {{ __('commerce::storefront.cta.price_on_request') }}
        @else
            {{-- Before order discounts (they are rows of the totals); struck through only for the product's own sale. --}}
            @if ($line->regularUnitPrice > $line->unitPrice)<del>{{ $money->format($taxDisplay->line($line, $line->regularUnitPrice * $line->quantity)) }}</del>@endif
            {{ $money->format($taxDisplay->line($line, $line->subtotal)) }}
        @endif
    </span>
</li>
