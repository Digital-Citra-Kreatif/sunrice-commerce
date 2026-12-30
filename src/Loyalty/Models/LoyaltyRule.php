<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Loyalty\Models;

use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * An earning rule (Shop → Customers → Loyalty rules). A `rate` rule sets
 * what the products it covers earn (Sofas earn 5%); a `multiplier` rule
 * multiplies what they earn for a while (double points weekend). Either
 * can be limited to dates and to customers with some roles.
 *
 * @property int $id
 * @property string $name
 * @property bool $active
 * @property string $type rate | multiplier
 * @property int $percent basis points (500 = 5%), for rate rules
 * @property int $multiplier hundredths (200 = ×2), for multiplier rules
 * @property array<int, array{type: string, id: int}>|null $targets empty: every product
 * @property array<int, array{type: string, id: int}>|null $exclude
 * @property string $audience everyone | roles
 * @property array<int, string>|null $roles
 * @property Carbon|null $starts_at
 * @property Carbon|null $ends_at
 * @property int $priority the highest wins among rules of a type that cover a product
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class LoyaltyRule extends Model
{
    public const TYPES = ['rate', 'multiplier'];

    public const AUDIENCES = ['everyone', 'roles'];

    protected $table = 'commerce_loyalty_rules';

    protected $guarded = ['id'];

    protected $casts = [
        'active' => 'boolean',
        'percent' => 'integer',
        'multiplier' => 'integer',
        'priority' => 'integer',
        'targets' => 'array',
        'exclude' => 'array',
        'roles' => 'array',
        'starts_at' => 'datetime',
        'ends_at' => 'datetime',
    ];

    public function runsAt(CarbonInterface $moment): bool
    {
        return $this->active && ($this->starts_at === null || $this->starts_at <= $moment) && ($this->ends_at === null || $this->ends_at > $moment);
    }

    /** @param  array<int, string>  $roles */
    public function forRoles(array $roles): bool
    {
        return $this->audience !== 'roles' || array_intersect((array) $this->roles, $roles) !== [];
    }

    /** "5%" or "×2" */
    public function describe(string $decimal = ','): string
    {
        return $this->type === 'multiplier'
            ? '×'.rtrim(rtrim(number_format($this->multiplier / 100, 2, $decimal, ''), '0'), $decimal)
            : rtrim(rtrim(number_format($this->percent / 100, 2, $decimal, ''), '0'), $decimal).'%';
    }
}
