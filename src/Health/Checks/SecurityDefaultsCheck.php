<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Health\Checks;

use Sunrice\Commerce\Health\HealthCheck;
use Sunrice\Commerce\Health\HealthResult;

/**
 * The app settings a live store must not run with (docs/security.md):
 * debug pages (they show code, settings and customer data on any error),
 * and a session cookie that could travel over plain http, be read by
 * scripts or be sent along by other sites.
 */
class SecurityDefaultsCheck implements HealthCheck
{
    public function key(): string
    {
        return 'security';
    }

    public function label(): string
    {
        return 'Security settings';
    }

    public function run(): HealthResult
    {
        if (config('app.debug') === true && app()->environment('production')) {
            return HealthResult::error(__('Debug mode is on: any error page shows code, settings and customer data.'), __('Set APP_DEBUG=false in .env, then run php artisan config:cache.'));
        }
        $problems = [];
        if (str_starts_with((string) config('app.url'), 'https://') && config('session.secure') === false) {
            // null (Laravel's default) follows the request: Secure on https. Only an explicit false sends it over http too.
            $problems[] = __('the sign-in cookie may also be sent over plain http (SESSION_SECURE_COOKIE=true)');
        }
        if (config('session.http_only') === false) {
            $problems[] = __('scripts can read the sign-in cookie (SESSION_HTTP_ONLY=true)');
        }
        if (! in_array(strtolower((string) config('session.same_site')), ['lax', 'strict'], true)) {
            $problems[] = __('other sites can send the sign-in cookie along (SESSION_SAME_SITE=lax)');
        }

        return $problems === []
            ? HealthResult::ok(__('Debug mode is off for the live store and the sign-in cookie is protected.'))
            : HealthResult::warning(__('Sign-in cookie: :problems.', ['problems' => implode('; ', $problems)]), __('Set these in .env, then run php artisan config:cache.'));
    }
}
