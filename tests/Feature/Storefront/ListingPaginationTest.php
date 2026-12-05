<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\Str;
use Sunrice\Cms\Models\Term;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Commerce;
use Sunrice\Commerce\Storefront\Listing;
use Sunrice\Commerce\Storefront\ListingPagination;

// Listing pagination (docs/listing-pagination.md): infinite scroll by default, Load more and numbered
// pages by config, per listing in code or per template; the numbered ?page=N links are always rendered,
// and ?fragment=products answers with only a page's products for commerce.js.

/** @param array<int, Term> $terms */
function pagedProducts(int $count, array $terms = []): void
{
    for ($i = 1; $i <= $count; $i++) {
        $title = sprintf('Produk %02d', $i);
        $entry = publishProduct(['variants' => [['id' => Str::slug($title), 'sku' => 'P'.$i, 'price' => 1000 * $i]]], title: $title);
        $entry->terms()->attach(array_map(fn (Term $t) => $t->id, $terms));
    }
}

function pagedPage(string $html): HTMLDocument
{
    return HTMLDocument::createFromString('<!doctype html><html><body>'.$html.'</body></html>', LIBXML_NOERROR);
}

beforeEach(function () {
    app(ScaffoldStore::class)->handle();
    app(ListingPagination::class)->flush();
});

afterEach(function () {
    app(ListingPagination::class)->flush();
});

it('defaults to infinite scroll, read from config with friendly aliases', function () {
    expect(app(ListingPagination::class)->resolve(new Listing(Listing::SHOP)))->toBe('infinite')
        ->and(ListingPagination::maxAutoPages())->toBe(3);

    config(['commerce.storefront.listing_pagination' => 'load-more', 'commerce.storefront.infinite_max_auto_pages' => 0]);
    expect(app(ListingPagination::class)->resolve(new Listing(Listing::SHOP)))->toBe('load_more')
        ->and(ListingPagination::maxAutoPages())->toBe(0);

    config(['commerce.storefront.listing_pagination' => 'numbered']);
    expect(ListingPagination::configured())->toBe('pages');

    // Anything else is the default, not an error.
    config(['commerce.storefront.listing_pagination' => 'sideways']);
    expect(ListingPagination::configured())->toBe('infinite')
        ->and(ListingPagination::normalize(null))->toBeNull()
        ->and(ListingPagination::normalize('Infinite'))->toBe('infinite');
});

it('lets code choose per listing: template first, then the request, then resolvers (latest first), then config', function () {
    $pagination = app(ListingPagination::class);
    app(Commerce::class)->listingPagination(fn (Listing $listing) => $listing->isSearch() ? 'pages' : null);

    expect($pagination->resolve(new Listing(Listing::SEARCH, search: 'kaos')))->toBe('pages')
        ->and($pagination->resolve(new Listing(Listing::CATEGORY)))->toBe('infinite');

    app(Commerce::class)->listingPagination(fn (Listing $listing) => $listing->is(Listing::CATEGORY, Listing::SEARCH) ? 'load_more' : null);
    expect($pagination->resolve(new Listing(Listing::SEARCH)))->toBe('load_more')
        ->and($pagination->resolve(new Listing(Listing::CATEGORY)))->toBe('load_more')
        ->and($pagination->resolve(new Listing(Listing::BRAND)))->toBe('infinite');

    request()->attributes->set(ListingPagination::ATTRIBUTE, 'pages');
    expect($pagination->resolve(new Listing(Listing::CATEGORY)))->toBe('pages')
        ->and($pagination->resolve(new Listing(Listing::CATEGORY), 'infinite'))->toBe('infinite');
});

it('renders the pager after the numbered links, keeping filters and sort in its links', function () {
    pagedProducts(3);
    $this->get('/products?sort=name&page=1'); // a request with the listing's query, for the component
    $html = Blade::render('<x-commerce::products :limit="2" />');
    $doc = pagedPage($html);

    $pager = $doc->querySelector('[data-commerce-pager]');
    expect($pager->getAttribute('data-commerce-pager'))->toBe('infinite')
        ->and($pager->getAttribute('data-page'))->toBe('1')
        ->and($pager->getAttribute('data-last-page'))->toBe('2')
        ->and($pager->getAttribute('data-total'))->toBe('3')
        ->and($pager->getAttribute('data-auto-pages'))->toBe('3')
        ->and($pager->getAttribute('data-next-url'))->toEndWith('/products?sort=name&page=2')
        ->and($pager->getAttribute('data-label-progress'))->toBe('Menampilkan :shown dari 3 produk')
        ->and($doc->querySelector('[data-commerce-pager-progress]')->textContent)->toBe('Menampilkan 2 dari 3 produk')
        ->and($doc->querySelector('a[data-commerce-pager-more]')->getAttribute('href'))->toEndWith('/products?sort=name&page=2')
        ->and($doc->querySelector('[data-commerce-pager-status]')->getAttribute('aria-live'))->toBe('polite')
        ->and($doc->querySelector('[data-commerce-pager-loading]')->hasAttribute('hidden'))->toBeTrue()
        ->and($doc->querySelector('[data-commerce-pager-previous]'))->toBeNull()
        ->and($doc->querySelectorAll('[data-commerce-products-grid] > .commerce-card')->length)->toBe(2);
    // The real page links stay in the page for crawlers and visitors without JavaScript.
    expect($doc->querySelector('nav.commerce-pagination[data-commerce-pages] a[href$="page=2"]'))->not->toBeNull()
        ->and($html)->toContain('<!--commerce:listing-page-->')->toContain('<!--/commerce:listing-page-->');
});

