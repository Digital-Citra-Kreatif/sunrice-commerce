<?php

declare(strict_types=1);

use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Promotions\FlashSales\FlashSale;
use Sunrice\Commerce\Promotions\PriceRules\PriceRule;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Taxes\TaxRate;

/*
| Bulk (tier) prices in rupiah (0.6.37 campaign): a dining chair in two finishes at Rp1.950.000,
| 1–3 at the regular price, 4–5 at 5% off, 6+ at 10% off (the product's own bulk prices, counted per
| product), and how they meet flash sales, vouchers and taxes.
*/

$chair = fn (array $tiers = [['min_qty' => 4, 'type' => 'percent_off', 'value' => 500], ['min_qty' => 6, 'type' => 'percent_off', 'value' => 1000]], int $price = 1950000) => [
    'CHAIR' => ['type' => 'variable', 'options' => [['id' => 'f', 'name' => 'Finish', 'values' => [['id' => 'n', 'label' => 'Natural Teak'], ['id' => 's', 'label' => 'Smoked Teak']]]],
        'variants' => [['id' => 'cn', 'options' => ['f' => 'n'], 'sku' => 'CHAIR-N', 'price' => $price], ['id' => 'cs', 'options' => ['f' => 's'], 'sku' => 'CHAIR-S', 'price' => $price]],
        'tiers' => $tiers],
];
$sale = function (array $v, array $item = []): FlashSale {
    $sale = FlashSale::query()->create(['name' => '12.12', 'slug' => 'twelve', 'starts_at' => now()->subHour(), 'ends_at' => now()->addHour()]);
    $sale->items()->create([...['product_id' => $v['CHAIR-N']->product_id, 'discount_type' => 'percent_off', 'discount_value' => 700], ...$item]);

    return $sale;
};
$voucher = fn (array $attributes) => Voucher::query()->create([...['name' => 'Promo', 'code' => 'HEMAT', 'type' => 'percent', 'value' => 1000], ...$attributes]);

