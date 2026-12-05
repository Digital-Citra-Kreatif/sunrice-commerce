<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Storefront;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use SensitiveParameter;
use Sunrice\Commerce\Cart\CartManager;
use Sunrice\Commerce\Cart\Models\CartItem;
use Sunrice\Commerce\Checkout\Actions\ResolveCheckoutSession;
use Sunrice\Commerce\Checkout\Actions\ResolveShippingAddress;
use Sunrice\Commerce\Checkout\CheckoutData;
use Sunrice\Commerce\Checkout\CheckoutMode;
use Sunrice\Commerce\Contracts\ReverseGeocoder;
use Sunrice\Commerce\Customers\CurrentCustomer;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Storefront\StorefrontRoutes;
use Throwable;

final class CheckoutLocationController
{
    public static function secureContext(Request $request): bool
    {
        return $request->secure() || (app()->environment('local', 'testing')
            && in_array($request->getHost(), ['localhost', '127.0.0.1', '[::1]'], true));
    }

    /** "Use my location" can be offered: a secure page, a geocoder, and a store that ships. */
    public static function available(Request $request): bool
    {
        return self::secureContext($request) && app(ReverseGeocoder::class)->available() && app(CheckoutMode::class)->shipping();
    }

    /** The lookup for My Account's address form, or null where checkout wouldn't offer it either. */
    public static function accountUrl(): ?string
    {
        return self::available(request()) ? StorefrontRoutes::url('commerce.account.addresses.location', absolute: false) : null;
    }

    public function __invoke(
        #[SensitiveParameter] Request $request,
        ReverseGeocoder $geocoder,
        ResolveShippingAddress $resolve,
    ): JsonResponse {
        if (! self::available($request)) {
            return $this->result('unavailable', 404);
        }
        $coordinates = $this->coordinates($request);
        if ($coordinates === null) {
            return $this->result('invalid', 422);
        }
        $cart = app(CartManager::class)->current();
        $data = CheckoutData::fromCart($cart);
        if ($cart === null || $data->isPickup() || $request->session()->has(ResolveCheckoutSession::SESSION_KEY)
            || app(ResolveCheckoutSession::class)->draft($cart) !== null || ! $cart->items()->with('variant.product')->get()->contains(
                fn (CartItem $item) => $item->quantity > 0 && ! $item->variant->trashed()
                    && $item->variant->product->removed_at === null && $item->variant->requiresShipping(),
            )) {
            return $this->result('unavailable', 404);
        }

        return $this->lookup($geocoder, $resolve, ...$coordinates);
    }

    /** My Account → Addresses: the same lookup for a signed-in customer's address form (no cart needed). */
    public function account(
        #[SensitiveParameter] Request $request,
        ReverseGeocoder $geocoder,
        ResolveShippingAddress $resolve,
    ): JsonResponse {
        if (! self::available($request) || app(CurrentCustomer::class)->get() === null) {
            return $this->result('unavailable', 404);
        }
        $coordinates = $this->coordinates($request);

        return $coordinates === null ? $this->result('invalid', 422) : $this->lookup($geocoder, $resolve, ...$coordinates);
    }

    /**
     * Only JSON coordinates; a fixed response on invalid input, with no flashed input.
     *
     * @return array{float, float, float}|null
     */
    private function coordinates(#[SensitiveParameter] Request $request): ?array
    {
        $latitude = $this->number($request->json('latitude'), -90, 90);
        $longitude = $this->number($request->json('longitude'), -180, 180);
        $accuracy = $this->number($request->json('accuracy'), 0, 100000);

        return ! $request->isJson() || $latitude === null || $longitude === null || $accuracy === null ? null : [$latitude, $longitude, $accuracy];
    }

    private function lookup(ReverseGeocoder $geocoder, ResolveShippingAddress $resolve,
        #[SensitiveParameter] float $latitude, #[SensitiveParameter] float $longitude, float $accuracy): JsonResponse
    {
        if ($accuracy > 100) {
            return $this->result('ambiguous', 200);
        }

        try {
            $candidates = $geocoder->reverse($latitude, $longitude, $accuracy);
        } catch (Throwable) {
            // Resolver exceptions may contain coordinates, URLs or provider response data.
            return $this->result('failed', 503);
        }

        if ($candidates === null) {
            return $this->result('failed', 503);
        }

        $withVillage = (bool) app(StoreSettings::class)->get('checkout.village_level', false);

        return response()->json($resolve->handle($candidates, $withVillage), 200, ['Cache-Control' => 'no-store']);
    }

    private function result(string $status, int $code): JsonResponse
    {
        return response()->json(['status' => $status], $code, ['Cache-Control' => 'no-store']);
    }

    private function number(#[SensitiveParameter] mixed $value, float $min, float $max): ?float
    {
        return (is_int($value) || is_float($value)) && is_finite($value) && $value >= $min && $value <= $max ? $value : null;
    }
}
