{{--
    Store vouchers (<x-commerce::vouchers>). $vouchers: StoreVoucher[] the visitor
    can use on $product (ProductView), $compact, $limit, $id.
    Full: a labelled row of badge buttons that open one dialog with every voucher's
    details (title, terms, conditions, expiry, and a code's Use button: a form posting
    it to the cart with use=1, CartController / UseVoucher; "Used", disabled, once it is
    on the visitor's cart: $used($code)); without JavaScript the details are a
    <details> below the badges, hidden by commerce.css while they are a deferred part
    nothing can load.
    Compact (product cards): up to $limit badges and "+N", linking to the product.
--}}
@if ($compact)
    @php($shown = array_slice($vouchers, 0, $limit))
    @php($more = count($vouchers) - count($shown))
    <a href="{{ $product->entry->url() }}" class="commerce-vouchers commerce-vouchers--compact" data-commerce-vouchers="compact" tabindex="-1"
        aria-label="{{ __('commerce::storefront.vouchers.card_label', ['list' => implode(', ', array_map(fn ($voucher) => $voucher->text(), $vouchers))]) }}">
        @foreach ($shown as $voucher)
            <span class="commerce-voucher-badge commerce-voucher-badge--{{ $voucher->type }}" data-commerce-voucher="{{ $voucher->id }}">{{ $voucher->label() }}</span>
        @endforeach
        @if ($more > 0)
            <span class="commerce-voucher-badge commerce-voucher-badge--more" title="{{ __('commerce::storefront.vouchers.more_label', ['count' => $more]) }}">{{ __('commerce::storefront.vouchers.more', ['count' => $more]) }}</span>
        @endif
    </a>
@else
    <div class="commerce-vouchers" id="{{ $id }}" role="group" aria-labelledby="{{ $id }}-title" data-commerce-vouchers>
        <span class="commerce-vouchers__title" id="{{ $id }}-title">{{ __('commerce::storefront.vouchers.title') }}</span>
        <ul class="commerce-vouchers__list">
            @foreach ($vouchers as $voucher)
                <li>
                    <button type="button" class="commerce-voucher-badge commerce-voucher-badge--{{ $voucher->type }}" data-commerce-voucher="{{ $voucher->id }}"
                        data-commerce-dialog-open="{{ $id }}-dialog" data-commerce-voucher-open="{{ $id }}-{{ $voucher->id }}">
                        <span class="commerce-voucher-badge__label">{{ $voucher->label() }}</span>
                        @if ($minimum = $voucher->minimum())
                            <span class="commerce-voucher-badge__min">{{ $minimum }}</span>
                        @endif
                    </button>
                </li>
            @endforeach
        </ul>
        <details class="commerce-accordion commerce-vouchers__fallback" data-commerce-dialog-fallback="{{ $id }}-dialog">
            <summary>{{ __('commerce::storefront.vouchers.details') }}</summary>
            <div class="commerce-vouchers__details" data-commerce-dialog-content>
                {{-- 0.6.89: the details arrive with the page's deferred parts (or when a badge opens them), keeping
                     the product page's first HTML within its budget. --}}
                <x-commerce::deferred :name="'vouchers-'.$id">
                @foreach ($vouchers as $voucher)
                    <article class="commerce-voucher commerce-voucher--{{ $voucher->type }}" id="{{ $id }}-{{ $voucher->id }}" tabindex="-1"
                        aria-labelledby="{{ $id }}-{{ $voucher->id }}-name" data-commerce-voucher="{{ $voucher->id }}">
                        <p class="commerce-voucher__offer">{{ $voucher->text() }}</p>
                        <h3 class="commerce-voucher__name" id="{{ $id }}-{{ $voucher->id }}-name">{{ $voucher->name }}</h3>
                        @if (filled($voucher->terms))
                            <p class="commerce-voucher__terms">{!! nl2br(e($voucher->terms)) !!}</p>
                        @endif
                        @if (($conditions = $voucher->conditions()) !== [])
                            <ul class="commerce-voucher__conditions">
                                @foreach ($conditions as $condition)
                                    <li>{{ $condition }}</li>
                                @endforeach
                            </ul>
                        @endif
                        @if ($expiry = $voucher->expiry())
                            <p class="commerce-voucher__expiry">{{ $expiry }}</p>
                        @endif
                        @if ($voucher->code !== null)
                            @php($isUsed = $used($voucher->code))
                            <form method="POST" action="{{ commerce_url('commerce.cart.voucher') }}" class="commerce-voucher__code" data-commerce-voucher-use>
                                @csrf
                                <input type="hidden" name="code" value="{{ $voucher->code }}">
                                <input type="hidden" name="use" value="1">
                                <span class="commerce-voucher__code-label">{{ __('commerce::storefront.vouchers.code') }}</span>
                                <strong class="commerce-voucher__code-value">{{ $voucher->code }}</strong>
                                <button type="submit" class="commerce-button commerce-button--primary commerce-voucher__use" data-used="{{ __('commerce::storefront.vouchers.used') }}" @disabled($isUsed)>{{ $isUsed ? __('commerce::storefront.vouchers.used') : __('commerce::storefront.vouchers.use') }}</button>
                                <span class="commerce-voucher__status commerce-visually-hidden" role="status" data-commerce-voucher-status></span>
                            </form>
                        @endif
                    </article>
                @endforeach
                </x-commerce::deferred>
            </div>
        </details>
        <x-commerce::dialog :id="$id.'-dialog'" :title="__('commerce::storefront.vouchers.title')" class="commerce-dialog--sheet commerce-vouchers__dialog" />
    </div>
@endif