it('offers the earlier products from a deeper page, linking page 1 without ?page=1', function () {
    pagedProducts(3);
    $this->get('/products?sort=name&page=2');
    $doc = pagedPage(Blade::render('<x-commerce::products :limit="2" pagination="load_more" />'));

    expect($doc->querySelector('[data-commerce-pager]')->getAttribute('data-commerce-pager'))->toBe('load_more')
        ->and($doc->querySelector('[data-commerce-pager]')->getAttribute('data-previous-url'))->toEndWith('/products?sort=name')
        ->and($doc->querySelector('[data-commerce-pager-previous-link]')->getAttribute('href'))->toEndWith('/products?sort=name')
        ->and($doc->querySelector('[data-commerce-pager-more]'))->toBeNull() // the last page
        ->and($doc->querySelector('[data-commerce-pager-progress]')->textContent)->toBe('Menampilkan 1 dari 3 produk');
});

it('leaves numbered pages alone in pages mode, the table view and fixed blocks', function () {
    pagedProducts(3);
    $this->get('/products');

    $pages = pagedPage(Blade::render('<x-commerce::products :limit="2" pagination="pages" />'));
    expect($pages->querySelector('[data-commerce-pager]'))->toBeNull()
        ->and($pages->querySelector('[data-commerce-pager-previous]'))->toBeNull()
        ->and($pages->querySelector('nav.commerce-pagination a[href$="page=2"]'))->not->toBeNull();

    $table = pagedPage(Blade::render('<x-commerce::products :limit="2" :table="true" />'));
    expect($table->querySelector('[data-commerce-pager]'))->toBeNull()
        ->and($table->querySelector('nav.commerce-pagination'))->not->toBeNull();

    $block = Blade::render('<x-commerce::products :limit="2" :paginate="false" />');
    expect($block)->not->toContain('data-commerce-pager')->not->toContain('commerce:listing-page');
});

it('uses the config default on the shop page and a resolver per listing kind', function () {
    pagedProducts(25);

    $page = HTMLDocument::createFromString($this->get('/products')->assertOk()->getContent(), LIBXML_NOERROR);
    expect($page->querySelector('[data-commerce-pager]')->getAttribute('data-commerce-pager'))->toBe('infinite');

    config(['commerce.storefront.listing_pagination' => 'pages']);
    $this->get('/products')->assertOk()->assertDontSee('data-commerce-pager=', false)->assertSee('commerce-pagination', false);

    $seen = [];
    app(Commerce::class)->listingPagination(function (Listing $listing) use (&$seen) {
        $seen[] = $listing->type;

        return $listing->isSearch() ? 'load_more' : null;
    });
    $this->get('/products?q=produk')->assertOk()->assertSee('data-commerce-pager="load_more"', false);
    $this->get('/products')->assertOk()->assertDontSee('data-commerce-pager=', false);
    expect($seen)->toBe(['search', 'shop']);
});

it('answers ?fragment=products with only the page of products, never indexed', function () {
    pagedProducts(25);

    $response = $this->get('/products?sort=name&page=2&fragment=products')->assertOk()
        ->assertHeader('X-Commerce-Fragment', 'products')
        ->assertHeader('X-Robots-Tag', 'noindex, follow');
    $html = (string) $response->getContent();
    $doc = pagedPage($html);

    expect($html)->toStartWith('<!--commerce:listing-page-->')->toEndWith('<!--/commerce:listing-page-->')
        ->not->toContain('<html')->not->toContain('data-commerce-filter-panel')
        ->and($doc->querySelectorAll('[data-commerce-products-grid] > .commerce-card')->length)->toBe(1)
        ->and($doc->querySelector('[data-commerce-products-grid] .commerce-card__title')->textContent)->toBe('Produk 25')
        ->and($doc->querySelector('[data-commerce-pager]')->getAttribute('data-page'))->toBe('2')
        ->and($doc->querySelector('[data-commerce-pager]')->getAttribute('data-url'))->toEndWith('/products?sort=name&page=2')
        // The page itself never saw ?fragment: its links don't carry it.
        ->and($html)->not->toContain('fragment=')
        ->and($doc->querySelector('nav.commerce-pagination a[rel="prev"][href*="sort=name"]'))->not->toBeNull();

    // The same address without it is the whole page; another value is ignored.
    $this->get('/products?sort=name&page=2')->assertOk()->assertHeaderMissing('X-Commerce-Fragment')->assertSee('<html', false);
    $this->get('/products?page=2&fragment=other')->assertOk()->assertHeaderMissing('X-Commerce-Fragment')->assertSee('<html', false);
    // Past the last page: a 404, which commerce.js treats as the end.
    $this->get('/products?page=9&fragment=products')->assertNotFound();
});

it('reads the listing kind from the page: category, brand and search', function () {
    $category = term('product_categories', 'Kaos');
    pagedProducts(3, [$category]);
    $seen = [];
    app(Commerce::class)->listingPagination(function (Listing $listing) use (&$seen) {
        $seen[] = [$listing->type, $listing->term?->title, $listing->search];

        return null;
    });

    $this->get($category->translations()->first()->url())->assertOk();
    $this->get('/products?q=produk')->assertOk();

    expect($seen)->toBe([['category', 'Kaos', null], ['search', null, 'produk']]);
});
