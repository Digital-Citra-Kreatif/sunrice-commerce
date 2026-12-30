<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Tests;

use Illuminate\Filesystem\Filesystem;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\RefreshDatabaseState;
use Laravel\Socialite\SocialiteServiceProvider;
use Orchestra\Testbench\Attributes\ResetRefreshDatabaseState;
use Orchestra\Testbench\TestCase as Orchestra;
use PDO;
use Spatie\Honeypot\HoneypotServiceProvider;
use Spatie\ResponseCache\ResponseCacheServiceProvider;
use Sunrice\Account\AccountServiceProvider;
use Sunrice\Admin\AdminServiceProvider;
use Sunrice\Cms\CmsServiceProvider;
use Sunrice\Commerce\CommerceServiceProvider;
use Sunrice\Notifications\NotificationsServiceProvider;
use Workbench\App\Models\User;
use Workbench\App\Providers\AdminPanelProvider;

class TestCase extends Orchestra
{
    use RefreshDatabase;

    /**
     * An app folder of its own for tests that write into resources/ or public/ (published
     * templates): with parallel workers sharing testbench's skeleton, another test would
     * otherwise find their files, or lose them mid-render. See isolateAppFolder().
     */
    public static ?string $isolatedBasePath = null;

    /**
     * Per-worker isolated skeleton when running under ParaTest (TEST_TOKEN set), so
     * parallel workers never share storage/, compiled views, bootstrap/cache, config/,
     * resources/ or public/.
     */
    protected static ?string $workerBasePath = null;

    protected static function parallelToken(): ?string
    {
        $token = $_SERVER['TEST_TOKEN'] ?? $_ENV['TEST_TOKEN'] ?? getenv('TEST_TOKEN');

        return (is_string($token) || is_int($token)) && (string) $token !== '' ? (string) $token : null;
    }

    protected function getApplicationBasePath()
    {
        if (static::$isolatedBasePath !== null) {
            return static::$isolatedBasePath;
        }

        if (($token = static::parallelToken()) !== null) {
            if (static::$workerBasePath === null) {
                $base = static::createIsolatedSkeleton('commerce-worker-'.$token.'-'.getmypid());
                static::$workerBasePath = $base;
                register_shutdown_function(static function () use ($base): void {
                    (new Filesystem)->deleteDirectory($base);
                });
            }

            return static::$workerBasePath;
        }

        return parent::getApplicationBasePath();
    }

    /**
     * A copy of testbench's skeleton with writable resources/, public/, config/,
     * storage/ and bootstrap/cache/: set it before a file's tests and remove it after.
     */
    public static function isolateAppFolder(): string
    {
        return static::$isolatedBasePath = static::createIsolatedSkeleton('commerce-app-'.getmypid().'-'.bin2hex(random_bytes(4)));
    }

    protected static function createIsolatedSkeleton(string $prefix): string
    {
        $skeleton = static::applicationBasePath();
        $base = sys_get_temp_dir().'/'.$prefix;
        $files = new Filesystem;
        $files->deleteDirectory($base);
        mkdir($base);

        foreach (scandir($skeleton) ?: [] as $entry) {
            if ($entry === '.' || $entry === '..') {
                continue;
            }
            if ($entry === 'resources' || $entry === 'public') {
                mkdir("{$base}/{$entry}");
                foreach (scandir("{$skeleton}/{$entry}") ?: [] as $child) {
                    if ($child !== '.' && $child !== '..') {
                        symlink("{$skeleton}/{$entry}/{$child}", "{$base}/{$entry}/{$child}");
                    }
                }
                // Published views go under resources/views: a real folder too.
                if ($entry === 'resources' && is_link("{$base}/resources/views")) {
                    unlink("{$base}/resources/views");
                    mkdir("{$base}/resources/views");
                }

                continue;
            }
            if ($entry === 'bootstrap') {
                mkdir("{$base}/bootstrap");
                foreach (scandir("{$skeleton}/bootstrap") ?: [] as $child) {
                    if ($child === '.' || $child === '..') {
                        continue;
                    }
                    if ($child === 'cache') {
                        mkdir("{$base}/bootstrap/cache");

                        continue;
                    }
                    symlink("{$skeleton}/bootstrap/{$child}", "{$base}/bootstrap/{$child}");
                }
                $files->ensureDirectoryExists("{$base}/bootstrap/cache");

                continue;
            }
            if ($entry === 'storage') {
                foreach ([
                    'app/public',
                    'framework/cache/data',
                    'framework/sessions',
                    'framework/testing',
                    'framework/views',
                    'logs',
                ] as $dir) {
                    $files->ensureDirectoryExists("{$base}/storage/{$dir}");
                }

                continue;
            }
            if ($entry === 'config') {
                $files->copyDirectory("{$skeleton}/config", "{$base}/config");

                continue;
            }

            symlink("{$skeleton}/{$entry}", "{$base}/{$entry}");
        }
        $files->ensureDirectoryExists("{$base}/config");

        return $base;
    }

