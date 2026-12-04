<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Support;

use Illuminate\Support\Facades\Lang;

/**
 * The storefront's field messages ("Enter your email address.", "Choose a province.") for
 * Validator::make()'s $messages, from commerce::validation.fields (by field, `*` matching any
 * prefix such as shipping_address) and commerce::validation.rules (any field).
 *
 * A message the app sets itself in validation.custom.<same field>.<rule> wins: it is left out here
 * so Laravel's own lookup uses it.
 */
final class ValidationMessages
{
    /** @return array<string, string> */
    public static function all(): array
    {
        $messages = [];
        foreach (self::lines('commerce::validation.fields') as $field => $rules) {
            foreach ((array) $rules as $rule => $message) {
                if (is_string($message) && ! Lang::has("validation.custom.{$field}.{$rule}")) {
                    $messages["{$field}.{$rule}"] = $message;
                }
            }
        }
        foreach (self::lines('commerce::validation.rules') as $rule => $message) {
            if (is_string($message)) {
                $messages[(string) $rule] = $message;
            }
        }

        return $messages;
    }

    /** @return array<array-key, mixed> */
    private static function lines(string $key): array
    {
        $lines = trans($key);

        return is_array($lines) ? $lines : [];
    }
}
