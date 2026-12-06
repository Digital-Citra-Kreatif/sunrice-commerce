<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Loyalty\Actions;

use Illuminate\Validation\ValidationException;
use Spatie\Permission\Models\Role;
use Sunrice\Commerce\Admin\SchemaForm;
use Sunrice\Commerce\Catalog\CatalogVersion;
use Sunrice\Commerce\Http\Controllers\Admin\TargetLabels;
use Sunrice\Commerce\Loyalty\EarnRules;
use Sunrice\Commerce\Loyalty\Models\LoyaltyRule;
use Sunrice\Commerce\Support\ActivityRecorder;

/**
 * Creates or updates a loyalty earning rule (Shop → Customers → Loyalty
 * rules): a rate for some products, or a multiplier for a while, for
 * everyone or some customer roles. The admin form saves through here,
 * with the form's values (fields()); values() gives a rule's current ones.
 */
class SaveLoyaltyRule
{
    /** A new rule with the form's defaults. */
    public function blank(): LoyaltyRule
    {
        return new LoyaltyRule(['active' => true, 'type' => 'rate', 'percent' => 500, 'multiplier' => 200, 'audience' => 'everyone', 'priority' => 0]);
    }

    /** @return array<int, array<string, mixed>> */
    public function fields(): array
    {
        $roles = Role::query()->orderBy('name')->pluck('name')->map(fn ($r) => ['value' => $r, 'label' => $r])->all();
        $isRate = ['field' => 'type', 'operator' => 'equals', 'value' => 'rate'];
        $isMultiplier = ['field' => 'type', 'operator' => 'equals', 'value' => 'multiplier'];

        return [
            ['handle' => 'name', 'section' => 'Rule', 'width' => 50, 'type' => 'text', 'label' => 'Name', 'required' => true, 'translatable' => false, 'config' => ['max' => 120],
                'instructions' => 'For you, e.g. "Sofas earn 5%" or "Double points weekend".'],
            ['handle' => 'active', 'section' => 'Rule', 'width' => 50, 'type' => 'toggle', 'label' => 'Active'],
            ['handle' => 'type', 'section' => 'Rule', 'width' => 50, 'type' => 'select', 'label' => 'Kind', 'config' => ['options' => [
                ['value' => 'rate', 'label' => 'Earn a percentage (replaces the default rate)'], ['value' => 'multiplier', 'label' => 'Multiply what is earned (e.g. double points)'],
            ]]],
            ['handle' => 'percent', 'section' => 'Rule', 'width' => 50, 'condition' => $isRate, 'type' => 'number', 'label' => 'Points earned (%)',
                'instructions' => 'Of the products\' price after discounts, without tax. 0: they earn nothing.', 'config' => ['min' => 0, 'max' => 100, 'step' => 0.01]],
            ['handle' => 'multiplier', 'section' => 'Rule', 'width' => 50, 'condition' => $isMultiplier, 'type' => 'number', 'label' => 'Multiply by',
                'instructions' => '2 doubles what the products earn, 1.5 adds half.', 'config' => ['min' => 1, 'max' => 10, 'step' => 0.01]],
            ['handle' => 'dates', 'section' => 'Rule', 'type' => 'commerce_datetime_range', 'label' => 'When', 'instructions' => 'Orders placed in this time. Empty: always.'],
            ['handle' => 'targets', 'section' => 'Products and customers', 'type' => 'commerce_targets', 'label' => 'Products', 'instructions' => 'Products, variants, categories (with their subcategories) or brands. Empty: every product.'],
            ['handle' => 'exclude', 'section' => 'Products and customers', 'type' => 'commerce_targets', 'label' => 'Except'],
            ['handle' => 'audience', 'section' => 'Products and customers', 'width' => 50, 'type' => 'select', 'label' => 'Customers', 'config' => ['options' => [
                ['value' => 'everyone', 'label' => 'Every customer with an account'], ['value' => 'roles', 'label' => 'Customers with these roles (tiers)'],
            ]]],
            ['handle' => 'roles', 'section' => 'Products and customers', 'width' => 50, 'condition' => ['field' => 'audience', 'operator' => 'equals', 'value' => 'roles'], 'type' => 'select', 'label' => 'Roles', 'config' => ['options' => $roles, 'multiple' => true]],
            ['handle' => 'priority', 'section' => 'Rule', 'width' => 50, 'type' => 'number', 'label' => 'Priority', 'validation' => ['integer'],
                'instructions' => 'When several rules of a kind cover a product, the highest priority wins (then the bigger rate).'],
        ];
    }

    /** @return array<string, mixed> */
    public function values(LoyaltyRule $rule): array
    {
        return [
            'name' => $rule->name, 'active' => $rule->active, 'type' => $rule->type, 'priority' => $rule->priority,
            'percent' => $rule->percent / 100, 'multiplier' => $rule->multiplier / 100,
            'audience' => $rule->audience, 'roles' => $rule->roles ?? [],
            'dates' => ['start' => $rule->starts_at?->toIso8601String(), 'end' => $rule->ends_at?->toIso8601String()],
            'targets' => TargetLabels::for((array) $rule->targets),
            'exclude' => TargetLabels::for((array) $rule->exclude),
        ];
    }

    /**
     * @param  array<string, mixed>  $input  the form's values
     *
     * @throws ValidationException
     */
    public function handle(LoyaltyRule $rule, array $input): LoyaltyRule
    {
        $values = SchemaForm::make($this->fields())->validate($input, [
            'type' => ['required', 'in:'.implode(',', LoyaltyRule::TYPES)],
            'audience' => ['required', 'in:'.implode(',', LoyaltyRule::AUDIENCES)],
            'roles' => ['required_if:audience,roles'],
            'percent' => ['required_if:type,rate', 'nullable', 'numeric', 'min:0', 'max:100'],
            'multiplier' => ['required_if:type,multiplier', 'nullable', 'numeric', 'min:1', 'max:10'],
        ]);
        $start = $values['dates']['start'] ?? null;
        $end = $values['dates']['end'] ?? null;
        if ($start !== null && $end !== null && strtotime((string) $end) <= strtotime((string) $start)) {
            throw SchemaForm::prefixed(ValidationException::withMessages(['dates' => 'The end must be after the start.']));
        }
        $targets = fn (mixed $list): ?array => array_values(array_map(fn (array $t) => ['type' => (string) $t['type'], 'id' => (int) $t['id']],
            array_filter((array) $list, fn ($t) => is_array($t) && in_array($t['type'] ?? null, ['product', 'variant', 'term'], true) && isset($t['id'])))) ?: null;

        $rule->fill([
            'name' => $values['name'], 'active' => (bool) $values['active'], 'type' => $values['type'],
            'percent' => $values['type'] === 'rate' ? (int) round((float) ($values['percent'] ?? 0) * 100) : 0,
            'multiplier' => $values['type'] === 'multiplier' ? (int) round((float) ($values['multiplier'] ?? 1) * 100) : 100,
            'audience' => $values['audience'], 'roles' => $values['audience'] === 'roles' ? array_values((array) $values['roles']) : null,
            'targets' => $targets($values['targets'] ?? []), 'exclude' => $targets($values['exclude'] ?? []),
            'starts_at' => $start, 'ends_at' => $end, 'priority' => (int) ($values['priority'] ?? 0),
        ])->save();
        app(EarnRules::class)->flush();
        // Product pages show what they earn.
        CatalogVersion::bump();
        app(ActivityRecorder::class)->record($rule->wasRecentlyCreated ? 'created' : 'updated', "Loyalty rule: {$rule->name}", [], 'loyalty_rule');

        return $rule;
    }
}
