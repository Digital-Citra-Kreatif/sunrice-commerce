<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Cart;

use Sunrice\Commerce\Catalog\Bundles;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Contracts\Inventory;

/**
 * How many units one cart line can hold from stock once the cart's other lines have taken theirs —
 * a set/bundle line takes its components, so a set holding 2 Lembah tables leaves 4 of 6 for a loose
 * Lembah line, and a loose line leaves less for the set. This is what checkout reserves (bundles take
 * their components, Inventory::reserve) and what the calculation's Catalog::shareStock lets through,
 * so the cart line's stepper max, UpdateCartItem's clamp and its "Only N left" agree.
 *
 * Reads only loaded models: pass lines whose variants have their product (and bundles their
 * `bundleItems.variant.product.variants`) loaded, as CartView::for and UpdateCartItem do.
 */
class LineStock
{
    public function __construct(protected Inventory $inventory, protected Bundles $bundles) {}

    /**
     * The most line $key can hold from stock; null when no stock-tracked part limits it.
     *
     * @param  array<int|string, array{0: Variant, 1: int, 2?: array<string, mixed>|null}>  $lines  variant, quantity, meta by line key
     */
    public function room(array $lines, int|string $key): ?int
    {
        if (! isset($lines[$key])) {
            return null;
        }
        $parts = $this->parts($lines[$key]);
        $taken = [];
        foreach ($lines as $other => $line) {
            if ((string) $other === (string) $key) {
                continue;
            }
            foreach ($this->parts($line) as $id => [, $perUnit]) {
                if (isset($parts[$id])) {
                    $taken[$id] = ($taken[$id] ?? 0) + $perUnit * max(0, (int) $line[1]);
                }
            }
        }
        $room = null;
        foreach ($parts as $id => [$variant, $perUnit]) {
            $available = $this->inventory->available($variant);
            if ($available === PHP_INT_MAX) {
                continue;
            }
            $fits = intdiv(max(0, $available - ($taken[$id] ?? 0)), max(1, $perUnit));
            $room = $room === null ? $fits : min($room, $fits);
        }

        return $room;
    }

    /**
     * What one unit of a line takes from stock: a bundle's components (as chosen in its meta), or the
     * variant itself; by variant id.
     *
     * @param  array{0: Variant, 1: int, 2?: array<string, mixed>|null}  $line
     * @return array<int, array{0: Variant, 1: int}>
     */
    protected function parts(array $line): array
    {
        $variant = $line[0];
        if (! $variant->product->isBundle()) {
            return [(int) $variant->id => [$variant, 1]];
        }
        $parts = [];
        foreach ($this->bundles->explode($variant->product, 1, Bundles::fromMeta($line[2] ?? null)) as $component) {
            $id = (int) $component['variant']->id;
            $parts[$id] = [$component['variant'], ($parts[$id][1] ?? 0) + $component['quantity']];
        }

        return $parts;
    }
}
