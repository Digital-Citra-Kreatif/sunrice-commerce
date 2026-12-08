<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\Vouchers;

use Sunrice\Commerce\Features\Features;
use Sunrice\Commerce\Pricing\CalculationState;
use Sunrice\Commerce\Pricing\Contracts\DiscountProvider;

/** Voucher codes the customer entered, in the order entered; refusals become notices. */
class VoucherDiscountProvider implements DiscountProvider
{
    public function __construct(protected Features $features, protected VoucherDiscounts $discounts) {}

    public function priority(): int
    {
        return 20;
    }

    public function apply(CalculationState $state): void
    {
        if ($state->codes === []) {
            return;
        }
        if (! $this->features->active('vouchers')) {
            foreach ($state->codes as $code) {
                $state->notice('voucher_invalid', __('commerce::validation.voucher.not_found', ['code' => $code]), voucher: $code);
            }

            return;
        }
        $found = Voucher::query()->with('targets')->where('automatic', false)->whereIn('code', $state->codes)->get()
            // A voucher whose single-use codes are the only way in doesn't answer to its own code.
            ->reject(fn (Voucher $v) => $v->unique_codes)->keyBy('code');
        $batch = $this->batchCodes(array_values(array_diff($state->codes, $found->keys()->all())));
        foreach ($state->codes as $code) {
            $voucher = $found->get($code);
            if ($voucher === null && isset($batch[$code])) {
                if ($batch[$code]->disabled()) {
                    $state->notice('voucher_inactive', __('commerce::validation.voucher.inactive'), voucher: $code);

                    continue;
                }
                if ($batch[$code]->used()) {
                    $state->notice('voucher_code_used', __('commerce::validation.voucher.code_used'), voucher: $code);

                    continue;
                }
                $voucher = $batch[$code]->voucher;
            }
            if ($voucher === null) {
                $state->notice('voucher_invalid', __('commerce::validation.voucher.not_found', ['code' => $code]), voucher: $code);

                continue;
            }
            $result = $this->discounts->apply($voucher, $state);
            if (! $result->ok()) {
                $state->notice('voucher_'.$result->reason, $result->message(), voucher: $code, params: $result->params);
            }
        }
    }

    /**
     * Single-use codes of batches (VoucherCode), each with its own copy of its voucher that
     * carries the entered code.
     *
     * @param  array<int, string>  $codes
     * @return array<string, VoucherCode>
     */
    protected function batchCodes(array $codes): array
    {
        if ($codes === []) {
            return [];
        }
        $rows = VoucherCode::query()->whereIn('code', $codes)->get();
        $vouchers = Voucher::query()->with('targets')->whereIn('id', $rows->pluck('voucher_id')->unique()->all())
            ->where('automatic', false)->where('unique_codes', true)->get()->keyBy('id');
        $found = [];
        foreach ($rows as $row) {
            $voucher = $vouchers->get($row->voucher_id);
            if ($voucher !== null) {
                $copy = clone $voucher;
                $copy->batchCode = $row->code;
                $row->setRelation('voucher', $copy);
                $found[$row->code] = $row;
            }
        }

        return $found;
    }
}
