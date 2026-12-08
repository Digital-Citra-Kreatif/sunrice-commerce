{{-- $row (line, item, entry), $cart, $money, $taxDisplay and $variantImages. A message about the line (fewer left, the per-order maximum, a new price) shows under its quantity (partials.cart-line-messages). --}}
@php
    $L = \Sunrice\Commerce\Storefront\Layout::class;
    $line = $row['line'];
    $productName = $row['entry']?->title ?? $row['entry']?->draft_title ?? '';
    // 0.6.108: the name, variant, details and sale as every line list names them (Cart\LineSummary).
    $summary = \Sunrice\Commerce\Cart\LineSummary::fromCart($line, (string) $productName);
    $itemName = implode(' · ', array_filter([$productName, $summary->variant]));
    $lineMax = isset($cart) ? $cart->lineMax($row) : $line->variant->maxOrderQuantity();
    $lineMessages = isset($cart) ? $cart->lineMessages($row) : [];
    $messageId = 'cart-line-'.$row['item']->id.'-message';
    $image = ($variantImages ?? collect())->get($line->variant->image_asset_id)
        ?? collect($row['entry'] ? (commerce_values($row['entry'])['gallery'] ?? []) : [])
            ->first(fn ($media) => $media instanceof \Sunrice\Admin\Media\Media && $media->isImage());
@endphp
<tr id="cart-line-{{ $row['item']->id }}" data-commerce-cart-line="{{ $row['item']->id }}">
    <td class="commerce-cart__product">
        <div class="commerce-cart__product-content">
            <span class="commerce-cart__thumb">@if ($image)<img src="{{ $image->url('thumb') }}" alt="" width="64" height="80" loading="lazy">@endif</span>
            <span class="commerce-cart__info">
                <a href="{{ isset($cart) ? $cart->lineUrl($row) : $row['entry']?->url() }}">{{ $productName }}</a>
                @if ($summary->variant)<span class="commerce-cart__variant">{{ $summary->variant }}</span>@endif
                @foreach ($summary->details as $detail)<span class="commerce-cart__detail">{{ $detail }}</span>@endforeach
                {{-- 0.6.43: the sale's name and its countdown (the cart reloads at zero, with the regular price and a notice). --}}
                @if ($summary->sale !== null)<span class="commerce-cart__flash"><span class="commerce-badge commerce-badge--sale">{{ $summary->sale }}</span>@if (is_string($line->priceMeta['ends_at'] ?? null)) @include($L::view('partials.countdown'), ['until' => $line->priceMeta['ends_at'], 'date' => true])@endif</span>@endif
                <span class="commerce-cart__price">
                    <span class="commerce-visually-hidden">{{ __('commerce::storefront.cart.unit_price') }}</span>
                    @if ($line->onRequest)
                        {{ __('commerce::storefront.cta.price_on_request') }}
                    @else
                        @if ($line->regularUnitPrice > $line->unitPrice)<del>{{ $money->format($taxDisplay->line($line, $line->regularUnitPrice)) }}</del>@endif
                        {{ $money->format($taxDisplay->line($line, $line->unitPrice)) }}
                        {{-- 0.6.80: "each" beside the unit price once there are several, so it doesn't read as the line's total. --}}
                        @if ($line->quantity > 1)<span class="commerce-cart__each">{{ __('commerce::storefront.cart.unit_each') }}</span>@endif
                    @endif
                </span>
                @include($L::view('partials.line-split'), ['line' => $line, 'modifier' => 'cart'])
                @if (isset($cart))@include($L::view('partials.cart-line-tier'), ['tier' => $cart->lineTier($row)])@endif
                {{-- 0.6.80: a set's contents come last, under its price, so opening them moves nothing above. --}}
                @if (isset($cart))@include($L::view('partials.bundle-contents'), ['components' => $cart->components($row), 'modifier' => 'cart'])@endif
            </span>
        </div>
    </td>
    <td class="commerce-cart__qty">
        {{-- novalidate: a quantity above the line's max still posts, so the server can set the most it can and say why under the line. --}}
        <form method="POST" action="{{ commerce_url('commerce.cart.update', ['item' => $row['item']->id]) }}" novalidate data-commerce-cart-quantity>
            @csrf @method('PATCH')
            @if (($cartPage ?? 1) > 1)<input type="hidden" name="page" value="{{ $cartPage }}">@endif
            <span class="commerce-stepper" data-commerce-stepper data-commerce-autosubmit>
                @include(\Sunrice\Commerce\Storefront\Layout::view('partials.stepper-button'), ['step' => -1, 'label' => __('commerce::storefront.cart.quantity')])
                <input type="number" name="quantity" value="{{ $line->quantity }}" min="{{ max(1, $line->variant->minOrderQuantity()) }}" step="{{ $line->variant->qty_step }}" required @if ($lineMax) max="{{ $lineMax }}" @endif aria-label="{{ __('commerce::storefront.cart.quantity') }}" @if ($lineMessages !== []) aria-describedby="{{ $messageId }}" @endif>
                @include(\Sunrice\Commerce\Storefront\Layout::view('partials.stepper-button'), ['step' => 1, 'label' => __('commerce::storefront.cart.quantity')])
            </span>
            <button type="submit" class="commerce-cart__update">{{ __('commerce::storefront.cart.update') }}</button>
        </form>
        @include($L::view('partials.cart-line-messages'), ['messages' => $lineMessages, 'id' => $messageId])
    </td>
    <td class="commerce-cart__total">
        <span class="commerce-visually-hidden">{{ __('commerce::storefront.cart.line_total') }}</span>
        @if ($line->onRequest)
            {{ __('commerce::storefront.cta.price_on_request') }}
        @else
            {{-- Before order discounts (vouchers are rows of the totals); struck through only when the product itself costs less. --}}
            @if ($line->regularUnitPrice > $line->unitPrice)<del>{{ $money->format($taxDisplay->line($line, $line->regularUnitPrice * $line->quantity)) }}</del>@endif
            {{ $money->format($taxDisplay->line($line, $line->subtotal)) }}
        @endif
    </td>
    <td class="commerce-cart__remove">
        <form method="POST" action="{{ commerce_url('commerce.cart.remove', ['item' => $row['item']->id]) }}" data-commerce-cart-remove="{{ $itemName }}">
            @csrf @method('DELETE')
            @if (($cartPage ?? 1) > 1)<input type="hidden" name="page" value="{{ $cartPage }}">@endif
            <details class="commerce-cart__remove-disclosure">
                <summary class="commerce-cart__remove-trigger" data-commerce-cart-remove-trigger
                    aria-label="{{ __('commerce::storefront.cart.remove_item', ['item' => $itemName]) }}">@include($L::view('partials.icon'), ['name' => 'trash'])</summary>
                <div class="commerce-cart__remove-fallback">
                    <p>{{ __('commerce::storefront.cart.remove_confirm') }}</p>
                    <button type="submit" class="commerce-button commerce-button--accent">{{ __('commerce::storefront.cart.remove') }}</button>
                </div>
            </details>
        </form>
    </td>
</tr>
