<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Support;

use Illuminate\Support\Facades\DB;

/**
 * Gap-free counters for order, quote and invoice numbers. Each next() is
 * one atomic upsert of the counter row (created at 1, else incremented),
 * which then stays locked until the caller's transaction ends: concurrent
 * checkouts never get the same number, also not the first one of a new
 * day or month, and a rolled-back order gives its number back.
 */
class Sequences
{
    public function next(string $key): int
    {
        return DB::transaction(function () use ($key): int {
            $query = DB::table('commerce_sequences');
            // No read-then-insert: two requests that both found no row both started at 1, and catching the loser's
            // error inside an outer transaction (a MySQL deadlock rolls all of it back) carried on outside any
            // transaction. A deadlock now reaches the outermost transaction, which retries.
            $query->upsert(
                [['key' => $key, 'value' => 1, 'updated_at' => now()]],
                ['key'],
                ['value' => DB::raw($query->getGrammar()->wrap('commerce_sequences.value').' + 1'), 'updated_at' => now()],
            );

            return (int) DB::table('commerce_sequences')->where('key', $key)->value('value');
        }, 3);
    }

    /** The last number given out (0 when none). */
    public function current(string $key): int
    {
        return (int) DB::table('commerce_sequences')->where('key', $key)->value('value');
    }
}
