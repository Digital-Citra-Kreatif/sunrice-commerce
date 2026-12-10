<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Mcp\Tools;

use Illuminate\Contracts\Auth\Access\Authorizable;
use Illuminate\Contracts\JsonSchema\JsonSchema;
use Illuminate\Validation\ValidationException;
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Attributes\Description;
use Sunrice\Cms\Actions\Entries\PublishEntry;
use Sunrice\Cms\Actions\Entries\SaveDraft;
use Sunrice\Cms\Support\Access;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Catalog\ProductValue;
use Sunrice\Commerce\Mcp\OrderData;

#[Description('Change the store data of an existing product without sending the whole `product` field: product-level settings ("set") and existing variants\' prices, SKUs, sizes, stock rules or active switch ("variants"); everything left out keeps its value. Title, description, images, SEO, categories, new products and adding or removing variants or options use cms_save_entry.')]
class UpdateProductTool extends ProductTool
{
    protected string $name = 'commerce_update_product';

    /** Product-level keys "set" may replace. */
    public const PRODUCT_KEYS = ['purchase_mode', 'external_links', 'requires_shipping', 'downloadable', 'downloads', 'featured', 'tax_class', 'tiers', 'bundle'];

    /** Variant keys "variants" may change. */
    public const VARIANT_KEYS = ['sku', 'barcode', 'price', 'compare_at_price', 'cost', 'weight', 'length', 'width', 'height', 'track_stock', 'backorders',
        'low_stock_threshold', 'stock_status', 'min_qty', 'max_qty', 'qty_step', 'active'];

    private const MONEY = ['price', 'compare_at_price', 'cost'];

    protected function run(Request $request): Response
    {
        $found = $this->findProduct((string) $request->get('product', ''));
        $main = $found !== null ? $found[1]->mainTranslation() : null;
        if ($found === null || $main === null) {
            return $this->notFound('Product');
        }
        [, $entry] = $found;
        $user = self::panelUser();
        $user = $user instanceof Authorizable ? $user : null;
        if (! Access::entries($user, 'update', $entry->collection, $entry, $main->locale)) {
            throw new \DomainException("You don't have permission to edit this product.");
        }
        $publish = $request->get('publish') === true;
        if ($publish && ! Access::entries($user, 'publish', $entry->collection)) {
            throw new \DomainException("You don't have permission to publish products: call again without publish, and a person can publish it.");
        }

        $set = $request->get('set') ?? [];
        $changes = $request->get('variants') ?? [];
        if (! is_array($set) || ($set !== [] && array_is_list($set)) || ! is_array($changes) || ! array_is_list($changes)) {
            throw new \InvalidArgumentException('Send "set" as an object of key => value and "variants" as a list of {variant, ...changes}.');
        }
        if ($set === [] && $changes === []) {
            throw new \InvalidArgumentException('Nothing to change: give "set" or "variants".');
        }

        $field = (string) config('commerce.catalog.field', 'product');
        $before = ProductValue::withIds(ProductValue::normalize(((array) ($main->draft_data ?? []))[$field] ?? null));
        $value = $this->apply($before, $set, $changes, $found[0]->id);

        // Publishing goes live with the whole draft: not over a person's unpublished edits without asking.
        if ($publish && $main->hasUnpublishedChanges() && ($refused = $this->unconfirmed($request,
            'publish changes made in the editor too: this product already had unpublished changes, and publishing puts them live as well')) !== null) {
            return $refused;
        }

        try {
            $translation = app(SaveDraft::class)->handle($main, ['data' => [$field => $value]]);
            if ($publish) {
                $translation = app(PublishEntry::class)->handle($translation);
            }
        } catch (ValidationException $e) {
            return Response::error('Not saved: '.implode(' ', array_filter($e->validator->errors()->all(), is_string(...))));
        }

        $after = ProductValue::normalize(((array) ($translation->draft_data ?? []))[$field] ?? null);
        $old = [];
        foreach ($before['variants'] as $v) {
            $old[$v['id']] = $v;
        }
        $variants = [];
        foreach ($after['variants'] as $v) {
            $was = $old[$v['id']] ?? null;
            $changed = [];
            foreach (self::VARIANT_KEYS as $key) {
                if ($was !== null && $was[$key] !== $v[$key]) {
                    $changed[$key] = in_array($key, self::MONEY, true) && $v[$key] !== null ? OrderData::money($v[$key]) : $v[$key];
                }
            }
            if ($changed !== []) {
                $variants[] = ['sku' => $v['sku'], 'changed' => $changed];
            }
        }

        return $this->json([
            'saved' => true, 'published' => $publish, 'id' => $entry->id,
            'set' => array_values(array_filter(array_keys($set), fn ($key) => $before[$key] != $after[$key])),
            'variants' => $variants,
            ...$publish ? [] : ['note' => 'Saved as a draft: the store shows it after publishing (publish: true, or cms_publish_entry).'],
        ]);
    }

