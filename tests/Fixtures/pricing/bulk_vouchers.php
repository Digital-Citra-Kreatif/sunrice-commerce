<?php

declare(strict_types=1);

use Sunrice\Commerce\Pricing\CalculationState;
use Sunrice\Commerce\Promotions\FlashSales\FlashSale;
use Sunrice\Commerce\Promotions\PriceRules\PriceRule;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;

/*
| "Not for items at a bulk price" (exclude_bulk_priced, 0.6.49): a dining chair at Rp1.950.000 with
| bulk prices (4+ −5%, 6+ −10%: 6 chairs Rp1.755.000 each = Rp10.530.000) next to a lamp at
| Rp500.000 without any. With the condition on, a chair line at a bulk price gets no voucher and
| (spend counted on the eligible products) doesn't count towards the minimum spend or items.
| "Not for items already on sale" keeps its meaning: a bulk price is not a sale.
*/

$products = [
    'CHAIR' => ['price' => 1950000, 'tiers' => [['min_qty' => 4, 'type' => 'percent_off', 'value' => 500], ['min_qty' => 6, 'type' => 'percent_off', 'value' => 1000]]],
    'LAMP' => 500000,
    'VASE' => ['price' => 300000, 'compare_at_price' => 400000],
];
$voucher = function (array $attributes, array $targets = []): Voucher {
    $voucher = Voucher::query()->create([...['name' => 'Promo', 'code' => 'HEMAT', 'type' => 'percent', 'value' => 1000], ...$attributes]);
    foreach ($targets as [$mode, $type, $id]) {
        $voucher->targets()->create(['mode' => $mode, 'target_type' => $type, 'target_id' => $id]);
    }

    return $voucher;
};
$discounts = fn (array $expected) => function (CalculationState $state) use ($expected) {
    foreach ($expected as $sku => $amount) {
        expect($state->lines[$sku]->discount())->toBe($amount, "discount on {$sku}");
    }
};

