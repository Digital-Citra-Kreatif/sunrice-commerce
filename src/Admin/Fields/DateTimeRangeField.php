<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Admin\Fields;

use Carbon\CarbonImmutable;
use Sunrice\Cms\Fields\Field;
use Sunrice\Cms\Fields\FieldType;
use Sunrice\Commerce\Support\StoreTime;

/**
 * A start and end date-time: {start: ISO 8601|null, end: ISO 8601|null}.
 * The admin input shows and sends the store's wall-clock time (commerce.timezone,
 * shared as `commerce.timezone`), so what the owner types is what the shop shows;
 * it is saved as that moment in the storage zone (app.timezone).
 * config: require_start, require_end.
 */
class DateTimeRangeField extends FieldType
{
    public function type(): string
    {
        return 'commerce_datetime_range';
    }

    /** @return list<mixed> */
    public function rules(Field $field): array
    {
        return ['array:start,end', function (string $attribute, mixed $value, \Closure $fail) use ($field): void {
            $start = $this->parse($value['start'] ?? null);
            $end = $this->parse($value['end'] ?? null);
            if (($value['start'] ?? null) && $start === null || ($value['end'] ?? null) && $end === null) {
                $fail(__('Enter valid dates.'));
            } elseif (($field->config('require_start', false)) && $start === null) {
                $fail(__('Choose when it starts.'));
            } elseif (($field->config('require_end', false)) && $end === null) {
                $fail(__('Choose when it ends.'));
            } elseif ($start !== null && $end !== null && $end <= $start) {
                $fail(__('The end must be after the start.'));
            }
        }];
    }

    public function normalize(mixed $value, Field $field): mixed
    {
        $value = is_array($value) ? $value : [];

        // In the storage zone (app.timezone): Eloquent stores a date's wall-clock time without converting
        // it, so "2026-12-10T00:00:00+07:00" (an MCP tool, a script) would otherwise be saved as midnight
        // UTC, 7 hours late (0.6.37). Times without an offset are the store's (0.6.57: commerce.timezone).
        $storage = StoreTime::storageZone();

        return [
            'start' => $this->parse($value['start'] ?? null)?->setTimezone($storage)->toIso8601String(),
            'end' => $this->parse($value['end'] ?? null)?->setTimezone($storage)->toIso8601String(),
        ];
    }

    /**
     * A time with an offset is that moment; one without (the admin form sends the wall-clock time
     * typed, 0.6.50) is read in the store's timezone.
     */
    protected function parse(mixed $value): ?CarbonImmutable
    {
        if (! is_string($value) || $value === '') {
            return null;
        }
        try {
            return CarbonImmutable::parse($value, StoreTime::zone());
        } catch (\Throwable) {
            return null;
        }
    }
}
