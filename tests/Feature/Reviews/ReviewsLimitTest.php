<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\File;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Features\Actions\ToggleFeature;
use Sunrice\Commerce\Orders\OrderStatus;
use Sunrice\Commerce\Reviews\Models\Review;
use Sunrice\Commerce\Reviews\ProductRating;
use Sunrice\Commerce\Settings\SettingsRegistry;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Storefront\Patterns;
use Sunrice\Commerce\Tests\TestCase;
use Workbench\App\Models\User;

// The product page shows the newest catalog.reviews_on_product approved reviews (default 5); with more, a
// "See all reviews (N)" link goes to the reviews page (/reviews/{product}, 10 a page) and, with commerce.js,
// opens the All reviews dialog, which loads the pages from /reviews/{product}/list.

beforeAll(fn () => TestCase::isolateAppFolder());
afterAll(fn () => TestCase::removeIsolatedAppFolder());

beforeEach(function () {
    File::ensureDirectoryExists(public_path('vendor/commerce/theme'));
    File::put(public_path('vendor/commerce/theme/commerce.js'), '');
    // The reviews as the page renders them in place (deferred-sections is covered by DeferredSectionsTest).
    config(['commerce.storefront.deferred_sections' => false]);
    checkoutStore(['price' => 50000]);
    $this->product = Product::query()->sole();
});

/** $count approved reviews of the mug, "Review 1" the oldest; plus pending and rejected ones that never show. */
function approvedReviews(int $count, int $others = 0): void
{
    $product = test()->product;
    for ($i = 1; $i <= $count; $i++) {
        Review::query()->create(['product_id' => $product->id, 'name' => "Reviewer {$i}", 'rating' => 1 + $i % 5, 'title' => "Review {$i}",
            'body' => "Body of review {$i}.", 'status' => 'approved', 'created_at' => Carbon::parse('2026-01-01')->addDays($i)]);
    }
    for ($i = 1; $i <= $others; $i++) {
        Review::query()->create(['product_id' => $product->id, 'name' => 'Hidden', 'rating' => 1, 'title' => "Hidden {$i}",
            'body' => 'Not approved yet.', 'status' => $i % 2 ? 'pending' : 'rejected', 'created_at' => now()]);
    }
    ProductRating::refresh($product->id);
}

/** @return list<string> the review titles on a page or fragment, in order */
function reviewTitles(string $html): array
{
    $document = HTMLDocument::createFromString($html, LIBXML_NOERROR);

    return array_map(fn ($node) => trim((string) $node->textContent), iterator_to_array($document->querySelectorAll('.commerce-review h3')));
}

function reviewsDocument(string $html): HTMLDocument
{
    return HTMLDocument::createFromString($html, LIBXML_NOERROR);
}

it('shows the newest 5 approved reviews by default, without page links, and links to all of them', function () {
    approvedReviews(23, others: 2);
    expect(app(StoreSettings::class)->get('catalog.reviews_on_product'))->toBe(5);

    $html = $this->get('/products/mug')->assertOk()->getContent();
    $document = reviewsDocument($html);
    $link = $document->querySelector('#reviews [data-commerce-reviews-all]');

    expect(reviewTitles($html))->toBe(['Review 23', 'Review 22', 'Review 21', 'Review 20', 'Review 19'])
        ->and($document->querySelector('#reviews .commerce-pages'))->toBeNull()
        ->and($html)->not->toContain('?reviews=2')->not->toContain('Hidden 1')
        ->and(trim((string) $link?->textContent))->toBe('Lihat semua ulasan (23)')
        ->and($link?->getAttribute('href'))->toBe(url("/reviews/{$this->product->id}"))
        ->and($link?->getAttribute('data-commerce-reviews-all'))->toBe('reviews-dialog')
        // The rating summary and breakdown stay on the page, for all 23.
        ->and($document->querySelector('.commerce-reviews__score')?->textContent)->toContain('23 ulasan')
        ->and($document->querySelectorAll('.commerce-reviews__breakdown dd')->length)->toBe(5);

    $dialog = $document->querySelector('dialog#reviews-dialog[data-commerce-dialog][data-commerce-reviews-dialog]');
    expect($dialog?->getAttribute('data-commerce-reviews-dialog'))->toBe(url("/reviews/{$this->product->id}/list"))
        ->and(trim((string) $dialog?->querySelector('h2')?->textContent))->toBe('Semua ulasan')
        ->and($dialog?->querySelector('[data-commerce-dialog-close]'))->not->toBeNull()
        ->and($dialog?->querySelector('[data-commerce-reviews-dialog-content]')?->textContent)->toContain('Memuat ulasan');

    app()->setLocale('en');
    expect(__('commerce::storefront.reviews.see_all', ['count' => 23]))->toBe('See all reviews (23)')
        ->and(__('commerce::storefront.reviews.all'))->toBe('All reviews');
});

