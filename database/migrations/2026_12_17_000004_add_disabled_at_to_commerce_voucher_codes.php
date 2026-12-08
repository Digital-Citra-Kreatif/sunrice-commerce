<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('commerce_voucher_codes', function (Blueprint $table) {
            // Switched off by staff: checkout refuses it ("This code is no longer valid."), staff can switch it on again.
            $table->timestamp('disabled_at')->nullable()->after('used_at');
            // Vouchers → a voucher → Single-use codes: the batch's list, newest first, and its status filters.
            $table->index(['voucher_id', 'disabled_at']);
        });
    }

    public function down(): void
    {
        Schema::table('commerce_voucher_codes', function (Blueprint $table) {
            $table->dropIndex(['voucher_id', 'disabled_at']);
            $table->dropColumn('disabled_at');
        });
    }
};
