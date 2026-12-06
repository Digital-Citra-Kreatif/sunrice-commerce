<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\Actions;

use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;
use Sunrice\Commerce\Promotions\Vouchers\VoucherCode;
use Sunrice\Commerce\Support\ActivityRecorder;

/**
 * Adds single-use codes to a voucher's batch (Voucher::$unique_codes, turned on here): PREFIX-XXXXXXX,
 * the prefix being the voucher's code unless given, seven characters without look-alikes (no 0/O, 1/I/L),
 * unique among every voucher's codes. Up to MAX at a time.
 *
 *     app(GenerateVoucherCodes::class)->handle($voucher, 100); // the new codes
 */
class GenerateVoucherCodes
{
    public const MAX = 5000;

    public const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

    public const LENGTH = 7;

    /**
     * @return array<int, string> the codes made
     *
     * @throws ValidationException
     */
    public function handle(Voucher $voucher, int $count, ?string $prefix = null): array
    {
        if ($voucher->automatic) {
            throw ValidationException::withMessages(['count' => __('Automatic discounts have no codes.')]);
        }
        if ($count < 1 || $count > self::MAX) {
            throw ValidationException::withMessages(['count' => __('Make between 1 and :max codes at a time.', ['max' => self::MAX])]);
        }
        $prefix = mb_strtoupper(trim((string) ($prefix ?? $voucher->code)));
        if ($prefix !== '' && (preg_match('/^[A-Z0-9_-]{1,40}$/', $prefix) !== 1)) {
            throw ValidationException::withMessages(['prefix' => __('Use letters, digits, - and _ (up to 40) for the prefix.')]);
        }
        $prefix = $prefix === '' ? '' : rtrim($prefix, '-').'-';

        $made = [];
        while (count($made) < $count) {
            $batch = [];
            while (count($batch) < min(500, $count - count($made))) {
                $batch[$prefix.$this->random()] = true;
            }
            $batch = array_keys($batch);
            $taken = [
                ...VoucherCode::query()->whereIn('code', $batch)->pluck('code')->all(),
                ...Voucher::withTrashed()->whereIn('code', $batch)->pluck('code')->all(),
            ];
            $fresh = array_values(array_diff($batch, $taken, $made));
            $now = now();
            DB::table('commerce_voucher_codes')->insertOrIgnore(array_map(fn (string $code) => ['voucher_id' => $voucher->id, 'code' => $code, 'created_at' => $now], $fresh));
            array_push($made, ...$fresh);
        }
        if (! $voucher->unique_codes) {
            $voucher->forceFill(['unique_codes' => true])->save();
        }
        app(ActivityRecorder::class)->record('updated', 'Voucher: '.$voucher->label().' (+'.count($made).' single-use codes)', [], 'voucher');

        return $made;
    }

    protected function random(): string
    {
        $code = '';
        for ($i = 0; $i < self::LENGTH; $i++) {
            $code .= self::ALPHABET[random_int(0, strlen(self::ALPHABET) - 1)];
        }

        return $code;
    }
}