it('follows the store setting, and shows no link while every review fits', function () {
    approvedReviews(8);
    app(StoreSettings::class)->saveSection('catalog', ['reviews_on_product' => 8]);

    $html = $this->get('/products/mug')->assertOk()->getContent();
    expect(reviewTitles($html))->toHaveCount(8)
        ->and(reviewsDocument($html)->querySelector('[data-commerce-reviews-all]'))->toBeNull()
        ->and(reviewsDocument($html)->querySelector('[data-commerce-reviews-dialog]'))->toBeNull();

    app(StoreSettings::class)->saveSection('catalog', ['reviews_on_product' => 3]);
    $this->app->forgetInstance(StoreSettings::class);
    $html = $this->get('/products/mug')->assertOk()->getContent();
    expect(reviewTitles($html))->toBe(['Review 8', 'Review 7', 'Review 6'])
        ->and(trim((string) reviewsDocument($html)->querySelector('[data-commerce-reviews-all]')?->textContent))->toBe('Lihat semua ulasan (8)');
});

it('offers the setting in Settings → Store → Catalog under Reviews, from 1 to 50', function () {
    $fields = collect(app(SettingsRegistry::class)->get('catalog')?->fields());
    expect($fields->firstWhere('handle', 'reviews_on_product'))->toMatchArray(['type' => 'number', 'section' => 'Reviews', 'label' => 'Reviews shown on the product page', 'config' => ['min' => 1, 'max' => 50]])
        ->and($fields->firstWhere('handle', 'reviews_approval')['section'] ?? null)->toBe('Reviews');

    actingAsSuperAdmin();
    $this->get('/admin/commerce/settings/catalog')->assertOk();
    $this->from('/admin/commerce/settings/catalog')->put('/admin/commerce/settings/catalog', ['values' => ['reviews_on_product' => 51]])
        ->assertSessionHasErrors(['values.reviews_on_product']);
    $this->from('/admin/commerce/settings/catalog')->put('/admin/commerce/settings/catalog', ['values' => ['reviews_on_product' => 0]])
        ->assertSessionHasErrors(['values.reviews_on_product']);
    $this->from('/admin/commerce/settings/catalog')->put('/admin/commerce/settings/catalog', ['values' => ['reviews_on_product' => 12]])
        ->assertSessionHasNoErrors();
    expect((int) app(StoreSettings::class)->get('catalog.reviews_on_product'))->toBe(12);
});

it('keeps the setting within 1 and 50 on the page', function (mixed $stored, int $shown) {
    approvedReviews(60);
    app(StoreSettings::class)->saveSection('catalog', ['reviews_on_product' => $stored]);
    $this->app->forgetInstance(StoreSettings::class);

    expect(reviewTitles($this->get('/products/mug')->assertOk()->getContent()))->toHaveCount($shown);
})->with([[0, 1], [500, 50], [null, 5]]);

it('lists every approved review 10 a page on the reviews page, without JavaScript', function () {
    approvedReviews(23, others: 3);

    $first = $this->get("/reviews/{$this->product->id}")->assertOk()->assertHeader('X-Robots-Tag', 'noindex, follow');
    $document = reviewsDocument($first->getContent());
    expect(reviewTitles($first->getContent()))->toHaveCount(10)->and(reviewTitles($first->getContent())[0])->toBe('Review 23')
        ->and(trim((string) $document->querySelector('h1')?->textContent))->toBe('Ulasan Mug')
        // The page's body class isn't the reviews section's (.commerce-reviews is a grid with inline-size containment).
        ->and($document->body?->classList->contains('commerce-reviews'))->toBeFalse()
        ->and($document->querySelector('meta[name="robots"]')?->getAttribute('content'))->toContain('noindex')
        ->and($document->querySelector('.commerce-reviews__back a')?->getAttribute('href'))->toBe(url('/products/mug'))
        ->and($document->querySelector('.commerce-pages a[rel="next"]')?->getAttribute('href'))->toBe(url("/reviews/{$this->product->id}?page=2"))
        ->and($first->getContent())->not->toContain('Hidden');

    $last = $this->get("/reviews/{$this->product->id}?page=3")->assertOk()->getContent();
    expect(reviewTitles($last))->toBe(['Review 3', 'Review 2', 'Review 1']);
    $this->get("/reviews/{$this->product->id}?page=4")->assertNotFound();
});

