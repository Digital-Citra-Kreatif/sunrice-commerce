<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Analytics\Reports;

use Sunrice\Commerce\Analytics\Period;

/**
 * A report on Shop → Reports (ARCHITECTURE.md §20). Extensions register
 * their own with Commerce::registerReport().
 */
abstract class Report
{
    // The CSV header and MCP summary keep their original English label.
    protected const VIEWS_LABEL = 'Views';

    abstract public function key(): string;

    abstract public function label(): string;

    abstract public function run(Period $period): ReportResult;

    public function description(): string
    {
        return '';
    }

    /** The module the report needs, or null. */
    public function feature(): ?string
    {
        return null;
    }

    /** False for reports about now (stock), which ignore the date range. */
    public function usesDates(): bool
    {
        return true;
    }

    /**
     * Ways to look at the report, shown as tabs (`?view=`): key => label, the
     * first the default. Most reports have one.
     *
     * @return array<string, string>
     */
    public function views(): array
    {
        return [];
    }

    /** The view being run: one of views(), or '' for reports without views. */
    protected string $view = '';

    /** This report looking at one of its views() (an unknown or missing key: the first). */
    public function withView(?string $view): static
    {
        $views = $this->views();
        $report = clone $this;
        $report->view = $view !== null && isset($views[$view]) ? $view : (string) (array_key_first($views) ?? '');

        return $report;
    }

    public function view(): string
    {
        return $this->view === '' ? (string) (array_key_first($this->views()) ?? '') : $this->view;
    }

    /** @return array{key: string, label: string, kind: string} */
    protected static function column(string $key, string $label, string $kind = 'text'): array
    {
        return ['key' => $key, 'label' => $label, 'kind' => $kind];
    }

    /**
     * Summary figures with their change against the comparison period.
     *
     * @param  array<string, int|float>  $now
     * @param  array<string, int|float>|null  $before
     * @param  array<string, array{0: string, 1: string}>  $metrics  key => [label, kind]
     * @return array<int, array{key: string, label: string, kind: string, value: int|float, previous: int|float|null, change: float|null}>
     */
    protected static function summary(array $now, ?array $before, array $metrics): array
    {
        $out = [];
        foreach ($metrics as $key => [$label, $kind]) {
            $value = $now[$key] ?? 0;
            $previous = $before === null ? null : ($before[$key] ?? 0);
            $out[] = ['key' => $key, 'label' => $label, 'kind' => $kind, 'value' => $value, 'previous' => $previous,
                'change' => $previous ? round(($value - $previous) / abs($previous) * 100, 1) : null];
        }

        return $out;
    }

    /** Units sold per 100 views, or null without views. */
    protected static function rate(int|float $part, int|float $whole): ?float
    {
        return $whole > 0 ? round($part / $whole * 100, 1) : null;
    }
}
