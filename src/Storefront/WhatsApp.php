<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Storefront;

use Illuminate\Support\Facades\Cache;
use Sunrice\Cms\Site\WhatsApp as SiteWhatsApp;
use Sunrice\Commerce\Catalog\ProductView;
use Sunrice\Commerce\Settings\StoreSettings;

/**
 * WhatsApp links: the store's numbers in rotation (random or round-robin)
 * and the per-language message templates with placeholders.
 *
 * Numbers: the store's own (Settings → Store → General → WhatsApp) come
 * first; without any, the site's (Settings → Site → WhatsApp, Sunrice
 * CMS), so a store set up there needs no second copy. Numbers,
 * placeholders and links follow the CMS's rules (Sunrice\Cms\Site\WhatsApp):
 * "0812…" is "62812…", and a placeholder without a value is left out with
 * what it leaves behind (a line of only empty placeholders, empty brackets,
 * a dangling dash).
 */
class WhatsApp
{
    /** The placeholders of a message about a product (productValues()). */
    public const PRODUCT_PLACEHOLDERS = ['product', 'variant', 'options', 'price', 'sku', 'quantity', 'url'];

    public function __construct(protected StoreSettings $settings) {}

    /** @return array<int, string> numbers in international form, digits only (6281234567890): the store's, else the site's */
    public function numbers(): array
    {
        $own = $this->storeNumbers();
        if ($own !== []) {
            return $own;
        }
        $site = app(SiteWhatsApp::class)->number();

        return $site !== null ? [$site] : [];
    }

    /** @return array<int, string> the store's own numbers only (Settings → Store → General → WhatsApp) */
    public function storeNumbers(): array
    {
        return array_values(array_filter(array_map(
            fn ($n) => self::normalize((string) (is_array($n) ? ($n['number'] ?? '') : $n)),
            (array) $this->settings->get('general.whatsapp.numbers', []),
        )));
    }

    /** Whether there is a number to chat with (the store's or the site's). */
    public function available(): bool
    {
        return $this->numbers() !== [];
    }

    /** The number to use now. */
    public function next(): ?string
    {
        $numbers = $this->numbers();
        if ($numbers === []) {
            return null;
        }
        if (count($numbers) === 1) {
            return $numbers[0];
        }
        if ($this->settings->get('general.whatsapp.rotation') === 'round_robin') {
            $turn = (int) Cache::increment('commerce:whatsapp-turn');

            return $numbers[($turn - 1) % count($numbers)];
        }

        return $numbers[random_int(0, count($numbers) - 1)];
    }

    /**
     * The message from the store's template for this language (or the default text), placeholders filled.
     *
     * @param  'product_message'|'order_message'  $template
     * @param  array<string, string|int|null>  $values  placeholder => value
     */
    public function message(string $template, array $values, ?string $locale = null): string
    {
        $locale ??= app()->getLocale();
        $text = (string) ($this->settings->get("general.whatsapp.{$template}.{$locale}") ?: __('commerce::storefront.whatsapp.'.$template, [], $locale));

        return SiteWhatsApp::fill($text, $values);
    }

    /**
     * A product message's placeholders, for the product as this visitor
     * sees it: {product} (its title), {variant} (the chosen variant's
     * title), {options} ("Finish: Charcoal, Size: L"), {price} (the
     * variant's price, or the product's one price; empty while prices are
     * hidden from this visitor or the variants' prices differ and none is
     * chosen), {sku}, {quantity} (when given: the product page's
     * quantity field) and {url} (the product page, with
     * ?variant= on a product with options).
     *
     * @return array<string, string|int>
     */
    public function productValues(ProductView $product, ?int $variantId = null, ?int $quantity = null): array
    {
        $variable = $product->isVariable();
        $chosen = $variantId !== null;
        $variantId ??= $product->defaultVariant()?->id;
        $row = $variantId === null ? null : collect($product->variants)->first(fn (array $row): bool => ($row['id'] ?? null) === $variantId);
        if ($chosen && $row === null) {
            $variantId = $product->defaultVariant()?->id;
            $row = collect($product->variants)->first(fn (array $row): bool => ($row['id'] ?? null) === $variantId);
        }
        $price = '';
        if (! $product->price['hidden']) {
            $price = is_string($row['price_formatted'] ?? null) && (! $product->price['isRange'] || $chosen) ? $row['price_formatted']
                : ($product->price['isRange'] ? '' : $product->price['formatted']);
        }
        $url = ($path = $product->url()) !== null ? url($path) : '';
        if ($url !== '' && $variable && $row !== null && $chosen) {
            $url .= '?variant='.$row['id'];
        }

        return [
            'product' => $product->title(),
            'variant' => $variable && $row !== null && $chosen ? (string) ($row['title'] ?? '') : '',
            'options' => $variable && $row !== null && $chosen ? $this->optionsText($product, (array) ($row['options'] ?? [])) : '',
            'price' => $price,
            'sku' => $row !== null && (! $variable || $chosen) ? (string) ($row['sku'] ?? '') : '',
            'quantity' => $quantity !== null ? max(1, $quantity) : '',
            'url' => $url,
        ];
    }

    /** @param  array<array-key, mixed>  $chosen  option uid => value uid */
    protected function optionsText(ProductView $product, array $chosen): string
    {
        $parts = [];
        foreach ($product->options as $option) {
            $picked = $chosen[(string) ($option['id'] ?? '')] ?? null;
            foreach ((array) ($option['values'] ?? []) as $value) {
                if (is_array($value) && ($value['id'] ?? null) === $picked && (string) ($value['label'] ?? '') !== '') {
                    $parts[] = $option['name'].': '.$value['label'];
                }
            }
        }

        return implode(', ', $parts);
    }

    public function url(string $number, string $text): string
    {
        return SiteWhatsApp::link($number, $text);
    }

    /** "0812-3456 7890" → "6281234567890"; "+65 9123 4567" → "6591234567"; '' when it can't be a number. */
    public static function normalize(string $number): string
    {
        return SiteWhatsApp::normalize($number) ?? '';
    }
}
