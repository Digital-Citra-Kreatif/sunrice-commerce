<?php

declare(strict_types=1);

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Sunrice\Admin\Media\Media;
use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Models\Menu;
use Sunrice\Cms\Models\Term;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Storefront\MegaMenu;
use Sunrice\Commerce\Storefront\Patterns;
use Sunrice\Commerce\Storefront\Slots;

/** A published product in these categories. */
function megaProduct(string $title, array $terms): Entry
{
    $entry = publishProduct(['variants' => [['id' => Str::slug($title), 'sku' => strtoupper(Str::slug($title)), 'price' => 100000]]], title: $title);
    $entry->terms()->attach(array_map(fn (Term $t) => $t->id, $terms));

    return $entry;
}

function megaQueries(Closure $run): int
{
    DB::flushQueryLog();
    DB::enableQueryLog();
    $run();
    $count = count(DB::getQueryLog());
    DB::disableQueryLog();

    return $count;
}

function megaTree(array $options = []): array
{
    return app(MegaMenu::class)->tree($options);
}

beforeEach(function () {
    app(ScaffoldStore::class)->handle();
    $this->living = term('product_categories', 'Living');
    $this->sofas = term('product_categories', 'Sofas', $this->living);
    $this->sectionals = term('product_categories', 'Sectionals', $this->sofas);
    $this->loveseats = term('product_categories', 'Loveseats', $this->sofas);
    $this->chairs = term('product_categories', 'Armchairs', $this->living);
    $this->dining = term('product_categories', 'Dining', null);
    $this->tables = term('product_categories', 'Tables', $this->dining);
    $this->lighting = term('product_categories', 'Lighting');
    Term::query()->whereKey($this->dining->id)->update(['sort_order' => 1]);
    Term::query()->whereKey($this->lighting->id)->update(['sort_order' => 2]);
    Term::query()->whereKey($this->sofas->id)->update(['sort_order' => 1]);
});

it('builds the category tree in the CMS order, three levels deep', function () {
    $tree = megaTree();

    expect(array_column($tree, 'label'))->toBe(['Living', 'Dining', 'Lighting'])
        ->and(array_column($tree[0]['children'], 'label'))->toBe(['Armchairs', 'Sofas'])
        ->and(array_column($tree[0]['children'][1]['children'], 'label'))->toBe(['Sectionals', 'Loveseats'])
        ->and($tree[0]['key'])->toBe('living')
        ->and($tree[0]['panel'])->toBeTrue()
        ->and($tree[2]['panel'])->toBeFalse()
        ->and($tree[0]['url'])->toContain('/products/category/living')
        ->and($tree[0]['all'])->toBe(['label' => 'Shop all Living', 'url' => $tree[0]['url']])
        ->and($tree[0]['count'])->toBeNull();
});

it('takes roots, exclusions, depth, limit and order from options', function () {
    $tree = megaTree(['roots' => 'dining,'.$this->living->id, 'exclude' => ['armchairs'], 'depth' => 2, 'order' => 'name']);
    expect(array_column($tree, 'label'))->toBe(['Dining', 'Living'])
        ->and(array_column($tree[1]['children'], 'label'))->toBe(['Sofas'])
        ->and($tree[1]['children'][0]['children'])->toBe([]);

    $limited = megaTree(['limit' => 1, 'shop_all' => false]);
    expect(array_column($limited[0]['children'][1]['children'], 'label'))->toBe(['Sectionals'])
        ->and($limited[0]['children'][1]['more'])->toBe(1)
        ->and($limited[0]['all'])->toBeNull();

    expect(megaTree(['plain' => ['living']])[0])->toMatchArray(['panel' => false, 'children' => []])
        ->and(megaTree(['depth' => 1])[0]['children'])->toBe([]);
});

it('counts products with their subcategories once each, hides empty categories and sorts by count', function () {
    megaProduct('Cloud sofa', [$this->sectionals, $this->sofas]);
    megaProduct('Mini sofa', [$this->loveseats]);
    megaProduct('Oak table', [$this->tables]);

    $tree = megaTree(['counts' => true]);
    expect($tree[0]['count'])->toBe(2)
        ->and($tree[0]['children'][1]['count'])->toBe(2)
        ->and($tree[0]['children'][0]['count'])->toBe(0)
        ->and($tree[1]['count'])->toBe(1);

    $hidden = megaTree(['hide_empty' => true]);
    expect(array_column($hidden, 'label'))->toBe(['Living', 'Dining'])
        ->and(array_column($hidden[0]['children'], 'label'))->toBe(['Sofas'])
        ->and($hidden[0]['count'])->toBeNull();

    expect(array_column(megaTree(['order' => 'count']), 'label'))->toBe(['Living', 'Dining', 'Lighting']);
});

