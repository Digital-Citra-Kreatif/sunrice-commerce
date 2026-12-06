<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Marketing automations: the price a wishlist item was saved at (price-drop
 * emails compare against it; existing items start at today's lowest price,
 * so nobody is told about a drop that happened before), and conversions
 * (the order a marketing email led to, and per campaign how many and how much).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('commerce_wishlist_items', function (Blueprint $table): void {
            $table->bigInteger('price_seen')->nullable();
        });
        DB::table('commerce_wishlist_items')->whereNull('price_seen')->update([
            'price_seen' => DB::table('commerce_products')->select('min_price')->whereColumn('commerce_products.id', 'commerce_wishlist_items.product_id')->limit(1),
        ]);

        Schema::table('commerce_campaign_sends', function (Blueprint $table): void {
            $table->timestamp('converted_at')->nullable();
            $table->unsignedBigInteger('order_id')->nullable()->index();
        });
        Schema::table('commerce_campaigns', function (Blueprint $table): void {
            $table->unsignedInteger('converted_count')->default(0);
            $table->bigInteger('revenue')->default(0);
        });
    }

    public function down(): void
    {
        Schema::table('commerce_campaigns', function (Blueprint $table): void {
            $table->dropColumn(['converted_count', 'revenue']);
        });
        Schema::table('commerce_campaign_sends', function (Blueprint $table): void {
            $table->dropIndex(['order_id']);
            $table->dropColumn(['converted_at', 'order_id']);
        });
        Schema::table('commerce_wishlist_items', function (Blueprint $table): void {
            $table->dropColumn('price_seen');
        });
    }
};
