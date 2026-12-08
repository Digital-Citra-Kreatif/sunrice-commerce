<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Reviews\Models\Review;

/*
 * Shop → Reviews: the one search box also finds reviews by their product
 * (title, a variant's SKU or name), and ?product= opens the list for one
 * product, shown as a removable chip.
 */

beforeEach(function () {
    checkoutStore();
    $this->mug = Product::query()->sole();
    publishProduct(['variants' => [['id' => 'three', 'sku' => 'SNJ-3S', 'price' => 900000]]], title: 'Senja Sofa');
    $this->sofa = Product::query()->whereKeyNot($this->mug->id)->sole();
    Variant::query()->where('sku', 'SNJ-3S')->update(['title' => 'Tiga dudukan']);
    $review = fn (Product $p, string $name, int $rating, string $body, string $status = 'approved') => Review::query()
        ->create(['product_id' => $p->id, 'name' => $name, 'email' => strtolower($name).'@example.com', 'rating' => $rating, 'body' => $body, 'status' => $status]);
    $review($this->mug, 'Budi', 5, 'Keeps coffee warm.');
    $review($this->sofa, 'Sari', 4, 'Comfortable seat.');
    $review($this->sofa, 'Tono', 2, 'The cushion sags.', 'pending');
    actingAsUserWith(['commerce.reviews.manage']);
});

/** The names of the reviewers listed for this query string. @return list<string> */
function listedReviewers(string $query = ''): array
{
    $props = test()->get('/admin/commerce/reviews'.$query)->assertOk()->viewData('page')['props'];

    return collect($props['rows']['data'])->map(fn (array $row) => explode(' ', $row['name'])[0])->sort()->values()->all();
}

it('finds reviews by product title in any case, SKU or variant name, and still by reviewer or text', function () {
    expect(listedReviewers('?search=senja'))->toBe(['Sari', 'Tono'])
        ->and(listedReviewers('?search=SOFA'))->toBe(['Sari', 'Tono'])
        ->and(listedReviewers('?search=snj-3'))->toBe(['Sari', 'Tono'])
        ->and(listedReviewers('?search=tiga'))->toBe(['Sari', 'Tono'])
        ->and(listedReviewers('?search=mug'))->toBe(['Budi'])
        ->and(listedReviewers('?search=budi'))->toBe(['Budi'])
        ->and(listedReviewers('?search=sari%40example'))->toBe(['Sari'])
        ->and(listedReviewers('?search=cushion'))->toBe(['Tono'])
        ->and(listedReviewers('?search=nothing-like-this'))->toBe([])
        // LIKE wildcards in the term are plain characters.
        ->and(listedReviewers('?search=%25'))->toBe([])
        ->and(listedReviewers())->toBe(['Budi', 'Sari', 'Tono']);
});

it('combines the product search with the other filters', function () {
    expect(listedReviewers('?search=senja&filters[status]=pending'))->toBe(['Tono'])
        ->and(listedReviewers('?search=senja&filters[rating]=4'))->toBe(['Sari'])
        ->and(listedReviewers('?search=mug&filters[status]=pending'))->toBe([]);
});

it('opens the list for one product from ?product=, shown as a removable chip', function () {
    $this->get("/admin/commerce/reviews?product={$this->sofa->id}")->assertOk()->assertInertia(fn ($page) => $page
        ->where('meta.filters.product', (string) $this->sofa->id)
        ->where('searchPlaceholder', 'Search reviews or products')
        ->where('filters.0', ['key' => 'product', 'label' => 'Product', 'type' => 'chip',
            'options' => [['value' => (string) $this->sofa->id, 'label' => 'Senja Sofa']]])
        ->has('rows.data', 2));

    expect(listedReviewers("?product={$this->sofa->id}"))->toBe(['Sari', 'Tono'])
        // The list writes it back as filters[product]; it combines with search and the other filters.
        ->and(listedReviewers("?filters[product]={$this->sofa->id}&filters[status]=approved"))->toBe(['Sari'])
        ->and(listedReviewers("?product={$this->sofa->id}&search=cushion"))->toBe(['Tono'])
        ->and(listedReviewers("?product={$this->mug->id}&search=senja"))->toBe([]);

    // Without it, there's no chip; the selects are unchanged.
    $this->get('/admin/commerce/reviews')->assertInertia(fn ($page) => $page
        ->where('filters.0.key', 'status')->where('meta.filters', []));
});

it('gives the product editor the review count for its "Reviews" link', function () {
    $entry = $this->sofa->entry_id;
    actingAsSuperAdmin();
    $this->getJson("/admin/commerce/api/products/{$entry}")->assertOk()
        ->assertJsonPath('data.id', $this->sofa->id)->assertJsonPath('data.reviews_count', 2);
    // With the reviews module off there is no link.
    app(ToggleFeature::class)->handle('reviews', false);
    $this->getJson("/admin/commerce/api/products/{$entry}")->assertOk()->assertJsonPath('data.reviews_count', null);
});

it('says the panel words in Indonesian', function () {
    app()->setLocale('id');
    expect(__('Search reviews or products'))->toBe('Cari ulasan atau produk')
        ->and(__('Reviews (:count)', ['count' => 2]))->toBe('Ulasan (2)')
        ->and(__('Clear search'))->toBe('Hapus pencarian')
        ->and(__('Remove filter :filter', ['filter' => 'Produk']))->toBe('Hapus filter Produk');
});

it('lists a page of reviews in a fixed number of queries', function () {
    $count = function (): int {
        DB::flushQueryLog();
        DB::enableQueryLog();
        $this->get('/admin/commerce/reviews?search=o')->assertOk();

        return count(DB::getQueryLog());
    };
    $count(); // settings and caches warm up on the first page
    $few = $count();
    foreach (range(1, 12) as $i) {
        Review::query()->create(['product_id' => $i % 2 ? $this->sofa->id : $this->mug->id, 'name' => "Rio {$i}", 'rating' => 3, 'body' => 'ok', 'status' => 'approved']);
    }
    expect($count())->toBe($few);
});
