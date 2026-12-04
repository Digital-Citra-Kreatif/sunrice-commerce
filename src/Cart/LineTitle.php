<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Cart;

use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Cms\Support\Locales;
use Sunrice\Commerce\Catalog\Models\Variant;

/** A cart line's name for messages: the product in the page's language, and the variant when it has one ("Kaos Kopi (M)"). */
final class LineTitle
{
    public static function of(Variant $variant): string
    {
        $title = (string) EntryTranslation::query()->where('entry_id', $variant->product->entry_id)
            ->whereIn('locale', [app()->getLocale(), Locales::default()])->orderByRaw('locale = ? desc', [app()->getLocale()])->value('title');

        return $variant->title !== '' ? "{$title} ({$variant->title})" : $title;
    }
}
