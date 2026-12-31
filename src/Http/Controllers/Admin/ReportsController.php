<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Admin;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Response;
use Sunrice\Commerce\Analytics\Period;
use Sunrice\Commerce\Analytics\Reports\Report;
use Sunrice\Commerce\Analytics\Reports\Reports;
use Sunrice\Commerce\Features\Features;
use Sunrice\Commerce\Health\Checks\QueueCheck;
use Sunrice\Commerce\Health\HealthResult;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Support\CsvExport;
use Sunrice\Commerce\Support\StoreTime;
use Symfony\Component\HttpFoundation\StreamedResponse;

/** Shop → Reports: one page for every report, with a date range, comparison and CSV export. */
class ReportsController extends Controller
{
    public function index(Reports $reports): RedirectResponse
    {
        $this->guard();
        $first = array_key_first($reports->available());
        abort_if($first === null, 404);

        return redirect()->route('sunrice.admin.commerce.reports.show', ['report' => $first]);
    }

    public function show(Request $request, Reports $reports, string $report): Response
    {
        $this->guard();
        $definition = ($reports->find($report) ?? abort(404))->withView($this->view($request));
        $period = Period::fromRequest($request);

        // Only the panel shares a dictionary with the CMS's list of Blade views.
        $result = $definition->run($period)->toArray();
        foreach (['columns', 'summary'] as $group) {
            foreach ($result[$group] as $index => $metric) {
                if ($metric['key'] === 'views' && $metric['label'] === 'Views') {
                    $result[$group][$index]['label'] = 'View count';
                }
            }
        }

        return $this->page('Commerce/Reports/Show', [
            'report' => ['key' => $definition->key(), 'label' => $definition->label(), 'description' => $definition->description(), 'usesDates' => $definition->usesDates(),
                'views' => array_map(fn (string $key, string $label) => ['key' => $key, 'label' => $label], array_keys($definition->views()), $definition->views()),
                'view' => $definition->view() ?: null],
            'reports' => array_values(array_map(fn (Report $r) => ['key' => $r->key(), 'label' => $r->label()], $reports->available())),
            'period' => [...$period->toArray(), 'compare' => (string) $request->query('compare', 'previous')],
            'result' => $result,
            'dataMayBeDelayed' => $definition->usesDates() && app(QueueCheck::class)->run()->status === HealthResult::ERROR,
            'exportUrl' => $request->user()->can('commerce.reports.export')
                ? route('sunrice.admin.commerce.reports.export', ['report' => $definition->key(), ...$request->query()], false) : null,
        ]);
    }

    /** The report's rows as CSV (amounts in currency units, not minor units). */
    public function export(Request $request, Reports $reports, string $report): StreamedResponse
    {
        $this->guard();
        $this->authorize('commerce.reports.export');
        $definition = ($reports->find($report) ?? abort(404))->withView($this->view($request));
        $period = Period::fromRequest($request);
        $result = $definition->run($period);
        $decimals = (int) app(StoreSettings::class)->get('general.currency.decimals', 0);
        $name = $definition->key().($definition->view() !== '' && $definition->view() !== array_key_first($definition->views()) ? '-'.str_replace('_', '-', $definition->view()) : '')
            .($definition->usesDates() ? "-{$period->from}-{$period->to}" : '-'.StoreTime::today()).'.csv';

        return response()->streamDownload(function () use ($result, $decimals): void {
            $writer = CsvExport::toOutput();
            foreach ([...$result->rows, ...($result->totals !== null ? [$result->totals] : [])] as $row) {
                $line = [];
                foreach ($result->columns as $column) {
                    $value = $row[$column['key']] ?? null;
                    $line[$column['label']] = $column['kind'] === 'money' && is_numeric($value) ? round((float) $value / (10 ** $decimals), $decimals) : $value;
                }
                $writer->addRow(($line));
            }
            $writer->close();
        }, $name, ['Content-Type' => 'text/csv']);
    }

    protected function view(Request $request): ?string
    {
        $view = $request->query('view');

        return is_string($view) ? $view : null;
    }

    protected function guard(): void
    {
        abort_unless(app(Features::class)->active('analytics'), 404);
        $this->authorize('commerce.reports.view');
    }
}
