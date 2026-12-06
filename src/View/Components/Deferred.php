<?php

declare(strict_types=1);

namespace Sunrice\Commerce\View\Components;

use Illuminate\Contracts\View\View;
use Illuminate\View\Component;
use Sunrice\Commerce\Http\Middleware\DeferredSections;
use Sunrice\Commerce\Storefront\Patterns;

/**
 * <x-commerce::deferred name="related">…</x-commerce::deferred>: a part of a
 * page far below the fold (reviews, related products) that is left out of the
 * page's first HTML and loaded when the visitor scrolls near it, so the
 * document stays inside the first network round trip (docs/performance.md).
 *
 * The page sends an empty placeholder (`data-commerce-deferred`, the
 * section's name, and `data-commerce-deferred-url`, the page's own address
 * with `?deferred=1`). commerce.js fetches that address once, when a
 * placeholder comes within ~1000px of the screen (or at once when the
 * address's #hash names one), and swaps each placeholder for its part.
 * There, the page renders every deferred part between
 * `<!--commerce:deferred:NAME-->` marks and Http\Middleware\DeferredSections
 * answers with only those. The whole-page cache keeps that answer apart
 * (`deferred` joins its query parameters).
 *
 * Rendered in place when the deferred-sections pattern is off (or
 * `data-commerce-disable="deferred-sections"` is set on the component),
 * when the slot is empty (no placeholder at all), and when the visitor just
 * sent a form (the session holds its errors and messages, which the later
 * request would lose). Never use it for what search engines must read in the
 * first HTML: titles, descriptions, specifications and prices stay in place.
 */
class Deferred extends Component
{
    public function __construct(public string $name, public ?string $id = null) {}

    public function render(): View
    {
        return view('commerce::components.deferred', [
            'fragment' => request()->query(DeferredSections::PARAM) === DeferredSections::VALUE,
            'start' => DeferredSections::start($this->name),
            'end' => DeferredSections::END,
            'url' => DeferredSections::url(request()),
        ]);
    }

    /** Whether this request leaves deferred parts out (see the class). */
    public static function defers(mixed $disabled = null): bool
    {
        if (! Patterns::enabled('deferred-sections') || (is_string($disabled) && in_array('deferred-sections', preg_split('/\s+/', $disabled) ?: [], true))) {
            return false;
        }
        $request = request();
        if (! $request->isMethodSafe()) {
            return false;
        }
        // Just back from a form (a review): its errors, old input and messages are this request's alone.
        if ($request->hasSession()) {
            $session = $request->session();
            if ($session->has('errors') || (array) $session->get('_flash.old', []) !== []) {
                return false;
            }
        }

        return true;
    }
}
