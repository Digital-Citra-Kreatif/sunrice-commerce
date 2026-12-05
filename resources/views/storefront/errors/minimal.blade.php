{{--
    The self-contained error page: 500, 503 and the fallback when a page in
    the layout fails. Plain HTML with its own small inline style and no
    layout, assets, database, session or view composers: everything comes
    from $error (Storefront\ErrorPages::data(), store details from the
    cache). A theme overrides it with resources/views/commerce/errors/minimal.blade.php.
--}}
@php($status = (int) $error['status'])
@php($store = $error['store'])
@php($nonce = \Sunrice\Commerce\Storefront\ErrorPages::nonce())
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex">
    @if ($status === 503)
        <meta http-equiv="refresh" content="{{ max(15, min(300, (int) ($error['retry_after'] ?? $retryAfter ?? 60))) }}">
    @endif
    <title>{{ $error['title'] }} | {{ $store['name'] }}</title>
    <style @if ($nonce !== '') nonce="{{ $nonce }}" @endif>
        *,*::before,*::after{box-sizing:border-box}
        html{-webkit-text-size-adjust:100%}
        body{margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:32px 20px;background:#fafaf9;color:#1b1b1b;font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif}
        .commerce-error{width:100%;max-width:520px;text-align:center;animation:commerce-error-in .4s ease-out both}
        .commerce-error__brand{display:inline-block;margin-bottom:40px;color:inherit;font-weight:700;font-size:20px;letter-spacing:-.01em;text-decoration:none}
        .commerce-error__code{margin:0 0 8px;color:#6b6b6b;font-size:13px;font-weight:600;letter-spacing:.08em;text-transform:uppercase}
        .commerce-error__title{margin:0;font-size:clamp(28px,6vw,40px);font-weight:600;line-height:1.15;letter-spacing:-.02em;text-wrap:balance}
        .commerce-error__text{margin:14px auto 0;max-width:42ch;color:#555}
        .commerce-error__actions{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:28px}
        .commerce-error__button{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:10px 22px;border:1px solid #1b1b1b;border-radius:999px;background:#1b1b1b;color:#fff;font-weight:600;font-size:15px;text-decoration:none}
        .commerce-error__button--secondary{background:transparent;color:#1b1b1b}
        .commerce-error__contact{margin-top:36px;padding-top:24px;border-top:1px solid #e6e6e3;color:#555;font-size:14px}
        .commerce-error__contact p{margin:0 0 10px}
        .commerce-error__contact ul{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 20px;margin:0;padding:0;list-style:none}
        .commerce-error__contact a{color:#1b1b1b;font-weight:600;text-underline-offset:3px}
        .commerce-error__hint{margin-top:20px;color:#6b6b6b;font-size:13px}
        a:focus-visible{outline:2px solid #1b1b1b;outline-offset:3px}
        @keyframes commerce-error-in{from{opacity:0;transform:translateY(6px)}}
        @media (prefers-reduced-motion:reduce){.commerce-error{animation:none}}
    </style>
</head>
<body>
    <main class="commerce-error commerce-error--{{ $status }}" data-commerce-error="{{ $status }}">
        <a class="commerce-error__brand" href="{{ $error['home_url'] }}">{{ $store['name'] }}</a>
        <p class="commerce-error__code">{{ __('commerce::storefront.errors.code', ['status' => $status]) }}</p>
        <h1 class="commerce-error__title">{{ $error['title'] }}</h1>
        <p class="commerce-error__text">{{ $error['message'] }}</p>
        @if ($status !== 503)
            <div class="commerce-error__actions">
                <a class="commerce-error__button" href="{{ $error['home_url'] }}">{{ __('commerce::storefront.errors.home') }}</a>
            </div>
        @endif
        @if ($store['email'] !== null || $store['phone'] !== null || $store['whatsapp'] !== null)
            <div class="commerce-error__contact">
                <p>{{ __('commerce::storefront.errors.contact') }}</p>
                <ul>
                    @if ($store['whatsapp'] !== null)
                        <li><a href="{{ $store['whatsapp'] }}" rel="noopener">{{ __('commerce::storefront.errors.whatsapp') }}</a></li>
                    @endif
                    @if ($store['phone'] !== null)
                        <li><a href="tel:{{ preg_replace('/[^0-9+]/', '', $store['phone']) }}">{{ $store['phone'] }}</a></li>
                    @endif
                    @if ($store['email'] !== null)
                        <li><a href="mailto:{{ $store['email'] }}">{{ $store['email'] }}</a></li>
                    @endif
                </ul>
            </div>
        @endif
        @if ($status === 503)
            <p class="commerce-error__hint">{{ __('commerce::storefront.errors.refresh_hint') }}</p>
        @endif
    </main>
</body>
</html>
