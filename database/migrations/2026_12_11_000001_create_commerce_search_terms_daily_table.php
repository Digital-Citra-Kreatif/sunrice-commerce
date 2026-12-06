<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Analytics: what shoppers search for (Reports → Searches). One counter row per
 * day, language and normalised search term, so the table grows with the
 * distinct terms, not with the searches; no IP address, account or cookie.
 * commerce:prune deletes days older than analytics.search_log.keep_days.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('commerce_search_terms_daily', function (Blueprint $table): void {
            $table->id();
            $table->date('date');
            $table->string('locale', 12);
            $table->string('term', 100);
            $table->unsignedInteger('searches')->default(0);
            // Searches that found no product.
            $table->unsignedInteger('empty_searches')->default(0);
            // Searches followed by a click on one of their results (at most one per search).
            $table->unsignedInteger('clicks')->default(0);
            // Products found by the latest search of the day.
            $table->unsignedInteger('results')->default(0);
            $table->timestamp('last_searched_at')->nullable();
            $table->unique(['date', 'locale', 'term']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('commerce_search_terms_daily');
    }
};
