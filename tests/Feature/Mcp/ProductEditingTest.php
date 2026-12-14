<?php

declare(strict_types=1);

use Sunrice\Admin\Activity\Activity;
use Sunrice\Cms\Ai\EntryRevisions;
use Sunrice\Cms\Ai\SaveEntry;
use Sunrice\Cms\Models\Entry;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Mcp\StoreTools;
use Sunrice\Commerce\Mcp\Tools;

/** The documented agent path: a variable chair made with cms_save_entry and published. */
function agentChair(): array
{
    return mcpTool(SaveEntry::class, ['collection' => 'products', 'title' => 'Chair', 'publish' => true, 'data' => ['product' => [
        'type' => 'variable',
        'options' => [['id' => 'f', 'name' => 'Finish', 'values' => [['id' => 'n', 'label' => 'Natural'], ['id' => 's', 'label' => 'Smoked']]]],
        'variants' => [
            ['id' => 'cn', 'options' => ['f' => 'n'], 'sku' => 'CHAIR-N', 'price' => 1950000, 'track_stock' => true, 'initial_stock' => 11],
            ['id' => 'cs', 'options' => ['f' => 's'], 'sku' => 'CHAIR-S', 'price' => 2100000, 'track_stock' => true, 'initial_stock' => 8],
        ],
        'tiers' => [['min_qty' => 4, 'type' => 'percent_off', 'value' => 500]],
    ]]]);
}

function chairValue(int $id, bool $live = false): array
{
    $main = Entry::query()->findOrFail($id)->mainTranslation();

    return ($live ? $main->data : $main->draft_data)['product'];
}

beforeEach(function () {
    checkoutStore();
    $this->admin = actingAsSuperAdmin();
    $this->chair = agentChair();
    $this->ids = Variant::query()->whereIn('sku', ['CHAIR-N', 'CHAIR-S'])->orderBy('sku')->pluck('id', 'sku')->all();
});

it('lists the tool right after commerce_get_product', function () {
    $i = array_search(Tools\GetProductTool::class, StoreTools::ALL, true);
    expect(StoreTools::ALL[$i + 1])->toBe(Tools\UpdateProductTool::class);
});

it('creates a variable product with cms_save_entry that the store tools show', function () {
    expect($this->chair)->toMatchArray(['saved' => true, 'status' => 'published']);

    $list = mcpTool(Tools\ListProductsTool::class, ['search' => 'Chair']);
    expect($list['total'])->toBe(1)->and($list['products'][0])->toMatchArray(['type' => 'variable', 'status' => 'published'])
        ->and($list['products'][0]['id'])->toBe($this->chair['id']);

    $variants = collect(mcpTool(Tools\GetProductTool::class, ['product' => (string) $this->chair['id']])['variants'])->keyBy('sku');
    expect($variants)->toHaveCount(2)
        ->and($variants['CHAIR-N'])->toMatchArray(['stock' => 11, 'active' => true])->and($variants['CHAIR-N']['price']['amount'])->toBe(1950000)
        ->and($variants['CHAIR-S'])->toMatchArray(['stock' => 8])->and($variants['CHAIR-S']['price']['amount'])->toBe(2100000);
});

it('changes one variant\'s price and keeps everything else', function () {
    $before = chairValue($this->chair['id']);
    $result = mcpTool(Tools\UpdateProductTool::class, ['product' => 'CHAIR-N', 'variants' => [['variant' => 'CHAIR-N', 'price' => 1800000]], 'publish' => true]);

    expect($result)->toMatchArray(['saved' => true, 'published' => true])->not->toHaveKey('note')
        ->and($result['variants'])->toBe([['sku' => 'CHAIR-N', 'changed' => ['price' => ['amount' => 1800000, 'formatted' => $result['variants'][0]['changed']['price']['formatted']]]]]);

    $after = chairValue($this->chair['id'], live: true);
    expect($after['options'])->toBe($before['options'])->and($after['tiers'])->toBe($before['tiers'])
        ->and($after['variants'][1])->toBe($before['variants'][1])
        ->and(Variant::query()->find($this->ids['CHAIR-N']))->price->toBe(1800000)->stock_quantity->toBe(11)
        ->and(Variant::query()->find($this->ids['CHAIR-S']))->price->toBe(2100000)->stock_quantity->toBe(8)
        ->and(Variant::query()->whereIn('sku', ['CHAIR-N', 'CHAIR-S'])->orderBy('sku')->pluck('id', 'sku')->all())->toBe($this->ids);

    // Successive edits compose, by variant_id too; product-level keys change alone.
    mcpTool(Tools\UpdateProductTool::class, ['product' => (string) $this->chair['id'], 'set' => ['featured' => true],
        'variants' => [['variant' => $this->ids['CHAIR-S'], 'compare_at_price' => 2500000]], 'publish' => true]);
    $value = chairValue($this->chair['id'], live: true);
    expect($value['featured'])->toBeTrue()->and($value['variants'][0]['price'])->toBe(1800000)->and($value['variants'][1]['compare_at_price'])->toBe(2500000);
});

