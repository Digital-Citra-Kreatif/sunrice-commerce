<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * When the tick handled each flash sale's start and end (FlashSaleBoundaries), kept with the sale instead of
 * a "last tick" time in the cache: a scheduler that was down (or a cache:clear meanwhile) no longer skips a
 * boundary, and each one is handled once, however many servers run the tick.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('commerce_flash_sales', function (Blueprint $table) {
            $table->timestamp('start_handled_at')->nullable();
            $table->timestamp('end_handled_at')->nullable();
        });
        // Boundaries already past were handled by the tick before this.
        DB::table('commerce_flash_sales')->whereNotNull('starts_at')->where('starts_at', '<=', now())->update(['start_handled_at' => DB::raw('starts_at')]);
        DB::table('commerce_flash_sales')->whereNotNull('ends_at')->where('ends_at', '<=', now())->update(['end_handled_at' => DB::raw('ends_at')]);
    }

    public function down(): void
    {
        Schema::table('commerce_flash_sales', function (Blueprint $table) {
            $table->dropColumn(['start_handled_at', 'end_handled_at']);
        });
    }
};
