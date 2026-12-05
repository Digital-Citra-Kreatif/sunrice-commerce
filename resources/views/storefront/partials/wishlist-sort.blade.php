{{--
    The wishlist's sort ($sort, $sorts: WishlistProducts), with the catalog
    toolbar's sort markup (.commerce-listing__sort) so themes style both
    alike. A plain GET form: it works without JavaScript (the Apply button),
    commerce.js submits it on change and hides the button. Other query
    parameters stay; the page number starts over.
--}}
@php
    $keep = [];
    foreach (explode('&', http_build_query(\Illuminate\Support\Arr::except(request()->query(), ['sort', 'page']))) as $pair) {
        if ($pair !== '') {
            [$name, $value] = array_pad(explode('=', $pair, 2), 2, '');
            $keep[] = [urldecode($name), urldecode($value)];
        }
    }
@endphp
<form method="GET" action="{{ url()->current() }}" class="commerce-listing__toolbar commerce-wishlist__toolbar" data-commerce-wishlist-sort>
    @foreach ($keep as [$name, $value])
        <input type="hidden" name="{{ $name }}" value="{{ $value }}">
    @endforeach
    <div class="commerce-listing__sort">
        <label for="commerce-wishlist-sort">{{ __('commerce::storefront.listing.sort') }}</label>
        <select id="commerce-wishlist-sort" name="sort" data-commerce-sort>
            @foreach ($sorts as $option)
                <option value="{{ $option }}" @selected($sort === $option)>{{ __('commerce::storefront.wishlist.sorts.'.$option) }}</option>
            @endforeach
        </select>
        <button type="submit" class="commerce-button commerce-button--secondary commerce-listing__sort-apply" data-commerce-sort-apply>{{ __('commerce::storefront.listing.apply') }}</button>
    </div>
</form>
