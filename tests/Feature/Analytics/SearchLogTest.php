<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia;
use Sunrice\Commerce\Analytics\Period;
use Sunrice\Commerce\Analytics\Reports\Reports;
use Sunrice\Commerce\Analytics\SearchLog;
use Sunrice\Commerce\Catalog\Actions\ScaffoldStore;
use Sunrice\Commerce\Commerce;
use Sunrice\Commerce\Features\Features;
use Sunrice\Commerce\Mcp\Tools\SalesReportTool;
use Sunrice\Commerce\Settings\StoreSettings;

const SHOPPER = ['User-Agent' => 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1'];

/** The search log's rows as term => [searches, empty, clicks, results], for a date and locale. */
function searchRows(string $date = '2026-03-10', ?string $locale = null): array
{
    return DB::table(SearchLog::TABLE)->where('date', $date)->when($locale, fn ($q) => $q->where('locale', $locale))->orderBy('term')->get()
        ->mapWithKeys(fn (object $r) => [$r->term => [(int) $r->searches, (int) $r->empty_searches, (int) $r->clicks, (int) $r->results]])->all();
}

function beacon(array $fields, array $headers = SHOPPER, string $prefix = ''): void
{
    test()->post($prefix.'/commerce/api/search-log', $fields, $headers)->assertNoContent();
}

beforeEach(function () {
    $this->travelTo('2026-03-10 12:00:00');
    app(ScaffoldStore::class)->handle();
    publishProduct(['variants' => [['id' => 'chair', 'sku' => 'KRS-1', 'price' => 900000]]], title: 'Teak Chair');
    publishProduct(['variants' => [['id' => 'table', 'sku' => 'MJ-1', 'price' => 1500000]]], title: 'Folding Table');
});

it('normalises terms: lower case, trimmed, one space, no control characters, capped', function () {
    expect(SearchLog::normalize('  Kursi   ROTAN  '))->toBe('kursi rotan')
        ->and(SearchLog::normalize("meja\tlipat\n"))->toBe('meja lipat')
        ->and(SearchLog::normalize("so\u{200B}fa"))->toBe('so fa')
        ->and(SearchLog::normalize('   '))->toBeNull()
        ->and(SearchLog::normalize(['x']))->toBeNull()
        ->and(SearchLog::normalize("\xC3\x28"))->toBeNull()
        ->and(mb_strlen((string) SearchLog::normalize(str_repeat('é', 300))))->toBe(80);

    config(['commerce.analytics.search_log.max_term_length' => 10]);
    expect(SearchLog::normalize('dining table set'))->toBe('dining tab');
    config(['commerce.analytics.search_log.max_term_length' => 500]);
    expect(mb_strlen((string) SearchLog::normalize(str_repeat('a', 300))))->toBe(SearchLog::MAX_LENGTH);
});

it('counts a search page once per plain search, with its results, after the response', function () {
    $this->get('/products?q=Teak', SHOPPER)->assertOk();
    $this->get('/products?q=teak%20%20', SHOPPER)->assertOk();
    $this->get('/products?q=rattan', SHOPPER)->assertOk();
    // The site search page counts too, in its language.
    $this->get('/en/search?q=Meja%20Lipat', SHOPPER)->assertOk();
    // Not again for a filtered, sorted or later page of the same search, or a page without a search.
    $this->get('/products?q=teak&in_stock=1', SHOPPER)->assertOk();
    $this->get('/products?q=teak&page=2', SHOPPER);
    $this->get('/products?q=teak&sort=price-asc', SHOPPER);
    $this->get('/products', SHOPPER)->assertOk();
    // Campaign tags don't make it another search.
    $this->get('/products?q=chair&utm_source=newsletter', SHOPPER)->assertOk();

    expect(searchRows(locale: 'id'))->toBe(['chair' => [1, 0, 0, 1], 'rattan' => [1, 1, 0, 0], 'teak' => [2, 0, 0, 1]])
        ->and(searchRows(locale: 'en'))->toBe(['meja lipat' => [1, 1, 0, 0]])
        ->and(DB::table(SearchLog::TABLE)->where('term', 'teak')->value('last_searched_at'))->toStartWith('2026-03-10 12:00');
});

it('skips bots, empty user agents, staff and switched-off logging; keeps no visitor data', function () {
    $this->get('/products?q=sofa', ['User-Agent' => 'Mozilla/5.0 (compatible; Googlebot/2.1)'])->assertOk();
    $this->get('/products?q=sofa', ['User-Agent' => 'Mozilla/5.0 HeadlessChrome/120'])->assertOk();
    $this->get('/products?q=sofa', ['User-Agent' => ''])->assertOk();
    beacon(['q' => 'sofa', 'kind' => 'live'], ['User-Agent' => 'curl/8.0']);
    config(['commerce.analytics.search_log.enabled' => false]);
    $this->get('/products?q=sofa', SHOPPER)->assertOk();
    beacon(['q' => 'sofa', 'kind' => 'live']);
    config(['commerce.analytics.search_log.enabled' => true]);
    app(StoreSettings::class)->saveSection('features', ['analytics' => false]);
    app(Features::class)->flush();
    $this->get('/products?q=sofa', SHOPPER)->assertOk();
    $this->post('/commerce/api/search-log', ['q' => 'sofa', 'kind' => 'live'], SHOPPER)->assertNotFound();
    app(StoreSettings::class)->saveSection('features', ['analytics' => true]);
    app(Features::class)->flush();
    actingAsSuperAdmin();
    $this->get('/products?q=sofa', SHOPPER)->assertOk();
    beacon(['q' => 'sofa', 'kind' => 'live']);

    expect(DB::table(SearchLog::TABLE)->count())->toBe(0)
        ->and(DB::getSchemaBuilder()->getColumnListing(SearchLog::TABLE))->not->toContain('ip_address', 'user_id', 'session_id', 'user_agent');
});

it('counts a live search from the beacon with the server\'s own result count, and its click', function () {
    beacon(['q' => 'Rattan', 'kind' => 'live', 'clicked' => '0']);
    beacon(['q' => 'teak', 'kind' => 'live', 'clicked' => '1']);
    // The browser's count is ignored: the server counts what the search finds.
    beacon(['q' => 'folding', 'kind' => 'live', 'count' => 99]);
    // Shorter than storefront.live_search_min_chars (3): not counted.
    beacon(['q' => ' ab ', 'kind' => 'live']);
    beacon(['q' => 'rattan', 'kind' => 'live'], prefix: '/en');

    expect(searchRows(locale: 'id'))->toBe(['folding' => [1, 0, 0, 1], 'rattan' => [1, 1, 0, 0], 'teak' => [1, 0, 1, 1]])
        ->and(searchRows(locale: 'en'))->toBe(['rattan' => [1, 1, 0, 0]]);

    config(['commerce.storefront.live_search_min_chars' => 2]);
    beacon(['q' => 'ab', 'kind' => 'live']);
    expect(searchRows(locale: 'id'))->toHaveKey('ab');

    $this->post('/commerce/api/search-log', ['q' => '', 'kind' => 'live'], SHOPPER)->assertSessionHasErrors('q');
    $this->post('/commerce/api/search-log', ['q' => 'x', 'kind' => 'other'], SHOPPER)->assertSessionHasErrors('kind');
});

it('counts at most one click per search page, and none for a search it didn\'t count', function () {
    $this->get('/products?q=teak', SHOPPER)->assertOk();
    beacon(['q' => 'TEAK', 'kind' => 'click']);
    beacon(['q' => 'teak', 'kind' => 'click']);
    beacon(['q' => 'never searched', 'kind' => 'click']);

    expect(searchRows())->toBe(['teak' => [1, 0, 1, 1]]);
});

it('aggregates per day, language and term and reports top searches and searches not found', function () {
    $log = app(SearchLog::class);
    $log->record('rattan', 'id', 0);
    $log->record('rattan', 'id', 0);
    $log->record('teak', 'id', 1, clicked: true);
    $this->travelTo('2026-03-09 20:00:00');
    $log->record('Rattan', 'id', 0);
    $log->record('kursi rotan', 'id', 0);
    $log->record('teak', 'id', 1);
    $log->record('teak', 'id', 1, clicked: true);
    $log->record('rattan', 'en', 0);
    $this->travelTo('2026-03-02 09:00:00');                  // the comparison period
    $log->record('teak', 'id', 1);
    $this->travelTo('2026-03-10 12:00:00');

    expect(DB::table(SearchLog::TABLE)->count())->toBe(7)
        ->and(searchRows('2026-03-10'))->toBe(['rattan' => [2, 2, 0, 0], 'teak' => [1, 0, 1, 1]]);

    $report = app(Reports::class)->find('searches');
    $period = (new Period('2026-03-04', '2026-03-10'))->compared('previous');
    $top = $report->withView('top')->run($period)->toArray();
    expect(array_map(fn ($r) => [$r['term'], $r['locale'], $r['searches'], $r['empty_searches'], $r['clicks'], $r['click_rate']], $top['rows']))->toBe([
        ['rattan', 'id', 3, 3, 0, 0.0],
        ['teak', 'id', 3, 0, 2, 66.7],
        ['kursi rotan', 'id', 1, 1, 0, 0.0],
        ['rattan', 'en', 1, 1, 0, 0.0],
    ])
        ->and($top['rows'][0]['last_searched'])->toBe('2026-03-10 12:00')
        ->and($top['rows'][0]['url'])->toBe(url('/search').'?q=rattan')
        ->and($top['rows'][3]['url'])->toBe(url('/en/search').'?q=rattan')
        ->and($top['actionLabel'])->toBe('Open search')
        ->and(collect($top['summary'])->pluck('value', 'key')->all())->toBe(['searches' => 8, 'terms' => 3, 'empty_searches' => 5, 'empty_rate' => 62.5, 'click_rate' => 25.0])
        ->and(collect($top['summary'])->firstWhere('key', 'searches'))->toMatchArray(['previous' => 1])
        ->and(collect($top['chart']['data'])->firstWhere('date', '2026-03-09'))->toBe(['date' => '2026-03-09', 'searches' => 5, 'empty_searches' => 3]);

    $notFound = $report->withView('not_found')->run($period)->toArray();
    expect(array_map(fn ($r) => [$r['term'], $r['locale'], $r['empty_searches']], $notFound['rows']))->toBe([['rattan', 'id', 3], ['kursi rotan', 'id', 1], ['rattan', 'en', 1]])
        ->and(array_column($notFound['columns'], 'key'))->toBe(['term', 'language', 'empty_searches', 'results', 'last_searched']);

    // A term that found nothing before but finds products now shows its latest count.
    $log->record('rattan', 'id', 2);
    expect($report->withView('not_found')->run($period)->toArray()['rows'][0])->toMatchArray(['term' => 'rattan', 'empty_searches' => 3, 'results' => 2]);
    // Unknown views fall back to the first.
    expect($report->withView('nope')->view())->toBe('top');
});

it('shows the report with its views, exports CSV and puts the top searches without results on the dashboard', function () {
    $log = app(SearchLog::class);
    foreach (['rattan', 'rattan', 'rattan', 'kursi rotan', 'kursi rotan', 'meja lipat', 'bean bag', 'lampu', 'karpet', 'teak'] as $term) {
        $log->record($term, 'id', $term === 'teak' ? 1 : 0);
    }
    actingAsSuperAdmin();

    $this->get('/admin/commerce/reports/searches?period=7d&view=not_found')->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page->component('Commerce/Reports/Show')
            ->where('report.view', 'not_found')->where('report.views.1.key', 'not_found')
            ->where('result.rows.0.term', 'rattan')->where('result.rows.0.empty_searches', 3)
            ->where('exportUrl', fn ($url) => str_contains((string) $url, 'view=not_found')));

    $csv = $this->get('/admin/commerce/reports/searches/export?period=7d&view=not_found');
    $csv->assertOk()->assertDownload('searches-not-found-'.Period::preset('7d')->from.'-2026-03-10.csv');
    expect($csv->streamedContent())->toContain('rattan')->toContain('kursi rotan')->not->toContain('teak');
    $this->get('/admin/commerce/reports/searches/export?period=7d')->assertDownload('searches-'.Period::preset('7d')->from.'-2026-03-10.csv');

    $this->get('/admin/commerce')->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page->loadDeferredProps('figures', fn (AssertableInertia $page) => $page
            ->has('noResultSearches', 5)
            ->where('noResultSearches.0', ['term' => 'rattan', 'language' => $page->toArray()['props']['noResultSearches'][0]['language'], 'searches' => 3, 'url' => url('/search').'?q=rattan'])
            ->where('noResultSearches.1.term', 'kursi rotan')));

    config(['commerce.analytics.search_log.enabled' => false]);
    $this->get('/admin/commerce')->assertInertia(fn (AssertableInertia $page) => $page->loadDeferredProps('figures', fn (AssertableInertia $page) => $page->where('noResultSearches', null)));
});

