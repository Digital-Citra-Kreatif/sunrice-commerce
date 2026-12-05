<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Settings\StoreSettings;

it('counts the same published products as the catalog search and localizes the message', function () {
    app(ScaffoldStore::class)->handle();
    publishProduct(['variants' => [['id' => 'one', 'sku' => 'MUG-1', 'price' => 1000, 'track_stock' => true, 'initial_stock' => 0]]], title: 'Bamboo Mug');
    $hidden = publishProduct(['variants' => [['id' => 'two', 'sku' => 'MUG-2', 'price' => 1000]]], title: 'Hidden Mug');
    unpublishEntry($hidden);

    $this->getJson('/commerce/api/product-search/count?q=mug')
        ->assertOk()->assertJson(['count' => 1, 'message' => 'Ditemukan 1 produk', 'suggestion' => null]);
    $this->get('/products?q=mug')->assertOk()->assertSee('Bamboo Mug')->assertDontSee('Hidden Mug');
    $this->getJson('/en/commerce/api/product-search/count?q=missing')
        ->assertOk()->assertExactJson(['count' => 0, 'message' => 'No products found', 'html' => '', 'suggestion' => null, 'suggestion_message' => null]);
    $this->getJson('/commerce/api/product-search/count?q=MUG-1')->assertOk()->assertJsonPath('count', 1);
    $this->getJson('/commerce/api/product-search/count?q=%20%20')->assertUnprocessable()->assertJsonValidationErrors('q');

    app(StoreSettings::class)->saveSection('catalog', ['hide_out_of_stock' => true]);
    $this->getJson('/commerce/api/product-search/count?q=mug')->assertOk()->assertJsonPath('count', 0);
});

it('answers nothing below the live search minimum, without a lookup (storefront.live_search_min_chars, default 3)', function () {
    app(ScaffoldStore::class)->handle();
    publishProduct(['variants' => [['id' => 'one', 'sku' => '12', 'price' => 1000]]], title: 'Tabletop Lamp');
    expect(config('commerce.storefront.live_search_min_chars'))->toBe(3);

    DB::enableQueryLog();
    $this->getJson('/en/commerce/api/product-search/count?q=%20ta%20')
        ->assertOk()->assertExactJson(['count' => 0, 'message' => '', 'html' => '', 'suggestion' => null, 'suggestion_message' => null, 'min_chars' => 3]);
    $this->getJson('/en/commerce/api/product-search/count?q=12')->assertOk()->assertJsonPath('count', 0)->assertJsonPath('min_chars', 3);
    $lookups = array_filter(DB::getQueryLog(), fn (array $query): bool => str_contains($query['query'], 'commerce_products'));
    expect($lookups)->toBe([]);

    $this->getJson('/en/commerce/api/product-search/count?q=tab')->assertOk()->assertJsonPath('count', 1);

    // At least 1, whatever the config says; characters, not bytes.
    config(['commerce.storefront.live_search_min_chars' => 0]);
    $this->getJson('/en/commerce/api/product-search/count?q=t')->assertOk()->assertJsonPath('count', 1);
    config(['commerce.storefront.live_search_min_chars' => 2]);
    $this->getJson('/en/commerce/api/product-search/count?q=%C3%A9')->assertOk()->assertJsonPath('min_chars', 2);
});

it('gives the minimum to commerce.js and the shop\'s search form', function () {
    app(ScaffoldStore::class)->handle();
    publishProduct(['variants' => [['id' => 'one', 'sku' => 'A1', 'price' => 1000]]], title: 'Lamp');
    config(['commerce.storefront.live_search_min_chars' => 4]);

    $this->get('/products')->assertOk()->assertSee('data-commerce-search-min="4"', false);
});
