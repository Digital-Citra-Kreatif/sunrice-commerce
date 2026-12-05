{{--
    $product, $default and $action: quantity and add-to-cart controls inside the form. The quantity's
    max is what one add can take ($product->orderMax(): the per-order maximum, or less when tracked
    stock without backorders runs lower); the variant picker updates it for the chosen variant.
--}}
@php($orderMax = $default ? $product->orderMax($default) : null)
<div class="commerce-add__controls" data-commerce-buy-controls>
    <label class="commerce-add__qty">
        <span>{{ __('commerce::storefront.product.quantity') }}</span>
        <span class="commerce-stepper" data-commerce-stepper>
            @include(\Sunrice\Commerce\Storefront\Layout::view('partials.stepper-button'), ['step' => -1, 'label' => __('commerce::storefront.product.quantity')])
            <input type="number" name="quantity" value="{{ $default?->minOrderQuantity() ?? 1 }}" min="{{ $default?->minOrderQuantity() ?? 1 }}" step="{{ $default?->qty_step ?? 1 }}" @if ($orderMax) max="{{ $orderMax }}" @endif inputmode="numeric" required aria-label="{{ __('commerce::storefront.product.quantity') }}">
            @include(\Sunrice\Commerce\Storefront\Layout::view('partials.stepper-button'), ['step' => 1, 'label' => __('commerce::storefront.product.quantity')])
        </span>
    </label>
    @if ($action !== null && $product->canAddToCart() && commerce_feature('cart'))
        <button type="submit" class="commerce-add__button">{{ $product->cta['label'] }}</button>
    @elseif ($product->price['signIn'])
        <a class="commerce-add__button" href="{{ \Sunrice\Account\Facades\Account::signInUrl(portal: \Sunrice\Commerce\Storefront\StoreAccount::portal()) }}">{{ __('commerce::storefront.cta.sign_in_for_price') }}</a>
    @endif
</div>
