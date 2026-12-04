<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Storefront;

use Composer\InstalledVersions;
use Illuminate\Filesystem\Filesystem;

/**
 * The app's copies of Commerce templates, and whether the package changed
 * them since they were copied (`php artisan commerce:overrides`).
 *
 * An override is a file at a place Commerce publishes to: the
 * `commerce-templates` destinations (resources/views/commerce/…, the CMS
 * templates, public/commerce-theme/…) and resources/views/vendor/commerce/…
 * (`commerce-views`, `commerce-documents`). Publishing records the hash of
 * each package file it copied in resources/commerce-overrides.json, so a
 * later package change shows up as `outdated` even after the copy was
 * edited. Hashes ignore line-ending differences.
 */
final class Overrides
{
    public const MANIFEST = 'commerce-overrides.json';

    public const IDENTICAL = 'identical';

    public const CUSTOMIZED = 'customized';

    public const OUTDATED = 'outdated';

    public const UNTRACKED = 'untracked';

    public const CUSTOM = 'custom';

    public function __construct(private Filesystem $files) {}

    public function manifestPath(): string
    {
        return resource_path(self::MANIFEST);
    }

    public static function packageRoot(): string
    {
        return (string) realpath(__DIR__.'/../..');
    }

    /** @return array<string, string> app file => package file, absolute */
    public function tracked(): array
    {
        $map = [];
        foreach (Templates::publishable() as $from => $to) {
            $map += $this->expand($from, $to);
        }
        $map += $this->expand(self::packageRoot().'/resources/views', resource_path('views/vendor/commerce'));

        return $map;
    }

    /**
     * Every override in the app, sorted by path.
     *
     * @return list<array{path: string, package: ?string, status: string, recorded_version: ?string}>
     */
    public function report(): array
    {
        $manifest = $this->manifest()['files'];
        $rows = [];
        $tracked = $this->tracked();

        foreach ($tracked as $app => $package) {
            if (! is_file($app)) {
                continue;
            }
            $path = $this->relative($app);
            $entry = $manifest[$path] ?? null;
            $current = $this->hash($package);
            $status = match (true) {
                $this->hash($app) === $current => self::IDENTICAL,
                $entry === null => self::UNTRACKED,
                $entry['hash'] === $current => self::CUSTOMIZED,
                default => self::OUTDATED,
            };
            $rows[$path] = [
                'path' => $path,
                'package' => $this->packageRelative($package),
                'status' => $status,
                'recorded_version' => $entry['version'] ?? null,
            ];
        }

        // App views in Commerce's folders with no package template: the app's own, or a template the package removed or renamed.
        foreach ([resource_path('views/commerce'), resource_path('views/vendor/commerce')] as $dir) {
            if (! is_dir($dir)) {
                continue;
            }
            foreach ($this->files->allFiles($dir) as $file) {
                $app = $this->normalize($file->getPathname());
                if (isset($tracked[$app]) || ! str_ends_with($app, '.blade.php')) {
                    continue;
                }
                $path = $this->relative($app);
                $rows[$path] = ['path' => $path, 'package' => null, 'status' => self::CUSTOM, 'recorded_version' => $manifest[$path]['version'] ?? null];
            }
        }

        ksort($rows);

        return array_values($rows);
    }

    /**
     * Record the package files just published (VendorTagPublished). Only a
     * destination that now matches its source is recorded, so a copy that
     * publishing skipped (it existed, no --force) keeps its earlier record.
     *
     * @param  array<string, string>  $paths  source => destination, files or folders
     */
    public function recordPublished(array $paths): void
    {
        $tracked = $this->tracked();
        $record = [];
        foreach ($paths as $from => $to) {
            foreach ($this->expand((string) $from, (string) $to) as $app => $package) {
                if (($tracked[$app] ?? null) === $package && is_file($app) && $this->hash($app) === $this->hash($package)) {
                    $record[$app] = $package;
                }
            }
        }

        if ($record !== []) {
            $this->write($record);
        }
    }

