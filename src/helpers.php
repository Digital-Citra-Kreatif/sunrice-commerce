<?php

declare(strict_types=1);

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Support\HtmlString;
use Illuminate\Support\ViewErrorBag;
use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Cms\Models\Term;
use Sunrice\Cms\Models\TermTranslation;
use Sunrice\Commerce\Catalog\ProductView;
use Sunrice\Commerce\Catalog\ProductViewFactory;
use Sunrice\Commerce\Customers\CurrentCustomer;
use Sunrice\Commerce\Customers\Models\Address;
use Sunrice\Commerce\Features\Features;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Storefront\Patterns;
use Sunrice\Commerce\Storefront\StorefrontRoutes;
use Sunrice\Commerce\Support\MailText;
use Sunrice\Commerce\Support\MoneyFormatter;
use Sunrice\Commerce\Support\StoreTime;

/*
 * Global helpers for templates. Each is wrapped in function_exists().
 */

if (! function_exists('commerce_time')) {
    /**
     * A moment as the store reads it (commerce.timezone), with the zone's name:
     * commerce_time($order->placed_at) → "6 Dec 2026, 19:41 WIB".
     */
    function commerce_time(DateTimeInterface|string|null $at, string $format = 'j M Y, H:i', bool $zone = true, ?string $locale = null): string
    {
        return StoreTime::format($at, $format, $zone, $locale);
    }
}

if (! function_exists('commerce_date')) {
    /** A moment's date in the store's zone: commerce_date($order->placed_at) → "6 December 2026". */
    function commerce_date(DateTimeInterface|string|null $at, string $format = 'j F Y', ?string $locale = null): string
    {
        return StoreTime::date($at, $format, $locale);
    }
}

if (! function_exists('commerce_money')) {
    /** An amount in minor units, formatted in the store currency: 150000 → "Rp150.000". */
    function commerce_money(int $amount, bool $withSymbol = true): string
    {
        return app(MoneyFormatter::class)->format($amount, $withSymbol);
    }
}

if (! function_exists('commerce_money_compact')) {
    /** A short amount for badges, in the current language: 100000 → "Rp100RB" (id), "Rp100K" (en). */
    function commerce_money_compact(int $amount, bool $withSymbol = true, bool $roundUp = false): string
    {
        return app(MoneyFormatter::class)->compact($amount, $withSymbol, $roundUp);
    }
}

if (! function_exists('commerce_feature')) {
    /** Whether a store module is active (Settings → Store → Features). */
    function commerce_feature(string $feature): bool
    {
        return app(Features::class)->active($feature);
    }
}

if (! function_exists('commerce_url')) {
    /**
     * A store page's URL in the current language: commerce_url('commerce.cart')
     * gives /cart, or /en/cart on English pages.
     *
     * @param  array<string, mixed>  $parameters
     */
    function commerce_url(string $name, array $parameters = [], ?string $locale = null): string
    {
        return StorefrontRoutes::url($name, $parameters, $locale);
    }
}

if (! function_exists('commerce_customer')) {
    /** The customer signed in to the site (the account package's guard), or null. */
    function commerce_customer(): ?Authenticatable
    {
        return CurrentCustomer::isGuestOnly() ? null : auth()->guard(CurrentCustomer::guard())->user();
    }
}

if (! function_exists('commerce_product')) {
    /** The product view of a product entry (price, stock, call-to-action, variants), or null: the `$entry` of a template, an Entry or its id. */
    function commerce_product(Entry|EntryTranslation|int $entry): ?ProductView
    {
        if (is_int($entry)) {
            $entry = Entry::query()->find($entry);
            if ($entry === null) {
                return null;
            }
        }

        return app(ProductViewFactory::class)->forEntry($entry);
    }
}

if (! function_exists('commerce_store_name')) {
    /** The store's name (Settings → Store → General), or the app's. */
    function commerce_store_name(): string
    {
        return (string) (app(StoreSettings::class)->get('general.name') ?: config('app.name'));
    }
}

if (! function_exists('commerce_mail_text')) {
    /**
     * Text someone typed (a shopper's name, note, reason, gift card message), safe inside a Markdown
     * email: `{{ commerce_mail_text($order->customer_name) }}` can't add links or formatting (Support\MailText).
     */
    function commerce_mail_text(mixed $value): HtmlString
    {
        return MailText::escape($value);
    }
}

