<?php

declare(strict_types=1);

use Illuminate\Console\Command;
use Illuminate\Support\ServiceProvider;
use Sunrice\Commerce\Starters\StarterRegistry;

class SampleShopImportCommand extends Command
{
    protected $signature = 'sample-shop:import {--dry-run} {--demo}';

    public function handle(): int
    {
        $this->line($this->option('dry-run') ? 'Previewing sample shop' : 'Importing sample shop');
        $this->line($this->option('demo') ? 'Demo requested' : 'Demo skipped');

        return $this->option('demo') ? 7 : self::SUCCESS;
    }
}

class SampleShopStarterProvider extends ServiceProvider
{
    public function boot(): void
    {
        $this->commands([SampleShopImportCommand::class]);

        $this->app->make(StarterRegistry::class)->register('sample-shop', 'sample-shop:import');
    }
}

it('lists an empty registry and explains the Composer prerequisite', function () {
    $this->artisan('commerce:starter')
        ->expectsOutput('No Commerce starters are registered. Install a compatible starter package according to its Composer instructions.')
        ->expectsOutput('KAIN and Sela are in the starter package digital-citra-kreatif/sunrice-commerce-starter.')
        ->assertSuccessful();
});

it('gives an error and guidance for an unknown starter', function (string $slug) {
    $command = $this->artisan('commerce:starter', ['starter' => $slug])
        ->expectsOutput("Commerce starter [{$slug}] is not registered.")
        ->expectsOutput('Run php artisan commerce:starter --list to see available starters.')
        ->assertExitCode(Command::FAILURE);

    if (in_array($slug, ['kain', 'sela'], true)) {
        $command->expectsOutput('KAIN and Sela are in the starter package digital-citra-kreatif/sunrice-commerce-starter.');
    }
})->with(['unknown-shop', 'kain', 'sela']);

it('rejects import options without a starter or listing with a starter', function (array $arguments) {
    $this->artisan('commerce:starter', $arguments)
        ->expectsOutput('Use --list by itself, or give a starter slug with any import options.')
        ->assertExitCode(Command::INVALID);
})->with([
    'dry-run without a slug' => [['--dry-run' => true]],
    'demo without a slug' => [['--demo' => true]],
    'list with a slug' => [['starter' => 'sample-shop', '--list' => true]],
]);

it('lists a starter registered by a package service provider', function () {
    $this->app->register(SampleShopStarterProvider::class);

    $this->artisan('commerce:starter', ['--list' => true])
        ->expectsOutput('Registered Commerce starters')
        ->expectsOutput('  sample-shop')
        ->doesntExpectOutput('  sela')
        ->assertSuccessful();
});

it('forwards the requested importer options and propagates its status', function (array $options, string $mode, string $demo, int $status) {
    $this->app->register(SampleShopStarterProvider::class);

    $this->artisan('sunrice-commerce:starter', ['starter' => 'sample-shop', ...$options])
        ->expectsOutput($mode)
        ->expectsOutput($demo)
        ->assertExitCode($status);
})->with([
    'default' => [[], 'Importing sample shop', 'Demo skipped', Command::SUCCESS],
    'dry-run' => [['--dry-run' => true], 'Previewing sample shop', 'Demo skipped', Command::SUCCESS],
    'demo' => [['--demo' => true], 'Importing sample shop', 'Demo requested', 7],
    'demo dry-run' => [['--dry-run' => true, '--demo' => true], 'Previewing sample shop', 'Demo requested', 7],
]);

it('reports an unavailable importer without resolving command abbreviations or recursing', function (string $importer) {
    app(StarterRegistry::class)->register('sample-shop', $importer);

    $this->artisan('commerce:starter', ['starter' => 'sample-shop'])
        ->expectsOutput("The importer [{$importer}] for starter [sample-shop] is unavailable. Check the starter package's Artisan registration.")
        ->assertExitCode(Command::FAILURE);
})->with(['missing:import', 'commerce:start', 'commerce:starter', 'sunrice-commerce:starter']);

it('rejects invalid starter slugs', function (string $slug) {
    app(StarterRegistry::class)->register($slug, 'sample-shop:import');
})->with(['', '123', 'Sample', 'sample_shop', 'sample--shop', 'sample-', "sample\n"])
    ->throws(InvalidArgumentException::class, 'Invalid Commerce starter slug');

it('rejects duplicate slugs and retains the original importer', function () {
    $starters = app(StarterRegistry::class);
    $starters->register('sample-shop', 'sample-shop:import');

    expect(fn () => $starters->register('sample-shop', 'other:import'))
        ->toThrow(InvalidArgumentException::class, 'Commerce starter [sample-shop] is already registered.');
    expect($starters->command('sample-shop'))->toBe('sample-shop:import');
});
