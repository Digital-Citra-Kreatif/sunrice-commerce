<?php

declare(strict_types=1);

use Sunrice\Commerce\Contracts\ShippingQuoter;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Pricing\CalculationState;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Taxes\TaxRate;

/*
| The voucher test matrix: each type against its key conditions, stacking,
| rounding in rupiah, taxes included in prices and spend tiers. HTTP-level
| behaviour (messages in the cart, rate limits, links, redemptions) lives in
| tests/Feature/Promotions/VoucherMatrixTest.php.
*/

$voucher = function (array $attributes, array $targets = []): Voucher {
    $voucher = Voucher::query()->create([...['name' => 'Promo', 'code' => 'HEMAT', 'type' => 'percent', 'value' => 1000], ...$attributes]);
    foreach ($targets as [$mode, $type, $id]) {
        $voucher->targets()->create(['mode' => $mode, 'target_type' => $type, 'target_id' => $id]);
    }

    return $voucher;
};
$automatic = fn (array $attributes, array $targets = []) => $voucher([...['code' => null, 'automatic' => true, 'name' => 'Auto'], ...$attributes], $targets);
$products = ['MUG' => 50000, 'TEA' => 25000, 'PEN' => 3333];
$odd = ['PEN' => 3333, 'INK' => 1111, 'CUP' => 5555];
$discounts = fn (array $expected) => function (CalculationState $state) use ($expected) {
    foreach ($expected as $sku => $amount) {
        expect($state->lines[$sku]->discount())->toBe($amount, "discount on {$sku}");
    }
};
$shipping = function (int $cost) {
    app()->instance(ShippingQuoter::class, new class($cost) implements ShippingQuoter
    {
        public function __construct(private int $cost) {}

        public function rates(CalculationState $state): array
        {
            return [['id' => 'flat_rate:flat', 'method' => 'flat_rate', 'label' => 'Flat', 'cost' => $this->cost]];
        }
    });
};
$jakarta = ['destination' => ['country' => 'ID', 'province_code' => '31', 'city_code' => '31.71'], 'shippingRate' => 'flat_rate:flat'];

