<?php

declare(strict_types=1);

use Dom\HTMLDocument;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Sunrice\Cms\Models\Collection;
use Sunrice\Cms\Models\Taxonomy;
use Sunrice\Cms\Models\Term;
use Sunrice\Cms\Site\PageCache as SitePageCache;
use Sunrice\Cms\Site\PageCacheQuery;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Catalog\FilterState;
use Sunrice\Commerce\Catalog\FilterUrls;
use Sunrice\Commerce\Catalog\ProductQuery;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Storefront\PageCache;
use Sunrice\Commerce\View\Components\Products;

function urls(): FilterUrls
{
    return app(FilterUrls::class);
}

function filterCanonical(string $html): ?string
{
    return preg_match('#<link rel="canonical" href="([^"]+)">#', $html, $m) === 1 ? html_entity_decode($m[1]) : null;
}

function listingPage(string $url): HTMLDocument
{
    return HTMLDocument::createFromString(test()->get($url)->assertOk()->getContent(), LIBXML_NOERROR);
}

/** A sofa per colour, the colours an attribute taxonomy of the store. @return array<string, Term> */
function colourSofas(array $brands = []): array
{
    $products = Collection::query()->where('handle', 'products')->firstOrFail();
    $taxonomy = Taxonomy::query()->firstOrCreate(['handle' => 'colors'], ['title' => 'Colors']);
    $products->taxonomies()->syncWithoutDetaching([$taxonomy->id]);
    $terms = ['oak' => term('colors', 'Oak'), 'walnut' => term('colors', 'Walnut')];
    foreach ($terms as $slug => $colour) {
        $entry = publishProduct(['type' => 'variable',
            'options' => [['id' => 'color', 'name' => 'Color', 'taxonomy' => 'colors', 'values' => [['id' => 'c', 'term_id' => $colour->id]]]],
            'variants' => [['id' => $slug, 'sku' => strtoupper($slug), 'price' => 100000, 'options' => ['color' => 'c']]]], title: ucfirst($slug).' sofa');
        $entry->terms()->attach(array_map(fn (Term $t) => $t->id, $brands));
    }
    app(StoreSettings::class)->saveSection('catalog', [...app(StoreSettings::class)->section('catalog'), 'attribute_taxonomies' => ['colors']]);

    return $terms;
}

beforeEach(function () {
    app(ScaffoldStore::class)->handle();
    $this->chairs = term('product_categories', 'Dining Chairs');
    $this->acme = term('brands', 'Acme');
    $this->nusa = term('brands', 'Nusa Workshop');
    $this->sale = term('product_tags', 'Sale');
    foreach ([['Kursi Jati', 100000, [$this->chairs, $this->acme, $this->sale]], ['Kursi Rotan', 80000, [$this->chairs, $this->nusa]], ['Meja', 250000, [$this->acme]]] as [$title, $price, $terms]) {
        $entry = publishProduct(['variants' => [['id' => Str::slug($title), 'sku' => strtoupper(Str::slug($title)), 'price' => $price]]], title: $title);
        $entry->terms()->attach(array_map(fn (Term $t) => $t->id, $terms));
    }
});

it('writes filters as one clean address: slugs, commas, a fixed order', function () {
    $colours = colourSofas();
    $state = new FilterState(
        terms: ['colors' => [$colours['walnut']->id, $colours['oak']->id], 'brands' => [$this->nusa->id, $this->acme->id], 'product_tags' => [$this->sale->id]],
        minPrice: '1000', maxPrice: '5000', inStock: true, onSale: true, sort: '-price', other: ['utm_source=news'],
    );

    expect(urls()->url($state, 'https://shop.test/products'))
        ->toBe('https://shop.test/products?brand=acme,nusa-workshop&tag=sale&color=oak,walnut&min_price=1000&max_price=5000&in_stock=1&on_sale=1&sort=-price&utm_source=news');
});

