<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Marketing;

use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Validation\ValidationException;
use Sunrice\Commerce\Marketing\Models\Campaign;
use Sunrice\Commerce\Marketing\Models\CampaignSend;
use Sunrice\Commerce\Support\StoreTime;

/**
 * An automation's sending manners: no emails during its quiet hours (they
 * wait for the morning, on the automation's clock), and nobody emailed more
 * than N marketing emails in D days (a frequency cap across every campaign
 * and automation). Campaigns staff send by hand follow neither.
 *
 *     trigger_config: quiet_hours {enabled, start "21:00", end "08:00", timezone}, frequency_cap {emails, days}
 */
final class SendingRules
{
    /**
     * The automation's quiet hours, or null when it may send at any time.
     *
     * @return array{start: string, end: string, timezone: string}|null
     */
    public static function quietHours(Campaign $campaign): ?array
    {
        if (! $campaign->isAutomation()) {
            return null;
        }
        $quiet = self::settings($campaign)['quiet_hours'];

        return $quiet['enabled'] && $quiet['start'] !== $quiet['end'] ? ['start' => $quiet['start'], 'end' => $quiet['end'], 'timezone' => $quiet['timezone']] : null;
    }

    /** When the automation may send again, or null when it may send now. */
    public static function waitUntil(Campaign $campaign, ?CarbonInterface $now = null): ?CarbonInterface
    {
        $quiet = self::quietHours($campaign);
        if ($quiet === null) {
            return null;
        }
        $local = CarbonImmutable::instance($now ?? now())->setTimezone($quiet['timezone']);
        $minute = (int) $local->format('H') * 60 + (int) $local->format('i');
        $start = self::minutes($quiet['start']);
        $end = self::minutes($quiet['end']);
        // A window over midnight (21:00–08:00) or within a day (13:00–14:00).
        $inside = $start > $end ? ($minute >= $start || $minute < $end) : ($minute >= $start && $minute < $end);
        if (! $inside) {
            return null;
        }
        $until = $local->setTime(intdiv($end, 60), $end % 60);
        if ($until->lessThanOrEqualTo($local)) {
            $until = $until->addDay();
        }

        return $until->setTimezone(StoreTime::storageZone());
    }

    /** Whether the address already got the automation's cap of marketing emails in its period. */
    public static function capReached(Campaign $campaign, string $email): bool
    {
        if (! $campaign->isAutomation()) {
            return false;
        }
        $cap = self::settings($campaign)['frequency_cap'];
        if ($cap['emails'] <= 0 || $cap['days'] <= 0) {
            return false;
        }

        return CampaignSend::query()->where('email', mb_strtolower($email))->where('status', 'sent')
            ->where('sent_at', '>=', now()->subDays($cap['days']))->count() >= $cap['emails'];
    }

    /**
     * The automation's rules with the defaults (commerce.marketing.quiet_hours / frequency_cap) filled in.
     *
     * @return array{quiet_hours: array{enabled: bool, start: string, end: string, timezone: string}, frequency_cap: array{emails: int, days: int}}
     */
    public static function settings(?Campaign $campaign = null): array
    {
        $config = $campaign === null ? [] : (array) ($campaign->trigger_config ?? []);
        $quiet = array_replace(self::defaults()['quiet_hours'], array_filter((array) ($config['quiet_hours'] ?? []), fn ($v) => $v !== null));
        $cap = array_replace(self::defaults()['frequency_cap'], array_filter((array) ($config['frequency_cap'] ?? []), fn ($v) => $v !== null));

        return [
            'quiet_hours' => [
                'enabled' => (bool) $quiet['enabled'],
                'start' => self::time((string) $quiet['start'], '21:00'),
                'end' => self::time((string) $quiet['end'], '08:00'),
                'timezone' => self::timezone((string) $quiet['timezone']),
            ],
            'frequency_cap' => ['emails' => max(0, (int) $cap['emails']), 'days' => max(0, (int) $cap['days'])],
        ];
    }

