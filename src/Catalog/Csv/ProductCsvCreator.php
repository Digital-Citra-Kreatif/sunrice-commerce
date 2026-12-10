<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Catalog\Csv;

use Illuminate\Contracts\Auth\Access\Authorizable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Sunrice\Admin\Media\Media;
use Sunrice\Cms\Actions\Entries\CreateEntry;
use Sunrice\Cms\Actions\Entries\PublishEntry;
use Sunrice\Cms\Fields\Field;
use Sunrice\Cms\Models\Collection;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Cms\Models\Taxonomy;
use Sunrice\Cms\Models\Term;
use Sunrice\Cms\Support\Access;
use Sunrice\Commerce\Support\ActivityRecorder;

/**
 * The product import's "create" half: rows whose SKU no product has, with
 * a product title, become new products. Rows with the same title are one
 * product, one variant per row, told apart by up to three options
 * (option1/value1 … option3/value3; an older file's option/variant columns
 * are option1/value1, and option1 is "Size" when only a value is given); a
 * title on one row without values is a simple product. `description` (plain
 * text) and `images` (Media file names or ids, `|` between them) go into the
 * product blueprint's description and gallery fields. New products are
 * drafts unless published.
 */
class ProductCsvCreator
{
    /** @var array<string, int|null> category cell => term id */
    protected array $terms = [];

    /** @var array<string, int|string> images cell part => media id, or why it can't be used */
    protected array $media = [];

    /**
     * What a row would create, or why it can't.
     *
     * @param  array<string, string|null>  $cells
     * @param  callable(string, string, bool): int  $minor  ProductCsv's amount reader
     * @param  callable(string, string): int  $whole
     * @param  callable(string): bool  $bool
     * @return array<string, mixed>
     */
    public function row(array $cells, Authorizable $user, callable $minor, callable $whole, callable $bool): array
    {
        $collection = $this->collection();
        if ($collection === null || ! Access::entries($user, 'create', $collection)) {
            throw new \InvalidArgumentException('You may not create products.');
        }
        $title = trim((string) ($cells['product'] ?? ''));
        if (mb_strlen($title) > 190) {
            throw new \InvalidArgumentException('product: the title is longer than 190 characters.');
        }
        $price = trim((string) ($cells['price'] ?? ''));
        if ($price === '') {
            throw new \InvalidArgumentException('A new product needs a price.');
        }
        $stock = trim((string) ($cells['stock'] ?? ''));
        $category = trim((string) ($cells['category'] ?? ''));
        $termId = $category !== '' ? $this->term($category) : null;
        if ($category !== '' && $termId === null) {
            throw new \InvalidArgumentException("category: no category is called \"{$category}\".");
        }
        $compareAt = trim((string) ($cells['compare_at_price'] ?? '')) !== '' ? $minor(trim((string) $cells['compare_at_price']), 'compare_at_price', true) : 0;
        $options = $this->options($cells);
        $description = $this->description($cells, $collection);
        $row = [
            'product' => $title,
            'variant' => implode(' / ', array_filter(array_column($options, 'value'), fn (string $v) => $v !== '')),
            'options' => $options,
            'price' => $minor($price, 'price', true),
            'compare_at_price' => $compareAt ?: null,
            'cost' => trim((string) ($cells['cost'] ?? '')) !== '' ? ($minor(trim((string) $cells['cost']), 'cost', true) ?: null) : null,
            'weight' => trim((string) ($cells['weight'] ?? '')) !== '' ? $whole(trim((string) $cells['weight']), 'weight') : null,
            'stock' => $stock !== '' ? $whole($stock, 'stock') : null,
            'active' => trim((string) ($cells['active'] ?? '')) !== '' ? $bool(trim((string) $cells['active'])) : true,
            'category' => $termId,
            'description' => $description,
            'images' => $this->images(trim((string) ($cells['images'] ?? '')), $collection),
        ];
        if ($row['compare_at_price'] !== null && $row['compare_at_price'] <= $row['price']) {
            throw new \InvalidArgumentException('The compare-at price must be above the price.');
        }

        return $row;
    }

