<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Support\Facades\View;
use Illuminate\Support\Str;
use Sunrice\Cms\Models\Collection;
use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Models\Taxonomy;
use Sunrice\Cms\Models\Term;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\ProductQuery;
use Sunrice\Commerce\Commerce;
use Sunrice\Commerce\Settings\StoreSettings;

/** @param array<int, Term> $terms */
function filterListed(string $title, int $price, array $terms = []): Entry
{
    $entry = publishProduct(['variants' => [['id' => Str::slug($title), 'sku' => strtoupper(Str::slug($title)), 'price' => $price]]], title: $title);
    $entry->terms()->attach(array_map(fn (Term $t) => $t->id, $terms));

    return $entry;
}

function filterPage(string $url): HTMLDocument
{
    return HTMLDocument::createFromString(test()->get($url)->assertOk()->getContent(), LIBXML_NOERROR);
}

/** @return array<string, bool> section => open */
function filterSections(HTMLDocument $document): array
{
    $sections = [];
    foreach ($document->querySelectorAll('[data-commerce-filters] details[data-commerce-filter-section]') as $section) {
        $sections[$section->getAttribute('data-commerce-filter-section')] = $section->hasAttribute('open');
    }

    return $sections;
}

beforeEach(function () {
    app(ScaffoldStore::class)->handle();
    $this->shirts = term('product_categories', 'Kaos');
    $this->acme = term('brands', 'Acme');
    $this->nusa = term('brands', 'Nusa');
    filterListed('Kaos Biru', 100000, [$this->shirts, $this->acme]);
    filterListed('Kaos Merah', 80000, [$this->shirts, $this->nusa]);
    filterListed('Tas Kanvas', 250000, [$this->acme]);
});

it('makes every section an accordion, opening the first few and any with a filter in use', function () {
    expect(filterSections(filterPage('/products')))->toBe([
        'category' => true, 'brand' => true, 'price' => true, 'availability' => false,
    ]);

    config(['commerce.storefront.filters.open_sections' => 1]);
    expect(filterSections(filterPage('/products?in_stock=1')))->toBe([
        'category' => true, 'brand' => false, 'price' => false, 'availability' => true,
    ])->and(filterSections(filterPage('/products?brand=nusa&min_price=50')))->toBe([
        'category' => true, 'brand' => true, 'price' => true, 'availability' => false,
    ]);

    // Availability is a section like the others, with a visually hidden legend.
    $availability = filterPage('/products')->querySelector('[data-commerce-filter-section="availability"]');
    expect($availability->querySelector('summary')->textContent)->toBe('Ketersediaan')
        ->and($availability->querySelector('fieldset legend.commerce-visually-hidden'))->not->toBeNull()
        ->and($availability->querySelector('input[name="in_stock"]'))->not->toBeNull();
});

it('puts the sort in the listing toolbar, joined to the filter form', function () {
    $document = filterPage('/products?sort=-price');
    $form = $document->querySelector('form#commerce-filters[data-commerce-filters]');
    $sort = $document->querySelector('[data-commerce-listing-results] select[data-commerce-sort]');

    expect($form->querySelector('select[name="sort"]'))->toBeNull()
        ->and($sort->getAttribute('form'))->toBe('commerce-filters')
        ->and($sort->getAttribute('name'))->toBe('sort')
        ->and($sort->querySelector('option[selected]')->getAttribute('value'))->toBe('-price')
        // Without JavaScript, a submit button for the same form applies the sort.
        ->and($document->querySelector('[data-commerce-sort-apply]')->getAttribute('form'))->toBe('commerce-filters')
        ->and($document->querySelector('[data-commerce-sort-apply]')->getAttribute('type'))->toBe('submit');
});

it('keeps the sort in the form when the component stands alone', function () {
    $html = (string) $this->blade('<x-commerce::product-filter />');

    expect($html)->toContain('<select name="sort">')
        ->and($html)->toContain('data-commerce-filters-instant');
});

it('offers Clear all, keeping the search and the sort when the sort is in the toolbar', function () {
    $document = filterPage('/products?brand=acme&sort=-price&q=kaos');
    $clear = $document->querySelector('[data-commerce-filters-clear]');

    expect($clear->textContent)->toBe('Hapus semua')
        ->and(urldecode((string) parse_url($clear->getAttribute('href'), PHP_URL_QUERY)))->toBe('sort=-price&q=kaos')
        ->and($document->querySelector('[data-commerce-filters-badge]')->textContent)->toBe('1')
        ->and(filterPage('/products?sort=-price')->querySelector('[data-commerce-filters-clear]'))->toBeNull();
});

it('gives the drawer a "Show N products" label, a Filters count and its side', function () {
    $document = filterPage('/products?brand=acme');
    $listing = $document->querySelector('[data-commerce-listing]');

    expect($document->querySelector('[data-commerce-listing-results] [data-commerce-show-label]')->getAttribute('data-commerce-show-label'))->toBe('Tampilkan 2 produk')
        ->and($document->querySelector('[data-commerce-listing-results] [data-commerce-total]')->getAttribute('data-commerce-total'))->toBe('2')
        ->and($document->querySelector('[data-commerce-filters-open] [data-commerce-filters-count]')->getAttribute('data-label'))->toBe(':count aktif')
        ->and($listing->getAttribute('data-commerce-filters-side'))->toBe('right');

    app()->setLocale('en');
    expect(trans_choice('commerce::storefront.listing.show_products', 1, ['count' => 1]))->toBe('Show 1 product')
        ->and(trans_choice('commerce::storefront.listing.show_products', 0, ['count' => 0]))->toBe('No products');

    config(['commerce.storefront.filters.drawer_side' => 'left']);
    expect(filterPage('/products')->querySelector('[data-commerce-listing]')->getAttribute('data-commerce-filters-side'))->toBe('left');
    config(['commerce.storefront.filters.drawer_side' => 'top']);
    expect(filterPage('/products')->querySelector('[data-commerce-listing]')->getAttribute('data-commerce-filters-side'))->toBe('right');
});

