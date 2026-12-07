<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;
use Sunrice\Cms\Models\Blueprint;
use Sunrice\Cms\Models\Collection;
use Sunrice\Commerce\Catalog\ProductContentFields;

/** 0.6.81: the product video moves into the gallery and gets an optional "Video cover image". */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('sunrice_collections') || ! Schema::hasTable('sunrice_blueprints')) {
            return;
        }

        /** @var list<array<string, mixed>> $presentation */
        $presentation = ProductContentFields::presentation()['fields'];
        $defaults = array_column($presentation, null, 'handle');
        $handles = Collection::query()->whereIn('handle', (array) config('commerce.catalog.collections'))->get()
            ->flatMap(fn (Collection $collection) => $collection->allowedBlueprints())->unique()->values();
        foreach (Blueprint::query()->whereIn('handle', $handles)->get() as $blueprint) {
            $fields = $blueprint->fields;
            foreach ($fields as &$field) {
                if (($field['handle'] ?? null) !== 'commerce_presentation' || ($field['type'] ?? null) !== 'group') {
                    continue;
                }
                $children = $field['fields'] ?? [];
                $handlesInGroup = array_column($children, 'handle');
                if (in_array('video_cover', $handlesInGroup, true)) {
                    continue;
                }
                $after = array_search('video_url', $handlesInGroup, true);
                $at = $after === false ? count($children) : $after + 1;
                if ($after !== false && ($children[$after]['instructions'] ?? null) === 'YouTube videos play on the product page. Other HTTPS links open the external video.') {
                    $children[$after]['instructions'] = $defaults['video_url']['instructions'];
                }
                array_splice($children, $at, 0, [$defaults['video_cover']]);
                $field['fields'] = $children;
            }
            unset($field);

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
