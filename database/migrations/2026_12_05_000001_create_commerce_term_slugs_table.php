<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** The slugs product terms had before, so old filter addresses still read (Catalog\TermSlugs). */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('commerce_term_slugs', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('taxonomy_id');
            $table->unsignedBigInteger('term_id')->index();
            $table->string('locale', 16);
            $table->string('slug');
            $table->timestamp('created_at')->nullable();
            $table->unique(['taxonomy_id', 'locale', 'slug']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('commerce_term_slugs');
    }
};