it('reads back what it writes (round trip), and the same filters always give the same address', function () {
    $colours = colourSofas();
    $state = new FilterState(terms: ['brands' => [$this->nusa->id, $this->acme->id], 'colors' => [$colours['oak']->id]], minPrice: '12.5', inStock: true, sort: 'newest');
    $query = urls()->query($state);
    $read = urls()->parse($query);

    expect($read->tidy)->toBeTrue()
        ->and($read->terms)->toBe(['brands' => [$this->acme->id, $this->nusa->id], 'colors' => [$colours['oak']->id]])
        ->and([$read->minPrice, $read->maxPrice, $read->inStock, $read->onSale, $read->sort])->toBe(['12.5', null, true, false, 'newest'])
        ->and(urls()->query($read))->toBe($query)
        ->and(urls()->query(urls()->parse('color=oak&brand=nusa-workshop,acme&sort=newest&min_price=012.50&in_stock=true')))->toBe($query)
        ->and(urls()->parse('color=oak&brand=nusa-workshop,acme&sort=newest&min_price=012.50&in_stock=true')->tidy)->toBeFalse();
});

it('reads the old forms: bracketed ids, attr[...] and single ids', function () {
    $colours = colourSofas();
    $old = urls()->parse("brand%5B%5D={$this->acme->id}&brand%5B%5D={$this->nusa->id}&attr%5Bcolors%5D%5B%5D={$colours['walnut']->id}&in_stock=1&category={$this->chairs->id}");

    expect($old->tidy)->toBeFalse()
        ->and($old->terms)->toBe(['product_categories' => [$this->chairs->id], 'brands' => [$this->acme->id, $this->nusa->id], 'colors' => [$colours['walnut']->id]])
        ->and($old->inStock)->toBeTrue()
        ->and(urls()->query($old))->toBe('category=dining-chairs&brand=acme,nusa-workshop&color=walnut&in_stock=1');
});

it('redirects old and untidy addresses to the clean one, keeping the other parameters', function () {
    $colours = colourSofas();
    $this->get("/products?brand[]={$this->acme->id}&attr[colors][]={$colours['oak']->id}&in_stock=1&utm_source=news&page=1")
        ->assertStatus(301)->assertRedirect('/products?brand=acme&color=oak&in_stock=1&utm_source=news&page=1');
    $this->get('/products?brand=nusa-workshop,acme')->assertStatus(301)->assertRedirect('/products?brand=acme,nusa-workshop');
    $this->get('/products?brand='.$this->acme->id)->assertStatus(301)->assertRedirect('/products?brand=acme');
    // A form sent without commerce.js: empty fields and the default sort drop out.
    $this->get('/products?q=kursi&brand[]=acme&min_price=&max_price=&sort=featured')->assertStatus(301)->assertRedirect('/products?brand=acme&q=kursi');
    // Unknown values drop out.
    $this->get('/products?brand=acme,nope')->assertStatus(301)->assertRedirect('/products?brand=acme');
    // The term pages too.
    $this->get($this->acme->url().'?category[]='.$this->chairs->id)->assertStatus(301)->assertRedirect($this->acme->url().'?category=dining-chairs');

    $this->get('/products?brand=acme,nusa-workshop&utm_source=news')->assertOk()->assertSee('Kursi Rotan')->assertDontSee('Oak sofa');
    $this->get('/products?color=oak')->assertOk()->assertSee('Oak sofa')->assertDontSee('Walnut sofa');
    $this->get('/products?utm_source=news&brand=acme')->assertOk();
});

it('only redirects GET requests, and can be turned off', function () {
    $post = Request::create('/products?brand[]='.$this->acme->id, 'POST');
    expect(urls()->tidyUrl($post))->toBeNull();

    config(['commerce.catalog.filter_urls.redirect' => false]);
    $this->get('/products?brand[]='.$this->acme->id)->assertOk()->assertSee('Meja')->assertDontSee('Kursi Rotan');
});

it('keeps a renamed slug working, redirecting to the new one', function () {
    $translation = $this->nusa->translations()->firstOrFail();
    $translation->update(['slug' => 'nusa']);

    $this->get('/products?brand=nusa-workshop')->assertStatus(301)->assertRedirect('/products?brand=nusa');
    $this->get('/products?brand=nusa')->assertOk()->assertSee('Kursi Rotan');

    // A slug taken again belongs to its new term.
    $other = term('brands', 'Other');
    $other->translations()->firstOrFail()->update(['slug' => 'nusa-workshop']);
    expect(urls()->parse('brand=nusa-workshop')->terms)->toBe(['brands' => [$other->id]]);
});

