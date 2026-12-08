<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Console;

use Illuminate\Console\Command;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Sunrice\Commerce\Promotions\Actions\GenerateVoucherCodes;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;
use Sunrice\Commerce\Promotions\Vouchers\VoucherCode;
use Sunrice\Commerce\Promotions\Vouchers\VoucherCodeList;
use Sunrice\Commerce\Support\StoreTime;

/**
 * php artisan commerce:voucher-codes FURNI-VIP 100 --csv=storage/app/furni-vip.csv
 * Adds single-use codes to the voucher with that code (or id) and lists the batch.
 */
class VoucherCodesCommand extends Command
{
    protected $signature = 'commerce:voucher-codes {voucher : The voucher\'s code or id} {count=0 : How many codes to add}
        {--prefix= : Prefix of the new codes (default: the voucher\'s code)} {--csv= : Write the whole batch to this CSV file}';

    protected $description = 'Generate single-use codes for a voucher and export them as CSV';

    public function handle(GenerateVoucherCodes $generate): int
    {
        $key = (string) $this->argument('voucher');
        $voucher = Voucher::query()->where('code', Str::upper($key))->first() ?? (ctype_digit($key) ? Voucher::query()->find((int) $key) : null);
        if ($voucher === null) {
            $this->error("No voucher {$key}.");

            return self::FAILURE;
        }
        $count = (int) $this->argument('count');
        if ($count > 0) {
            try {
                $made = $generate->handle($voucher, $count, $this->option('prefix') !== null ? (string) $this->option('prefix') : null);
            } catch (ValidationException $e) {
                $this->error(collect($e->errors())->flatten()->implode(' '));

                return self::FAILURE;
            }
            $this->info(count($made).' codes added to '.$voucher->label().'.');
        }
        $total = VoucherCode::query()->where('voucher_id', $voucher->id)->count();
        $used = VoucherCode::query()->where('voucher_id', $voucher->id)->whereNotNull('order_id')->count();
        $this->line("{$total} codes, {$used} used.");
        if (is_string($path = $this->option('csv')) && $path !== '') {
            $rows = [['code', 'link', 'status', 'order', 'used_at']];
            $home = rtrim((string) url('/'), '/').'/';
            foreach (VoucherCode::query()->where('voucher_id', $voucher->id)->orderBy('id')->get() as $code) {
                $rows[] = [$code->code, $home.'?voucher='.rawurlencode($code->code), VoucherCodeList::statusOf($code, null), (string) ($code->order_id ?? ''), StoreTime::local($code->used_at)?->toDateTimeString() ?? ''];
            }
            $stream = fopen($path, 'w');
            if ($stream === false) {
                $this->error("Can't write {$path}.");

                return self::FAILURE;
            }
            foreach ($rows as $row) {
                fputcsv($stream, $row, escape: '');
            }
            fclose($stream);
            $this->info("Written to {$path}.");
        }

        return self::SUCCESS;
    }
}