    /**
     * Validated rules from the automation editor, for trigger_config.
     *
     * @param  array<string, mixed>  $input  quiet_hours {enabled, start, end, timezone}, frequency_cap {emails, days}
     * @return array{quiet_hours: array{enabled: bool, start: string, end: string, timezone: string}, frequency_cap: array{emails: int, days: int}}
     *
     * @throws ValidationException
     */
    public static function clean(array $input): array
    {
        $quiet = (array) ($input['quiet_hours'] ?? []);
        $cap = (array) ($input['frequency_cap'] ?? []);
        $errors = [];
        foreach (['start', 'end'] as $part) {
            if (isset($quiet[$part]) && preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', (string) $quiet[$part]) !== 1) {
                $errors["quiet_hours.{$part}"] = __('Enter a time like 21:00.');
            }
        }
        if (filled($quiet['timezone'] ?? null) && ! in_array((string) $quiet['timezone'], timezone_identifiers_list(), true)) {
            $errors['quiet_hours.timezone'] = __('Choose a timezone such as Asia/Jakarta.');
        }
        foreach (['emails' => 1000, 'days' => 365] as $part => $max) {
            if (isset($cap[$part]) && $cap[$part] !== '' && (! is_numeric($cap[$part]) || (int) $cap[$part] < 0 || (int) $cap[$part] > $max)) {
                $errors["frequency_cap.{$part}"] = __('Enter a number from 0 to :max.', ['max' => $max]);
            }
        }
        if ($errors !== []) {
            throw ValidationException::withMessages($errors);
        }
        $defaults = self::defaults();

        return [
            'quiet_hours' => [
                'enabled' => filter_var($quiet['enabled'] ?? $defaults['quiet_hours']['enabled'], FILTER_VALIDATE_BOOLEAN),
                'start' => (string) ($quiet['start'] ?? $defaults['quiet_hours']['start']),
                'end' => (string) ($quiet['end'] ?? $defaults['quiet_hours']['end']),
                'timezone' => self::timezone((string) ($quiet['timezone'] ?? '')),
            ],
            // Not sent: the defaults; sent empty: off.
            'frequency_cap' => [
                'emails' => ! array_key_exists('emails', $cap) ? $defaults['frequency_cap']['emails'] : (int) ($cap['emails'] === '' || $cap['emails'] === null ? 0 : $cap['emails']),
                'days' => ! array_key_exists('days', $cap) ? $defaults['frequency_cap']['days'] : (int) ($cap['days'] === '' || $cap['days'] === null ? 0 : $cap['days']),
            ],
        ];
    }

    /** @return array{quiet_hours: array{enabled: bool, start: string, end: string, timezone: string}, frequency_cap: array{emails: int, days: int}} */
    public static function defaults(): array
    {
        $quiet = (array) config('commerce.marketing.quiet_hours', []);
        $cap = (array) config('commerce.marketing.frequency_cap', []);

        return [
            'quiet_hours' => [
                'enabled' => (bool) ($quiet['enabled'] ?? true),
                'start' => self::time((string) ($quiet['start'] ?? '21:00'), '21:00'),
                'end' => self::time((string) ($quiet['end'] ?? '08:00'), '08:00'),
                'timezone' => self::timezone(''),
            ],
            'frequency_cap' => ['emails' => (int) ($cap['emails'] ?? 3), 'days' => (int) ($cap['days'] ?? 7)],
        ];
    }

    /** A known timezone, else commerce.marketing.timezone, else the store's (commerce.timezone, then app.timezone). */
    public static function timezone(string $timezone): string
    {
        foreach ([$timezone, (string) config('commerce.marketing.timezone'), StoreTime::zone()] as $zone) {
            if ($zone !== '' && in_array($zone, timezone_identifiers_list(), true)) {
                return $zone;
            }
        }

        return 'UTC';
    }

    protected static function time(string $time, string $fallback): string
    {
        return preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $time) === 1 ? $time : $fallback;
    }

    protected static function minutes(string $time): int
    {
        [$h, $m] = array_map('intval', explode(':', $time));

        return $h * 60 + $m;
    }
}
