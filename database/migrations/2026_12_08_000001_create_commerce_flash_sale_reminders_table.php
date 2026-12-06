<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** "Remind me" for flash sales announced before they start (0.6.43). */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('commerce_flash_sale_reminders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('flash_sale_id')->constrained('commerce_flash_sales')->cascadeOnDelete();
            $table->string('email');
            $table->unsignedBigInteger('customer_id')->nullable()->index();
            $table->string('locale', 16)->nullable();
            $table->timestamp('notified_at')->nullable();
            $table->timestamps();
            $table->unique(['flash_sale_id', 'email']);
            // The tick's "who's waiting for a sale that started".
            $table->index(['notified_at', 'flash_sale_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('commerce_flash_sale_reminders');
    }
};
