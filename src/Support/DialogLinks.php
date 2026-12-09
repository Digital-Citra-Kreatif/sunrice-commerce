<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Support;

/**
 * Legal text shown in a dialog (the checkout terms): links that navigate open in a new tab, so following one never
 * closes the dialog or loses the form behind it. Applied when rendering; the stored content is untouched.
 * mailto:, tel: and #anchor links stay as they are. Expects sanitized HTML.
 */
final class DialogLinks
{
    public static function newTab(string $html): string
    {
        if ($html === '' || stripos($html, '<a') === false) {
            return $html;
        }
        $hint = '<span class="commerce-visually-hidden"> ('.e(__('commerce::storefront.dialog.new_tab')).')</span>';

        return (string) preg_replace_callback('~<a\b([^>]*)>(.*?)</a>~is', function (array $m) use ($hint): string {
            if (! preg_match('~\bhref\s*=\s*(?:"([^"]*)"|\'([^\']*)\')~i', $m[1], $href)) {
                return $m[0];
            }
            $url = trim(html_entity_decode($href[1] !== '' ? $href[1] : ($href[2] ?? ''), ENT_QUOTES));
            if ($url === '' || str_starts_with($url, '#') || preg_match('~^(mailto|tel|sms|javascript):~i', $url)) {
                return $m[0];
            }
            $attrs = preg_replace('~\s(?:target|rel)\s*=\s*(?:"[^"]*"|\'[^\']*\'|[^\s>]+)~i', '', $m[1]);

            return '<a'.$attrs.' target="_blank" rel="noopener">'.$m[2].$hint.'</a>';
        }, $html);
    }
}
