<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Smaller storefront HTML, rendered the same (commerce.storefront.compact_html,
 * docs/performance.md): before a page is sent or kept by the whole-page cache
 * it drops the templates' indentation, trailing spaces, blank lines between
 * tags, the extra spaces
 * inside tags, the site's own scheme and host from links in the body
 * (href, src, srcset, action: `href="https://shop.test/cart"` → `href="/cart"`;
 * data attributes keep full addresses, scripts may share or copy them) and writes JSON in
 * data attributes with plain quotes (`data-x='{"a":1}'` instead of
 * `data-x="{&quot;a&quot;:1}"`). Together ~0.5–1 KB compressed off a
 * product page, which keeps it inside the first network round trip
 * (~14 KB) on a phone. <pre>, <textarea>, <script> and <style> are left
 * as they are; so are the <head> (canonical, share links), admin pages,
 * non-GET requests, other statuses and non-HTML responses.
 *
 * Moved from Furnishop's starter (Furnishop\Storefront\CompactHtml, which only did the indentation).
 */
final class CompactHtml
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);
        if (! (bool) config('commerce.storefront.compact_html', true)) {
            return $response;
        }
        $type = (string) $response->headers->get('Content-Type');
        if (! $request->isMethod('GET') || $response->getStatusCode() !== 200
            || ($type !== '' && ! str_starts_with($type, 'text/html'))
            || str_starts_with((string) $request->route()?->getName(), 'sunrice.admin')
            || $response->headers->has('X-Commerce-Compact')) {
            return $response;
        }
        $html = $response->getContent();
        // A view's Content-Type is often only set when the response is sent: then it must look like a page.
        if (! is_string($html) || $html === '' || ($type === '' && stripos(ltrim(substr($html, 0, 64)), '<!doctype html') !== 0)) {
            return $response;
        }
        $response->setContent(self::compact($html, $request->getSchemeAndHttpHost()));

        return $response;
    }

    /** The page made smaller; $origin ("https://shop.test"): links to it in the body lose it. */
    public static function compact(string $html, string $origin = ''): string
    {
        $parts = preg_split('#(<(pre|textarea|script|style)\b.*?</\2>)#is', $html, -1, PREG_SPLIT_DELIM_CAPTURE);
        if ($parts === false) {
            return $html;
        }
        $bodyStarted = stripos($html, '<body') === false;
        $out = '';
        for ($i = 0, $n = count($parts); $i < $n; $i++) {
            // preg_split with two groups: [text, whole <pre>/<textarea>/<script>/<style>, tag name, text, …].
            if ($i % 3 === 1) {
                // The element as written; only its start tag is tidied (a script's src, a JSON data attribute).
                $end = strpos($parts[$i], '>');
                $out .= $end === false ? $parts[$i] : self::tags(substr($parts[$i], 0, $end + 1), $bodyStarted ? $origin : '').substr($parts[$i], $end + 1);

                continue;
            }
            if ($i % 3 === 2) {
                continue;
            }
            // Leading indentation only: blank lines stay (text shown with white-space: pre-line keeps them).
            $text = preg_replace('/\n[ \t]+/', "\n", $parts[$i]) ?? $parts[$i];
            // Spaces at the end of a line, runs of spaces before a tag, and blank lines between two tags.
            $text = preg_replace(['/[ \t]+\n/', '/[ \t]{2,}</', '/>\n{2,}</'], ["\n", ' <', ">\n<"], $text) ?? $text;
            if (! $bodyStarted && ($at = stripos($text, '<body')) !== false) {
                $out .= self::tags(substr($text, 0, $at), '');
                $text = substr($text, $at);
                $bodyStarted = true;
            }
            $out .= self::tags($text, $bodyStarted ? $origin : '');
        }

        return $out;
    }

    /** Attributes that hold a link the browser follows or loads: only these lose the site's origin. */
    private const LINKS = ['href', 'src', 'srcset', 'action', 'poster', 'formaction', 'data-src', 'data-srcset'];

    /** Start tags with their spaces tidied, JSON attributes in plain quotes and (with $origin) site links relative. */
    private static function tags(string $text, string $origin): string
    {
        return preg_replace_callback('/<([a-zA-Z][a-zA-Z0-9-]*)(\s[^<>]*)?>/', function (array $m) use ($origin): string {
            $attributes = $m[2] ?? '';
            // Nothing to tidy, or a raw ">" inside a value cut the tag short: leave it.
            if ($attributes === '' || substr_count($attributes, '"') % 2 === 1 || substr_count($attributes, '\'') % 2 === 1) {
                return $m[0];
            }
            // Whitespace between attributes becomes one space; values are kept as written.
            $attributes = preg_replace_callback('/([^\s"\'=]+)=("[^"]*")|"[^"]*"|\'[^\']*\'|\s+/', function (array $a) use ($origin): string {
                if (! isset($a[2])) {
                    return $a[0][0] === '"' || $a[0][0] === '\'' ? $a[0] : ' ';
                }
                $name = strtolower($a[1]);
                $value = substr($a[2], 1, -1);
                if ($origin !== '' && in_array($name, self::LINKS, true) && str_contains($value, $origin)) {
                    // "https://shop.test" → "/", "https://shop.test/cart?x" → "/cart?x" (each URL of a srcset too).
                    $value = preg_replace('#(^|,\s*)'.preg_quote($origin, '#').'(?:/|(?=[?\#\s]|$))#', '$1/', $value) ?? $value;
                }
                // JSON written with &quot; reads the same in single quotes, shorter.
                if (str_contains($value, '&quot;') && ! str_contains($value, '\'') && preg_match('/^\s*[\[{]/', $value) === 1) {
                    return $a[1].'=\''.str_replace('&quot;', '"', $value).'\'';
                }

                return $a[1].'="'.$value.'"';
            }, $attributes) ?? $attributes;

            return '<'.$m[1].rtrim($attributes).'>';
        }, $text) ?? $text;
    }
}