    public static function removeIsolatedAppFolder(): void
    {
        if (static::$isolatedBasePath !== null) {
            (new Filesystem)->deleteDirectory(static::$isolatedBasePath);
            static::$isolatedBasePath = null;
        }
    }

    protected function getPackageProviders($app): array
    {
        return [
            AdminServiceProvider::class,
            ...(class_exists(ResponseCacheServiceProvider::class) ? [ResponseCacheServiceProvider::class] : []),
            CmsServiceProvider::class,
            HoneypotServiceProvider::class,
            SocialiteServiceProvider::class,
            AccountServiceProvider::class,
            NotificationsServiceProvider::class,
            CommerceServiceProvider::class,
            AdminPanelProvider::class,
        ];
    }

    protected function defineEnvironment($app): void
    {
        $app['config']->set('sunrice-cms.locales', ['id', 'en']);
        $app['config']->set('sunrice-cms.locale_names', ['id' => 'Bahasa Indonesia', 'en' => 'English']);
        // No calls to Have I Been Pwned from the tests.
        $app['config']->set('sunrice-admin.auth.password_uncompromised', false);
        $app['config']->set('auth.providers.users.model', User::class);
        $app['config']->set('app.key', 'base64:2fl+Ktvkfl+Fve4Qp/sF3rJf2fDR2lHo4SY9mZhJb+s=');
        $app['config']->set('inertia.testing.ensure_pages_exist', false);
        // Tests read the templates' own HTML; CompactHtmlTest switches the compaction on where it's tested.
        $app['config']->set('commerce.storefront.compact_html', false);
        // Amounts in the tests are written without the gap a new store has ("Rp150.000"), as a store that saved its own format.
        $app['config']->set('commerce.defaults.general.currency.space', false);
        $app['config']->set('view.compiled', $app->storagePath('framework/views'));

        $connection = (string) $app['config']->get('database.default');
        if (($token = static::parallelToken()) !== null && in_array($connection, ['mysql', 'mariadb', 'pgsql'], true)) {
            $database = (string) $app['config']->get("database.connections.{$connection}.database");
            if ($database !== '' && ! str_ends_with($database, "_test_{$token}")) {
                $app['config']->set("database.connections.{$connection}.database", "{$database}_test_{$token}");
            }
        }
    }

    /**
     * Keep the migrated SQLite :memory: PDO cached across tests in the same
     * process. Testbench resets RefreshDatabaseState after every test and test
     * class for in-memory SQLite, which re-runs all migrations ~1,800 times.
     */
    protected function setUpInteractsWithMigrations(): void
    {
        //
    }

    protected function tearDownInteractsWithMigrations(): void
    {
        if (\count($this->cachedTestMigratorProcessors) > 0 && static::usesRefreshDatabaseTestingConcern()) {
            ResetRefreshDatabaseState::run();
        }

        foreach ($this->cachedTestMigratorProcessors as $migrator) {
            $migrator->rollback();
        }
    }

    /**
     * Roll back any dangling transaction on a cached SQLite :memory: PDO before
     * reusing it (e.g. if a previous test called Connection::setPdo(), which
     * resets Laravel's transaction counter without rolling back the PDO).
     */
    protected function beforeRefreshingDatabase()
    {
        foreach ($this->connectionsToTransact() as $name) {
            $pdo = RefreshDatabaseState::$inMemoryConnections[$name] ?? null;
            if ($pdo instanceof PDO && $pdo->inTransaction()) {
                $pdo->rollBack();
            }
        }
    }

    /**
     * The workbench's migrations (users, permissions, one-time passwords) run
     * with the packages' once, by RefreshDatabase. Not loadMigrationsFrom():
     * it rolls them back after every test, and on MySQL that DDL commits the
     * test's transaction, so its rows leak into the next test.
     */
    protected function defineDatabaseMigrations(): void
    {
        $this->app->make('migrator')->path(__DIR__.'/../workbench/database/migrations');
    }

    protected function defineRoutes($router): void
    {
        $router->middleware('web')->group(__DIR__.'/../workbench/routes/web.php');
    }

    /** Each request starts with fresh per-request services, as it would in a real request. */
    public function call($method, $uri, $parameters = [], $cookies = [], $files = [], $server = [], $content = null)
    {
        $this->app->forgetScopedInstances();

        return parent::call($method, $uri, $parameters, $cookies, $files, $server, $content);
    }
}
