<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Console;

use Illuminate\Console\Command;
use Sunrice\Commerce\Starters\StarterRegistry;

class StarterCommand extends Command
{
    protected $signature = 'commerce:starter
        {starter? : The slug of an installed Commerce starter}
        {--list : List registered Commerce starters}
        {--dry-run : Preview the import using the starter importer}
        {--demo : Request demo data from the starter importer}';

    protected $aliases = ['sunrice-commerce:starter'];

    protected $description = 'List installed Commerce starters or run a starter importer';

    public function handle(StarterRegistry $starters): int
    {
        $slug = $this->argument('starter');
        $options = array_filter([
            '--dry-run' => (bool) $this->option('dry-run'),
            '--demo' => (bool) $this->option('demo'),
        ]);

        if ($slug === null || $this->option('list')) {
            if ($slug !== null || $options !== []) {
                $this->error('Use --list by itself, or give a starter slug with any import options.');

                return self::INVALID;
            }

            return $this->listStarters($starters);
        }

        $command = $starters->command($slug);
        if ($command === null) {
            $this->error("Commerce starter [{$slug}] is not registered.");
            $this->line('Run php artisan commerce:starter --list to see available starters.');
            $this->line('Install a compatible starter package according to its Composer instructions.');
            if ($slug === 'sela') {
                $this->showSelaInstallHint();
            }

            return self::FAILURE;
        }

        $artisan = $this->getApplication();
        if ($artisan === null || ! $artisan->has($command) || $artisan->get($command) === $this) {
            $this->error("The importer [{$command}] for starter [{$slug}] is unavailable. Check the starter package's Artisan registration.");

            return self::FAILURE;
        }

        return $this->call($command, $options);
    }

    protected function listStarters(StarterRegistry $starters): int
    {
        $slugs = $starters->slugs();
        if ($slugs === []) {
            $this->line('No Commerce starters are registered. Install a compatible starter package according to its Composer instructions.');
        } else {
            sort($slugs, SORT_STRING);
            $this->line('Registered Commerce starters');
            foreach ($slugs as $slug) {
                $this->line('  '.$slug);
            }
        }

        if ($starters->command('sela') === null) {
            $this->showSelaInstallHint();
        }

        return self::SUCCESS;
    }

    protected function showSelaInstallHint(): void
    {
        $this->line('Sela is available separately as digital-citra-kreatif/sunrice-commerce-starter.');
        $this->line('Composer install guide: https://github.com/Digital-Citra-Kreatif/sunrice-commerce-starter');
    }
}
