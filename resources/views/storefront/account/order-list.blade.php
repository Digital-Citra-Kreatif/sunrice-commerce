{{--
    My Account's orders (or quotes) as cards: number, date, status, photos of
    what was ordered, item count and total, the whole card linking to the order.
    $orders: a paginator of order or quote models (items loaded);
    $thumbnails: order item id => photo url (Orders\OrderThumbnails).
--}}
@php($money = app(\Sunrice\Commerce\Support\MoneyFormatter::class))
@php($S = \Sunrice\Commerce\Orders\OrderStatus::class)
@php($thumbnails = $thumbnails ?? [])
<ul class="commerce-order-cards" role="list">
    @foreach ($orders as $order)
        @php($lines = $order->items->whereNull('parent_id')->values())
        @php($count = (int) $lines->sum('quantity'))
        @php($shown = $lines->take(4))
        @php($url = commerce_url('commerce.account.orders.show', ['order' => $order->id]))
        <li class="commerce-order-card">
            <div class="commerce-order-card__head">
                <p class="commerce-order-card__title">
                    <a class="commerce-order-card__link" href="{{ $url }}">
                        <span class="commerce-order-card__number">{{ $order->displayNumber() }}</span>
                    </a>
                    @if ($order->placed_at)
                        <time class="commerce-order-card__date" datetime="{{ $order->placed_at->toIso8601String() }}">{{ $order->placed_at->translatedFormat('j M Y') }}</time>
                    @endif
                </p>
                <span class="commerce-status commerce-status--{{ $S::shopperStatus($order) }}">{{ $S::shopperLabel($order) }}</span>
            </div>
            @if ($shown->isNotEmpty())
                <ul class="commerce-order-card__items" role="list" aria-label="{{ trans_choice('commerce::account.orders.items_count', $count, ['count' => $count]) }}">
                    @foreach ($shown as $item)
                        <li class="commerce-order-card__thumb" title="{{ $item->title() }}">
                            @if (isset($thumbnails[$item->id]))
                                <img src="{{ $thumbnails[$item->id] }}" alt="{{ $item->title() }}" width="56" height="56" loading="lazy" decoding="async">
                            @else
                                <span class="commerce-order-card__initial" aria-label="{{ $item->title() }}">{{ mb_strtoupper(mb_substr($item->title(), 0, 1)) }}</span>
                            @endif
                        </li>
                    @endforeach
                    @if ($lines->count() > $shown->count())
                        <li class="commerce-order-card__thumb commerce-order-card__more">{{ __('commerce::account.orders.more_items', ['count' => $lines->count() - $shown->count()]) }}</li>
                    @endif
                </ul>
                @if ($lines->count() === 1)
                    <p class="commerce-order-card__name">{{ $lines->first()->title() }}</p>
                @endif
            @endif
            <div class="commerce-order-card__foot">
                <span class="commerce-order-card__summary">
                    {{ trans_choice('commerce::account.orders.items_count', $count, ['count' => $count]) }}
                    @unless ($order->awaitsPrices())
                        · <strong class="commerce-order-card__total">{{ $money->format($order->total) }}</strong>
                    @endunless
                </span>
                <span class="commerce-order-card__view" aria-hidden="true">{{ __('commerce::account.orders.view') }} <span class="commerce-order-card__arrow">→</span></span>
            </div>
        </li>
    @endforeach
</ul>
