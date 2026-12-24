<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Storefront;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * The storefront theme's public files (commerce.css and commerce.js) as
 * every store page links them (partials.assets): the published, editable
 * copy in public/commerce-theme when there is one (commerce-templates),
 * else the package's own in public/vendor/commerce/theme.
 *
 * The package's copy shares public/vendor/commerce with nothing that
 * replaces whole folders: the admin bundle is published to
 * public/vendor/commerce/admin, the folder `sunrice:assets` empties and
 * refills, so the theme survives it. `sunrice:assets` also refreshes the
 * theme (CommerceServiceProvider listens for it), and `vendor:publish
 * --tag=commerce-assets` / `laravel-assets` copy both, in any order.
 *
 * @api
 */
final class ThemeAssets
{
    /** The package's copy, under public/. */
    public const string DIRECTORY = 'vendor/commerce/theme';

    /** The editable copy published with the templates, under public/. */
    public const string CUSTOM_DIRECTORY = 'commerce-theme';

    /** The admin bundle's folder under public/ (CommercePlugin's PluginBundle, sunrice:assets). */
    public const string ADMIN_DIRECTORY = 'vendor/commerce/admin';

    /** @var list<string> */
    public const array FILES = ['commerce.css', 'commerce.js'];

    /** The theme as the package ships it. */
    public static function source(): string
    {
        return dirname(__DIR__, 2).'/stubs/theme';
    }

    /** The folder under public/ the store pages link: the editable copy when it has commerce.css, else the package's. */
    public static function served(): string
    {
        return is_file(public_path(self::CUSTOM_DIRECTORY.'/commerce.css')) ? self::CUSTOM_DIRECTORY : self::DIRECTORY;
    }

    /** @return list<string> the theme files the store pages would link that aren't there (public/… paths) */
    public static function missing(): array
    {
        $folder = self::served();

        return array_values(array_map(fn (string $file): string => "public/{$folder}/{$file}",
            array_filter(self::FILES, fn (string $file): bool => ! is_file(public_path("{$folder}/{$file}")))));
    }

    /** @return list<string> the package's theme files whose public copy differs from the package's (public/… paths) */
    public static function outdated(): array
    {
        $stale = [];
        foreach (self::FILES as $file) {
            $built = self::source().'/'.$file;
            $copy = public_path(self::DIRECTORY.'/'.$file);
            if (is_file($built) && is_file($copy) && (filesize($built) !== filesize($copy) || md5_file($built) !== md5_file($copy))) {
                $stale[] = 'public/'.self::DIRECTORY.'/'.$file;
            }
        }

        return $stale;
    }

    /**
     * Copies the package's theme to public/vendor/commerce/theme, each file
     * written under a temporary name and renamed (a visitor never gets half
     * a file), with gzip (and Brotli) copies for servers that serve
     * precompressed files. Nothing else in the folder is removed. A folder
     * that is a link to the package's theme is left alone.
     *
     * @return bool whether files were copied
     */
    public static function publish(): bool
    {
        $source = self::source();
        $target = public_path(self::DIRECTORY);
        $realSource = realpath($source);
        if ($realSource === false || is_link($target) || realpath($target) === $realSource) {
            return false;
        }
        if (! is_dir($target) && ! mkdir($target, 0755, true) && ! is_dir($target)) {
            return false;
        }
        foreach (scandir($source) ?: [] as $file) {
            if (! is_file("{$source}/{$file}")) {
                continue;
            }
            $copy = "{$target}/{$file}";
            // An identical copy keeps its time, so the page's ?v= (and browsers' caches) stay.
            if (is_file($copy) && filesize($copy) === filesize("{$source}/{$file}") && md5_file($copy) === md5_file("{$source}/{$file}")) {
                continue;
            }
            self::write($copy, (string) file_get_contents("{$source}/{$file}"));
        }
        self::precompress($target);

        return true;
    }

    /** Writes gzip (and Brotli) copies of the scripts and stylesheets in a folder, where older than the file. */
    public static function precompress(string $directory): void
    {
        // Not GLOB_BRACE: some PHP builds (musl, Alpine) don't have it.
        $files = rtrim($directory, '/').'/*.';
        foreach ([...(glob($files.'css') ?: []), ...(glob($files.'js') ?: [])] as $path) {
            $copies = ['gz' => fn (string $data): string|false => gzencode($data, 9)];
            if (function_exists('brotli_compress')) {
                $copies['br'] = fn (string $data): string|false => brotli_compress($data, 11);
            }
            $content = null;
            foreach ($copies as $extension => $compress) {
                $copy = $path.'.'.$extension;
                clearstatcache(true, $copy);
                if (is_file($copy) && filemtime($copy) >= filemtime($path)) {
                    continue;
                }
                $content ??= (string) file_get_contents($path);
                $compressed = $compress($content);
                if (is_string($compressed)) {
                    self::write($copy, $compressed);
                }
            }
        }
    }

    /**
     * Logs (at most once an hour) that store pages are missing their theme,
     * so pages that render unstyled don't go unnoticed. Called by
     * partials.assets.
     *
     * @param  list<string>  $missing
     */
    public static function reportMissing(array $missing): void
    {
        // Once per request (the cache then makes it once an hour). Not a static flag: that lived as long as the
        // PHP process (an Octane worker, a test run), so one early miss silenced every later one.
        $request = app()->bound('request') ? request() : null;
        if ($missing === [] || $request?->attributes->get('commerce.theme_missing_reported') === true) {
            return;
        }
        $request?->attributes->set('commerce.theme_missing_reported', true);
        try {
            if (! Cache::add('commerce:theme-assets-missing', true, 3600)) {
                return;
            }
        } catch (Throwable) {
            // No cache: log anyway.
        }
        Log::warning('Sunrice Commerce: store pages are missing their theme ('.implode(', ', $missing).'), so they render unstyled and without commerce.js. Run `php artisan commerce:publish-assets`.');
    }

    private static function write(string $path, string $content): void
    {
        $temporary = dirname($path).'/.'.basename($path).'.'.bin2hex(random_bytes(4)).'.tmp';
        file_put_contents($temporary, $content);
        @chmod($temporary, 0644);
        if (! rename($temporary, $path)) {
            @unlink($temporary);
        }
    }
}