it('writes slugs in the visitor\'s language and reads other languages\' slugs', function () {
    $this->acme->translations()->create(['taxonomy_id' => $this->acme->taxonomy_id, 'locale' => 'en', 'title' => 'Acme EN', 'slug' => 'acme-en', 'data' => []]);
    $state = new FilterState(terms: ['brands' => [$this->acme->id]]);

    app()->setLocale('id');
    expect(urls()->query($state))->toBe('brand=acme');
    app()->setLocale('en');
    urls()->flush();
    expect(urls()->query($state))->toBe('brand=acme-en')
        ->and(urls()->parse('brand=acme')->terms)->toBe(['brands' => [$this->acme->id]])
        ->and(urls()->parse('brand=acme')->tidy)->toBeFalse();
});

it('writes ids for slugs holding the separator, and ids throughout with slugs off', function () {
    $odd = term('brands', 'Odd');
    $odd->translations()->firstOrFail()->update(['slug' => 'a,b']);

    expect(urls()->query(new FilterState(terms: ['brands' => [$odd->id, $this->acme->id]])))->toBe('brand='.collect(['acme', (string) $odd->id])->sort(SORT_STRING)->implode(','));

    config(['commerce.catalog.filter_urls.slugs' => false]);
    expect(urls()->query(new FilterState(terms: ['brands' => [$this->acme->id]])))->toBe('brand='.$this->acme->id)
        ->and(urls()->parse('brand=acme')->tidy)->toBeFalse();
});

it('takes its parameter names, separator and adjustments from config and hooks', function () {
    colourSofas();
    config(['commerce.catalog.filter_urls.params' => ['in_stock' => 'stock', 'colors' => 'colour'], 'commerce.catalog.filter_urls.separator' => '|']);
    $state = urls()->parse('brand=acme|nusa-workshop&colour=oak&stock=1');

    expect($state->tidy)->toBeTrue()
        ->and(urls()->param('in_stock'))->toBe('stock')
        ->and(urls()->param('colors'))->toBe('colour')
        ->and(urls()->query($state))->toBe('brand=acme|nusa-workshop&colour=oak&stock=1');
    // The old names still read, and redirect.
    $this->get('/products?in_stock=1&brand=acme')->assertStatus(301)->assertRedirect('/products?brand=acme&stock=1');

    urls()->customize(fn (array $query, FilterState $state) => array_reverse($query, true));
    expect(urls()->query($state))->toBe('stock=1&colour=oak&brand=acme|nusa-workshop');
});

it('names attribute filters after their taxonomy, never taking another filter\'s name', function () {
    app(StoreSettings::class)->saveSection('catalog', [...app(StoreSettings::class)->section('catalog'), 'attribute_taxonomies' => ['colors', 'product_materials', 'sorts', 'pages']]);

    expect(urls()->params())->toBe([
        'category' => 'category', 'brand' => 'brand', 'tag' => 'tag',
        'colors' => 'color', 'product_materials' => 'product-material', 'sorts' => 'sorts', 'pages' => 'pages',
        'min_price' => 'min_price', 'max_price' => 'max_price', 'in_stock' => 'in_stock', 'on_sale' => 'on_sale', 'sort' => 'sort',
    ]);
});

it('builds the filter form, chips, pages, sort and views from the clean addresses', function () {
    colourSofas([$this->acme]);
    config(['commerce.storefront.filters.open_sections' => 10]);
    $document = listingPage('/products?brand=acme,nusa-workshop&color=oak&in_stock=1');
    $form = $document->querySelector('[data-commerce-filters]');

    expect($form->getAttribute('data-commerce-filter-params'))->toBe('category brand tag color min_price max_price in_stock on_sale sort')
        ->and($form->getAttribute('data-commerce-filter-separator'))->toBe(',')
        ->and($document->querySelector('input[name="brand[]"][value="acme"]')?->hasAttribute('checked'))->toBeTrue()
        ->and($document->querySelector('input[name="color[]"][value="oak"]')?->hasAttribute('checked'))->toBeTrue()
        ->and($document->querySelector('[data-commerce-filter-section="color"]'))->not->toBeNull()
        ->and($document->querySelector('#commerce-listing-sort')->getAttribute('name'))->toBe('sort');

    $chips = [];
    foreach ($document->querySelectorAll('.commerce-chips a') as $chip) {
        $chips[trim(explode('×', $chip->textContent)[0])] = $chip->getAttribute('href');
    }
    expect($chips)->toMatchArray([
        'Acme' => url('/products?brand=nusa-workshop&color=oak&in_stock=1'),
        'Oak' => url('/products?brand=acme,nusa-workshop&in_stock=1'),
    ])->and(end($chips))->toBe(url('/products'));

    $views = $document->querySelectorAll('.commerce-listing__views a');
    expect($views[0]->getAttribute('href'))->toBe(url('/products?brand=acme,nusa-workshop&color=oak&in_stock=1'))
        ->and($views[1]->getAttribute('href'))->toBe(url('/products?brand=acme,nusa-workshop&color=oak&in_stock=1&view=table'));
});