    /**
     * The rows of one product must agree: the same option names, a value
     * for each option on every row, no combination twice, and at most one
     * description and one image list. A product with such an error is not
     * created at all (its other rows say why), so it never comes out with
     * half its variants.
     *
     * @param  list<array<string, mixed>>  $rows  preview rows
     * @return list<array<string, mixed>>
     */
    public function check(array $rows): array
    {
        $groups = [];
        foreach ($rows as $i => $row) {
            if (($row['create'] ?? null) !== null && $row['error'] === null) {
                $groups[mb_strtolower((string) $row['create']['product'])][] = $i;
            }
        }
        foreach ($groups as $indexes) {
            // The row with the most options sets the product's options.
            $reference = $indexes[0];
            foreach ($indexes as $i) {
                if (count($rows[$i]['create']['options']) > count($rows[$reference]['create']['options'])) {
                    $reference = $i;
                }
            }
            $names = array_column($rows[$reference]['create']['options'], 'name');
            $seen = [];
            $texts = ['description' => null, 'images' => null];
            foreach ($indexes as $i) {
                $rows[$i]['error'] = $this->groupError($rows[$i], $rows[$reference], $names, count($indexes), $seen, $texts);
            }
            $failed = array_values(array_filter($indexes, fn (int $i) => $rows[$i]['error'] !== null));
            if ($failed !== []) {
                foreach ($indexes as $i) {
                    $rows[$i]['error'] ??= __('Line :line of this product can\'t be used, so the product isn\'t created.', ['line' => $rows[$failed[0]]['line']]);
                }
            }
        }

        return $rows;
    }

    /**
     * Why a row doesn't fit its product's other rows, or null.
     *
     * @param  array<string, mixed>  $row
     * @param  array<string, mixed>  $reference  the product's row with the most options
     * @param  list<string>  $names
     * @param  array<string, int>  $seen  value combination => line
     * @param  array{description: array{0: string, 1: int}|null, images: array{0: string, 1: int}|null}  $texts  the first value and its line
     */
    protected function groupError(array $row, array $reference, array $names, int $rows, array &$seen, array &$texts): ?string
    {
        $create = $row['create'];
        foreach ($names as $j => $name) {
            $mine = $create['options'][$j] ?? null;
            if ($mine !== null && mb_strtolower($mine['name']) !== mb_strtolower($name)) {
                return __('The options are :names here and :others on line :line: use the same names on every row.', [
                    'names' => implode(', ', array_column($create['options'], 'name')), 'others' => implode(', ', $names), 'line' => $reference['line']]);
            }
            // One row with no values is a simple product; otherwise every option needs a value.
            if (($rows > 1 || $create['variant'] !== '') && ($mine === null || $mine['value'] === '')) {
                return __('No :option value: every row of this product needs one (line :line has one).', ['option' => $name, 'line' => $reference['line']]);
            }
        }
        if ($rows > 1 && $names === []) {
            return __('This product has several rows: give each a value1 (S, M…).');
        }
        $combination = mb_strtolower(implode("\0", array_column($create['options'], 'value')));
        if ($rows > 1 && isset($seen[$combination])) {
            return __('":variant" is on line :line too.', ['variant' => $create['variant'], 'line' => $seen[$combination]]);
        }
        $seen[$combination] ??= (int) $row['line'];
        foreach (['description' => $create['description'] === null ? null : (string) $create['description'], 'images' => $create['images'] === null ? null : implode('|', $create['images'])] as $column => $value) {
            if ($value === null) {
                continue;
            }
            if ($texts[$column] !== null && $texts[$column][0] !== $value) {
                return __('Line :line gives this product another :column: give it on one row.', ['line' => $texts[$column][1], 'column' => $column]);
            }
            $texts[$column] ??= [(string) $value, (int) $row['line']];
        }

        return null;
    }

