<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * A bundle component the shopper may switch to another variant of its
 * product (the chair's finish in a dining set); the saved variant is the
 * one picked when they don't choose.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('commerce_bundle_items', function (Blueprint $table): void {
            $table->boolean('selectable')->default(false);
        });
    }

    public function down(): void
    {
        Schema::table('commerce_bundle_items', function (Blueprint $table): void {
            $table->dropColumn('selectable');
        });
    }
};
