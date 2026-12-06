<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Admin;

use JsonSerializable;

/**
 * The Shop admin's words in the panel's language (Sunrice Admin's
 * mechanism: English in code, Laravel JSON translations in
 * resources/lang/{code}.json, the user's panel language from
 * Sunrice\Admin\Support\PanelLocale). Page props say their definitions
 * through here before they're sent: a field's label, help and
 * placeholder, a section's title, a column's heading, a list's empty
 * text… (WORD_KEYS), wherever they sit in the props. Data (the form's
 * values, a record's fields) is left as written (DATA_KEYS). Sentences
 * built in code use __() with placeholders where they're made.
 *
 * @api
 */
final class AdminWords
{
    /** Keys whose string values are words written for the panel. */
    public const WORD_KEYS = [
        'label', 'title', 'description', 'instructions', 'help', 'hint', 'placeholder', 'section', 'group',
        'item_label', 'summary_prefix', 'summary_suffix', 'createLabel', 'deleteConfirm', 'confirm', 'confirmLabel',
        'searchPlaceholder', 'empty', 'emptyText', 'emptyTitle', 'emptyDescription', 'heading', 'note',
        'actionLabel', 'submitLabel', 'buttonLabel', 'button', 'tooltip', 'caption', 'subtitle', 'unit', 'suffix',
        'prefix_label', 'detail', 'warning', 'input_placeholder', 'add_label', 'addLabel', 'link_label', 'linkLabel',
    ];

    /** Keys whose values are data (what was typed, a record), never words to translate. */
    public const DATA_KEYS = ['values', 'value', 'old', 'errors', 'data', 'record', 'entry', 'href', 'url', 'key', 'handle', 'name', 'rows'];

    /**
     * One English text in the panel's language.
     *
     * @param  array<string, mixed>  $replace
     */
    public static function say(string $text, array $replace = []): string
    {
        if ($text === '') {
            return $text;
        }
        $said = __($text, $replace);

        return is_string($said) ? $said : $text;
    }

    /**
     * Page props with their words said (WORD_KEYS at any depth, except
     * under DATA_KEYS). Lists of plain strings under a word key (a
     * section's notes) are said too.
     *
     * @param  array<array-key, mixed>  $props
     * @return array<array-key, mixed>
     */
    public static function props(array $props): array
    {
        foreach ($props as $key => $value) {
            if (is_string($key) && in_array($key, self::DATA_KEYS, true)) {
                continue;
            }
            // A form or a list definition (SchemaForm, Column…) is said as the page gets it.
            if ($value instanceof JsonSerializable) {
                $serialized = $value->jsonSerialize();
                $value = is_array($serialized) ? $serialized : $value;
            }
            if (is_array($value)) {
                $props[$key] = is_string($key) && in_array($key, self::WORD_KEYS, true) && array_is_list($value)
                    ? array_map(fn (mixed $v): mixed => is_string($v) ? self::say($v) : (is_array($v) ? self::props($v) : $v), $value)
                    : self::props($value);
            } elseif (is_string($value) && is_string($key) && in_array($key, self::WORD_KEYS, true)) {
                $props[$key] = self::say($value);
            }
        }

        return $props;
    }
}
