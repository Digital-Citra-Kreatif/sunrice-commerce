<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * The unique (wishlist_id, product_id, variant_id) key let a product saved without a variant in twice:
 * databases don't count two NULLs as equal. `variant_key` is the variant id or 0, unique with the
 * wishlist and product, so a double-tapped heart can never leave two rows. Duplicates already there
 * are folded into the oldest row first.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('commerce_wishlist_items', function (Blueprint $table): void {
            $table->unsignedBigInteger('variant_key')->default(0);
        });
        DB::table('commerce_wishlist_items')->whereNotNull('variant_id')->update(['variant_key' => DB::raw('variant_id')]);

        $duplicates = DB::table('commerce_wishlist_items')
            ->select(['wishlist_id', 'product_id', 'variant_key', DB::raw('MIN(id) as keep')])
            ->groupBy('wishlist_id', 'product_id', 'variant_key')
            ->havingRaw('COUNT(*) > 1')
            ->get();
        foreach ($duplicates as $row) {
            DB::table('commerce_wishlist_items')
                ->where('wishlist_id', $row->wishlist_id)->where('product_id', $row->product_id)
                ->where('variant_key', $row->variant_key)->where('id', '!=', $row->keep)
                ->delete();
        }

        Schema::table('commerce_wishlist_items', function (Blueprint $table): void {
            $table->unique(['wishlist_id', 'product_id', 'variant_key'], 'commerce_wishlist_items_entry_unique');
        });
    }

    public function down(): void
    {
        Schema::table('commerce_wishlist_items', function (Blueprint $table): void {
            $table->dropUnique('commerce_wishlist_items_entry_unique');
            $table->dropColumn('variant_key');
        });
    }
};