return [
    'below the first step the regular price applies' => [
        'products' => $chair(),
        'cart' => [['CHAIR-N', 3]],
        'expect' => ['lines' => ['CHAIR-N' => [1950000, 5850000]], 'sources' => ['CHAIR-N' => 'base']],
    ],
    '4 chairs: 5% off each, in whole rupiah' => [
        'products' => $chair(),
        'cart' => [['CHAIR-N', 4]],
        'expect' => ['lines' => ['CHAIR-N' => [1852500, 7410000]], 'sources' => ['CHAIR-N' => 'tier'],
            'check' => fn ($state) => expect($state->lines['CHAIR-N']->regularUnitPrice)->toBe(1950000)->and($state->lines['CHAIR-N']->onSale)->toBeFalse()],
    ],
    '6 chairs: 10% off each' => [
        'products' => $chair(),
        'cart' => [['CHAIR-N', 6]],
        'expect' => ['lines' => ['CHAIR-N' => [1755000, 10530000]]],
    ],
    'two finishes count together: 2 + 1 is 3, still the regular price' => [
        'products' => $chair(),
        'cart' => [['CHAIR-N', 2], ['CHAIR-S', 1]],
        'expect' => ['lines' => ['CHAIR-N' => [1950000, 3900000], 'CHAIR-S' => [1950000, 1950000]]],
    ],
    'two finishes count together: 2 + 2 reach the 4-chair price on both lines' => [
        'products' => $chair(),
        'cart' => [['CHAIR-N', 2], ['CHAIR-S', 2]],
        'expect' => ['lines' => ['CHAIR-N' => [1852500, 3705000], 'CHAIR-S' => [1852500, 3705000]], 'totals' => ['subtotal' => 7410000]],
    ],
    'a finish\'s own tier counts only that finish' => [
        'products' => $chair([['min_qty' => 3, 'type' => 'amount_off', 'value' => 100000, 'variant' => 'cs']]),
        'cart' => [['CHAIR-N', 2], ['CHAIR-S', 2]],
        'expect' => ['lines' => ['CHAIR-N' => [1950000, 3900000], 'CHAIR-S' => [1950000, 3900000]]],
    ],
    'percent tiers round half up to whole rupiah' => [
        // 5% of Rp1.999.999 is Rp99.999,95: Rp100.000 off.
        'products' => $chair(price: 1999999),
        'cart' => [['CHAIR-N', 4]],
        'expect' => ['lines' => ['CHAIR-N' => [1899999, 7599996]]],
    ],
    'a deeper flash sale wins over the bulk price' => [
        'products' => $chair(),
        'setup' => fn ($v) => $sale($v, ['discount_value' => 2000]),
        'cart' => [['CHAIR-N', 4]],
        'expect' => ['lines' => ['CHAIR-N' => [1560000, 6240000]], 'sources' => ['CHAIR-N' => 'flash_sale']],
    ],
    'a deeper bulk price wins over the flash sale (never stacked)' => [
        'products' => $chair(),
        'setup' => fn ($v) => $sale($v, ['discount_value' => 700]),
        'cart' => [['CHAIR-N', 6]],
        'expect' => ['lines' => ['CHAIR-N' => [1755000, 10530000]], 'sources' => ['CHAIR-N' => 'tier'],
            'check' => fn ($state) => expect($state->lines['CHAIR-N']->onSale)->toBeFalse()],
    ],
    'flash sale units counted for its cap only when the sale price wins' => [
        'products' => $chair(),
        'setup' => fn ($v) => $sale($v, ['discount_value' => 700, 'quantity_limit' => 10]),
        'cart' => [['CHAIR-N', 6]],
        'expect' => ['check' => fn ($state) => expect($state->data['flash_sale_qty'] ?? [])->toBe([])],
    ],
    'a percent voucher comes off the bulk price' => [
        'products' => $chair(),
        'setup' => fn () => $voucher([]),
        'codes' => ['HEMAT'],
        'cart' => [['CHAIR-N', 4]],
        'expect' => ['totals' => ['subtotal' => 7410000, 'discount' => 741000, 'total' => 6669000]],
    ],
    '"not for items on sale" still applies to bulk-priced lines (they are not on sale)' => [
        'products' => $chair(),
        'setup' => fn () => $voucher(['exclude_sale_items' => true]),
        'codes' => ['HEMAT'],
        'cart' => [['CHAIR-N', 4]],
        'expect' => ['totals' => ['discount' => 741000], 'codes' => ['HEMAT']],
    ],
    'a fixed voucher comes off the bulk-priced total' => [
        'products' => $chair(),
        'setup' => fn () => $voucher(['type' => 'fixed_cart', 'value' => 250000]),
        'codes' => ['HEMAT'],
        'cart' => [['CHAIR-N', 2], ['CHAIR-S', 2]],
        'expect' => ['totals' => ['subtotal' => 7410000, 'discount' => 250000, 'total' => 7160000],
            'check' => fn ($state) => expect($state->lines['CHAIR-N']->discount() + $state->lines['CHAIR-S']->discount())->toBe(250000)],
    ],
    'taxes added on top are worked out on the bulk price' => [
        'products' => $chair(),
        'setup' => function () {
            app(ToggleFeature::class)->handle('taxes', true);
            app(StoreSettings::class)->saveSection('taxes', ['prices_include_tax' => false, 'based_on' => 'store']);
            TaxRate::query()->create(['name' => 'PPN', 'rate' => 1100, 'tax_class' => 'standard']);
        },
        'cart' => [['CHAIR-N', 4]],
        'expect' => ['totals' => ['subtotal' => 7410000, 'tax' => 815100, 'total' => 8225100]],
    ],
    'taxes included are taken out of the bulk price' => [
        'products' => $chair(),
        'setup' => function () {
            app(ToggleFeature::class)->handle('taxes', true);
            app(StoreSettings::class)->saveSection('taxes', ['prices_include_tax' => true, 'based_on' => 'store']);
            TaxRate::query()->create(['name' => 'PPN', 'rate' => 1100, 'tax_class' => 'standard']);
        },
        'cart' => [['CHAIR-N', 4]],
        // Rp7.410.000 including 11%: Rp734.324 of tax (7.410.000 × 11 / 111, rounded), the total unchanged.
        'expect' => ['totals' => ['subtotal' => 7410000, 'tax' => 734324, 'total' => 7410000]],
    ],
    'a pricing rule counted per product beats the product\'s own tier' => [
        'products' => $chair(),
        'setup' => function ($v) {
            PriceRule::query()->create(['name' => 'Dining sets', 'scope' => 'products', 'quantity_basis' => 'product',
                'tiers' => [['min_qty' => 4, 'type' => 'percent_off', 'value' => 800]]])
                ->targets()->create(['target_type' => 'product', 'target_id' => $v['CHAIR-N']->product_id]);
        },
        'cart' => [['CHAIR-N', 3], ['CHAIR-S', 1]],
        'expect' => ['lines' => ['CHAIR-N' => [1794000, 5382000], 'CHAIR-S' => [1794000, 1794000]], 'sources' => ['CHAIR-N' => 'price_rule']],
    ],
    'a role\'s wholesale price applies from one unit, and bulk steps below it still win' => [
        'products' => $chair(),
        'setup' => fn () => PriceRule::query()->create(['name' => 'Trade', 'audience' => 'roles', 'roles' => ['Trade'],
            'tiers' => [['min_qty' => 1, 'type' => 'percent_off', 'value' => 700]]]),
        'customer' => 'role:Trade',
        'cart' => [['CHAIR-N', 1]],
        'expect' => ['lines' => ['CHAIR-N' => [1813500, 1813500]], 'sources' => ['CHAIR-N' => 'price_rule']],
    ],
    'the bulk step below a role\'s price wins once reached (every finish counts)' => [
        'products' => $chair(),
        'setup' => fn () => PriceRule::query()->create(['name' => 'Trade', 'audience' => 'roles', 'roles' => ['Trade'],
            'tiers' => [['min_qty' => 1, 'type' => 'percent_off', 'value' => 700]]]),
        'customer' => 'role:Trade',
        'cart' => [['CHAIR-N', 1], ['CHAIR-S', 5]],
        'expect' => ['lines' => ['CHAIR-N' => [1755000, 1755000], 'CHAIR-S' => [1755000, 8775000]], 'sources' => ['CHAIR-N' => 'tier']],
    ],
];
