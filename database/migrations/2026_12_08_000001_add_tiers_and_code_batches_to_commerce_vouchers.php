<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('commerce_vouchers', function (Blueprint $table) {
            // Spend tiers: [{min_subtotal, value}], value in the type's unit (basis points or minor units).
            $table->json('tiers')->nullable()->after('max_discount');
            // Only the batch's single-use codes apply, not the voucher's own code.
            $table->boolean('unique_codes')->default(false)->after('code');
        });

        Schema::create('commerce_voucher_codes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('voucher_id')->constrained('commerce_vouchers')->cascadeOnDelete();
            $table->string('code', 64)->unique();
            $table->unsignedBigInteger('order_id')->nullable()->index();
            $table->timestamp('used_at')->nullable();
            $table->timestamp('created_at')->nullable();
            $table->index(['voucher_id', 'order_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('commerce_voucher_codes');
        Schema::table('commerce_vouchers', function (Blueprint $table) {
            $table->dropColumn(['tiers', 'unique_codes']);
        });
    }
};