    /**
     * A row's options in order: option1/value1 … option3/value3, the older option/variant as option1/value1,
     * Size for a first value without a name. Pairs left blank are left out.
     *
     * @param  array<string, string|null>  $cells
     * @return list<array{name: string, value: string}>
     */
    protected function options(array $cells): array
    {
        $cell = fn (string $column): string => trim((string) ($cells[$column] ?? ''));
        foreach ($cells as $column => $value) {
            if (preg_match('/^(option|value)(\d+)$/', (string) $column, $m) === 1 && (int) $m[2] > ProductCsv::MAX_OPTIONS && trim((string) $value) !== '') {
                throw new \InvalidArgumentException(__('A product can have at most :max options.', ['max' => ProductCsv::MAX_OPTIONS]));
            }
        }
        $options = [];
        for ($n = 1; $n <= ProductCsv::MAX_OPTIONS; $n++) {
            $name = $cell("option{$n}") ?: ($n === 1 ? $cell('option') : '');
            $value = $cell("value{$n}") ?: ($n === 1 ? $cell('variant') : '');
            if ($name === '' && $value === '') {
                continue;
            }
            if ($name === '' && $n > 1) {
                throw new \InvalidArgumentException(__('value:n has no option:n name (Color, Size…).', ['n' => $n]));
            }
            if (mb_strlen($name) > 60 || mb_strlen($value) > 190) {
                throw new \InvalidArgumentException(__('option:n: the name or value is too long.', ['n' => $n]));
            }
            $options[] = ['name' => $name ?: __('Size'), 'value' => $value];
        }
        $names = array_map('mb_strtolower', array_column($options, 'name'));
        if (count(array_unique($names)) < count($names)) {
            throw new \InvalidArgumentException(__('Two options have the same name.'));
        }

        return $options;
    }

    /** @param array<string, string|null> $cells */
    protected function description(array $cells, Collection $collection): ?string
    {
        $text = trim(str_replace(["\r\n", "\r"], "\n", (string) ($cells['description'] ?? '')));
        if ($text === '') {
            return null;
        }
        if ($this->descriptionField($collection) === null) {
            throw new \InvalidArgumentException(__('description: the product blueprint has no description field.'));
        }
        if (mb_strlen($text) > 20000) {
            throw new \InvalidArgumentException(__('description: longer than :max characters.', ['max' => 20000]));
        }

        return $text;
    }

    /**
     * The images cell as media ids, main photo first.
     *
     * @return list<int>|null
     */
    protected function images(string $cell, Collection $collection): ?array
    {
        if ($cell === '') {
            return null;
        }
        $field = $this->galleryField($collection);
        if ($field === null) {
            throw new \InvalidArgumentException(__('images: the product blueprint has no gallery field.'));
        }
        $ids = [];
        foreach (array_filter(array_map('trim', explode('|', $cell)), fn (string $p) => $p !== '') as $part) {
            $this->media[$part] ??= $this->mediaFor($part);
            if (is_string($this->media[$part])) {
                throw new \InvalidArgumentException($this->media[$part]);
            }
            $ids[] = $this->media[$part];
        }
        $ids = array_values(array_unique($ids));
        $max = $field->configInt('max');
        if ($max !== null && count($ids) > $max) {
            throw new \InvalidArgumentException(__('images: at most :max photos.', ['max' => $max]));
        }

        return $ids === [] ? null : $ids;
    }

