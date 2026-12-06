<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Vouchers and automatic discounts: "Not for items at a bulk price" (lines priced by a quantity
 * tier leave the discount). Off for every existing voucher, so they behave as before.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('commerce_vouchers', function (Blueprint $table): void {
            $table->boolean('exclude_bulk_priced')->default(false)->after('exclude_sale_items');
        });
    }

    public function down(): void
    {
        Schema::table('commerce_vouchers', function (Blueprint $table): void {
            $table->dropColumn('exclude_bulk_priced');
        });
    }
};
