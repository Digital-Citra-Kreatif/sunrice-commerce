<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Map pins on saved addresses (Support\MapPin). Order snapshots keep theirs in the shipping_address JSON.
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('commerce_addresses', function (Blueprint $table) {
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->string('pin_source', 10)->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('commerce_addresses', function (Blueprint $table) {
            $table->dropColumn(['latitude', 'longitude', 'pin_source']);
        });
    }
};