    /**
     * The product value with these changes, or a refusal (nothing is saved).
     *
     * @param  array<string, mixed>  $value
     * @param  array<mixed>  $set
     * @param  array<mixed>  $changes
     * @return array<string, mixed>
     */
    private function apply(array $value, array $set, array $changes, int $productId): array
    {
        foreach ($set as $key => $new) {
            if (in_array($key, ['type', 'options', 'variants'], true)) {
                throw new \InvalidArgumentException("\"{$key}\" is structural: change it with cms_save_entry, sending the whole product field (commerce_get_product shows it).");
            }
            if (! in_array($key, self::PRODUCT_KEYS, true)) {
                throw new \InvalidArgumentException("\"{$key}\" can't be set here. Keys: ".implode(', ', self::PRODUCT_KEYS).'.');
            }
            $value[$key] = $new;
        }

        foreach ($changes as $i => $change) {
            if (! is_array($change) || ! isset($change['variant']) || ! is_scalar($change['variant'])) {
                throw new \InvalidArgumentException("variants[{$i}]: give \"variant\" (a SKU or variant_id) and the changes.");
            }
            $index = $this->variantIndex($value['variants'], (string) $change['variant'], $productId);
            unset($change['variant']);
            foreach ($change as $key => $new) {
                if (in_array($key, ['initial_stock', 'stock', 'stock_quantity'], true)) {
                    throw new \InvalidArgumentException('Stock changes go through commerce_adjust_stock, which keeps them in the stock history.');
                }
                if (in_array($key, ['options', 'id'], true)) {
                    throw new \InvalidArgumentException("A variant's \"{$key}\" can't change here: use cms_save_entry with the whole product field.");
                }
                if (! in_array($key, self::VARIANT_KEYS, true)) {
                    throw new \InvalidArgumentException("variants[{$i}]: \"{$key}\" can't be changed. Keys: ".implode(', ', self::VARIANT_KEYS).'. To stop selling a variant send active: false; adding or removing variants goes through cms_save_entry.');
                }
                $value['variants'][$index][$key] = $new;
            }
        }

        return ProductValue::normalize($value);
    }

    /**
     * The position of the variant (SKU, or the variant_id commerce_get_product returns) in the draft value.
     *
     * @param  array<int, array<string, mixed>>  $variants
     */
    private function variantIndex(array $variants, string $key, int $productId): int
    {
        foreach ($variants as $i => $v) {
            if ($v['sku'] !== null && $v['sku'] === $key) {
                return $i;
            }
        }
        $uid = ctype_digit($key) ? Variant::withTrashed()->where('product_id', $productId)->whereKey((int) $key)->value('uid') : null;
        foreach ($variants as $i => $v) {
            if ($uid !== null && $v['id'] === $uid) {
                return $i;
            }
        }

        throw new \InvalidArgumentException("No variant {$key} in this product (commerce_get_product lists them). Nothing was saved.");
    }

    public function schema(JsonSchema $schema): array
    {
        return [
            'product' => $schema->string()->description('The product\'s entry id, or a variant SKU.')->required(),
            'set' => $schema->object()->description('Product-level keys to replace: '.implode(', ', self::PRODUCT_KEYS).' (shapes as in commerce_get_product\'s `editing`).'),
            'variants' => $schema->array()->items($schema->object())->description('[{variant: SKU or variant_id, ...changes}] with changes among '.implode(', ', self::VARIANT_KEYS).'. Money in the smallest currency unit; compare_at_price null clears it.'),
            'publish' => $schema->boolean()->description('Publish it now as well.'),
            'confirm' => $schema->boolean()->description('true once the user agreed to publish over unpublished editor changes.'),
        ];
    }
}
