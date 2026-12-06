<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Health\Checks;

use Sunrice\Commerce\Health\HealthCheck;
use Sunrice\Commerce\Health\HealthResult;
use Sunrice\Commerce\Storefront\ThemeAssets;

/**
 * Whether store pages get their theme: commerce.css and commerce.js in
 * the folder partials.assets links (public/commerce-theme, else
 * public/vendor/commerce/theme). Without them every store page renders
 * unstyled and nothing on it works (cart, gallery, filters), with no
 * error anywhere else.
 */
class StorefrontAssetsCheck implements HealthCheck
{
    public function key(): string
    {
        return 'storefront_assets';
    }

    public function label(): string
    {
        return 'Storefront theme';
    }

    public function run(): HealthResult
    {
        $missing = ThemeAssets::missing();
        if ($missing !== []) {
            return HealthResult::error(__('Store pages are missing their theme (:files): they render unstyled, and the cart, gallery and filters don\'t work.', ['files' => implode(', ', $missing)]),
                __('Run `php artisan commerce:publish-assets` (or `php artisan sunrice:assets`) in the deploy.'));
        }
        if (ThemeAssets::served() === ThemeAssets::DIRECTORY && ($outdated = ThemeAssets::outdated()) !== []) {
            return HealthResult::warning(__('The published storefront theme is older than the installed Commerce (:files).', ['files' => implode(', ', $outdated)]),
                __('Run `php artisan commerce:publish-assets` (or `php artisan sunrice:assets`) after upgrading.'));
        }

        return HealthResult::ok(__('Store pages link commerce.css and commerce.js from public/:path.', ['path' => ThemeAssets::served()]));
    }
}
