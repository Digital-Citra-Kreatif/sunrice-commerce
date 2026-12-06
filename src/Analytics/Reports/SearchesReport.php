<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Analytics\Reports;

use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;
use Sunrice\Cms\Support\Locales;
use Sunrice\Commerce\Analytics\Period;
use Sunrice\Commerce\Analytics\SearchLog;
use Sunrice\Commerce\Support\StoreTime;

/**
 * What shoppers searched for in the shop (Analytics\SearchLog): the most
 * searched terms, and the terms that found nothing — products or words the
 * store is missing. Each row opens the same search on the storefront.
 */
class SearchesReport extends Report
{
    public const TOP = 'top';

    public const NOT_FOUND = 'not_found';

    /** Terms listed at most. */
    public const LIMIT = 500;

    public function key(): string
    {
        return 'searches';
    }

    public function label(): string
    {
        return 'Searches';
    }

    public function description(): string
    {
        return 'What shoppers searched for in the shop, and what found nothing. Results: products the latest search found. Clicked: searches after which the shopper opened a result.';
    }

    public function views(): array
    {
        return [self::TOP => 'Top searches', self::NOT_FOUND => 'Searched but not found'];
    }

    public function run(Period $period): ReportResult
    {
        $notFound = $this->view() === self::NOT_FOUND;
        $rows = $this->terms($period->from, $period->to, $notFound);
        $multilingual = count(Locales::all()) > 1 || count(array_unique(array_column($rows, 'locale'))) > 1;
        $now = $this->totals($period->from, $period->to);
        $before = $period->compares() ? $this->totals((string) $period->compareFrom, (string) $period->compareTo) : null;
        $language = $multilingual ? [self::column('language', 'Language')] : [];

        $columns = $notFound
            ? [self::column('term', 'Search term'), ...$language, self::column('empty_searches', 'Searches', 'count'),
                self::column('results', 'Results', 'count'), self::column('last_searched', 'Last searched', 'datetime')]
            : [self::column('term', 'Search term'), ...$language, self::column('searches', 'Searches', 'count'),
                self::column('empty_searches', 'Found nothing', 'count'), self::column('results', 'Results', 'count'),
                self::column('clicks', 'Clicked', 'count'), self::column('click_rate', 'Click rate', 'percent'),
                self::column('last_searched', 'Last searched', 'datetime')];

        return new ReportResult(
            columns: $columns,
            rows: $rows,
            chart: ['kind' => 'line', 'xKey' => 'date', 'series' => [['key' => 'searches', 'label' => 'Searches'], ['key' => 'empty_searches', 'label' => 'Found nothing']],
                'data' => $this->series($period)],
            summary: self::summary($now, $before, [
                'searches' => ['Searches', 'count'], 'terms' => ['Different terms', 'count'], 'empty_searches' => ['Searches that found nothing', 'count'],
                'empty_rate' => ['Found nothing', 'percent'], 'click_rate' => ['Searches with a click', 'percent'],
            ]),
            actionLabel: 'Open search',
        );
    }

    /**
     * The terms of the period, most searched first (not found: most searched
     * without results first), with their latest result count.
     *
     * @return array<int, array<string, mixed>>
     */
    public function terms(string $from, string $to, bool $notFound = false, int $limit = self::LIMIT): array
    {
        $sort = $notFound ? 'sum(empty_searches)' : 'sum(searches)';
        $grouped = $this->between($from, $to)->groupBy('term', 'locale')
            ->selectRaw('term, locale, sum(searches) as searches, sum(empty_searches) as empty_searches, sum(clicks) as clicks, max(last_searched_at) as last_searched_at')
            ->when($notFound, fn (Builder $q) => $q->havingRaw('sum(empty_searches) > 0'))
            ->orderByRaw("{$sort} desc")->orderByRaw('max(last_searched_at) desc')->orderBy('term')->limit($limit)->get();
        if ($grouped->isEmpty()) {
            return [];
        }
        // The result count of each term's latest search (in the period).
        $latest = [];
        $this->between($from, $to)->whereIn('term', $grouped->pluck('term')->unique()->all())
            ->orderBy('last_searched_at')->get(['term', 'locale', 'results'])
            ->each(function (object $r) use (&$latest): void {
                $latest[$r->locale."\n".$r->term] = (int) $r->results;
            });

        return $grouped->map(fn (object $r) => [
            'term' => (string) $r->term, 'locale' => (string) $r->locale, 'language' => Locales::displayName((string) $r->locale),
            'searches' => (int) $r->searches, 'empty_searches' => (int) $r->empty_searches, 'results' => $latest[$r->locale."\n".$r->term] ?? 0,
            'clicks' => (int) $r->clicks, 'click_rate' => self::rate((int) $r->clicks, (int) $r->searches),
            'last_searched' => $r->last_searched_at ? StoreTime::local($r->last_searched_at)?->format('Y-m-d H:i') : null,
            'url' => self::storefrontUrl((string) $r->term, (string) $r->locale),
        ])->all();
    }

    /** The storefront's search page for a term, in its language. */
    public static function storefrontUrl(string $term, string $locale): string
    {
        $prefix = Locales::has($locale) ? Locales::prefix($locale) : '';

        return url($prefix.'/search').'?'.http_build_query(['q' => $term]);
    }

    /** @return array<string, int|float> */
    protected function totals(string $from, string $to): array
    {
        $row = $this->between($from, $to)
            ->selectRaw('coalesce(sum(searches), 0) as searches, coalesce(sum(empty_searches), 0) as empty_searches, coalesce(sum(clicks), 0) as clicks, count(distinct term) as terms')
            ->first();
        $searches = (int) ($row->searches ?? 0);

        return ['searches' => $searches, 'terms' => (int) ($row->terms ?? 0), 'empty_searches' => (int) ($row->empty_searches ?? 0),
            'empty_rate' => self::rate((int) ($row->empty_searches ?? 0), $searches) ?? 0, 'click_rate' => self::rate((int) ($row->clicks ?? 0), $searches) ?? 0];
    }

    /** @return array<int, array{date: string, searches: int, empty_searches: int}> */
    protected function series(Period $period): array
    {
        $days = $this->between($period->from, $period->to)->groupBy('date')
            ->selectRaw('date, sum(searches) as searches, sum(empty_searches) as empty_searches')->get();
        $out = [];
        foreach ($period->buckets() as $bucket) {
            $out[$bucket] = ['date' => $bucket, 'searches' => 0, 'empty_searches' => 0];
        }
        foreach ($days as $day) {
            $bucket = $period->bucket(substr((string) $day->date, 0, 10));
            if (isset($out[$bucket])) {
                $out[$bucket]['searches'] += (int) $day->searches;
                $out[$bucket]['empty_searches'] += (int) $day->empty_searches;
            }
        }

        return array_values($out);
    }

    protected function between(string $from, string $to): Builder
    {
        return DB::table(SearchLog::TABLE)->whereBetween('date', [$from, $to]);
    }
}
