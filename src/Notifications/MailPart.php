<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Notifications;

use Illuminate\View\FileViewFinder;

/**
 * Which part of a Markdown email a view is rendering (0.6.108). Laravel renders the same view twice:
 * once for HTML (the `mail` components from html/) and once for the plain-text part (from text/,
 * whose layout strips tags). A part that lays out HTML of its own, like the order summary's items
 * table, writes plain lines for the text part instead.
 */
final class MailPart
{
    public static function isText(): bool
    {
        $finder = app('view')->getFinder();
        $paths = $finder instanceof FileViewFinder ? ($finder->getHints()['mail'] ?? []) : [];
        $first = $paths === [] ? '' : (string) reset($paths);

        return str_ends_with(rtrim(str_replace('\\', '/', $first), '/'), '/text');
    }
}
