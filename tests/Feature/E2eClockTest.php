<?php

declare(strict_types=1);

use App\Providers\E2eServiceProvider;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Route;

/*
 * tests/E2E: a browser whose clock is days ahead shares the store with the other tests' shoppers.
 * Laravel clears old sessions by the application's clock, so its requests must never do that.
 */

beforeEach(function () {
    require_once __DIR__.'/../E2E/support/E2eServiceProvider.php';
    $_ENV['COMMERCE_E2E'] = 'true';
    $this->sessions = sys_get_temp_dir().'/e2e-sessions-'.bin2hex(random_bytes(6));
    File::makeDirectory($this->sessions);
    // Every request clears old sessions (Laravel: 2 in 100).
    config(['session.driver' => 'file', 'session.files' => $this->sessions, 'session.lottery' => [1, 1]]);
    File::put($this->sessions.'/another-shopper', 'signed in');
    Route::get('any-page', fn () => 'ok')->middleware('web');
});

afterEach(function () {
    unset($_ENV['COMMERCE_E2E'], $_COOKIE['e2e_now']);
    Carbon::setTestNow();
    File::deleteDirectory($this->sessions);
});

it('keeps the other shoppers signed in when a browser is days ahead', function () {
    $_COOKIE['e2e_now'] = rawurlencode(now()->addDays(6)->toIso8601String());
    (new E2eServiceProvider(app()))->register();
    expect(now()->isAfter(Carbon::createFromTimestamp(time())->addDays(5)))->toBeTrue();

    $this->get('any-page')->assertOk();

    expect(File::exists($this->sessions.'/another-shopper'))->toBeTrue();
});

it('still clears old sessions by the real clock', function () {
    File::put($this->sessions.'/long-gone', 'expired');
    touch($this->sessions.'/long-gone', time() - 86400);
    (new E2eServiceProvider(app()))->register();

    $this->get('any-page')->assertOk();

    expect(File::exists($this->sessions.'/long-gone'))->toBeFalse()
        ->and(File::exists($this->sessions.'/another-shopper'))->toBeTrue();
});