it('saves a draft without publish', function () {
    $result = mcpTool(Tools\UpdateProductTool::class, ['product' => 'CHAIR-N', 'variants' => [['variant' => 'CHAIR-N', 'price' => 1700000]]]);

    expect($result)->toMatchArray(['saved' => true, 'published' => false])->and($result['note'])->toContain('after publishing')
        ->and(chairValue($this->chair['id'])['variants'][0]['price'])->toBe(1700000)
        ->and(chairValue($this->chair['id'], live: true)['variants'][0]['price'])->toBe(1950000)
        ->and(Variant::query()->find($this->ids['CHAIR-N'])->price)->toBe(1950000);
});

it('refuses what it can\'t do, saving nothing', function (array $args, string $error) {
    $draft = Entry::query()->find($this->chair['id'])->mainTranslation()->draft_data;
    $result = mcpTool(Tools\UpdateProductTool::class, ['product' => 'CHAIR-N', ...$args]);

    expect($result['error'] ?? null)->toContain($error)
        ->and(Entry::query()->find($this->chair['id'])->mainTranslation()->draft_data)->toBe($draft);
})->with([
    'unknown sku' => [['variants' => [['variant' => 'CHAIR-N', 'price' => 1], ['variant' => 'NOPE', 'price' => 1]]], 'No variant NOPE'],
    'stock' => [['variants' => [['variant' => 'CHAIR-N', 'initial_stock' => 50]]], 'commerce_adjust_stock'],
    'variant options' => [['variants' => [['variant' => 'CHAIR-N', 'options' => ['f' => 's']]]], 'cms_save_entry'],
    'type' => [['set' => ['type' => 'simple']], 'structural'],
    'options' => [['set' => ['options' => []]], 'structural'],
    'nothing' => [[], 'Nothing to change'],
]);

it('needs update permission, and publish permission to publish', function () {
    actingAsUserWith(['cms.entries.products.view'], 'viewer@example.test');
    expect(mcpTool(Tools\UpdateProductTool::class, ['product' => 'CHAIR-N', 'variants' => [['variant' => 'CHAIR-N', 'price' => 1]]])['error'])->toContain('permission');

    actingAsUserWith(['cms.entries.products.view', 'cms.entries.products.update'], 'editor@example.test');
    expect(mcpTool(Tools\UpdateProductTool::class, ['product' => 'CHAIR-N', 'variants' => [['variant' => 'CHAIR-N', 'price' => 1]], 'publish' => true])['error'])->toContain('publish')
        ->and(chairValue($this->chair['id'])['variants'][0]['price'])->toBe(1950000)
        ->and(mcpTool(Tools\UpdateProductTool::class, ['product' => 'CHAIR-N', 'variants' => [['variant' => 'CHAIR-N', 'price' => 1900000]]]))->toMatchArray(['saved' => true]);
});

it('asks before publishing over unpublished editor changes', function () {
    publishProduct(chairValue($this->chair['id']), Entry::query()->find($this->chair['id']), title: 'Chair (new name)', publish: false);
    $args = ['product' => 'CHAIR-N', 'variants' => [['variant' => 'CHAIR-N', 'price' => 1800000]], 'publish' => true];

    expect(mcpTool(Tools\UpdateProductTool::class, $args)['error'])->toContain('confirm: true')
        ->and(Variant::query()->find($this->ids['CHAIR-N'])->price)->toBe(1950000);

    expect(mcpTool(Tools\UpdateProductTool::class, [...$args, 'confirm' => true]))->toMatchArray(['published' => true])
        ->and(Variant::query()->find($this->ids['CHAIR-N'])->price)->toBe(1800000)
        ->and(Entry::query()->find($this->chair['id'])->mainTranslation()->title)->toBe('Chair (new name)');
});

it('undoes a change by restoring the earlier revision', function () {
    $logged = Activity::query()->where('source', 'ai')->where('subject_label', 'like', '%Chair%')->count();
    mcpTool(Tools\UpdateProductTool::class, ['product' => 'CHAIR-N', 'variants' => [['variant' => 'CHAIR-N', 'price' => 1800000], ['variant' => 'CHAIR-S', 'active' => false]], 'publish' => true]);
    expect(Variant::query()->find($this->ids['CHAIR-N'])->price)->toBe(1800000)->and(Variant::query()->find($this->ids['CHAIR-S'])->active)->toBeFalse()
        ->and(Activity::query()->where('source', 'ai')->where('subject_label', 'like', '%Chair%')->count())->toBeGreaterThan($logged);

    $revisions = mcpTool(EntryRevisions::class, ['id' => $this->chair['id']])['revisions'];
    expect($revisions)->toHaveCount(2);
    $earlier = $revisions[1]['revision_id'];
    expect(mcpTool(EntryRevisions::class, ['action' => 'restore', 'revision_id' => $earlier]))->toMatchArray(['restored' => true])
        ->and(Variant::query()->find($this->ids['CHAIR-N'])->price)->toBe(1800000); // the draft only, until published
    mcpTool(SaveEntry::class, ['id' => $this->chair['id'], 'publish' => true]);

    expect(Variant::query()->find($this->ids['CHAIR-N']))->price->toBe(1950000)->stock_quantity->toBe(11)
        ->and(Variant::query()->find($this->ids['CHAIR-S']))->active->toBeTrue()->stock_quantity->toBe(8)
        ->and(Variant::query()->whereIn('sku', ['CHAIR-N', 'CHAIR-S'])->orderBy('sku')->pluck('id', 'sku')->all())->toBe($this->ids);
});