    /** A media file by id or file name, or why it can't be used. */
    protected function mediaFor(string $part): int|string
    {
        if (preg_match('#^[a-z][a-z0-9+.-]*://#i', $part) === 1) {
            return __('images: ":name" is a web address. Upload the photo to Media and give its file name.', ['name' => Str::limit($part, 60)]);
        }
        $matches = ctype_digit($part)
            ? Media::query()->whereKey((int) $part)->get()
            : Media::query()->where('filename', $part)->limit(2)->get();
        if ($matches->isEmpty() && ! ctype_digit($part)) {
            // Case-insensitive on every database: "Photo.JPG" finds "photo.jpg".
            $matches = Media::query()->whereRaw('lower(filename) = ?', [mb_strtolower($part)])->limit(2)->get();
        }

        return match (true) {
            $matches->isEmpty() => ctype_digit($part)
                ? __('images: no file in Media has the id :id.', ['id' => $part])
                : __('images: no file in Media is called ":name". Upload it to Media first.', ['name' => $part]),
            $matches->count() > 1 => __('images: two files in Media are called ":name": use the media id.', ['name' => $part]),
            ! $matches->first()->isImage() => __('images: ":name" isn\'t an image.', ['name' => $part]),
            default => (int) $matches->first()->id,
        };
    }

    /** The product blueprint's description field (commerce.catalog.description_field, "description"): rich text or plain text. */
    protected function descriptionField(Collection $collection): ?Field
    {
        $field = $collection->schema()->field((string) config('commerce.catalog.description_field', 'description'));

        return $field !== null && in_array($field->type, ['rich_text', 'textarea', 'text'], true) ? $field : null;
    }

    /** The product blueprint's gallery: its first product gallery field, else a multiple media field called gallery. */
    protected function galleryField(Collection $collection): ?Field
    {
        $fields = $collection->schema()->fields();
        foreach ($fields as $field) {
            if ($field->type === 'commerce_gallery') {
                return $field;
            }
        }
        $field = $collection->schema()->field('gallery');

        return $field !== null && $field->type === 'media' && $field->configBool('multiple') ? $field : null;
    }

    /** Plain text as the description field stores it: paragraphs (and line breaks) for rich text. */
    protected function descriptionValue(Field $field, string $text): string
    {
        if ($field->type !== 'rich_text') {
            return $field->type === 'text' ? preg_replace('/\s+/', ' ', $text) ?? $text : $text;
        }
        $paragraphs = preg_split('/\n\s*\n/', $text) ?: [];

        return implode('', array_map(fn (string $p) => '<p>'.nl2br(e(trim($p)), false).'</p>', array_filter(array_map('trim', $paragraphs), fn (string $p) => $p !== '')));
    }

    /**
     * Creates the products of a preview's create rows.
     *
     * @param  list<array<string, mixed>>  $rows
     * @return int products created
     */
    public function create(array $rows, Authorizable $user, bool $publish): int
    {
        $collection = $this->collection();
        if ($collection === null || ! Access::entries($user, 'create', $collection)) {
            return 0;
        }
        $groups = [];
        foreach ($rows as $row) {
            if (($row['create'] ?? null) !== null && $row['error'] === null) {
                $groups[mb_strtolower((string) $row['create']['product'])][] = $row;
            }
        }
        $created = 0;
        foreach ($groups as $group) {
            DB::transaction(function () use ($group, $collection, $publish, $user): void {
                $first = $group[0]['create'];
                $data = [(string) config('commerce.catalog.field', 'product') => $this->value($group)];
                $description = collect($group)->pluck('create.description')->filter()->first();
                if ($description !== null && ($field = $this->descriptionField($collection)) !== null) {
                    $data[$field->handle] = $this->descriptionValue($field, (string) $description);
                }
                $images = collect($group)->pluck('create.images')->filter()->first();
                if ($images !== null && ($field = $this->galleryField($collection)) !== null) {
                    $data[$field->handle] = $images;
                }
                $translation = app(CreateEntry::class)->handle($collection, array_filter([
                    'title' => $first['product'],
                    'slug' => $this->slug($collection, (string) $first['product']),
                    'data' => $data,
                    'terms' => $first['category'] !== null ? [(string) config('commerce.catalog.category_taxonomy') => [$first['category']]] : null,
                ], fn ($v) => $v !== null));
                if ($publish && Access::entries($user, 'publish', $collection)) {
                    app(PublishEntry::class)->handle($translation->fresh() ?? $translation);
                }
            });
            $created++;
        }
        if ($created > 0) {
            app(ActivityRecorder::class)->record('imported', $created === 1 ? '1 new product' : "{$created} new products", ['created' => $created], 'products');
        }

        return $created;
    }

