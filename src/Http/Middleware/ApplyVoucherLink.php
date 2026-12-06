<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cookie;
use Illuminate\Support\Facades\RateLimiter;
use Sunrice\Commerce\Promotions\Vouchers\VoucherLinks;
use Symfony\Component\HttpFoundation\Response;

/**
 * ?voucher=CODE on any storefront page (Promotions\Vouchers\VoucherLinks): applies or keeps the code,
 * then redirects to the same address without it, with the notice for the shopper. Link attempts
 * share the code limit's spirit: 20 a minute per IP address, then the parameter is just dropped.
 */
class ApplyVoucherLink
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->isMethod('GET') || $request->expectsJson() || ! $request->has(VoucherLinks::PARAM) || ! $request->hasSession()
            || str_starts_with((string) $request->route()?->getName(), 'sunrice.admin') || ! VoucherLinks::enabled()) {
            return $next($request);
        }
        $code = VoucherLinks::code($request);
        $notice = null;
        if ($code !== null && RateLimiter::attempt('commerce-voucher-link:'.$request->ip(), 20, fn () => true)) {
            $notice = app(VoucherLinks::class)->handle($code, $request);
        }
        $query = $request->query();
        unset($query[VoucherLinks::PARAM]);
        $response = redirect()->to($request->url().($query === [] ? '' : '?'.http_build_query($query)), 302)
            ->header('X-Robots-Tag', 'noindex, nofollow')->header('Cache-Control', 'no-store, private');
        if ($notice !== null) {
            // This notice replaces one queued earlier (a kept code applied by a cart change).
            Cookie::unqueue(VoucherLinks::COOKIE);
            $response->headers->setCookie(VoucherLinks::notice($notice['message'], $notice['error']));
        }

        return $response;
    }
}
