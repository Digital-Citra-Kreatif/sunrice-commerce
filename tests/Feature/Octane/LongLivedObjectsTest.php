<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Event;

/*
 * Under Octane the event dispatcher keeps the worker's base container: a listener
 * class is built there, so anything it takes in its constructor that is meant to
 * live for one request (`scoped()`: the store's settings, features, the cart, the
 * current customer …) would be made once and kept for every later request, by
 * every visitor. Listeners resolve such services when they run (`app(X::class)`)
 * instead. This walks every listener and subscriber the packages register.
 */

/** @return array<string, true> the scoped bindings resolved while running $make */
function scopedResolvedBy(Closure $make): array
{
    $app = app();
    $scoped = (fn (): array => $this->scopedInstances)->call($app);
    $app->forgetScopedInstances();
    $make();
    $instances = (fn (): array => $this->instances)->call($app);

    return array_fill_keys(array_values(array_filter($scoped, fn (string $abstract): bool => array_key_exists($abstract, $instances))), true);
}

it('builds no event listener or subscriber with a per-request service in its constructor', function (): void {
    $classes = [];
    foreach (Event::getRawListeners() as $listeners) {
        foreach ($listeners as $listener) {
            $class = is_string($listener) ? explode('@', $listener)[0] : (is_array($listener) && is_string($listener[0] ?? null) ? $listener[0] : null);
            if ($class !== null && class_exists($class) && str_starts_with($class, 'Sunrice\\Commerce\\')) {
                $classes[$class] = true;
            }
        }
    }
    foreach (['Sunrice\\Commerce\\Notifications\\SendStoreEmails', 'Sunrice\\Commerce\\Analytics\\Listeners\\QueueStatsRecompute'] as $subscriber) {
        $classes[$subscriber] = true;
    }
    expect(count($classes))->toBeGreaterThan(10);

    $leaks = [];
    foreach (array_keys($classes) as $class) {
        $resolved = scopedResolvedBy(fn () => app()->make($class));
        if ($resolved !== []) {
            $leaks[] = $class.' ← '.implode(', ', array_keys($resolved));
        }
    }

    expect($leaks)->toBe([]);
});
