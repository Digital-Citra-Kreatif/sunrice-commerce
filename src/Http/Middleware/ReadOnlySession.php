<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Session\SessionManager;
use Symfony\Component\HttpFoundation\Response;

/**
 * Loads the visitor's existing session for reading (auth guard, customer pricing,
 * cart lookup, tracking key) without saving it back at the end of the request.
 *
 * Background XHRs (tracking events/items, bundle sets, live search…) can run
 * concurrently with page navigations such as GET /checkout → /account/login.
 * Laravel's StartSession unconditionally writes its in-memory session snapshot
 * back at the end of the request, which overwrites concurrent writes like
 * `account.intended` or flash data when a background XHR finishes later.
 */
class ReadOnlySession
{
    public function __construct(protected SessionManager $manager) {}

    public function handle(Request $request, Closure $next): Response
    {
        if (($this->manager->getSessionConfig()['driver'] ?? null) === null) {
            return $next($request);
        }

        $session = $this->manager->driver();
        $id = $request->cookies->get($session->getName());

        if (is_string($id) && $id !== '') {
            $session->setId($id);
            $session->setRequestOnHandler($request);
            $session->flush();
            $session->start();
            $request->setLaravelSession($session);
        } elseif (app()->runningUnitTests() && $session->all() !== []) {
            $request->setLaravelSession($session);
        }

        return $next($request);
    }
}
