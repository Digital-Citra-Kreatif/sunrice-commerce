{{--
    The sold-out block (0.6.21), in the buying block right after the add form: while the chosen
    variant (or a product without options) is sold out — out of stock with no backorder or preorder —
    it takes the place of the quantity and Add to cart. A "Sold out" line, a short note and the
    back-in-stock form (partials.stock-alert) as the block's primary action. The buying block carries
    commerce-buy--sold-out meanwhile, which hides the quantity, Add to cart, the quantity's limit line
    and the "Out of stock" stock line (one message, here). commerce.js swaps both on every variant
    change, and the sticky buy bar offers "Notify me" (data-notify-label) instead of Add to cart.
    Rendered only when something is sold out on the page; otherwise only the back-in-stock form, if any.
    $product: ProductView, $default: the variant shown first.
    Optional: $soldOutNote (a product without options), $soldOutVariantNote (":variant is sold out.").
--}}
@php($soldOutDefault = $default ?? $product->defaultVariant())
@if ($product->isVariable() ? collect($product->variants)->contains('stock', 'out_of_stock') : $product->soldOut())
    @php($soldOutNow = $product->variantSoldOut($soldOutDefault))
    @php($soldOutAlerts = commerce_feature('stock_alerts') && \Illuminate\Support\Facades\Route::has('commerce.stock-alerts.store'))
    @php($soldOutTemplate = $soldOutVariantNote ?? __('commerce::storefront.sold_out.variant'))
    @php($soldOutRow = $product->isVariable() && $soldOutDefault ? collect($product->variants)->firstWhere('id', $soldOutDefault->id) : null)
    <div class="commerce-sold-out" data-commerce-sold-out data-notify-label="{{ __('commerce::storefront.sold_out.notify') }}" data-sold-out-label="{{ __('commerce::storefront.sold_out.title') }}" @unless ($soldOutNow) hidden @endunless>
        <p class="commerce-sold-out__title">{{ __('commerce::storefront.sold_out.title') }}</p>
        <p class="commerce-sold-out__note">
            @if ($product->isVariable())
                <span data-commerce-sold-out-note data-template="{{ $soldOutTemplate }}">{{ strtr($soldOutTemplate, [':variant' => (string) ($soldOutRow['title'] ?? '')]) }}</span>
            @else
                <span>{{ $soldOutNote ?? __('commerce::storefront.sold_out.product') }}</span>
            @endif
            @if ($soldOutAlerts)
                <span class="commerce-sold-out__alert">{{ __('commerce::storefront.sold_out.alert') }}</span>
            @endif
        </p>
        @include(\Sunrice\Commerce\Storefront\Layout::view('partials.stock-alert'), ['default' => $soldOutDefault, 'embedded' => true])
    </div>
@else
    {{-- Nothing sold out by stock status, yet a variant can't be ordered in its smallest quantity (stock below
         its minimum): the back-in-stock form on its own, as before 0.6.21. --}}
    @include(\Sunrice\Commerce\Storefront\Layout::view('partials.stock-alert'), ['default' => $soldOutDefault])
@endif
