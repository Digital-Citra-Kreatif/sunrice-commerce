<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Marketing\Automations;

use Illuminate\Contracts\Database\Query\Expression;
use Illuminate\Support\Facades\DB;

/**
 * N hours after someone becomes a customer who accepts marketing: when
 * they register (or order as a guest) with the box ticked, or later, when
 * they sign up for the newsletter or tick it in their profile. Once per
 * customer, so unsubscribing and opting in again doesn't welcome twice.
 */
class Welcome extends CustomerTrigger
{
    public function key(): string
    {
        return 'welcome';
    }

    public function label(): string
    {
        return 'Welcome';
    }

    public function description(): string
    {
        return 'New customers and newsletter sign-ups, a little while after they join.';
    }

    public function delay(): array
    {
        return ['unit' => 'hours', 'label' => 'Hours after joining or subscribing', 'default' => 1];
    }

    public function template(): string
    {
        return 'welcome';
    }

    protected function column(): string
    {
        return 'created_at';
    }

    /** Subscribing (the marketing consent) counts as joining; without a consent date, the sign-up. */
    protected function moment(): Expression
    {
        return DB::raw('COALESCE(commerce_customers.marketing_consent_at, commerce_customers.created_at)');
    }
}
