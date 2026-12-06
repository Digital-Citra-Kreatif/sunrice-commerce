<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Routing\Controller;
use Sunrice\Cms\Support\Locales;
use Sunrice\Commerce\Marketing\Consent;
use Sunrice\Commerce\Marketing\CustomerUnsubscribe;
use Sunrice\Commerce\Marketing\Tracker;

/**
 * Marketing email links (stateless, like webhooks: no session or CSRF;
 * the email's token is the secret): the open-tracking image, tracked
 * links and unsubscribing. They keep working when the module is off, so
 * links in emails already sent never break.
 */
class MarketingTrackingController extends Controller
{
    /** A transparent 1×1 GIF. */
    protected const PIXEL = 'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

    public function open(string $token, Tracker $tracker): Response
    {
        if (config('commerce.marketing.track', true)) {
            $tracker->open($token);
        }

        return response((string) base64_decode(self::PIXEL), 200, [
            'Content-Type' => 'image/gif',
            'Cache-Control' => 'no-store, no-cache, must-revalidate, max-age=0',
        ]);
    }

    public function click(string $token, string $link, Tracker $tracker): RedirectResponse
    {
        $url = $tracker->click($token, $link);

        return redirect()->away($url ?? url('/'));
    }

    public function unsubscribeForm(string $token, Tracker $tracker): Response
    {
        $send = $tracker->find($token);
        $this->locale($send?->locale);

        return response()->view('commerce::marketing.unsubscribe', ['send' => $send, 'done' => false, 'token' => $token])
            ->header('X-Robots-Tag', 'noindex, nofollow');
    }

    /** The form's button, and mail clients' one-click unsubscribe (RFC 8058). */
    public function unsubscribe(Request $request, string $token, Tracker $tracker): Response
    {
        $send = $tracker->unsubscribe($token);
        $this->locale($send?->locale);

        return response()->view('commerce::marketing.unsubscribe', ['send' => $send, 'done' => $send !== null, 'token' => $token], $send === null ? 404 : 200)
            ->header('X-Robots-Tag', 'noindex, nofollow');
    }

    /** The unsubscribe page of a promotional store email (points expiring soon): asks to confirm. */
    public function customerForm(int $customer, string $token): Response
    {
        $found = CustomerUnsubscribe::find($customer, $token);
        $this->locale($found?->locale);

        return response()->view('commerce::marketing.unsubscribe', ['send' => $found, 'done' => false, 'token' => $token, 'action' => $found === null ? null : CustomerUnsubscribe::url($found)], $found === null ? 404 : 200)
            ->header('X-Robots-Tag', 'noindex, nofollow');
    }

    /** Its button, and mail clients' one-click unsubscribe: the marketing consent is withdrawn. */
    public function customerUnsubscribe(int $customer, string $token): Response
    {
        $found = CustomerUnsubscribe::find($customer, $token);
        if ($found !== null) {
            Consent::withdraw($found, (string) $found->email);
        }
        $this->locale($found?->locale);

        return response()->view('commerce::marketing.unsubscribe', ['send' => $found, 'done' => $found !== null, 'token' => $token], $found === null ? 404 : 200)
            ->header('X-Robots-Tag', 'noindex, nofollow');
    }

    protected function locale(?string $locale): void
    {
        app()->setLocale(in_array($locale, Locales::all(), true) ? (string) $locale : Locales::default());
    }
}
