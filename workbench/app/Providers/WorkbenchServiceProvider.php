<?php

declare(strict_types=1);

namespace Workbench\App\Providers;

use Illuminate\Support\ServiceProvider;

/**
 * The workbench store renders Commerce's own storefront views in its minimal
 * store layout. Starter themes (KAIN, Sela) live in sunrice-commerce-starter.
 */
class WorkbenchServiceProvider extends ServiceProvider
{
    public function boot(): void {}
}
