<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Analytics: units of a product sold as a piece of a bundle (a dining set's six chairs), so
 * Products and Stock show what really left the shelf. Refunds get an index for the daily
 * recompute, which reads completed refunds by date. Run `php artisan commerce:stats --rebuild`
 * to fill the history.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('commerce_product_stats_daily', function (Blueprint $table): void {
            $table->unsignedInteger('bundle_units')->default(0)->after('revenue');
        });
        Schema::table('commerce_refunds', function (Blueprint $table): void {
            $table->index(['status', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::table('commerce_refunds', function (Blueprint $table): void {
            $table->dropIndex(['status', 'created_at']);
        });
        Schema::table('commerce_product_stats_daily', function (Blueprint $table): void {
            $table->dropColumn('bundle_units');
        });
    }
};