it('adds each category image from one media query', function () {
    $media = Media::query()->create(['disk' => 'public', 'path' => 'media/sofa.jpg', 'filename' => 'sofa.jpg', 'mime_type' => 'image/jpeg', 'size' => 10, 'width' => 800, 'height' => 600, 'alt' => 'A sofa']);
    $this->sofas->translations()->update(['data' => ['image' => $media->id]]);

    $tree = megaTree(['images' => true]);
    expect($tree[0]['children'][1]['image'])->toMatchArray(['alt' => 'A sofa', 'width' => 800, 'height' => 600])
        ->and($tree[0]['children'][1]['image']['url'])->toContain('media/sofa.jpg')
        ->and($tree[0]['children'][0]['image'])->toBeNull()
        ->and(megaTree()[0]['children'][1]['image'])->toBeNull();
});

it('reads the categories with a fixed number of queries, then from the cache', function () {
    foreach (range(1, 6) as $i) {
        $parent = term('product_categories', "Extra {$i}");
        term('product_categories', "Extra {$i} child", $parent);
    }
    $options = ['counts' => true, 'images' => true];
    app(MegaMenu::class)->tree([...$options, 'cache' => false]); // what any page reads once
    $few = megaQueries(fn () => app(MegaMenu::class)->tree([...$options, 'cache' => false]));
    foreach (range(7, 18) as $i) {
        $parent = term('product_categories', "Extra {$i}");
        term('product_categories', "Extra {$i} child", $parent);
    }

    app(MegaMenu::class)->tree([...$options, 'cache' => false]); // the CMS reads its collections again after a change
    expect(megaQueries(fn () => app(MegaMenu::class)->tree([...$options, 'cache' => false])))->toBeLessThanOrEqual($few)
        ->and($few)->toBeLessThanOrEqual(4);

    megaTree($options);
    expect(megaQueries(fn () => megaTree($options)))->toBeLessThanOrEqual(1);
});

it('caches per language and starts over when a category or a product changes', function () {
    expect(array_column(megaTree(), 'label'))->toContain('Lighting');

    $this->lighting->translations()->first()->update(['title' => 'Lamps']);
    expect(array_column(megaTree(), 'label'))->toContain('Lamps');

    $counted = megaTree(['counts' => true]);
    expect($counted[2]['count'])->toBe(0);
    megaProduct('Arc lamp', [$this->lighting]);
    expect(megaTree(['counts' => true])[2]['count'])->toBe(1);

    $this->lighting->translations()->create(['taxonomy_id' => $this->lighting->taxonomy_id, 'locale' => 'en', 'title' => 'Lights', 'slug' => 'lights', 'data' => []]);
    app()->setLocale('en');
    expect(array_column(megaTree(), 'label'))->toContain('Lights');
    app()->setLocale('id');
    expect(array_column(megaTree(), 'label'))->toContain('Lamps');
});

it('lets a hook change the query, the tree, and a class modify each result', function () {
    $menu = app(MegaMenu::class);
    $menu->modifyQueryUsing(fn (Builder $query) => $query->where('id', '!=', $this->dining->id));
    $menu->modifyTreeUsing(function (array $items): array {
        $items[] = ['key' => 'sale', 'id' => null, 'label' => 'Sale', 'url' => '/sale', 'new_tab' => false, 'count' => null, 'image' => null,
            'panel' => false, 'current' => null, 'more' => 0, 'all' => null, 'children' => []];

        return $items;
    });
    config(['commerce.storefront.mega_menu.modifier' => MegaMenuUppercase::class]);

    expect(array_column($menu->tree(['cache' => false]), 'label'))->toBe(['LIVING', 'LIGHTING', 'SALE'])
        ->and(array_column($menu->tree(['cache' => false], fn (Builder $q) => $q->where('id', '!=', $this->lighting->id)), 'label'))->toBe(['LIVING', 'SALE']);
});

it('builds from a CMS menu, lending categories their counts and images', function () {
    megaProduct('Oak table', [$this->tables]);
    $menu = Menu::query()->create(['handle' => 'main', 'title' => 'Main']);
    $rooms = $menu->items()->create(['url' => '/rooms', 'labels' => ['id' => 'Ruangan'], 'sort_order' => 0]);
    $menu->items()->create(['parent_id' => $rooms->id, 'term_id' => $this->dining->id, 'sort_order' => 0]);
    $menu->items()->create(['parent_id' => $rooms->id, 'term_id' => $this->living->id, 'sort_order' => 1]);
    $menu->items()->create(['url' => '/journal', 'labels' => ['id' => 'Jurnal'], 'sort_order' => 1]);

    $tree = megaTree(['source' => 'menu', 'menu' => 'main', 'counts' => true]);

    expect(array_column($tree, 'label'))->toBe(['Ruangan', 'Jurnal'])
        ->and(array_column($tree[0]['children'], 'label'))->toBe(['Dining', 'Living'])
        ->and($tree[0]['children'][0])->toMatchArray(['id' => $this->dining->id, 'count' => 1])
        ->and($tree[1]['panel'])->toBeFalse();
});

