<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Listed codes the shopper removed from the cart: not applied for them automatically again (AutoVouchers). */
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('commerce_carts', 'vouchers_declined')) {
            return;
        }
        Schema::table('commerce_carts', function (Blueprint $table) {
            $table->json('vouchers_declined')->nullable()->after('vouchers');
        });
    }

    public function down(): void
    {
        if (Schema::hasColumn('commerce_carts', 'vouchers_declined')) {
            Schema::table('commerce_carts', function (Blueprint $table) {
                $table->dropColumn('vouchers_declined');
            });
        }
    }
};
