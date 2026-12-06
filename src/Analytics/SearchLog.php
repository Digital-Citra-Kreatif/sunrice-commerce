<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Analytics;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Route;
use Sunrice\Commerce\Catalog\ProductQuery;
use Sunrice\Commerce\Features\Features;
use Sunrice\Commerce\Storefront\StorefrontRoutes;

/**
 * What shoppers search for (Reports → Searches, docs/analytics.md): a counter
 * per day, language and normalised term in commerce_search_terms_daily —
 * searches, searches that found nothing, searches followed by a click on a
 * result, the latest result count and when it was last searched. No IP
 * address, account, cookie or visitor id; bots, staff and previews are not
 * counted (VisitorFilter).
 */
class SearchLog
{
    public const TABLE = 'commerce_search_terms_daily';

    /** The longest a stored term can be (the column's size). */
    public const MAX_LENGTH = 100;

    /** @var list<Closure(): void> writes waiting for the end of the request */
    protected array $pending = [];

    /** Run a write after the response is sent (flush(), from the app's terminating callbacks). */
    public function later(Closure $write): void
    {
        $this->pending[] = $write;
    }

    public function flush(): void
    {
        $pending = $this->pending;
        $this->pending = [];
        foreach ($pending as $write) {
            $write();
        }
    }

    /** Whether searches are recorded: the analytics module on and analytics.search_log.enabled. */
    public function enabled(): bool
    {
        return app(Features::class)->active('analytics') && (bool) config('commerce.analytics.search_log.enabled', true);
    }

    /** The beacon's address for commerce.js (data-commerce-search-log), or null while recording is off. */
    public function beaconUrl(): ?string
    {
        return $this->enabled() && Route::has('commerce.api.search-log') ? StorefrontRoutes::url('commerce.api.search-log', absolute: false) : null;
    }

    /**
     * A search as stored: lower case, trimmed, runs of spaces as one, no
     * control characters, cut to analytics.search_log.max_term_length
     * characters (80 by default). Null when nothing is left.
     */
    public static function normalize(mixed $term): ?string
    {
        if (! is_string($term) || ! mb_check_encoding($term, 'UTF-8')) {
            return null;
        }
        $term = (string) preg_replace('/[\p{Cc}\p{Cf}]+/u', ' ', $term);
        $term = mb_strtolower(trim((string) preg_replace('/\s+/u', ' ', $term)));
        $max = max(1, min(self::MAX_LENGTH, (int) config('commerce.analytics.search_log.max_term_length', 80)));
        $term = rtrim(mb_substr($term, 0, $max));

        return $term === '' ? null : $term;
    }

    /** How many products a search finds in the shop (what the storefront's search shows). */
    public static function results(string $term): int
    {
        return ProductQuery::make()->search($term)->count();
    }

    /** Whether this request may be counted: recording on, not a bot, staff or preview. */
    public function counts(?Request $request): bool
    {
        if (! $this->enabled() || ! app(VisitorFilter::class)->counts($request)) {
            return false;
        }
        // A budget per address and hour (search_log.per_visitor_hourly): the beacon needs no token, so a
        // script could otherwise fill the Searches report (and the table) with made-up terms.
        $budget = (int) config('commerce.analytics.search_log.per_visitor_hourly', 60);

        return $request === null || $budget <= 0
            || RateLimiter::attempt('commerce-search-log:'.$request->ip(), $budget, fn (): bool => true, 3600) !== false;
    }

    /**
     * Count a search of $term (raw; normalised here) in $locale that found
     * $results products, and whether the shopper then clicked a result.
     */
    public function record(string $term, string $locale, int $results, bool $clicked = false): void
    {
        $term = self::normalize($term);
        if ($term === null) {
            return;
        }
        $now = now();
        $empty = $results === 0 ? 1 : 0;
        $click = $clicked ? 1 : 0;
        $add = fn (string $column, int $by): mixed => DB::raw($this->column($column).' + '.$by);
        DB::table(self::TABLE)->upsert(
            [['date' => Day::of($now), 'locale' => $this->locale($locale), 'term' => $term, 'searches' => 1, 'empty_searches' => $empty,
                'clicks' => $click, 'results' => max(0, $results), 'last_searched_at' => $now]],
            ['date', 'locale', 'term'],
            ['searches' => $add('searches', 1), 'empty_searches' => $add('empty_searches', $empty), 'clicks' => $add('clicks', $click),
                'results' => max(0, $results), 'last_searched_at' => $now],
        );
    }

    /**
     * A click on a result of a search counted today (the full search page):
     * at most one click per search, nothing when the search wasn't counted.
     */
    public function click(string $term, string $locale): void
    {
        $term = self::normalize($term);
        if ($term === null) {
            return;
        }
        DB::table(self::TABLE)->where('date', Day::of(now()))->where('locale', $this->locale($locale))->where('term', $term)
            ->whereColumn('clicks', '<', 'searches')->increment('clicks');
    }

    /** Delete days older than analytics.search_log.keep_days (365 by default); returns the rows deleted. */
    public function prune(): int
    {
        $days = max(1, (int) config('commerce.analytics.search_log.keep_days', 365));

        return DB::table(self::TABLE)->where('date', '<', Day::of(now()->subDays($days)))->delete();
    }

    protected function locale(string $locale): string
    {
        return mb_substr($locale !== '' ? $locale : (string) config('app.locale'), 0, 12);
    }

    protected function column(string $column): string
    {
        $grammar = DB::connection()->getQueryGrammar();

        return $grammar->wrapTable(self::TABLE).'.'.$grammar->wrap($column);
    }
}
