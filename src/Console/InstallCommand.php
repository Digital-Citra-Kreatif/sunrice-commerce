<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Console;

use Illuminate\Console\Command;
use Sunrice\Admin\Panel;
use Sunrice\Cms\Models\Collection;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\CommercePlugin;
use Sunrice\Commerce\Database\Seeders\DemoStoreSeeder;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Starters\StarterRegistry;
use Sunrice\Commerce\Storefront\StoreAccount;

/**
 * commerce:install — sets up the store after `composer require` (EXECUTION_PLAN.md C16.1):
 * config and assets, migrations, store structure, permissions and roles,
 * regions and, on request, the templates and a demo store. Safe to run again.
 */
class InstallCommand extends Command
{
    protected $signature = 'commerce:install
        {--templates : Publish the storefront templates (resources/views/cms and resources/views/commerce) and theme (public/commerce-theme)}
        {--starter : Removed: starter themes now live in sunrice-commerce-starter (php artisan commerce:starter kain)}
        {--demo : Add a demo store (products, payments, shipping, a voucher, a flash sale and an order)}
        {--no-regions : Skip importing Indonesian regions}
        {--regions=district : How deep to import regions: province, city, district or village}
        {--force : Overwrite published config and templates}';

    protected $description = 'Install Sunrice Commerce: config, assets, migrations, store structure, roles and regions';

    public function handle(): int
    {
        if ($this->option('starter')) {
            return $this->starterMoved();
        }

        if (! $this->panelReady()) {
            return self::FAILURE;
        }

        $force = (bool) $this->option('force');

        $this->components->task('Config and admin assets', function () use ($force) {
            $this->callSilently('vendor:publish', ['--tag' => 'commerce-config', '--force' => $force]);

            return $this->callSilently('commerce:publish-assets') === self::SUCCESS;
        });

        $this->components->task('Migrations', fn () => $this->callSilently('migrate', ['--force' => true]) === self::SUCCESS);

        if ($this->shouldPublishStorePortal()) {
            $this->components->task('Store account portal', fn () => $this->callSilently('vendor:publish', ['--tag' => 'commerce-store-portal']) === self::SUCCESS);
        }

        $this->components->task('Store structure (products, categories, brands, pages)', fn () => $this->callSilently('commerce:scaffold') === self::SUCCESS);
        $this->components->task('Permissions and roles', fn () => $this->callSilently('sunrice:sync-permissions') === self::SUCCESS
            && $this->callSilently('commerce:seed-roles') === self::SUCCESS);

        if (! $this->option('no-regions') && $this->confirm('Import Indonesian regions for addresses and shipping zones?', true)) {
            $level = (string) $this->option('regions');
            $this->components->task("Regions (down to {$level})", fn () => $this->callSilently('commerce:regions:import', ['--level' => $level]) === self::SUCCESS);
        }

        if ($this->option('templates')) {
            $this->components->task('Storefront templates', fn () => $this->callSilently('vendor:publish', ['--tag' => 'commerce-templates', '--force' => $force]) === self::SUCCESS);
        }

        if ($this->option('demo')) {
            $this->components->task('Demo store', function () {
                app(DemoStoreSeeder::class)->run();

                return true;
            });
        }

        $this->nextSteps();

        return self::SUCCESS;
    }

    /**
     * The bundled KAIN starter theme left Commerce in 0.6: starter themes are
     * separate packages that register an importer with StarterRegistry. Stop
     * before installing anything, so a script never assumes the theme is there.
     */
    private function starterMoved(): int
    {
        $this->components->error('commerce:install --starter was removed: Commerce no longer bundles a starter theme.');
        $registered = $this->laravel->make(StarterRegistry::class)->command('kain') !== null;
        $this->components->bulletList(array_values(array_filter([
            'Starter themes (KAIN, Sela) now live in digital-citra-kreatif/sunrice-commerce-starter: https://github.com/Digital-Citra-Kreatif/sunrice-commerce-starter',
            $registered ? null : 'Install a version of it that supports Commerce 0.6 with Composer and load its service provider; it registers the kain starter.',
            'Run php artisan commerce:install (with --templates or --demo if you want them) for the store itself.',
            'Then run php artisan commerce:starter kain (--dry-run previews it). Its demo store (--demo) runs only in a local or testing app with KAIN_STOREFRONT=true.',
        ])));

        return self::FAILURE;
    }

    private function shouldPublishStorePortal(): bool
    {
        // Leave previously provisioned stores on the shared Accounts entry points until they opt in.
        return ! $this->laravel['config']->has(StoreAccount::CONFIG)
            && ! is_file(config_path('commerce/store-portal.php'))
            && app(StoreSettings::class)->stored() === []
            && ! Collection::query()->whereIn('handle', ['products', ...(array) config('commerce.catalog.collections')])->exists()
            && ! Variant::query()->exists()
            && ! Order::withTrashed()->exists();
    }

    /**
     * The store is a plugin of the Sunrice panel: its field types, permissions
     * and admin pages exist only when CommercePlugin is on the app's panel.
     * Without it the store structure can't be created ("The selected type is
     * invalid"), so stop first and say how to set the panel up.
     */
    protected function panelReady(): bool
    {
        if ($this->laravel->bound(Panel::class) && $this->laravel->make(Panel::class)->hasPlugin(CommercePlugin::ID)) {
            return true;
        }
        $this->components->error($this->laravel->bound(Panel::class)
            ? 'The Sunrice panel doesn\'t have the Commerce plugin.'
            : 'This app has no Sunrice panel yet: Commerce is a plugin of it.');
        $this->components->bulletList([
            'Run php artisan sunrice:install --plugins (it creates the panel provider and adds '.CommercePlugin::class.' to it),',
            'or add CmsPlugin, AccountPlugin and CommercePlugin in your panel provider,',
            'Run php artisan account:install to set up customer accounts.',
            'Run php artisan commerce:install again.',
        ]);

        return false;
    }

    protected function nextSteps(): void
    {
        $this->newLine();
        $this->components->info('Sunrice Commerce is installed. Next:');
        $this->components->bulletList([
            'Run the scheduler every minute (* * * * * php artisan schedule:run): orders expire, flash sales start and end, payments are checked.',
            'Run a queue worker (php artisan queue:work): order emails and statistics are queued.',
            'Set up mail in .env so customers get order emails and sign-in codes.',
            'For "Sign in with Google", set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.',
            'Open the admin → Shop → Dashboard: the setup checklist shows what is left.',
            'Check everything with php artisan commerce:doctor.',
        ]);
    }
}