return [
    'off (the default): a percent voucher comes off the bulk-priced chairs and the lamp' => [
        'products' => $products,
        'setup' => fn () => $voucher([]),
        'codes' => ['HEMAT'],
        'cart' => [['CHAIR', 6], ['LAMP', 1]],
        'expect' => ['totals' => ['subtotal' => 11030000, 'discount' => 1103000], 'codes' => ['HEMAT'], 'sources' => ['CHAIR' => 'tier'],
            'check' => $discounts(['CHAIR' => 1053000, 'LAMP' => 50000])],
    ],
    'on: percent only on the line at its regular price' => [
        'products' => $products,
        'setup' => fn () => $voucher(['exclude_bulk_priced' => true]),
        'codes' => ['HEMAT'],
        'cart' => [['CHAIR', 6], ['LAMP', 1]],
        'expect' => ['totals' => ['subtotal' => 11030000, 'discount' => 50000, 'total' => 10980000], 'codes' => ['HEMAT'], 'notices' => [],
            'check' => function (CalculationState $state) {
                expect($state->lines['CHAIR']->bulkPriced())->toBeTrue()
                    ->and($state->lines['LAMP']->bulkPriced())->toBeFalse()
                    ->and($state->lines['CHAIR']->toArray()['bulk_priced'])->toBeTrue()
                    ->and($state->lines['CHAIR']->discount())->toBe(0);
            }],
    ],
    'on: only bulk-priced items in the bag says why' => [
        'products' => $products,
        'setup' => fn () => $voucher(['exclude_bulk_priced' => true]),
        'codes' => ['HEMAT'],
        'cart' => [['CHAIR', 6]],
        'expect' => ['totals' => ['discount' => 0], 'codes' => [], 'notices' => ['voucher_bulk_priced'],
            'check' => fn (CalculationState $state) => expect($state->notices[0]['message'])->toBe("This code doesn't apply to items at a bulk price.")],
    ],
    'on: below the first bulk step the chair is at its own price and eligible' => [
        'products' => $products,
        'setup' => fn () => $voucher(['exclude_bulk_priced' => true]),
        'codes' => ['HEMAT'],
        'cart' => [['CHAIR', 3]],
        'expect' => ['lines' => ['CHAIR' => [1950000, 5850000, 585000]], 'codes' => ['HEMAT']],
    ],
    'on: an amount off the order goes on the eligible line only' => [
        'products' => $products,
        'setup' => fn () => $voucher(['type' => 'fixed_cart', 'value' => 200000, 'exclude_bulk_priced' => true]),
        'codes' => ['HEMAT'],
        'cart' => [['CHAIR', 6], ['LAMP', 1]],
        'expect' => ['totals' => ['discount' => 200000], 'check' => $discounts(['CHAIR' => 0, 'LAMP' => 200000])],
    ],
    'on: an amount off the order is capped at the eligible lines' => [
        'products' => $products,
        'setup' => fn () => $voucher(['type' => 'fixed_cart', 'value' => 1000000, 'exclude_bulk_priced' => true]),
        'codes' => ['HEMAT'],
        'cart' => [['CHAIR', 6], ['LAMP', 1]],
        'expect' => ['totals' => ['discount' => 500000], 'check' => $discounts(['CHAIR' => 0, 'LAMP' => 500000])],
    ],
    'on: an amount off each item skips the bulk-priced units' => [
        'products' => $products,
        'setup' => fn () => $voucher(['type' => 'fixed_item', 'value' => 50000, 'exclude_bulk_priced' => true]),
        'codes' => ['HEMAT'],
        'cart' => [['CHAIR', 6], ['LAMP', 2]],
        'expect' => ['totals' => ['discount' => 100000], 'check' => $discounts(['CHAIR' => 0, 'LAMP' => 100000])],
    ],
    'off: an amount off each item includes the bulk-priced units' => [
        'products' => $products,
        'setup' => fn () => $voucher(['type' => 'fixed_item', 'value' => 50000]),
        'codes' => ['HEMAT'],
        'cart' => [['CHAIR', 6], ['LAMP', 2]],
        'expect' => ['totals' => ['discount' => 400000]],
    ],
    'on: buy X get Y counts and frees only items at their regular price' => [
        'products' => $products,
        'setup' => fn () => $voucher(['type' => 'buy_x_get_y', 'value' => 0, 'exclude_bulk_priced' => true, 'bxgy' => ['buy_qty' => 1, 'get_qty' => 1, 'get_type' => 'free', 'get_value' => 0]]),
        'codes' => ['HEMAT'],
        'cart' => [['CHAIR', 6], ['LAMP', 2]],
        'expect' => ['totals' => ['discount' => 500000], 'check' => $discounts(['CHAIR' => 0, 'LAMP' => 500000])],
    ],
    'on: buy X get Y with only bulk-priced items says why' => [
        'products' => $products,
        'setup' => fn () => $voucher(['type' => 'buy_x_get_y', 'value' => 0, 'exclude_bulk_priced' => true, 'bxgy' => ['buy_qty' => 1, 'get_qty' => 1, 'get_type' => 'free', 'get_value' => 0]]),
        'codes' => ['HEMAT'],
        'cart' => [['CHAIR', 6]],
        'expect' => ['totals' => ['discount' => 0], 'codes' => [], 'notices' => ['voucher_bulk_priced']],
    ],
    'on: a minimum spend counted on the eligible products leaves out the bulk-priced chairs' => [
        'products' => $products,
        'setup' => fn () => $voucher(['exclude_bulk_priced' => true, 'min_subtotal' => 1000000, 'subtotal_basis' => 'eligible']),
        'codes' => ['HEMAT'],
        'cart' => [['CHAIR', 6], ['LAMP', 1]],
        'expect' => ['totals' => ['discount' => 0], 'codes' => [], 'notices' => ['voucher_min_subtotal']],
    ],
    'on: a minimum spend counted on the whole cart still counts the chairs (no discount on them)' => [
        'products' => $products,
        'setup' => fn () => $voucher(['exclude_bulk_priced' => true, 'min_subtotal' => 1000000, 'subtotal_basis' => 'cart']),
        'codes' => ['HEMAT'],
        'cart' => [['CHAIR', 6], ['LAMP', 1]],
        'expect' => ['totals' => ['discount' => 50000], 'codes' => ['HEMAT'], 'check' => $discounts(['CHAIR' => 0, 'LAMP' => 50000])],
    ],
    'on: minimum items counted on the eligible products leaves out the bulk-priced chairs' => [
        'products' => $products,
        'setup' => fn () => $voucher(['exclude_bulk_priced' => true, 'min_quantity' => 2, 'subtotal_basis' => 'eligible']),
        'codes' => ['HEMAT'],
        'cart' => [['CHAIR', 6], ['LAMP', 1]],
        'expect' => ['totals' => ['discount' => 0], 'codes' => [], 'notices' => ['voucher_min_quantity']],
    ],
    '"not on sale" alone still gives the discount on bulk-priced lines (bulk is not a sale)' => [
        'products' => $products,
        'setup' => fn () => $voucher(['exclude_sale_items' => true]),
        'codes' => ['HEMAT'],
        'cart' => [['CHAIR', 6], ['VASE', 1]],
        'expect' => ['totals' => ['discount' => 1053000], 'check' => $discounts(['CHAIR' => 1053000, 'VASE' => 0])],
    ],
    '"not at a bulk price" alone still gives the discount on sale lines' => [
        'products' => $products,
        'setup' => fn () => $voucher(['exclude_bulk_priced' => true]),
        'codes' => ['HEMAT'],
        'cart' => [['CHAIR', 6], ['VASE', 1]],
        'expect' => ['totals' => ['discount' => 30000], 'check' => $discounts(['CHAIR' => 0, 'VASE' => 30000])],
    ],
    'both on: only lines at their regular price' => [
        'products' => $products,
        'setup' => fn () => $voucher(['exclude_sale_items' => true, 'exclude_bulk_priced' => true]),
        'codes' => ['HEMAT'],
        'cart' => [['CHAIR', 6], ['VASE', 1], ['LAMP', 1]],
        'expect' => ['totals' => ['discount' => 50000], 'check' => $discounts(['CHAIR' => 0, 'VASE' => 0, 'LAMP' => 50000])],
    ],
    'on: a flash-sale price that beats the bulk price is a sale, not a bulk price' => [
        'products' => $products,
        'setup' => function ($v) use ($voucher) {
            $sale = FlashSale::query()->create(['name' => '12.12', 'slug' => 'twelve', 'starts_at' => now()->subHour(), 'ends_at' => now()->addHour()]);
            $sale->items()->create(['product_id' => $v['CHAIR']->product_id, 'discount_type' => 'percent_off', 'discount_value' => 2000]);
            $voucher(['exclude_bulk_priced' => true]);
        },
        'codes' => ['HEMAT'],
        'cart' => [['CHAIR', 6]],
        'expect' => ['lines' => ['CHAIR' => [1560000, 9360000, 936000]], 'sources' => ['CHAIR' => 'flash_sale'], 'codes' => ['HEMAT']],
    ],
    'on: a pricing rule\'s quantity tier is a bulk price too' => [
        'products' => ['LAMP' => 500000, 'MUG' => 50000],
        'setup' => function ($v) use ($voucher) {
            PriceRule::query()->create(['name' => 'Lamps by the box', 'scope' => 'products', 'tiers' => [['min_qty' => 3, 'type' => 'percent_off', 'value' => 1000]]])
                ->targets()->create(['target_type' => 'product', 'target_id' => $v['LAMP']->product_id]);
            $voucher(['exclude_bulk_priced' => true]);
        },
        'codes' => ['HEMAT'],
        'cart' => [['LAMP', 3], ['MUG', 1]],
        'expect' => ['sources' => ['LAMP' => 'price_rule'], 'totals' => ['discount' => 5000], 'check' => $discounts(['LAMP' => 0, 'MUG' => 5000])],
    ],
    'on: a role price from 1 unit is not a bulk price' => [
        'products' => ['LAMP' => 500000],
        'customer' => 'role:Trade',
        'setup' => function () use ($voucher) {
            PriceRule::query()->create(['name' => 'Trade', 'audience' => 'roles', 'roles' => ['Trade'], 'tiers' => [['min_qty' => 1, 'type' => 'percent_off', 'value' => 700]]]);
            $voucher(['exclude_bulk_priced' => true]);
        },
        'codes' => ['HEMAT'],
        'cart' => [['LAMP', 2]],
        'expect' => ['lines' => ['LAMP' => [465000, 930000, 93000]], 'sources' => ['LAMP' => 'price_rule'], 'codes' => ['HEMAT']],
    ],
    'on: an automatic discount leaves the bulk-priced chairs out too' => [
        'products' => $products,
        'setup' => fn () => $voucher(['code' => null, 'automatic' => true, 'name' => 'Auto', 'exclude_bulk_priced' => true]),
        'cart' => [['CHAIR', 6], ['LAMP', 1]],
        'expect' => ['totals' => ['discount' => 50000], 'check' => $discounts(['CHAIR' => 0, 'LAMP' => 50000])],
    ],
];
