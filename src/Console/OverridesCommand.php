<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Console;

use Illuminate\Console\Command;
use Sunrice\Commerce\Storefront\Overrides;

class OverridesCommand extends Command
{
    protected $signature = 'commerce:overrides
        {paths?* : With --mark, the overrides to mark (relative to the app)}
        {--json : Print the report as JSON}
        {--mark : Record the package files as they are now for these overrides (all outdated and untracked ones without paths)}
        {--strict : Exit with status 1 when an override is outdated}';

    protected $description = 'List the app\'s copies of Commerce templates and flag those the package changed since they were copied';

    public function handle(Overrides $overrides): int
    {
        if ($this->option('mark')) {
            try {
                $marked = $overrides->mark(array_values(array_map('strval', (array) $this->argument('paths'))));
            } catch (\InvalidArgumentException $e) {
                $this->error($e->getMessage());

                return self::FAILURE;
            }
            if (! $this->option('json')) {
                $this->components->info($marked === [] ? 'Nothing to mark.' : 'Marked '.count($marked).' override(s) as matching Commerce '.(Overrides::version() ?? 'as installed').'.');
            }
        } elseif ($this->argument('paths') !== []) {
            $this->error('Paths are only used with --mark.');

            return self::INVALID;
        }

        $rows = $overrides->report();
        $counts = array_count_values(array_column($rows, 'status'));

        if ($this->option('json')) {
            $this->line((string) json_encode([
                'commerce_version' => Overrides::version(),
                'manifest' => 'resources/'.Overrides::MANIFEST,
                'overrides' => $rows,
                'counts' => (object) $counts,
            ], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));

            return $this->exitCode($counts);
        }

        if ($rows === []) {
            $this->components->info('The app overrides no Commerce templates.');

            return self::SUCCESS;
        }

        $labels = [
            Overrides::OUTDATED => '<fg=red>outdated</>',
            Overrides::UNTRACKED => '<fg=yellow>untracked</>',
            Overrides::CUSTOMIZED => 'customized',
            Overrides::IDENTICAL => '<fg=gray>identical</>',
            Overrides::CUSTOM => '<fg=gray>custom</>',
        ];
        $this->table(['Status', 'Override', 'Package template', 'Copied from'], array_map(fn (array $row) => [
            $labels[$row['status']] ?? $row['status'],
            $row['path'],
            $row['package'] ?? '—',
            $row['recorded_version'] ?? '—',
        ], $rows));

        $this->line(collect($counts)->map(fn (int $n, string $status) => "{$n} {$status}")->implode(', ').'. Commerce '.(Overrides::version() ?? 'version unknown').'.');
        if (($counts[Overrides::OUTDATED] ?? 0) > 0) {
            $this->line('Outdated: Commerce changed the template since you copied it. Compare it with the package file, merge what you need, then run commerce:overrides --mark <path>.');
        }
        if (($counts[Overrides::UNTRACKED] ?? 0) > 0) {
            $this->line('Untracked: copied without a record, so the command cannot tell whether the package changed. Compare it once, then run commerce:overrides --mark <path>.');
        }
        if (($counts[Overrides::IDENTICAL] ?? 0) > 0) {
            $this->line('Identical: the same as the package\'s file. Delete it to follow future package changes.');
        }

        return $this->exitCode($counts);
    }

    /** @param  array<string, int>  $counts */
    private function exitCode(array $counts): int
    {
        return $this->option('strict') && ($counts[Overrides::OUTDATED] ?? 0) > 0 ? self::FAILURE : self::SUCCESS;
    }
}
