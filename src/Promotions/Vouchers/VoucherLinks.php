<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\Vouchers;

use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Sunrice\Commerce\Cart\Actions\ApplyVoucher;
use Sunrice\Commerce\Cart\CartException;
use Sunrice\Commerce\Cart\CartManager;
use Symfony\Component\HttpFoundation\Cookie;

/**
 * Codes from links (?voucher=CODE in an email, a WhatsApp message, an ad): the code is applied to the
 * bag at once when it has items, or kept in the session until something is added (and tried again
 * after each cart change while it doesn't apply yet, e.g. below its minimum spend). The shopper is told
 * what happened in a notice that commerce.js shows as a toast on the next page (the `commerce_notice`
 * cookie, read in the browser, so it works on pages from the full-page cache too).
 */
class VoucherLinks
{
    public const PARAM = 'voucher';

    public const SESSION_KEY = 'commerce.pending_voucher';

    public const COOKIE = 'commerce_notice';

    /** Refusals that a cart change can't fix: the code is dropped. */
    public const FINAL = ['voucher_invalid', 'voucher_inactive', 'voucher_expired', 'voucher_usage_limit', 'voucher_customer_limit',
        'voucher_audience', 'voucher_first_order', 'voucher_code_used'];

    public function __construct(protected CartManager $carts, protected ApplyVoucher $apply) {}

    public static function enabled(): bool
    {
        return config('commerce.storefront.voucher_links', true) !== false && commerce_feature('vouchers') && commerce_feature('cart');
    }

    /** The code a request's link carries (letters, digits, - and _), or null. */
    public static function code(Request $request): ?string
    {
        $code = $request->query(self::PARAM);
        if (! is_string($code)) {
            return null;
        }
        $code = Str::upper(trim($code));

        return $code !== '' && strlen($code) <= 64 && preg_match('/^[A-Z0-9_-]+$/', $code) === 1 ? $code : null;
    }

    /**
     * Apply or keep the link's code; returns the notice for the shopper and its tone.
     *
     * @return array{message: string, error: bool}
     */
    public function handle(string $code, Request $request): array
    {
        $cart = $this->carts->current();
        if ($cart === null || $cart->items()->doesntExist()) {
            if (! $this->exists($code)) {
                return ['message' => __('commerce::storefront.voucher_link.invalid', ['code' => $code, 'reason' => __('commerce::validation.voucher.not_found', ['code' => $code])]), 'error' => true];
            }
            $request->session()->put(self::SESSION_KEY, $code);

            return ['message' => __('commerce::storefront.voucher_link.saved', ['code' => $code]), 'error' => false];
        }
        if (in_array($code, (array) $cart->vouchers, true)) {
            $request->session()->forget(self::SESSION_KEY);

            return ['message' => __('commerce::storefront.voucher_link.applied', ['code' => $code]), 'error' => false];
        }
        try {
            $this->apply->handle($code);
            $request->session()->forget(self::SESSION_KEY);

            return ['message' => __('commerce::storefront.voucher_link.applied', ['code' => $code]), 'error' => false];
        } catch (CartException $e) {
            if (in_array($e->reason, self::FINAL, true)) {
                $request->session()->forget(self::SESSION_KEY);

                return ['message' => __('commerce::storefront.voucher_link.invalid', ['code' => $code, 'reason' => $e->getMessage()]), 'error' => true];
            }
            $request->session()->put(self::SESSION_KEY, $code);

            return ['message' => __('commerce::storefront.voucher_link.pending', ['code' => $code, 'reason' => $e->getMessage()]), 'error' => false];
        }
    }

    /**
     * After a cart change: the kept code applies once it can. Returns the code when it was applied now.
     */
    public function applyPending(): ?string
    {
        $request = request();
        if (! self::enabled() || ! $request->hasSession() || ! is_string($code = $request->session()->get(self::SESSION_KEY))) {
            return null;
        }
        $cart = $this->carts->current();
        if ($cart === null || in_array($code, (array) $cart->vouchers, true)) {
            $request->session()->forget(self::SESSION_KEY);

            return null;
        }
        try {
            $this->apply->handle($code);
        } catch (CartException $e) {
            if (in_array($e->reason, self::FINAL, true)) {
                $request->session()->forget(self::SESSION_KEY);
            }

            return null;
        }
        $request->session()->forget(self::SESSION_KEY);

        return $code;
    }

    /** The notice cookie commerce.js shows (and deletes) on the next page. */
    public static function notice(string $message, bool $error = false): Cookie
    {
        return Cookie::create(self::COOKIE, rawurlencode((string) json_encode(['message' => $message, 'error' => $error])),
            // Raw: the value is URL-encoded once here (commerce.js decodes it once); a non-raw cookie would encode it again.
            time() + 120, '/', null, request()->isSecure(), false, true, Cookie::SAMESITE_LAX);
    }

    protected function exists(string $code): bool
    {
        return Voucher::query()->where('automatic', false)->where('code', $code)->where('unique_codes', false)->where('active', true)->exists()
            || VoucherCode::query()->where('code', $code)->whereNull('order_id')->whereNull('disabled_at')->exists();
    }
}
