<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Notifications;

use Sunrice\Account\Mail\MailFrame;
use Sunrice\Account\Mail\MailFrames;
use Sunrice\Admin\Mail\MailBrand;
use Sunrice\Admin\Media\Media;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Regions\Region;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Storefront\WhatsApp;
use Sunrice\Commerce\Support\StoreTime;
use Throwable;

/**
 * The store in the frame of every email (0.6.113, Sunrice Account's
 * `x-sunrice-mail::layout`): store emails, marketing emails and the account
 * emails (sign-in code, password reset, new account…) alike. From Settings →
 * Store → General: the name, the logo (a PNG or JPEG; an SVG can't show in
 * email), the brand color (top bar, buttons, links), the address and the
 * contacts (WhatsApp, phone, email) in the footer, with Shop and My account
 * links; dates in the store's time zone. Staff emails about a new account
 * link to its customer page.
 */
final class StoreMailFrame
{
    public static function register(MailFrames $frames): void
    {
        $frames->extend(fn (MailFrame $frame, string $lang): MailFrame => self::apply($frame, $lang));
        $frames->accountUrlUsing(function (int $userId): ?string {
            $customer = Customer::query()->where('user_id', $userId)->first();

            return $customer !== null ? route('sunrice.admin.commerce.customers.show', $customer) : null;
        });
    }

    public static function apply(MailFrame $frame, string $lang): MailFrame
    {
        $settings = app(StoreSettings::class);
        $name = commerce_store_name();
        $frame = $frame->with(name: $name, url: url('/'), timezone: StoreTime::zone());

        $logo = self::logo($name);
        if ($logo !== null) {
            $frame = $frame->with(logo: $logo->logo, logoWidth: $logo->width, logoHeight: $logo->height);
        } elseif ($frame->logo !== null && self::logoId() !== null) {
            // The store has a logo email can't show (an SVG): its name, not the site's other logo.
            $frame = $frame->withoutLogo();
        }

        $color = StoreEmail::brandColor();
        $links = $frame->links;
        if ($links !== []) {
            $links[0] = ['label' => (string) __('commerce::emails.frame.shop', [], $lang), 'url' => url('/')];
        }

        return $frame->with(
            color: $color ?? MailFrame::INK,
            lines: [self::address($lang), self::contacts($settings)],
            links: $links,
        );
    }

    /** The store address on one line: "Jl. Juanda 108, Dago, Kota Bandung 40135" (region names where known). */
    public static function address(string $lang): string
    {
        $address = (array) app(StoreSettings::class)->get('general.address', []);
        $region = (array) ($address['region'] ?? []);
        $city = null;
        $code = $region['city_code'] ?? null;
        if (is_string($code) && $code !== '') {
            try {
                $city = Region::query()->where('code', $code)->value('name');
            } catch (Throwable) {
                $city = null;
            }
        }
        $city = is_string($city) && $city !== '' ? $city : (is_string($region['city'] ?? null) ? $region['city'] : null);
        $parts = array_filter([
            trim((string) ($address['line1'] ?? '')),
            trim((string) ($address['line2'] ?? '')),
            trim(implode(' ', array_filter([$city, trim((string) ($address['postal_code'] ?? ''))]))),
        ], fn (string $part): bool => $part !== '');

        return implode(', ', $parts);
    }

    /** "WhatsApp +62 812… · +62 22 … · hello@…": the store's chat number, its phone when it's another number, its email. */
    public static function contacts(StoreSettings $settings): string
    {
        $phone = trim((string) (is_scalar($settings->get('general.phone')) ? $settings->get('general.phone') : ''));
        $email = trim((string) (is_scalar($settings->get('general.email')) ? $settings->get('general.email') : ''));
        $numbers = [];
        try {
            $numbers = app(WhatsApp::class)->numbers();
        } catch (Throwable) {
        }
        $parts = [];
        $whatsapp = $numbers !== [] ? WhatsApp::normalize((string) $numbers[0]) : '';
        $samePhone = $phone !== '' && $whatsapp !== '' && WhatsApp::normalize($phone) === $whatsapp;
        if ($whatsapp !== '') {
            $parts[] = 'WhatsApp '.($samePhone ? $phone : '+'.$whatsapp);
        }
        if ($phone !== '' && ! $samePhone) {
            $parts[] = $phone;
        }
        if ($email !== '') {
            $parts[] = $email;
        }

        return implode(' · ', $parts);
    }

    /**
     * The store's WhatsApp chat as emails link it (0.6.129, the help line): the number as the store writes it when it is
     * also its phone, else "+62…", and its wa.me link; null without a number.
     *
     * @return array{label: string, url: string}|null
     */
    public static function whatsapp(): ?array
    {
        try {
            $numbers = app(WhatsApp::class)->numbers();
        } catch (Throwable) {
            return null;
        }
        $number = $numbers !== [] ? (string) WhatsApp::normalize((string) $numbers[0]) : '';
        if ($number === '') {
            return null;
        }
        $settings = app(StoreSettings::class);
        $phone = trim((string) (is_scalar($settings->get('general.phone')) ? $settings->get('general.phone') : ''));

        return ['label' => $phone !== '' && WhatsApp::normalize($phone) === $number ? $phone : '+'.$number, 'url' => 'https://wa.me/'.$number];
    }

    /** The store logo as emails show it (fit in 240 × 48), or null without one or for an SVG. */
    public static function logo(string $name): ?MailBrand
    {
        $id = self::logoId();
        $asset = $id !== null ? Media::query()->find($id) : null;
        if ($asset === null) {
            return null;
        }
        $width = (int) $asset->getAttribute('width');
        $height = (int) $asset->getAttribute('height');
        $url = $asset->url();
        if ($width <= 0 || $height <= 0) {
            // Size unknown: shown 48px tall at its own proportions (not for an SVG).
            $path = strtolower((string) parse_url($url, PHP_URL_PATH));

            return str_ends_with($path, '.svg') || str_ends_with($path, '.svgz') ? null
                : new MailBrand($name, str_starts_with($url, 'http') ? $url : url($url), null, MailBrand::HEIGHT);
        }
        $brand = MailBrand::image($name, $url, $width, $height);

        return $brand->logo !== null ? $brand : null;
    }

    private static function logoId(): int|string|null
    {
        $logo = app(StoreSettings::class)->get('general.logo');
        $id = is_array($logo) ? ($logo[0] ?? null) : $logo;

        return is_int($id) || (is_string($id) && $id !== '') ? $id : null;
    }
}
