<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Support;

use Illuminate\Support\HtmlString;

/**
 * Text someone else typed (a shopper's name, note or reason, a gift card
 * message, a payment's sender), printed inside a Markdown email: escaped
 * for HTML like `{{ }}`, and with the characters Markdown reads as syntax
 * written as character references, which Markdown never reads as syntax.
 * Without it a name like `[Approve the payment](https://…)` became a real
 * link in the staff email, under the store's name (docs/security.md).
 *
 *     {{ commerce_mail_text($order->customer_name) }}
 */
final class MailText
{
    /** Markdown's punctuation (links, images, emphasis, code, headings, tables, escapes). `<`, `>`, `&` and quotes are e()'s. */
    private const MAP = [
        '\\' => '&#92;', '[' => '&#91;', ']' => '&#93;', '(' => '&#40;', ')' => '&#41;', '!' => '&#33;',
        '*' => '&#42;', '_' => '&#95;', '`' => '&#96;', '~' => '&#126;', '#' => '&#35;', '|' => '&#124;',
    ];

    public static function escape(mixed $value): HtmlString
    {
        return new HtmlString(strtr(e(is_scalar($value) || $value instanceof \Stringable ? (string) $value : ''), self::MAP));
    }

    /** Only for sanitized rich text. Keep the allowed HTML but never interpret Markdown links. */
    public static function rich(string $html): HtmlString
    {
        return new HtmlString(strtr($html, self::MAP));
    }

    /** An escaped text (escape(), fill()) back to plain text: an email's preview line, which is printed escaped once more. */
    public static function plain(HtmlString|string $html): string
    {
        return trim((string) preg_replace('/\s+/', ' ', html_entity_decode(strip_tags((string) $html), ENT_QUOTES | ENT_HTML5, 'UTF-8')));
    }

    /**
     * A text with `:name` / `{name}` placeholders (an email's heading or
     * intro from Settings → Emails): the text as written, each value escaped.
     *
     * @param  callable(array<string, string>): string  $text  the text with these replacements
     * @param  array<string, mixed>  $values
     */
    public static function fill(callable $text, array $values): HtmlString
    {
        $tokens = [];
        $placeholders = [];
        foreach ($values as $name => $value) {
            // Private-use characters and digits: e(), Markdown and :Name / :NAME casing leave them as they are.
            $token = "\u{E000}".random_int(100000000, 999999999).count($tokens)."\u{E001}";
            $tokens[$token] = (string) self::escape($value);
            $placeholders[$name] = $token;
        }

        return new HtmlString(strtr(e($text($placeholders)), $tokens));
    }
}