    /**
     * The product field's value for a group of rows.
     *
     * @param  list<array<string, mixed>>  $group
     * @return array<string, mixed>
     */
    protected function value(array $group): array
    {
        $variant = fn (array $row, array $extra = []): array => array_filter([
            'id' => Str::lower(Str::random(8)), 'sku' => $row['sku'], 'price' => $row['create']['price'],
            'compare_at_price' => $row['create']['compare_at_price'], 'cost' => $row['create']['cost'], 'weight' => $row['create']['weight'],
            'track_stock' => $row['create']['stock'] !== null, 'initial_stock' => $row['create']['stock'], 'active' => $row['create']['active'],
            ...$extra,
        ], fn ($v) => $v !== null);
        $names = [];
        foreach ($group as $row) {
            if (count($row['create']['options']) > count($names)) {
                $names = array_column($row['create']['options'], 'name');
            }
        }
        if (count($group) === 1 && $group[0]['create']['variant'] === '') {
            return ['type' => 'simple', 'variants' => [$variant($group[0])]];
        }
        $options = [];
        foreach ($names as $j => $name) {
            $options[$j] = ['id' => $j === 0 ? 'opt' : 'opt'.($j + 1), 'name' => $name, 'values' => []];
        }
        $variants = [];
        foreach ($group as $row) {
            $chosen = [];
            foreach ($options as $j => &$option) {
                $label = (string) ($row['create']['options'][$j]['value'] ?? '');
                $id = null;
                foreach ($option['values'] as $v) {
                    if (mb_strtolower($v['label']) === mb_strtolower($label)) {
                        $id = $v['id'];
                    }
                }
                if ($id === null) {
                    $id = Str::slug($label) ?: Str::lower(Str::random(6));
                    while (in_array($id, array_column($option['values'], 'id'), true)) {
                        $id .= '-'.Str::lower(Str::random(3));
                    }
                    $option['values'][] = ['id' => $id, 'label' => $label];
                }
                $chosen[$option['id']] = $id;
            }
            unset($option);
            $variants[] = $variant($row, ['options' => $chosen]);
        }

        return ['type' => 'variable', 'options' => array_values($options), 'variants' => $variants];
    }

    protected function collection(): ?Collection
    {
        return Collection::query()->where('handle', (string) (config('commerce.catalog.collections', ['products'])[0] ?? 'products'))->first();
    }

    protected function slug(Collection $collection, string $title): string
    {
        $base = Str::slug($title) ?: 'product';
        $slug = $base;
        $taken = fn (string $slug) => EntryTranslation::query()->where('collection_id', $collection->id)
            ->where(fn ($q) => $q->where('slug', $slug)->orWhere('draft_slug', $slug))->exists();
        for ($n = 2; $taken($slug); $n++) {
            $slug = "{$base}-{$n}";
        }

        return $slug;
    }

    /** A category by its name or slug, in any language. */
    protected function term(string $cell): ?int
    {
        $key = mb_strtolower($cell);
        if (! array_key_exists($key, $this->terms)) {
            $taxonomy = Taxonomy::query()->where('handle', (string) config('commerce.catalog.category_taxonomy'))->first();
            $match = $taxonomy === null ? null : Term::query()->with('translations')->where('taxonomy_id', $taxonomy->id)->get()
                ->first(fn (Term $t) => $t->translations->contains(fn ($tr) => mb_strtolower((string) $tr->title) === $key || mb_strtolower((string) $tr->slug) === $key));
            $this->terms[$key] = $match?->id;
        }

        return $this->terms[$key];
    }
}
