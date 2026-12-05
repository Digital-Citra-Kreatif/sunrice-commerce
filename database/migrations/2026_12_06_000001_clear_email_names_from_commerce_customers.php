<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Sunrice\Commerce\Customers\Models\Customer;

/**
 * Accounts made from an email alone are named after the email's first part ("arisman.henry"). Their customer
 * records took that name; they keep none from now on (Customer::personName()), so clear the ones already there.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::table('commerce_customers')->whereNotNull('user_id')->whereNotNull('name')
            ->select(['id', 'name', 'email'])->orderBy('id')
            ->chunkById(500, function ($rows): void {
                $ids = collect($rows)->filter(fn (object $row): bool => trim((string) $row->name) !== ''
                    && Customer::personName($row->name, (string) $row->email) === null)->pluck('id')->all();
                if ($ids !== []) {
                    DB::table('commerce_customers')->whereIn('id', $ids)->update(['name' => null]);
                }
            });
    }

    public function down(): void
    {
        // The names came from the email: nothing to restore.
    }
};