it('prunes days older than keep_days on commerce:prune', function () {
    $log = app(SearchLog::class);
    $this->travelTo('2025-03-01 10:00:00');
    $log->record('old', 'id', 0);
    $this->travelTo('2025-03-11 10:00:00');
    $log->record('kept', 'id', 0);
    $this->travelTo('2026-03-10 12:00:00');
    $log->record('today', 'id', 0);

    expect(app(Commerce::class)->pruneSteps())->toHaveKey('search terms');
    $this->artisan('commerce:prune')->assertSuccessful();
    expect(DB::table(SearchLog::TABLE)->orderBy('date')->pluck('term')->all())->toBe(['kept', 'today']);

    config(['commerce.analytics.search_log.keep_days' => 30]);
    expect($log->prune())->toBe(1)
        ->and(DB::table(SearchLog::TABLE)->pluck('term')->all())->toBe(['today']);
});

it('runs the searches report through the MCP sales report tool', function () {
    app(SearchLog::class)->record('rattan', 'id', 0);
    app(SearchLog::class)->record('teak', 'id', 1);
    actingAsSuperAdmin();

    $report = mcpTool(SalesReportTool::class, ['report' => 'searches', 'view' => 'not_found', 'period' => '7d']);
    expect($report)->toMatchArray(['report' => 'searches', 'view' => 'not_found', 'row_count' => 1])
        ->and($report['rows'][0])->toMatchArray(['term' => 'rattan', 'empty_searches' => 1])->not->toHaveKey('url')
        ->and(mcpTool(SalesReportTool::class, ['report' => 'searches', 'period' => '7d'])['row_count'])->toBe(2);
});

