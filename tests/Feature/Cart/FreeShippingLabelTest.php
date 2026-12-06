<?php

declare(strict_types=1);
use Sunrice\Commerce\Pricing\CalculationState;

it('shows Free and the option name instead of a zero shipping amount', function () {
    $html = view('commerce::storefront.partials.totals', ['state' => freeShippingState(0, ['label' => 'Free delivery and placement', 'eta' => '3–5 days'])])->render();

    expect($html)->toContain('commerce-totals__shipping--free')
        ->toContain('Free delivery and placement · 3–5 days')
        ->toContain('>Free<')
        ->not->toContain('Rp0');
});

it('keeps the amount and shows the option name for paid shipping', function () {
    $html = view('commerce::storefront.partials.totals', ['state' => freeShippingState(150000, ['label' => 'Two-person delivery and placement', 'eta' => null])])->render();

    expect($html)->not->toContain('commerce-totals__shipping--free')
        ->toContain('Two-person delivery and placement')
        ->toContain('150.000');
});

function freeShippingState(int $cost, array $rate): CalculationState
{
    $state = (new ReflectionClass(CalculationState::class))->newInstanceWithoutConstructor();
    foreach ((new ReflectionClass($state))->getProperties() as $p) {
        if ($p->hasDefaultValue() && ! $p->isReadOnly()) {
            $p->setValue($state, $p->getDefaultValue());
        }
    }
    $state->shipping = ['needed' => true, 'rates' => [], 'rate' => $rate + ['id' => 'x', 'cost' => $cost], 'cost' => $cost];
    $state->totals = array_merge($state->totals ?? [], ['subtotal' => 1000000, 'shipping' => $cost, 'tax' => 0, 'total' => 1000000 + $cost]);

    return $state;
}
