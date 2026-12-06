<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Loyalty;

use Carbon\CarbonInterface;
use Illuminate\Support\Collection;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Loyalty\Models\LoyaltyRule;
use Sunrice\Commerce\Promotions\TargetMatcher;
use Sunrice\Commerce\Settings\StoreSettings;

/**
 * What a product earns, in basis points of its price after discounts
 * (without the tax it includes):
 *
 * 1. the highest-priority active `rate` rule that covers it (for the
 *    customer's roles, at that moment), else the default (Settings →
 *    Loyalty: Points earned (%), Only for, Except);
 * 2. times the highest-priority `multiplier` rule that covers it, if any.
 *
 * Gift cards never earn. The result is at most 100%.
 */
class EarnRules
{
    /** @var Collection<int, LoyaltyRule>|null */
    protected ?Collection $rules = null;

    public function __construct(protected StoreSettings $settings, protected TargetMatcher $matcher) {}

    /** The default rate (Settings → Loyalty → Points earned), in basis points. */
    public function defaultRate(): int
    {
        // Two decimals in the setting: basis points keep the arithmetic exact (0.29% is 29, not 28.999…).
        return max(0, min(10000, (int) round((float) $this->settings->get('loyalty.earn_percent', 0) * 100)));
    }

    /** Whether anything can earn at all (a default rate or an active rate rule). */
    public function earnsAnything(): bool
    {
        return $this->defaultRate() > 0 || $this->all()->contains(fn (LoyaltyRule $r) => $r->type === 'rate' && $r->percent > 0);
    }

    /** @return Collection<int, LoyaltyRule> active rules (loaded once), highest priority first */
    public function all(): Collection
    {
        return $this->rules ??= LoyaltyRule::query()->where('active', true)->orderByDesc('priority')->orderBy('id')->get();
    }

    /** Forget the loaded rules (after one is saved). */
    public function flush(): void
    {
        $this->rules = null;
    }

    /**
     * Rules running at that moment for those roles.
     *
     * @param  array<int, string>  $roles
     * @return Collection<int, LoyaltyRule>
     */
    public function running(CarbonInterface $at, array $roles): Collection
    {
        return $this->all()->filter(fn (LoyaltyRule $r) => $r->runsAt($at) && $r->forRoles($roles))->values();
    }

    /** @param  array<int, int>  $entryIds  products' entries, to load their categories in one query */
    public function preload(array $entryIds): void
    {
        $this->matcher->preload($entryIds);
    }

    /**
     * The rate for a variant (null: a line without one, e.g. a deleted product), in basis points.
     *
     * @param  array<int, string>  $roles
     */
    public function rate(?Variant $variant, CarbonInterface $at, array $roles): int
    {
        return $this->explain($variant, $at, $roles)['rate'];
    }

    /**
     * The rate and the rules that set it.
     *
     * @param  array<int, string>  $roles
     * @return array{rate: int, base: int, rule: LoyaltyRule|null, multiplier: LoyaltyRule|null}
     */
    public function explain(?Variant $variant, CarbonInterface $at, array $roles): array
    {
        if ($variant !== null && ($variant->product->gift_card ?? false)) {
            return ['rate' => 0, 'base' => 0, 'rule' => null, 'multiplier' => null];
        }
        $running = $this->running($at, $roles);
        $covers = fn (LoyaltyRule $r): bool => $variant !== null
            && ((array) $r->targets === [] || $this->matcher->matches((array) $r->targets, $variant))
            && ((array) $r->exclude === [] || ! $this->matcher->matches((array) $r->exclude, $variant));
        // Highest priority first (all() is sorted); equal priorities: the better one.
        $pick = fn (string $type, string $value): ?LoyaltyRule => $running->filter(fn (LoyaltyRule $r) => $r->type === $type && $covers($r))
            ->sortBy([['priority', 'desc'], [$value, 'desc']])->first();

        $rule = $pick('rate', 'percent');
        $base = $rule !== null ? $rule->percent : $this->defaultFor($variant);
        $multiplier = $base > 0 ? $pick('multiplier', 'multiplier') : null;
        $rate = $multiplier !== null ? intdiv($base * $multiplier->multiplier, 100) : $base;

        return ['rate' => max(0, min(10000, $rate)), 'base' => $base, 'rule' => $rule, 'multiplier' => $multiplier];
    }

    /** The default rate for a variant: Only for / Except decide whether it earns it. */
    protected function defaultFor(?Variant $variant): int
    {
        $rate = $this->defaultRate();
        if ($rate <= 0) {
            return 0;
        }
        $include = (array) $this->settings->get('loyalty.include', []);
        $exclude = (array) $this->settings->get('loyalty.exclude', []);
        if ($variant === null) {
            return $include === [] ? $rate : 0;
        }
        $eligible = ($include === [] || $this->matcher->matches($include, $variant)) && ($exclude === [] || ! $this->matcher->matches($exclude, $variant));

        return $eligible ? $rate : 0;
    }
}