if (! function_exists('commerce_values')) {
    /**
     * An entry's or term's fields as templates get them (the CMS's
     * values()), worked out once per request for each: `commerce_values($entry)['excerpt'] ?? null`.
     *
     * @return array<mixed>
     */
    function commerce_values(EntryTranslation|Term|TermTranslation $item): array
    {
        /** @var WeakMap<object, array<mixed>> $memo */
        static $memo = new WeakMap;

        if (! isset($memo[$item]) && $item instanceof Term) {
            // Its translation knows its term (and so its taxonomy): no queries to find them again.
            $memo[$item] = $item->translation()?->setRelation('term', $item)->values() ?? [];
        }

        return $memo[$item] ??= $item->values();
    }
}

if (! function_exists('commerce_body_classes')) {
    /**
     * The store's classes for the <body> of its own pages (cart, checkout,
     * account…): `page-commerce commerce-cart`. Layouts add them with
     * `@bodyClass(commerce_body_classes())`; elsewhere, none.
     *
     * @return list<string>
     */
    function commerce_body_classes(): array
    {
        $name = (string) request()->route()?->getName();
        if (! str_starts_with($name, 'commerce.') || str_starts_with($name, 'commerce.api.')) {
            return [];
        }

        return ['page-commerce', 'commerce-'.str_replace('.', '-', substr(preg_replace('/\.locale$/', '', $name) ?? $name, strlen('commerce.')))];
    }
}

if (! function_exists('commerce_field_error_id')) {
    /**
     * The id of a field's validation message (partials.field-error): `commerce-error-` and the
     * field name in dot notation with every other character a dash, so `shipping_address.name`
     * is `commerce-error-shipping_address-name`.
     */
    function commerce_field_error_id(string $name): string
    {
        return 'commerce-error-'.trim((string) preg_replace('/[^A-Za-z0-9_-]+/', '-', $name), '-');
    }
}

if (! function_exists('commerce_field_error_attributes')) {
    /**
     * The attributes that tie an input to its validation message: `aria-invalid="true"
     * aria-describedby="commerce-error-…"` when the field has an error, else nothing (or only
     * $describedBy, the ids the input is already described by). Print it in the input tag:
     * `<input name="email" {{ commerce_field_error_attributes('email') }}>`.
     *
     * @param  string|null  $id  the message's id when partials.field-error was given one
     */
    function commerce_field_error_attributes(string $name, ?string $describedBy = null, ?string $id = null): HtmlString
    {
        $errors = app('view')->shared('errors') ?? session('errors');
        $invalid = $errors instanceof ViewErrorBag && $errors->has($name);
        $ids = trim(($describedBy ?? '').($invalid ? ' '.($id ?? commerce_field_error_id($name)) : ''));

        return new HtmlString(trim(($invalid ? 'aria-invalid="true" ' : '').($ids !== '' ? 'aria-describedby="'.e($ids).'"' : '')));
    }
}

if (! function_exists('commerce_address_dialog_attributes')) {
    /**
     * The attributes that make an Add address (no $address) or Edit link on My Account → Addresses open the
     * address popup (account.address-dialog): data-commerce-address-open, the save URL, the title and, for
     * Edit, the address's values (JSON). The link's href stays the no-JavaScript page (?add=1 / ?edit=N).
     */
    function commerce_address_dialog_attributes(?Address $address = null): HtmlString
    {
        if (! Patterns::enabled('address-dialog')) {
            return new HtmlString('');
        }
        if ($address === null) {
            return new HtmlString('data-commerce-address-open data-action="'.e(commerce_url('commerce.account.addresses.store')).'" data-title="'.e(__('commerce::account.addresses.add')).'"');
        }
        $values = [
            ...$address->toAddress(),
            'label' => $address->label,
            'default_shipping' => (bool) $address->default_shipping,
            'default_billing' => (bool) $address->default_billing,
        ];

        return new HtmlString('data-commerce-address-open data-address-id="'.$address->id.'"'
            .' data-action="'.e(commerce_url('commerce.account.addresses.update', ['address' => $address->id])).'"'
            .' data-title="'.e(__('commerce::account.addresses.edit_title')).'"'
            .' data-address="'.e((string) json_encode($values, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR)).'"');
    }
}
