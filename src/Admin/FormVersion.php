<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Admin;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Validation\ValidationException;

/**
 * Two people saving the same record: an edit page gets the version of the
 * values it shows (of()) and sends it back with the save as `version`;
 * guard() refuses the save when those values were changed in the meantime.
 *
 * The version is made from the form's own values, so a change the form
 * doesn't show (an order's status, a voucher's uses) never refuses a save.
 * A save without a version is not checked: the API, the MCP tools, imports
 * and other callers work as before.
 */
final class FormVersion
{
    /** @param  array<array-key, mixed>  $values  the form's values, as the page gets them */
    public static function of(array $values): string
    {
        return hash('sha256', (string) json_encode(self::plain($values), JSON_THROW_ON_ERROR | JSON_INVALID_UTF8_SUBSTITUTE | JSON_PRESERVE_ZERO_FRACTION));
    }

    /**
     * Run $save, unless the record's values are no longer the ones the page had.
     *
     * @template T
     *
     * @param  string  $record  names what is saved ("voucher:12"; "settings": the store settings are one record): its saves wait for each other
     * @param  Closure(): array<array-key, mixed>  $current  the form's values, read again from the database
     * @param  Closure(): T  $save
     * @return T
     *
     * @throws ValidationException under `version`
     */
    public static function guard(Request $request, string $record, Closure $current, Closure $save): mixed
    {
        $version = $request->input('version');
        if (! is_string($version) || $version === '') {
            return $save();
        }

        return Cache::lock("commerce:form:{$record}", 30)->block(10, function () use ($version, $current, $save): mixed {
            if (! hash_equals(self::of($current()), $version)) {
                throw ValidationException::withMessages(['version' => __('Someone else, or you in another tab, saved this after you opened it. What you typed is still here.')]);
            }

            return $save();
        });
    }

    /**
     * The values without what may differ while nothing was changed: the order
     * of keys and of plain lists (roles, countries), and the name shown for
     * something picked by its id (a product renamed since).
     */
    private static function plain(mixed $value): mixed
    {
        if (! is_array($value)) {
            return $value;
        }
        if (isset($value['id'])) {
            unset($value['label']);
        }
        $value = array_map(self::plain(...), $value);
        if (! array_is_list($value)) {
            ksort($value);
        } elseif (array_filter($value, is_array(...)) === []) {
            sort($value);
        }

        return $value;
    }
}
