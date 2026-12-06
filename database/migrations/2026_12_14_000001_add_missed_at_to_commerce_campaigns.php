<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** 0.6.69: a scheduled campaign the scheduler reached too late is "missed" (not sent); when that was noticed. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('commerce_campaigns', function (Blueprint $table): void {
            $table->timestamp('missed_at')->nullable()->after('scheduled_at');
        });
    }

    public function down(): void
    {
        Schema::table('commerce_campaigns', function (Blueprint $table): void {
            $table->dropColumn('missed_at');
        });
    }
};