it('applies at once on wide screens unless turned off, per store or per component', function () {
    expect(filterPage('/products')->querySelector('[data-commerce-filters]')->hasAttribute('data-commerce-filters-instant'))->toBeTrue();

    config(['commerce.storefront.filters.instant' => false]);
    expect(filterPage('/products')->querySelector('[data-commerce-filters]')->hasAttribute('data-commerce-filters-instant'))->toBeFalse()
        ->and((string) $this->blade('<x-commerce::product-filter :instant="true" :open="0" />'))->toContain('data-commerce-filters-instant')
        ->not->toContain(' open>');
});

it('takes extra sections between its tags and from the filters slots', function () {
    View::addLocation(sys_get_temp_dir());
    $view = 'commerce-filter-slot-'.Str::random(8);
    file_put_contents(sys_get_temp_dir()."/{$view}.blade.php", '<p class="slot-end">{{ count($facets[\'terms\']) }} facets, without "{{ $without }}"</p>');
    app(Commerce::class)->registerStorefrontSlot('filters.end', $view);

    $html = (string) $this->blade(<<<'BLADE'
        <x-commerce::product-filter without="brand">
            <details class="commerce-filters__group" data-commerce-filter-section="links" open>
                <summary>Shop by room</summary>
                <nav class="commerce-filters__links"><a href="/living">Living</a></nav>
            </details>
        </x-commerce::product-filter>
        BLADE);
    @unlink(sys_get_temp_dir()."/{$view}.blade.php");

    $document = HTMLDocument::createFromString('<!doctype html><body>'.$html, LIBXML_NOERROR);
    expect(array_keys(filterSections($document)))->toBe(['links', 'category', 'price', 'availability'])
        ->and($document->querySelector('.slot-end')->textContent)->toBe('2 facets, without "brand"');
});

it('marks the page for the script-only styles early in the store layout', function () {
    expect($this->get('/products')->assertOk()->getContent())->toContain("document.documentElement.classList.add('js');");
});

it('shows short attribute sets as one-line chips and long ones as a checkbox list, with an Apply button', function () {
    $products = Collection::query()->where('handle', 'products')->firstOrFail();
    foreach (['seats' => ['2-Seater', '3-Seater'], 'fabrics' => array_map(fn ($i) => "Fabric {$i}", range(1, 13))] as $handle => $names) {
        $taxonomy = Taxonomy::query()->firstOrCreate(['handle' => $handle], ['title' => ucfirst($handle)]);
        $products->taxonomies()->syncWithoutDetaching([$taxonomy->id]);
        $terms = array_map(fn (string $name) => term($handle, $name), $names);
        publishProduct(['type' => 'variable',
            'options' => [['id' => $handle, 'name' => $handle, 'taxonomy' => $handle, 'values' => array_map(fn (Term $t) => ['id' => "t{$t->id}", 'term_id' => $t->id], $terms)]],
            'variants' => array_map(fn (Term $t, int $i) => ['id' => "{$handle}{$i}", 'sku' => strtoupper($handle).$i, 'price' => 100000, 'options' => [$handle => "t{$t->id}"]], $terms, array_keys($terms))], title: ucfirst($handle).' sofa');
    }
    app(StoreSettings::class)->saveSection('catalog', [...app(StoreSettings::class)->section('catalog'), 'attribute_taxonomies' => ['seats', 'fabrics']]);

    $document = filterPage('/products');
    $seats = $document->querySelector('[data-commerce-filter-section="seat"] fieldset');
    expect($seats->getAttribute('class'))->toContain('commerce-filters__options--boxes')
        ->and(trim($seats->querySelector('.commerce-filters__option')->textContent))->toMatch('/^2-Seater\s+1$/')
        ->and($document->querySelector('[data-commerce-filter-section="fabric"] fieldset')->getAttribute('class'))->not->toContain('--boxes')
        ->and($document->querySelector('[data-commerce-filter-section="fabric"] .commerce-filters__count')->textContent)->toBe('(1)');

    $apply = $document->querySelector('[data-commerce-filters-apply]');
    expect(trim($apply->textContent))->toBe('Terapkan')
        ->and($apply->querySelector('[data-commerce-filters-show]')->textContent)->toBe('');
});

it('renders no section for a facet without terms, and keeps the others', function () {
    // A facet left with no terms (no product in this listing has a size) is an empty accordion otherwise.
    Taxonomy::query()->firstOrCreate(['handle' => 'sizes'], ['title' => 'Sizes']);
    $query = Mockery::mock(ProductQuery::class);
    $query->shouldReceive('facets')->andReturn(['terms' => [
        'sizes' => [],
        'brands' => [['id' => $this->acme->id, 'name' => 'Acme', 'slug' => 'acme', 'count' => 2, 'selected' => false]],
    ], 'price' => null]);

    $html = (string) $this->blade('<x-commerce::product-filter :query="$query" />', ['query' => $query]);
    $document = HTMLDocument::createFromString('<!doctype html><body>'.$html, LIBXML_NOERROR);

    expect(array_keys(filterSections($document)))->toBe(['brand', 'availability'])
        ->and($html)->not->toContain('Sizes');
});
