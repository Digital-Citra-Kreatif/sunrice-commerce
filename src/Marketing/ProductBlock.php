<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Marketing;

use Sunrice\Admin\Media\Media;
use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\Models\Variant;

/**
 * Products in a marketing email ({cart_items}, {review_items},
 * {wishlist_items}): a photo, the name linked to the product page (on the
 * variant), details and the price, optionally an action link per product.
 * Email-safe markup (a table, inline styles, absolute https links), inserted
 * after the rest of the email is cleaned, so its styles survive.
 */
final class ProductBlock
{
    /**
     * @param  array<int, array{title: string, details?: string, url?: string|null, image?: string|null, price?: string, old_price?: string|null, action?: array{label: string, url: string}|null}>  $rows
     */
    public static function html(array $rows): string
    {
        if ($rows === []) {
            return '';
        }
        $out = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;margin:16px 0 20px;border-collapse:collapse;">';
        foreach ($rows as $row) {
            $url = (string) ($row['url'] ?? '');
            $link = fn (string $inner, string $style = '') => $url !== '' ? '<a href="'.e($url).'" style="text-decoration:none;'.$style.'">'.$inner.'</a>' : $inner;
            $cell = 'padding:12px 0;vertical-align:top;border-bottom:1px solid #e8e4df;';
            $out .= '<tr>';
            if (! empty($row['image'])) {
                $out .= '<td width="76" style="'.$cell.'width:76px;padding-right:14px;">'
                    .$link('<img src="'.e((string) $row['image']).'" width="76" height="76" alt="" style="display:block;width:76px;height:76px;object-fit:cover;border:0;border-radius:6px;background:#f2efeb;">')
                    .'</td>';
            }
            $out .= '<td style="'.$cell.'font-size:15px;line-height:1.45;">'.$link(e($row['title']), 'font-weight:600;');
            if (filled($row['details'] ?? null)) {
                $out .= '<br><span style="color:#6b6661;font-size:13px;">'.e((string) $row['details']).'</span>';
            }
            if (filled($row['price'] ?? null)) {
                $out .= '<br><span style="font-size:14px;font-weight:600;">'.e((string) $row['price']).'</span>';
                if (filled($row['old_price'] ?? null)) {
                    $out .= ' <del style="color:#8a847e;font-size:13px;font-weight:400;">'.e((string) $row['old_price']).'</del>';
                }
            }
            if (! empty($row['action'])) {
                $out .= '<br><a href="'.e($row['action']['url']).'" style="display:inline-block;margin-top:6px;font-size:13px;font-weight:600;text-decoration:underline;">'.e($row['action']['label']).'</a>';
            }
            $out .= '</td></tr>';
        }

        return $out.'</table>';
    }

    /** The product's page in the language (live translation), opened on the variant; absolute. */
    public static function url(Product $product, ?Variant $variant, string $locale): ?string
    {
        $page = self::page($product, $locale);
        $url = $page?->url();
        if ($url === null) {
            return null;
        }
        $url = str_starts_with($url, 'http') ? $url : url($url);

        return $variant !== null && $product->isVariable() && $variant->uid !== '' ? $url.'?variant='.rawurlencode($variant->uid) : $url;
    }

    /** The product's name in the language. */
    public static function title(Product $product, string $locale): string
    {
        return (string) (self::page($product, $locale)->title ?? '');
    }

    /** The variant's photo, else the product's first; absolute, or null. */
    public static function image(Product $product, ?Variant $variant, string $locale): ?string
    {
        $media = $variant?->image_asset_id !== null ? Media::query()->find($variant->image_asset_id) : null;
        if (! $media instanceof Media || ! $media->isImage()) {
            $page = self::page($product, $locale);
            $gallery = $page !== null ? (commerce_values($page)['gallery'] ?? []) : [];
            $media = collect(is_iterable($gallery) ? $gallery : [])->first(fn (mixed $m): bool => $m instanceof Media && $m->isImage());
        }
        if (! $media instanceof Media) {
            return null;
        }
        $url = (string) $media->url('thumb');

        return str_starts_with($url, 'http') ? $url : url($url);
    }

    /** @var array<string, EntryTranslation|null> */
    private static array $pages = [];

    private static function page(Product $product, string $locale): ?EntryTranslation
    {
        $key = $product->entry_id.':'.$locale;
        if (! array_key_exists($key, self::$pages) || count(self::$pages) > 200) {
            if (count(self::$pages) > 200) {
                self::$pages = [];
            }
            $entry = Entry::query()->with('translations')->find($product->entry_id);
            $live = $entry?->translations->filter(fn (EntryTranslation $t) => $t->isLive());
            self::$pages[$key] = $live?->firstWhere('locale', $locale) ?? $live?->first();
        }

        return self::$pages[$key];
    }

    /** Forget the cached product pages (tests, long-running workers between jobs). */
    public static function flush(): void
    {
        self::$pages = [];
    }
}