return [
    // Rounding in rupiah: percent rounds half up, every split adds up to the whole.
    'percent rounds half up and spreads to the rupiah' => [
        'products' => $odd,
        'setup' => fn () => $voucher(['value' => 1000]),
        'codes' => ['HEMAT'],
        'cart' => [['PEN', 1], ['INK', 1], ['CUP', 1]],
        // 10% of 9999 = 999.9 → 1000; 333.3 / 111.1 / 555.5 → the leftover rupiah goes to the largest remainder
        'expect' => ['totals' => ['subtotal' => 9999, 'discount' => 1000, 'total' => 8999], 'check' => $discounts(['PEN' => 333, 'INK' => 111, 'CUP' => 556])],
    ],
    'an amount off the order spreads in proportion to the rupiah' => [
        'products' => $odd,
        'setup' => fn () => $voucher(['type' => 'fixed_cart', 'value' => 5000]),
        'codes' => ['HEMAT'],
        'cart' => [['PEN', 1], ['INK', 1], ['CUP', 1]],
        'expect' => ['totals' => ['discount' => 5000], 'check' => $discounts(['PEN' => 1667, 'INK' => 555, 'CUP' => 2778])],
    ],
    'percent with a maximum, spread over the eligible lines only' => [
        'products' => $products,
        'setup' => fn ($v) => $voucher(['value' => 5000, 'max_discount' => 30001], [['include', 'product', $v['MUG']->product_id], ['include', 'product', $v['PEN']->product_id]]),
        'codes' => ['HEMAT'],
        'cart' => [['MUG', 1], ['TEA', 2], ['PEN', 3]],
        // 50% of 59999 = 30000 (below the cap); tea isn't eligible
        'expect' => ['totals' => ['discount' => 30000], 'check' => $discounts(['MUG' => 25000, 'TEA' => 0, 'PEN' => 5000])],
    ],

    // Taxes included in prices: the discount takes its share of the tax with it.
    'a discount with prices including tax lowers the tax in it' => [
        'products' => ['MUG' => 111000],
        'setup' => function () use ($voucher) {
            app(ToggleFeature::class)->handle('taxes', true);
            app(StoreSettings::class)->saveSection('taxes', ['prices_include_tax' => true, 'based_on' => 'shipping']);
            TaxRate::query()->create(['name' => 'PPN', 'rate' => 1100, 'tax_class' => 'standard']);
            $voucher(['value' => 1000]);
        },
        'codes' => ['HEMAT'],
        'cart' => [['MUG', 1]],
        'expect' => ['totals' => ['subtotal' => 111000, 'discount' => 11100, 'tax' => 9900, 'total' => 99900]],
    ],

    // Conditions
    'maximum spend refuses a bigger cart' => [
        'products' => $products,
        'setup' => fn () => $voucher(['max_subtotal' => 60000]),
        'codes' => ['HEMAT'],
        'cart' => [['MUG', 2]],
        'expect' => ['codes' => [], 'notices' => ['voucher_max_subtotal']],
    ],
    'minimum items counted on the eligible items' => [
        'products' => $products,
        'setup' => fn ($v) => $voucher(['min_quantity' => 2, 'subtotal_basis' => 'eligible'], [['include', 'product', $v['TEA']->product_id]]),
        'codes' => ['HEMAT'],
        'cart' => [['MUG', 3], ['TEA', 1]],
        'expect' => ['codes' => [], 'notices' => ['voucher_min_quantity']],
    ],
    'no eligible items says so' => [
        'products' => $products,
        'setup' => fn ($v) => $voucher([], [['include', 'product', $v['TEA']->product_id]]),
        'codes' => ['HEMAT'],
        'cart' => [['MUG', 1]],
        'expect' => ['codes' => [], 'notices' => ['voucher_no_eligible_items']],
    ],
    'everything excluded leaves nothing eligible' => [
        'products' => $products,
        'setup' => fn ($v) => $voucher([], [['exclude', 'product', $v['MUG']->product_id]]),
        'codes' => ['HEMAT'],
        'cart' => [['MUG', 1]],
        'expect' => ['notices' => ['voucher_no_eligible_items']],
    ],
    'minimum spend counts the items, not what an earlier discount took off' => [
        'products' => $products,
        'setup' => function () use ($voucher, $automatic) {
            $automatic(['value' => 1000]);
            $voucher(['type' => 'fixed_cart', 'value' => 10000, 'min_subtotal' => 100000]);
        },
        'codes' => ['HEMAT'],
        'cart' => [['MUG', 2]],
        // The shopper sees a subtotal of Rp100.000: the code's Rp100.000 minimum is met.
        'expect' => ['codes' => ['HEMAT'], 'totals' => ['subtotal' => 100000, 'discount' => 20000]],
    ],
    'a voucher that ended a second ago is expired' => [
        'products' => $products,
        'setup' => fn () => $voucher(['ends_at' => now()->subSecond()]),
        'codes' => ['HEMAT'],
        'cart' => [['MUG', 1]],
        'expect' => ['notices' => ['voucher_expired']],
    ],
    'codes are found whatever their case and spaces' => [
        'products' => $products,
        'setup' => fn () => $voucher(['code' => 'Hemat-10']),
        'codes' => ['hemat-10'],
        'cart' => [['MUG', 1]],
        'expect' => ['codes' => ['HEMAT-10'], 'totals' => ['discount' => 5000]],
    ],
    'an automatic discount for a list of customers skips guests' => [
        'products' => $products,
        'setup' => fn () => $automatic(['audience' => 'customers'])->customers()->create(['email' => 'customer@example.com']),
        'cart' => [['MUG', 1]],
        'expect' => ['totals' => ['discount' => 0], 'notices' => []],
    ],
    'an automatic discount for a list of customers applies to them' => [
        'products' => $products,
        'setup' => fn () => $automatic(['audience' => 'customers'])->customers()->create(['email' => 'customer@example.com']),
        'customer' => 'customer',
        'cart' => [['MUG', 1]],
        'expect' => ['totals' => ['discount' => 5000]],
    ],

    // Stacking
    'automatic discounts apply by priority, each on what is left' => [
        'products' => $products,
        'setup' => function () use ($automatic) {
            $automatic(['name' => 'Fixed', 'type' => 'fixed_cart', 'value' => 10000, 'priority' => 10]);
            $automatic(['name' => 'Percent', 'value' => 1000, 'priority' => 1]);
        },
        'cart' => [['MUG', 2]],
        // 10000 first, then 10% of 90000
        'expect' => ['totals' => ['discount' => 19000]],
    ],
    'an exclusive automatic discount stops lower ones' => [
        'products' => $products,
        'setup' => function () use ($automatic) {
            $automatic(['name' => 'Big', 'value' => 2000, 'priority' => 10, 'exclusive' => true]);
            $automatic(['name' => 'Small', 'value' => 1000, 'priority' => 1]);
        },
        'cart' => [['MUG', 2]],
        'expect' => ['totals' => ['discount' => 20000], 'notices' => []],
    ],
    'an exclusive code is refused next to an automatic discount' => [
        'products' => $products,
        'setup' => function () use ($voucher, $automatic) {
            $automatic(['name' => 'Ramadan', 'value' => 1000]);
            $voucher(['code' => 'SOLO', 'exclusive' => true]);
        },
        'codes' => ['SOLO'],
        'cart' => [['MUG', 2]],
        'expect' => ['codes' => [], 'notices' => ['voucher_not_combinable'], 'totals' => ['discount' => 10000],
            'check' => fn ($state) => expect($state->notices[0]['message'])->toBe('This code can\'t be combined with Ramadan.')],
    ],
    'a second code after a percent code works on what is left' => [
        'products' => $products,
        'setup' => function () use ($voucher) {
            $voucher(['code' => 'A', 'value' => 1000]);
            $voucher(['code' => 'B', 'type' => 'fixed_cart', 'value' => 100000]);
        },
        'codes' => ['A', 'B'],
        'cart' => [['MUG', 2]],
        'expect' => ['codes' => ['A', 'B'], 'totals' => ['discount' => 100000, 'total' => 0]],
    ],
    'an amount off each item after a percent discount stops at what is left on the line' => [
        'products' => $products,
        'setup' => function () use ($voucher, $automatic) {
            $automatic(['value' => 5000]);
            $voucher(['type' => 'fixed_item', 'value' => 20000]);
        },
        'codes' => ['HEMAT'],
        'cart' => [['TEA', 2]],
        // 50% → 25000 left, then 20000 × 2 capped at 25000
        'expect' => ['totals' => ['discount' => 50000, 'total' => 0]],
    ],
    'free shipping with a minimum spend joins a percent code' => [
        'products' => $products,
        'setup' => function () use ($voucher, $shipping) {
            $shipping(30000);
            $voucher(['code' => 'A', 'value' => 1000, 'combinable' => false]);
            $voucher(['code' => 'ONGKIR', 'type' => 'free_shipping', 'value' => 0, 'min_subtotal' => 100000, 'combinable' => false]);
        },
        'context' => $jakarta,
        'codes' => ['A', 'ONGKIR'],
        'cart' => [['MUG', 2]],
        'expect' => ['codes' => ['A', 'ONGKIR'], 'totals' => ['discount' => 10000, 'shipping' => 30000, 'shipping_discount' => 30000, 'total' => 90000]],
    ],
    'free shipping under its minimum spend says how much more' => [
        'products' => $products,
        'setup' => function () use ($voucher, $shipping) {
            $shipping(30000);
            $voucher(['code' => 'ONGKIR', 'type' => 'free_shipping', 'value' => 0, 'min_subtotal' => 100000]);
        },
        'context' => $jakarta,
        'codes' => ['ONGKIR'],
        'cart' => [['MUG', 1]],
        'expect' => ['codes' => [], 'totals' => ['shipping_discount' => 0],
            'check' => fn ($state) => expect($state->notices[0]['message'])->toBe('Spend at least Rp100.000 to use this code (Rp50.000 more).')],
    ],

    // Buy X get Y
    'buy X get Y: a "get" item alone is not free' => [
        'products' => $products,
        'setup' => fn ($v) => $voucher(['type' => 'buy_x_get_y', 'value' => 0, 'bxgy' => ['buy_qty' => 1, 'get_qty' => 1, 'get_type' => 'free', 'get_value' => 0]],
            [['get', 'product', $v['TEA']->product_id]]),
        'codes' => ['HEMAT'],
        'cart' => [['TEA', 1]],
        // "Buy any 1, get a tea free": the tea can't be both the one bought and the one free. The code isn't
        // applied (no code that takes off nothing): the shopper is told what the offer needs.
        'expect' => ['totals' => ['discount' => 0], 'codes' => [], 'notices' => ['voucher_bxgy_incomplete'],
            'check' => fn ($state) => expect($state->notices[0]['message'])->toBe('Buy 1 and add 1 more of the eligible products to use this code.')],
    ],
    'buy X get Y: any item bought, the "get" item free' => [
        'products' => $products,
        'setup' => fn ($v) => $voucher(['type' => 'buy_x_get_y', 'value' => 0, 'bxgy' => ['buy_qty' => 1, 'get_qty' => 1, 'get_type' => 'free', 'get_value' => 0]],
            [['get', 'product', $v['TEA']->product_id]]),
        'codes' => ['HEMAT'],
        'cart' => [['MUG', 1], ['TEA', 2]],
        // One mug pays for one tea; the second tea can pay for… nothing left to get free but itself.
        'expect' => ['totals' => ['discount' => 25000], 'check' => $discounts(['MUG' => 0, 'TEA' => 25000])],
    ],
    'buy X get Y: overlapping buy and get lists count each unit once' => [
        'products' => $products,
        'setup' => fn ($v) => $voucher(['type' => 'buy_x_get_y', 'value' => 0, 'bxgy' => ['buy_qty' => 2, 'get_qty' => 1, 'get_type' => 'free', 'get_value' => 0]],
            [['buy', 'product', $v['MUG']->product_id], ['buy', 'product', $v['TEA']->product_id], ['get', 'product', $v['TEA']->product_id]]),
        'codes' => ['HEMAT'],
        'cart' => [['TEA', 2]],
        // Two teas bought, none left to be the free one.
        'expect' => ['totals' => ['discount' => 0]],
    ],
    'buy X get Y: overlapping lists, enough units' => [
        'products' => $products,
        'setup' => fn ($v) => $voucher(['type' => 'buy_x_get_y', 'value' => 0, 'bxgy' => ['buy_qty' => 2, 'get_qty' => 1, 'get_type' => 'free', 'get_value' => 0]],
            [['buy', 'product', $v['MUG']->product_id], ['buy', 'product', $v['TEA']->product_id], ['get', 'product', $v['TEA']->product_id]]),
        'codes' => ['HEMAT'],
        'cart' => [['MUG', 1], ['TEA', 2]],
        'expect' => ['totals' => ['discount' => 25000]],
    ],
    'buy X get Y: an amount off the "get" units' => [
        'products' => $products,
        'setup' => fn ($v) => $voucher(['type' => 'buy_x_get_y', 'value' => 0, 'bxgy' => ['buy_qty' => 1, 'get_qty' => 2, 'get_type' => 'amount_off', 'get_value' => 30000]],
            [['buy', 'product', $v['MUG']->product_id], ['get', 'product', $v['TEA']->product_id]]),
        'codes' => ['HEMAT'],
        'cart' => [['MUG', 1], ['TEA', 3]],
        // 2 teas get up to 30000 off each: their whole 25000
        'expect' => ['totals' => ['discount' => 50000]],
    ],
    'buy X get Y on sale items is left out with "not on sale"' => [
        'products' => ['MUG' => ['price' => 50000, 'compare_at_price' => 60000], 'TEA' => 25000],
        'setup' => fn () => $voucher(['type' => 'buy_x_get_y', 'value' => 0, 'exclude_sale_items' => true, 'bxgy' => ['buy_qty' => 1, 'get_qty' => 1, 'get_type' => 'free', 'get_value' => 0]]),
        'codes' => ['HEMAT'],
        'cart' => [['MUG', 2], ['TEA', 1]],
        'expect' => ['totals' => ['discount' => 0]],
    ],

    // Spend tiers
    'spend tiers: below the first tier there is nothing' => [
        'products' => $products,
        'setup' => fn () => $automatic(['value' => 500, 'tiers' => [['min_subtotal' => 100000, 'value' => 500], ['min_subtotal' => 200000, 'value' => 1000]]]),
        'cart' => [['MUG', 1]],
        'expect' => ['totals' => ['discount' => 0], 'notices' => []],
    ],
    'spend tiers: the first tier' => [
        'products' => $products,
        'setup' => fn () => $automatic(['value' => 500, 'tiers' => [['min_subtotal' => 100000, 'value' => 500], ['min_subtotal' => 200000, 'value' => 1000]]]),
        'cart' => [['MUG', 3]],
        'expect' => ['totals' => ['discount' => 7500]],
    ],
    'spend tiers: the highest tier reached wins' => [
        'products' => $products,
        'setup' => fn () => $automatic(['value' => 500, 'tiers' => [['min_subtotal' => 200000, 'value' => 1000], ['min_subtotal' => 100000, 'value' => 500]]]),
        'cart' => [['MUG', 4]],
        'expect' => ['totals' => ['discount' => 20000]],
    ],
    'spend tiers on an amount off the order' => [
        'products' => $products,
        'setup' => fn () => $voucher(['type' => 'fixed_cart', 'value' => 10000, 'tiers' => [['min_subtotal' => 100000, 'value' => 10000], ['min_subtotal' => 150000, 'value' => 25000]]]),
        'codes' => ['HEMAT'],
        'cart' => [['MUG', 3]],
        'expect' => ['codes' => ['HEMAT'], 'totals' => ['discount' => 25000]],
    ],
    'spend tiers on a code below the first tier say how much more' => [
        'products' => $products,
        'setup' => fn () => $voucher(['type' => 'fixed_cart', 'value' => 10000, 'tiers' => [['min_subtotal' => 100000, 'value' => 10000]]]),
        'codes' => ['HEMAT'],
        'cart' => [['MUG', 1]],
        'expect' => ['codes' => [], 'notices' => ['voucher_min_subtotal'],
            'check' => fn ($state) => expect($state->notices[0]['message'])->toBe('Spend at least Rp100.000 to use this code (Rp50.000 more).')],
    ],
];
