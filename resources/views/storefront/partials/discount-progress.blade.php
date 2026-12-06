{{--
    <x-commerce::discount-progress>: $goal (Promotions\Vouchers\DiscountGoal). "Spend Rp… more to get 10% off."
    over a thin bar (an automatic discount's minimum spend, or the next spend tier of a discount that
    applies), or "You get 10% off with …" once the top tier is reached. Same look as the free-shipping
    progress (--commerce-progress-* tokens); restyle with .commerce-discount-progress.
--}}
@php($money = app(\Sunrice\Commerce\Support\MoneyFormatter::class))
@php($remaining = $money->format($goal->remaining()))
<div {{ $attributes->class(['commerce-discount-progress', 'commerce-discount-progress--qualified' => $goal->qualified()]) }} data-commerce-discount-progress>
    <p class="commerce-discount-progress__message" aria-live="polite">
        @include(\Sunrice\Commerce\Storefront\Layout::view('partials.icon'), ['name' => $goal->qualified() ? 'check' : 'tag'])
        {!! str_replace([e($remaining), e($goal->discount)], ['<strong>'.e($remaining).'</strong>', '<strong>'.e($goal->discount).'</strong>'], e($goal->message())) !!}
    </p>
    @unless ($goal->qualified())
        <div class="commerce-discount-progress__track" role="progressbar" aria-label="{{ __('commerce::storefront.discount_progress.label') }}"
            aria-valuemin="0" aria-valuemax="100" aria-valuenow="{{ $goal->percent() }}">
            <span class="commerce-discount-progress__fill" style="width: {{ $goal->percent() }}%"></span>
        </div>
    @endunless
</div>