it('keeps the filters clean in page links, the page last', function () {
    foreach (range(1, 3) as $i) {
        $entry = publishProduct(['variants' => [['id' => "extra{$i}", 'sku' => "EXTRA{$i}", 'price' => 1000]]], title: "Extra {$i}");
        $entry->terms()->attach([$this->acme->id]);
    }
    $this->get('/products?brand=acme,nusa-workshop')->assertOk();
    $component = new Products(limit: 2);

    expect($component->products->url(2))->toBe(url('/products?brand=acme,nusa-workshop&page=2'));
});

it('filters the facets and the listing API the same way', function () {
    $facets = ProductQuery::fromRequest(Request::create('/products?brand=acme'))->facets();
    expect(collect($facets['terms']['product_categories'])->pluck('count', 'slug')->all())->toBe(['dining-chairs' => 1])
        ->and(collect($facets['terms']['brands'])->firstWhere('slug', 'acme')['selected'])->toBeTrue()
        ->and(ProductQuery::fromRequest(Request::create('/products?brand[]='.$this->acme->id))->count())->toBe(2);

    $this->getJson('/commerce/api/product-search/count?q=kursi&brand=nusa-workshop')->assertOk()->assertJsonPath('count', 1);
    $this->getJson('/commerce/api/product-search/count?q=kursi')->assertOk()->assertJsonPath('count', 2);
});

it('keeps combinations of filters out of search engines, canonical to the unfiltered page', function () {
    $single = $this->get('/products?brand=acme')->assertOk();
    $single->assertHeaderMissing('X-Robots-Tag')->assertDontSee('<meta name="robots"', false);
    expect(filterCanonical($single->getContent()))->toBe(url('/products'));

    $combined = $this->get('/products?brand=acme&in_stock=1')->assertOk()->assertHeader('X-Robots-Tag', 'noindex, follow')
        ->assertSee('<meta name="robots" content="noindex, follow">', false);
    expect(filterCanonical($combined->getContent()))->toBe(url('/products'));
    $this->get('/products?brand=acme,nusa-workshop')->assertHeader('X-Robots-Tag', 'noindex, follow');
    $this->get('/products?sort=price')->assertHeaderMissing('X-Robots-Tag');

    config(['commerce.catalog.filter_urls.noindex_from' => 0]);
    $this->get('/products?brand=acme&in_stock=1')->assertHeaderMissing('X-Robots-Tag');

    config(['commerce.catalog.filter_urls.indexable' => ['brand'], 'commerce.catalog.filter_urls.noindex_from' => 1]);
    $this->get('/products?brand=acme&sort=price&utm_source=x')->assertHeaderMissing('X-Robots-Tag')
        ->assertHeader('Link', '<'.url('/products').'?brand=acme>; rel="canonical"');
    $this->get('/products?in_stock=1')->assertHeader('X-Robots-Tag', 'noindex, follow');
});

it('keys kept pages by the filters the listing read', function () {
    colourSofas();
    PageCache::keyFilters();
    expect(PageCacheQuery::query())->toContain('brand', 'color', 'in_stock', 'min_price', 'sort', 'view');

    $this->get('/products?brand=acme&color=oak&view=table')->assertOk();
    $cache = app(SitePageCache::class);
    expect($cache->unread(request()))->toBe([])
        ->and($cache->readUnkept(request()))->toBe([]);

    // Another page with a filter in its address doesn't read it: not kept.
    $about = Request::create('/about?brand=acme');
    expect($cache->unread($about))->toBe(['brand']);
});
