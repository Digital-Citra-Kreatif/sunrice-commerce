<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Tests\Octane;

use Illuminate\Auth\SessionGuard;
use Illuminate\Container\Container;
use Illuminate\Cookie\CookieValuePrefix;
use Illuminate\Foundation\Application;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Facade;
use Illuminate\Support\Str;
use Laravel\Octane\ApplicationFactory;
use Laravel\Octane\Events\RequestReceived;
use Laravel\Octane\Octane;
use Laravel\Octane\OctaneServiceProvider;
use Laravel\Octane\Testing\Fakes\FakeClient;
use Laravel\Octane\Testing\Fakes\FakeWorker;
use Symfony\Component\HttpFoundation\Response;

/**
 * Runs requests through Laravel Octane's own worker, one after another in ONE
 * booted application, as Swoole/RoadRunner/FrankenPHP serve them: the base app
 * is booted and warmed once, each request gets a clone (a sandbox) and Octane's
 * listeners reset what they know about. Whatever a request leaves in a static,
 * a singleton resolved on the base app, or a closure that captured the base
 * container shows up in the next request, so tests can prove a request leaks
 * nothing by running it twice, or after another visitor's.
 *
 *     $responses = OctaneHarness::run([OctaneHarness::get('/cart', cookies: [...]), OctaneHarness::get('/cart')]);
 */
final class OctaneHarness
{
    /**
     * Per-request (`scoped()`) services the last run left in the worker's long-lived base container: each one
     * would be shared by every later request (and visitor) on a real server.
     *
     * @var list<string>
     */
    public static array $leakedScoped = [];

    /**
     * @param  list<Request>  $requests
     * @return list<Response>
     */
    public static function run(Application $app, array $requests): array
    {
        if (! $app->providerIsLoaded(OctaneServiceProvider::class)) {
            $app->register(OctaneServiceProvider::class);
        }
        $app['config']->set('octane.warm', [...Octane::defaultServicesToWarm()]);

        $factory = new class($app) extends ApplicationFactory
        {
            public function __construct(private Application $base)
            {
                parent::__construct($base->basePath());
            }

            public function createApplication(array $initialInstances = []): Application
            {
                foreach ($initialInstances as $key => $value) {
                    $this->base->instance($key, $value);
                }

                return $this->warm($this->base);
            }
        };

        $app->forgetScopedInstances();
        // Octane forgets the base container's scoped instances after each request, but one made there DURING a
        // request (by the event dispatcher building a listener, or a provider closure using `$this->app`) is a second
        // copy beside the request's own: it reads the worker's boot request (no cookies, no session) and misses what
        // the request changed. Record every one.
        self::$leakedScoped = [];
        $scoped = array_fill_keys((fn (): array => $this->scopedInstances)->call($app), true);
        $recording = true;
        $app->afterResolving(function (mixed $object, $container) use ($app, $scoped, &$recording): void {
            if ($recording && $container === $app && is_object($object) && isset($scoped[$object::class])) {
                self::$leakedScoped[$object::class] = $object::class;
            }
        });
        $worker = new FakeWorker($factory, $client = new FakeClient($requests));
        $worker->boot();
        $worker->run();
        $recording = false;
        self::$leakedScoped = array_values(self::$leakedScoped);

        // The worker left the shared managers (db, cache, views …) pointing at the last, flushed sandbox, as a real
        // server does until its next request: point them back at the test's app so the test can check the database.
        $event = new RequestReceived($app, $app, $app['request']);
        foreach (Octane::prepareApplicationForNextOperation() as $listener) {
            (new $listener)->handle($event);
        }
        Container::setInstance($app);
        Facade::setFacadeApplication($app);

        if ($client->errors !== []) {
            throw new \RuntimeException('Octane worker error: '.implode("\n", array_map(fn ($e) => Str::limit((string) $e, 3000), $client->errors)));
        }

        return $client->responses;
    }

    /** @param  array<string, string>  $cookies  plain values, encrypted as the browser would send them */
    public static function get(string $uri, array $cookies = [], array $headers = []): Request
    {
        return self::request('GET', $uri, [], $cookies, $headers);
    }

    /** @param  array<string, string>  $cookies  plain values, encrypted as the browser would send them */
    public static function request(string $method, string $uri, array $parameters = [], array $cookies = [], array $headers = []): Request
    {
        $encrypter = app('encrypter');
        $sent = [];
        foreach ($cookies as $name => $value) {
            $sent[$name] = $encrypter->encrypt(CookieValuePrefix::create($name, $encrypter->getKey()).$value, false);
        }
        $server = ['HTTP_HOST' => 'localhost', 'SERVER_NAME' => 'localhost', 'REMOTE_ADDR' => '127.0.0.1'];
        foreach ($headers as $name => $value) {
            $server['HTTP_'.strtoupper(str_replace('-', '_', $name))] = $value;
        }

        return Request::create('http://localhost'.$uri, $method, $parameters, $sent, [], $server);
    }

    /**
     * A file session signed in on the site's (account) guard as this user, ready to send as a cookie.
     *
     * @return array<string, string> cookie name => session id
     */
    public static function signedIn(object $user, string $guard = 'account'): array
    {
        $store = app('session')->driver();
        $store->setId(Str::random(40));
        $store->start();
        $store->put('login_'.$guard.'_'.sha1(SessionGuard::class), $user->getAuthIdentifier());
        $store->save();

        return [(string) config('session.cookie') => $store->getId()];
    }
}
