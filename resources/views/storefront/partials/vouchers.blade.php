{{--
    Store vouchers (<x-commerce::vouchers>). $vouchers: StoreVoucher[] the visitor
    can use on $product (ProductView), $compact, $limit, $id.
    Full: a labelled row of badge buttons that open one dialog with every voucher's
    details (title, terms, conditions, expiry, code with a copy button); without
    JavaScript the details are a <details> below the badges.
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
                            <div class="commerce-voucher__code">
                                <span class="commerce-voucher__code-label">{{ __('commerce::storefront.vouchers.code') }}</span>
                                <strong class="commerce-voucher__code-value" data-commerce-voucher-code>{{ $voucher->code }}</strong>
                                <button type="button" class="commerce-button commerce-button--secondary commerce-voucher__copy" data-commerce-voucher-copy="{{ $voucher->code }}"
                                    data-copied="{{ __('commerce::storefront.vouchers.copied') }}" data-copy-manual="{{ __('commerce::payments.copy_manual') }}" hidden>{{ __('commerce::storefront.vouchers.copy') }}</button>
                                <span class="commerce-visually-hidden" role="status" data-commerce-voucher-status></span>
                            </div>
                            <p class="commerce-voucher__how">{{ __('commerce::storefront.vouchers.use_code') }}</p>
                        @else
                            <p class="commerce-voucher__how">{{ __('commerce::storefront.vouchers.automatic') }}</p>
                        @endif
                    </article>
                @endforeach
                </x-commerce::deferred>
            </div>
        </details>
        <x-commerce::dialog :id="$id.'-dialog'" :title="__('commerce::storefront.vouchers.title')" class="commerce-dialog--sheet commerce-vouchers__dialog" />
    </div>
@endif
