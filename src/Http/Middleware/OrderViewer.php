<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Pipeline\Pipeline;
use Illuminate\Routing\MiddlewareNameResolver;
use Illuminate\Routing\Router;
use Sunrice\Commerce\Orders\StaffPreview;
use Sunrice\Commerce\Storefront\StoreAccount;
use Symfony\Component\HttpFoundation\Response;

/**
 * The order and quote pages and the invoice (GET): the store account's
 * sign-in, as on every order page, except for staff who may preview the
 * order (Orders\StaffPreview), who don't need a shop account. Which
 * order they may see is still decided by OrderAccess::view().
 *
 * @internal
 */
final class OrderViewer
{
    /** @param  Closure(Request): Response  $next */
    public function handle(Request $request, Closure $next): Response
    {
        $preview = app(StaffPreview::class);
        if ($preview->staff($request) !== null) {
            $request->attributes->set(StaffPreview::ATTRIBUTE, true);

            return $next($request);
        }
        // Staff who may not see orders, and aren't signed in to a shop account either: no such page for them
        // (the shop's sign-in would only confuse), as on the admin's order page.
        abort_if($preview->signedInStaff() && commerce_customer() === null, 404);

        $router = app(Router::class);
        $account = MiddlewareNameResolver::resolve(StoreAccount::middleware(), $router->getMiddleware(), $router->getMiddlewareGroups());

        /** @var Response */
        return (new Pipeline(app()))->send($request)->through((array) $account)->then($next);
    }
}
