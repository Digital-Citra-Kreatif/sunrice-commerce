<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;
use Sunrice\Cms\Models\Blueprint;
use Sunrice\Cms\Models\Collection;
use Sunrice\Commerce\Catalog\ProductContentFields;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('sunrice_collections') || ! Schema::hasTable('sunrice_blueprints')) {
            return;
        }

        $handles = Collection::query()->whereIn('handle', (array) config('commerce.catalog.collections'))->get()
            ->flatMap(fn (Collection $collection) => $collection->allowedBlueprints())->unique()->values();
        foreach (Blueprint::query()->whereIn('handle', $handles)->get() as $blueprint) {
            $fields = $blueprint->fields;
            if (! in_array('commerce_product', array_column($fields, 'type'), true)) {
                continue;
            }

            foreach ($fields as &$field) {
                if ($field['handle'] === 'commerce_presentation' && $field['type'] === 'group'
                    && ! in_array('size_guide_presentation', array_column($field['fields'] ?? [], 'handle'), true)) {
                    $field['fields'][] = ProductContentFields::sizeGuidePresentation();
                }
            }
            unset($field);

            if (! in_array('commerce_presentation', array_column($fields, 'handle'), true)) {
                $fields[] = ProductContentFields::presentation();
            }
            if (! in_array('commerce_information', array_column($fields, 'handle'), true)) {
                $fields[] = ProductContentFields::information();
            }

            if ($fields !== $blueprint->fields) {
                $blueprint->update(['fields' => $fields]);
            }
        }
    }

    public function down(): void
    {
        // Keep the edited blueprint and merchant content on rollback.
    }
};
