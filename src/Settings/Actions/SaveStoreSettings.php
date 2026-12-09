<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Settings\Actions;

use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use InvalidArgumentException;
use Sunrice\Commerce\Admin\SchemaForm;
use Sunrice\Commerce\Events\StoreSettingsSaved;
use Sunrice\Commerce\Settings\SettingsRegistry;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Support\ActivityRecorder;

/**
 * Validates and saves one Settings → Store section. Cross-checks of the
 * section (and locked settings) refuse saves that would leave the store
 * unusable, with the reason as a validation error.
 */
class SaveStoreSettings
{
    /** @var array<int|string, callable(string, array<string, mixed>, StoreSettings): array<string, string>> */
    protected static array $guards = [];

    /**
     * A check for every section save: returns [field => message] for each
     * value it refuses (used for locked settings such as the currency).
     * A named guard replaces an earlier one with the same name.
     *
     * @param  callable(string, array<string, mixed>, StoreSettings): array<string, string>  $guard
     */
    public static function guardUsing(callable $guard, ?string $name = null): void
    {
        if ($name === null) {
            static::$guards[] = $guard;
        } else {
            static::$guards[$name] = $guard;
        }
    }

    public static function flushGuards(): void
    {
        static::$guards = [];
    }

    /**
     * With `$only`, just those fields of the section are validated and
     * saved (a page that edits part of it, e.g. Loyalty's tabs); the
     * section's other stored values stay as they are.
     *
     * @param  array<string, mixed>  $input
     * @param  list<string>|null  $only  field handles
     * @return array<string, mixed> the saved values
     *
     * @throws ValidationException
     */
    public function handle(string $sectionKey, array $input, ?array $only = null): array
    {
        $section = app(SettingsRegistry::class)->get($sectionKey)
            ?? throw new InvalidArgumentException("Unknown store settings section \"{$sectionKey}\".");
        $settings = app(StoreSettings::class);
        $fields = $only === null ? $section->fields()
            : array_values(array_filter($section->fields(), fn (array $field): bool => in_array($field['handle'] ?? null, $only, true)));
        $sectionRules = $only === null ? $section->rules()
            : array_filter($section->rules(), fn (string $key): bool => in_array(explode('.', $key)[0], $only, true), ARRAY_FILTER_USE_KEY);

        // The fields' own rules, then the section's.
        $form = SchemaForm::make($fields);
        $rules = array_merge_recursive($form->rules($input), $sectionRules);
        $values = Validator::make($input, $rules)->validate();
        // Only keys the section declares are stored.
        $keys = [...array_column($fields, 'handle'), ...array_map(fn (string $k) => explode('.', $k)[0], array_keys($rules))];
        $values = $form->schema()->normalize(array_intersect_key($values, array_flip($keys)));

        $errors = [];
        foreach (static::$guards as $guard) {
            $errors += $guard($sectionKey, $values, $settings);
        }
        if (($reason = $section->check($only === null ? $values : array_replace($settings->section($sectionKey), $values), $settings)) !== null) {
            $errors['section'] = $reason;
        }
        if ($errors !== []) {
            throw ValidationException::withMessages($errors);
        }

        $before = $settings->section($sectionKey);
        $settings->saveSection($sectionKey, $values);

        $changed = array_keys(array_filter($values, fn ($value, $key) => ($before[$key] ?? null) != $value, ARRAY_FILTER_USE_BOTH));
        if ($changed !== []) {
            app(ActivityRecorder::class)->record('updated', "Store settings: {$section->label}", ['changes' => $changed], 'store_setting');
        }
        StoreSettingsSaved::dispatch($sectionKey, $changed);

        return $values;
    }
}