it('answers one page of the dialog as an HTML fragment of approved reviews', function () {
    approvedReviews(23, others: 4);

    $response = $this->get("/reviews/{$this->product->id}/list?page=2")->assertOk()->assertHeader('X-Robots-Tag', 'noindex');
    $html = $response->getContent();
    $document = reviewsDocument($html);
    expect($html)->not->toContain('<html')->not->toContain('Hidden')
        ->and(reviewTitles($html))->toBe(array_map(fn (int $i) => "Review {$i}", range(13, 4)))
        ->and(trim((string) $document->querySelector('.commerce-reviews-dialog__status')?->textContent))->toBe('Halaman 2 dari 3')
        ->and($document->querySelector('[data-commerce-reviews-list]')?->getAttribute('tabindex'))->toBe('-1')
        ->and($document->querySelector('.commerce-reviews-dialog__step--previous')?->getAttribute('data-commerce-reviews-page'))->toBe('1')
        ->and($document->querySelector('.commerce-reviews-dialog__step--next')?->getAttribute('data-commerce-reviews-page'))->toBe('3');

    $first = reviewsDocument($this->get("/reviews/{$this->product->id}/list")->assertOk()->getContent());
    expect($first->querySelector('.commerce-reviews-dialog__step--previous')?->hasAttribute('disabled'))->toBeTrue()
        ->and($first->querySelector('.commerce-reviews-dialog__step--next')?->hasAttribute('disabled'))->toBeFalse();
    $last = reviewsDocument($this->get("/reviews/{$this->product->id}/list?page=3")->assertOk()->getContent());
    expect($last->querySelector('.commerce-reviews-dialog__step--next')?->hasAttribute('disabled'))->toBeTrue()
        ->and($last->querySelectorAll('.commerce-review')->length)->toBe(3);
    $this->get("/reviews/{$this->product->id}/list?page=9")->assertNotFound();
});

it('has no reviews pages for unpublished or removed products', function () {
    approvedReviews(7);
    $this->get("/reviews/{$this->product->id}")->assertOk();

    $this->product->forceFill(['removed_at' => now()])->save();
    $this->get("/reviews/{$this->product->id}/list")->assertNotFound();
    $this->product->forceFill(['removed_at' => null])->save();

    unpublishEntry($this->product->entry());
    $this->get("/reviews/{$this->product->id}")->assertNotFound();
    $this->get("/reviews/{$this->product->id}/list")->assertNotFound();
    $this->get('/reviews/999999')->assertNotFound();
});

it('has no reviews pages while the reviews module is off', function () {
    approvedReviews(7);
    app(ToggleFeature::class)->handle('reviews', false);

    $this->get("/reviews/{$this->product->id}")->assertNotFound();
    $this->get("/reviews/{$this->product->id}/list")->assertNotFound();
});

it('keeps the link but leaves the dialog out once reviews-dialog is off', function () {
    approvedReviews(7);
    config(['commerce.storefront.reviews_dialog' => false]);

    $document = reviewsDocument($this->get('/products/mug')->assertOk()->getContent());
    expect(Patterns::enabled('reviews-dialog'))->toBeFalse()
        ->and($document->querySelector('[data-commerce-reviews-all]')?->getAttribute('href'))->toBe(url("/reviews/{$this->product->id}"))
        ->and($document->querySelector('[data-commerce-reviews-all]')?->getAttribute('data-commerce-reviews-all'))->toBe('')
        ->and($document->querySelector('[data-commerce-reviews-dialog]'))->toBeNull()
        ->and($document->querySelector('script[src*="commerce.js"]')?->getAttribute('data-commerce-disable'))->toBe('reviews-dialog deferred-sections');
});

it('keeps the buyer\'s own review and the form beside the shortened list', function () {
    approvedReviews(7);
    $user = User::query()->create(['name' => 'Ana', 'email' => 'ana@example.com', 'password' => 'secret-pass', 'email_verified_at' => now()]);
    $this->actingAs($user, 'account');
    $customer = Customer::forUser($user);
    $order = makeOrder(['customer_id' => $customer->id, 'user_id' => $user->id, 'status' => OrderStatus::COMPLETED, 'payment_status' => OrderStatus::PAID]);
    $order->items()->create(['product_id' => $this->product->id, 'name' => 'Mug', 'quantity' => 1]);
    Review::query()->create(['product_id' => $this->product->id, 'customer_id' => $customer->id, 'order_id' => $order->id, 'name' => 'Ana',
        'rating' => 4, 'body' => 'My own words about it.', 'status' => 'pending']);

    $html = $this->get('/products/mug')->assertOk()->assertSee('Ulasan sudah dikirim')->getContent();
    $document = reviewsDocument($html);
    expect(reviewTitles($html))->toHaveCount(5)
        ->and($document->querySelector('#review-body')?->textContent)->toBe('My own words about it.')
        ->and(trim((string) $document->querySelector('[data-commerce-reviews-all]')?->textContent))->toBe('Lihat semua ulasan (7)');
});
