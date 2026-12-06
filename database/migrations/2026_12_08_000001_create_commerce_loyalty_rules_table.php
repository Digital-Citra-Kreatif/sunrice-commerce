<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Earning rules (Shop → Customers → Loyalty rules): a rate for some products, or a multiplier for a while.
        Schema::create('commerce_loyalty_rules', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->boolean('active')->default(true);
            // rate: the lines it covers earn `percent`; multiplier: what they earn is multiplied by `multiplier`.
            $table->string('type', 16)->default('rate');
            // Basis points (500 = 5%).
            $table->unsignedInteger('percent')->default(0);
            // Hundredths (200 = ×2).
            $table->unsignedInteger('multiplier')->default(100);
            // [{type: product|variant|term, id}]; empty: every product.
            $table->json('targets')->nullable();
            $table->json('exclude')->nullable();
            // everyone | roles
            $table->string('audience', 16)->default('everyone');
            $table->json('roles')->nullable();
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('ends_at')->nullable();
            $table->integer('priority')->default(0);
            $table->timestamps();
            $table->index(['active', 'type']);
        });

        Schema::table('commerce_loyalty_transactions', function (Blueprint $table) {
            // What a bonus was for ("signup", "review:12", "first_order"): one bonus per customer and reference.
            $table->string('reference', 64)->nullable();
            // When the customer was told this lot expires soon (once).
            $table->timestamp('reminded_at')->nullable();
            $table->unique(['customer_id', 'reference']);
        });
    }

    public function down(): void
    {
        Schema::table('commerce_loyalty_transactions', function (Blueprint $table) {
            $table->dropUnique(['customer_id', 'reference']);
            $table->dropColumn(['reference', 'reminded_at']);
        });
        Schema::dropIfExists('commerce_loyalty_rules');
    }
};