it('gives commerce.js the beacon address only while the search log is on', function () {
    $log = app(SearchLog::class);
    app()->setLocale('id');
    expect($log->beaconUrl())->toBe('/commerce/api/search-log');
    app()->setLocale('en');
    expect($log->beaconUrl())->toBe('/en/commerce/api/search-log');
    config(['commerce.analytics.search_log.enabled' => false]);
    expect($log->beaconUrl())->toBeNull();
    // The partial prints it on the script tag.
    expect(file_get_contents(dirname(__DIR__, 3).'/resources/views/storefront/partials/assets.blade.php'))->toContain('data-commerce-search-log="{{ $commerceSearchLog }}"');
});

it('records at most search_log.per_visitor_hourly searches an hour from one address, so a script can\'t fill the report', function () {
    config(['commerce.analytics.search_log.per_visitor_hourly' => 3]);
    foreach (['sofa one', 'sofa two', 'sofa three', 'sofa four', 'sofa five'] as $term) {
        beacon(['q' => $term, 'kind' => 'live']);
    }
    $this->get('/products?q=lampu', SHOPPER)->assertOk();
    expect(array_keys(searchRows()))->toBe(['sofa one', 'sofa three', 'sofa two']);

    // Another address, or the next hour, counts again.
    $this->travel(61)->minutes();
    beacon(['q' => 'sofa six', 'kind' => 'live']);
    expect(searchRows())->toHaveKey('sofa six');
});