it('marks the page shown and the items above it', function () {
    $url = $this->sectionals->url();
    $this->get($url);
    $tree = megaTree();

    expect($tree[0]['current'])->toBe('true')
        ->and($tree[0]['children'][1]['current'])->toBe('true')
        ->and($tree[0]['children'][1]['children'][0]['current'])->toBe('page')
        ->and($tree[1]['current'])->toBeNull();
});

it('renders the menu with its panels, columns and accessible controls', function () {
    megaProduct('Cloud sofa', [$this->sectionals]);
    $html = Blade::render('<x-commerce::mega-menu :counts="true" id="shop-menu" class="site-mega" />');

    expect($html)->toContain('<nav style="--commerce-mega-columns: 4;" class="commerce-mega commerce-mega--full site-mega" id="shop-menu" aria-label="Shop categories" data-commerce-mega="on">')
        ->toContain('data-commerce-mega-toggle aria-expanded="false" aria-controls="shop-menu-drawer" hidden')
        ->toContain('class="commerce-mega__item commerce-mega__item--living commerce-mega__item--parent"')
        ->toContain('aria-expanded="false" aria-controls="shop-menu-living"')
        ->toContain('<div class="commerce-mega__panel" id="shop-menu-living" data-commerce-mega-panel>')
        ->toContain('class="commerce-mega__heading"')
        ->toContain('<span class="commerce-mega__count">(1)</span>')
        ->toContain('class="commerce-mega__all"')
        ->toContain('Living: show its categories')
        ->and(substr_count($html, 'data-commerce-mega-panel'))->toBe(2)
        ->and($html)->toContain('class="commerce-mega__item commerce-mega__item--lighting"');
});

it('takes layout, columns, a prebuilt tree, slots and the featured block', function () {
    app(Slots::class)->register('mega_menu.featured', 'mega-test::promo');
    view()->addNamespace('mega-test', __DIR__.'/../../Fixtures/mega-menu');
    $html = Blade::render(<<<'BLADE'
        <x-commerce::mega-menu layout="dropdown" :columns="2" :interactive="false" id="m" :items="[
            ['label' => 'Rooms', 'children' => [['label' => 'Bedroom', 'url' => '/bedroom', 'image' => '/bed.jpg']], 'featured' => ['title' => 'New in', 'url' => '/new']],
            ['label' => 'Sale', 'url' => '/sale'],
        ]">
            <x-slot:links><li class="commerce-mega__item"><a class="commerce-mega__link" href="/stores">Stores</a></li></x-slot:links>
            <x-slot name="featured-item-1"><p>Only rooms</p></x-slot>
        </x-commerce::mega-menu>
        BLADE);

    expect($html)->toContain('commerce-mega--dropdown')
        ->toContain('--commerce-mega-columns: 2;')
        ->toContain('data-commerce-mega="off"')
        ->toContain('<button type="button" class="commerce-mega__link commerce-mega__link--button" data-commerce-mega-trigger aria-expanded="false" aria-controls="m-item-1">')
        ->toContain('src="/bed.jpg"')
        ->toContain('commerce-mega__columns--flat')
        ->toContain('<span class="commerce-mega__promo-title">New in</span>')
        ->toContain('Promo for Rooms')
        ->toContain('<p>Only rooms</p>')
        ->toContain('href="/stores">Stores</a>')
        ->toContain('<a class="commerce-mega__link" href="/sale"');
});

it('renders nothing when switched off, or with nothing to show', function () {
    expect(Patterns::enabled('mega-menu'))->toBeTrue();

    config(['commerce.storefront.mega_menu.enabled' => false]);
    expect(trim(Blade::render('<x-commerce::mega-menu />')))->toBe('')
        ->and(Patterns::enabled('mega-menu'))->toBeFalse()
        ->and(Patterns::disabled())->toBe('mega-menu');

    config(['commerce.storefront.mega_menu.enabled' => true]);
    expect(trim(Blade::render('<x-commerce::mega-menu :items="[]" />')))->toBe('')
        ->and(trim(Blade::render('<x-commerce::mega-menu taxonomy="nothing-here" />')))->toBe('');
});

it('renders one panel on its own', function () {
    $item = megaTree()[0];
    $html = Blade::render('<x-commerce::mega-menu.panel :item="$item" id="living-panel" />', ['item' => $item]);

    expect($html)->toContain('<div class="commerce-mega__panel" id="living-panel" data-commerce-mega-panel>')
        ->toContain('Sectionals');
});

it('uses the app copy of a partial', function () {
    view()->addLocation(__DIR__.'/../../Fixtures/mega-menu/app');
    $html = Blade::render('<x-commerce::mega-menu />');

    expect($html)->toContain('custom column: Sofas');
});

class MegaMenuUppercase
{
    /** @param  list<array<string, mixed>>  $items */
    public function __invoke(array $items): array
    {
        return array_map(fn (array $item) => [...$item, 'label' => strtoupper($item['label'])], $items);
    }
}
