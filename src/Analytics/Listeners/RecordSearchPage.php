<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Analytics\Listeners;

use Illuminate\Foundation\Http\Events\RequestHandled;
use Illuminate\Http\Request;
use Sunrice\Cms\Site\Page;
use Sunrice\Commerce\Analytics\SearchLog;
use Sunrice\Commerce\Seo\ListedProducts;

/**
 * A search results page served (the site's search page or a product
 * listing with ?q=) counts the search in the search log, after the response
 * is sent: the listener notes the term and the products the page found, and
 * flush() — run once per request from the app's terminating callbacks —
 * writes it. Only a plain search counts: the first page, opened with ?q= and
 * nothing else (filtering or paging a search, or loading more, doesn't count
 * it again). Search pages carry ?q=, so the full-page cache never keeps
 * them and every search reaches the app.
 */
class RecordSearchPage
{
    /** Query parameters a plain search may carry besides q (campaign tags). */
    public const IGNORED = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid', 'msclkid'];

    /** @var array{term: string, locale: string, results: int|null}|null */
    protected ?array $pending = null;

    public function handle(RequestHandled $event): void
    {
        $request = $event->request;
        $term = $request->query('q');
        if (! is_string($term) || trim($term) === '' || ! $request->isMethod('GET') || $event->response->getStatusCode() !== 200
            || $request->expectsJson() || ! $this->plain($request)) {
            return;
        }
        $page = Page::current();
        if (! $page instanceof Page || $page->preview || $page->draft || ! app(SearchLog::class)->enabled()) {
            return;
        }
        $listed = app(ListedProducts::class);
        // A product listing's own count (its first page was loaded with the search), else the search page: counted after the response.
        $results = $listed->recorded() ? (int) $listed->total() : null;
        if ($results === null && $page->type !== Page::SEARCH) {
            return;
        }
        if (! app(SearchLog::class)->counts($request)) {
            return;
        }
        $this->pending = ['term' => $term, 'locale' => app()->getLocale(), 'results' => $results];
    }

    public function flush(): void
    {
        if ($this->pending === null) {
            return;
        }
        ['term' => $term, 'locale' => $locale, 'results' => $results] = $this->pending;
        $this->pending = null;
        $log = app(SearchLog::class);
        if (($normalized = SearchLog::normalize($term)) !== null) {
            $log->record($normalized, $locale, $results ?? SearchLog::results($normalized));
        }
    }

    /** Only ?q= (and campaign tags): not a filtered, sorted or later page of a search. */
    protected function plain(Request $request): bool
    {
        foreach ($request->query() as $name => $value) {
            if ($name === 'q' || in_array($name, self::IGNORED, true) || ($name === 'page' && (string) $value === '1')) {
                continue;
            }

            return false;
        }

        return true;
    }
}