    /**
     * Mark overrides as reconciled with the package as it is now: after
     * merging the package's changes into a copy, or for a copy made by hand.
     * Without paths it marks every outdated or untracked override.
     *
     * @param  list<string>  $paths  app paths, relative to the app or absolute
     * @return list<string> the paths marked
     */
    public function mark(array $paths = []): array
    {
        $tracked = $this->tracked();
        $byPath = [];
        foreach ($tracked as $app => $package) {
            $byPath[$this->relative($app)] = [$app, $package];
        }

        if ($paths === []) {
            $paths = array_column(array_filter($this->report(), fn (array $row) => in_array($row['status'], [self::OUTDATED, self::UNTRACKED], true)), 'path');
        }

        $record = [];
        foreach ($paths as $path) {
            $path = $this->relative($this->normalize(str_starts_with($path, '/') ? $path : base_path($path)));
            if (! isset($byPath[$path])) {
                throw new \InvalidArgumentException("[{$path}] is not a Commerce template override.");
            }
            [$app, $package] = $byPath[$path];
            if (! is_file($app)) {
                throw new \InvalidArgumentException("[{$path}] does not exist.");
            }
            $record[$app] = $package;
        }

        if ($record !== []) {
            $this->write($record);
        }

        return array_map(fn (string $app) => $this->relative($app), array_keys($record));
    }

    public static function version(): ?string
    {
        try {
            return InstalledVersions::isInstalled('sunrice/commerce') ? InstalledVersions::getPrettyVersion('sunrice/commerce') : null;
        } catch (\Throwable) {
            return null;
        }
    }

    /** @return array{commerce: ?string, files: array<string, array{package: string, hash: string, version: ?string}>} */
    public function manifest(): array
    {
        $data = is_file($this->manifestPath()) ? json_decode((string) file_get_contents($this->manifestPath()), true) : null;
        $files = [];
        foreach ((array) ($data['files'] ?? []) as $path => $entry) {
            if (is_string($path) && is_array($entry) && is_string($entry['hash'] ?? null)) {
                $files[$path] = [
                    'package' => (string) ($entry['package'] ?? ''),
                    'hash' => $entry['hash'],
                    'version' => is_string($entry['version'] ?? null) ? $entry['version'] : null,
                ];
            }
        }

        return ['commerce' => is_string($data['commerce'] ?? null) ? $data['commerce'] : null, 'files' => $files];
    }

    /** @param  array<string, string>  $record  app file => package file */
    private function write(array $record): void
    {
        $manifest = $this->manifest();
        $version = self::version();
        foreach ($record as $app => $package) {
            $manifest['files'][$this->relative($app)] = [
                'package' => $this->packageRelative($package),
                'hash' => $this->hash($package),
                'version' => $version,
            ];
        }
        ksort($manifest['files']);
        $manifest['commerce'] = $version;

        $this->files->ensureDirectoryExists(dirname($this->manifestPath()));
        $this->files->put($this->manifestPath(), json_encode([
            '_readme' => 'Written by Sunrice Commerce when templates are published. Commit it: `php artisan commerce:overrides` compares these hashes with the installed package.',
            'commerce' => $manifest['commerce'],
            'files' => $manifest['files'],
        ], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES)."\n");
    }

    /** @return array<string, string> app file => package file */
    private function expand(string $from, string $to): array
    {
        $from = $this->normalize($from);
        $to = $this->normalize($to);
        if (is_file($from)) {
            return [$to => $from];
        }
        if (! is_dir($from)) {
            return [];
        }
        $map = [];
        foreach ($this->files->allFiles($from) as $file) {
            $relative = ltrim(substr($this->normalize($file->getPathname()), strlen($from)), '/');
            $map[$to.'/'.$relative] = $this->normalize($file->getPathname());
        }

        return $map;
    }

    private function hash(string $file): string
    {
        return hash('sha256', str_replace("\r\n", "\n", (string) file_get_contents($file)));
    }

    private function normalize(string $path): string
    {
        $path = str_replace('\\', '/', $path);
        $real = realpath($path);
        if ($real !== false) {
            return str_replace('\\', '/', $real);
        }
        // A destination that doesn't exist yet: resolve its folder.
        $dir = realpath(dirname($path));

        return $dir !== false ? str_replace('\\', '/', $dir).'/'.basename($path) : $path;
    }

    private function relative(string $path): string
    {
        $base = rtrim($this->normalize(base_path()), '/').'/';

        return str_starts_with($path, $base) ? substr($path, strlen($base)) : $path;
    }

    private function packageRelative(string $path): string
    {
        $root = self::packageRoot().'/';

        return str_starts_with($path, $root) ? substr($path, strlen($root)) : $path;
    }
}
