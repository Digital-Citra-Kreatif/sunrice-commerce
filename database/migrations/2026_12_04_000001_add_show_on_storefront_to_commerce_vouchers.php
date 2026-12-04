<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Vouchers the store lists to shoppers on product pages and cards (opt-in: existing codes stay private). */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('commerce_vouchers', function (Blueprint $table) {
            $table->boolean('show_on_storefront')->default(false)->after('active')->index();
        });
    }

    public function down(): void
    {
        Schema::table('commerce_vouchers', function (Blueprint $table) {
            $table->dropIndex(['show_on_storefront']);
            $table->dropColumn('show_on_storefront');
        });
    }
};
