<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Admin;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Response;
use Sunrice\Commerce\Admin\FormVersion;
use Sunrice\Commerce\Admin\PanelNumber;
use Sunrice\Commerce\Admin\PickerOptions;
use Sunrice\Commerce\Admin\SchemaForm;
use Sunrice\Commerce\Admin\Tables\Column;
use Sunrice\Commerce\Admin\Tables\TableQuery;
use Sunrice\Commerce\Catalog\CatalogVersion;
use Sunrice\Commerce\Loyalty\Actions\SaveLoyaltyRule;
use Sunrice\Commerce\Loyalty\EarnRules;
use Sunrice\Commerce\Loyalty\Models\LoyaltyRule;
use Sunrice\Commerce\Support\ActivityRecorder;
use Sunrice\Commerce\Support\StoreTime;

/** Loyalty → Earning's rules: what products earn, for whom and when (on top of the default rate). */
class LoyaltyRulesController extends Controller
{
    /** GET commerce/loyalty/rules (before 0.6.129): on to Loyalty → Earning, where the rules are listed. */
    public function index(): RedirectResponse
    {
        $this->guard();

        return redirect()->route('sunrice.admin.commerce.loyalty.tab', 'earning');
    }

    /**
     * The rules list on Loyalty → Earning (DataTable props): each rule in plain words,
     * "5% on Sofas, always" or "×2 on everything, 12 Dec 2026 – 14 Dec 2026".
     *
     * @return array<string, mixed>
     */
    public function table(Request $request): array
    {
        $table = TableQuery::for(LoyaltyRule::query())->searchable(['name'])->sortable(['name', 'priority', 'starts_at'])->apply($request);
        if ($table->meta()['sort'] === null) {
            $table->builder()->orderBy('type')->orderByDesc('priority')->orderBy('name');
        }
        $rows = $table->defaultPerPage(25)->paginate($request);

        return [
            'createUrl' => 'commerce/loyalty/rules/create',
            'createLabel' => 'New rule',
            ...$this->tableProps('commerce-loyalty-rules', $table, [
                new Column('name', 'Name', sortable: true),
                new Column('summary', 'Earns', type: 'datetime'),
                new Column('priority', 'Priority', sortable: true),
                new Column('status', 'Status', type: 'badge'),
            ], $rows->through(fn (Model $rule) => $rule instanceof LoyaltyRule ? [
                'id' => $rule->id,
                'href' => "commerce/loyalty/rules/{$rule->id}/edit",
                'name' => $rule->name,
                'earns' => $rule->describe(PanelNumber::decimal()),
                'summary' => $this->summary($rule),
                'priority' => $rule->priority,
                'status' => __($this->status($rule)),
                'status_tone' => match ($this->status($rule)) {
                    'Active' => 'ok', 'Scheduled' => 'info', default => 'neutral'
                },
            ] : []), [], []),
        ];
    }

    /** A rule in one line: what it earns, on what, for whom and when. */
    protected function summary(LoyaltyRule $rule): string
    {
        // Rules store ids only: the names as the rule's form shows them (a few rules, a few lookups).
        $names = function (mixed $targets): string {
            $labels = array_values(array_filter(array_map(fn (array $t): string => trim((string) $t['label']), TargetLabels::for((array) $targets))));
            if (count($labels) !== count((array) $targets)) {
                return __(':count chosen', ['count' => count((array) $targets)]);
            }

            return count($labels) > 3
                ? __(':list and :count more', ['list' => implode(', ', array_slice($labels, 0, 3)), 'count' => count($labels) - 3])
                : implode(', ', $labels);
        };
        $on = (array) $rule->targets === [] ? __('everything') : $names($rule->targets);
        $line = __(':rate on :what', ['rate' => $rule->describe(PanelNumber::decimal()), 'what' => $on]);
        if ((array) $rule->exclude !== []) {
            $line .= ' '.__('except :what', ['what' => $names($rule->exclude)]);
        }
        if ($rule->audience === 'roles') {
            $roles = array_map(fn (mixed $role): string => PickerOptions::roleName((string) $role), (array) $rule->roles);
            $line .= ', '.__('for :roles', ['roles' => implode(', ', $roles)]);
        }
        $when = trim(StoreTime::panel($rule->starts_at).' – '.StoreTime::panel($rule->ends_at), ' –');

        return $line.', '.($when !== '' ? $when : __('always'));
    }

    public function create(): Response
    {
        $this->guard();

        return $this->form(app(SaveLoyaltyRule::class)->blank());
    }

    public function edit(LoyaltyRule $rule): Response
    {
        $this->guard();

        return $this->form($rule);
    }

    public function store(Request $request): RedirectResponse
    {
        $this->guard();
        $rule = app(SaveLoyaltyRule::class)->handle(new LoyaltyRule, (array) $request->input('values', []));

        return redirect()->route('sunrice.admin.commerce.loyalty.rules.edit', $rule)->with('success', 'Loyalty rule created.');
    }

    public function update(Request $request, LoyaltyRule $rule): RedirectResponse
    {
        $this->guard();
        $save = app(SaveLoyaltyRule::class);
        FormVersion::guard($request, "loyalty-rule:{$rule->id}", fn (): array => $save->values($rule->fresh() ?? abort(404)),
            fn (): LoyaltyRule => $save->handle($rule, (array) $request->input('values', [])));

        return back()->with('success', 'Loyalty rule saved.');
    }

    public function destroy(LoyaltyRule $rule): RedirectResponse
    {
        $this->guard();
        $rule->delete();
        app(EarnRules::class)->flush();
        CatalogVersion::bump();
        app(ActivityRecorder::class)->record('deleted', "Loyalty rule: {$rule->name}", [], 'loyalty_rule');

        return redirect()->route('sunrice.admin.commerce.loyalty.tab', 'earning')->with('success', 'Loyalty rule deleted.');
    }

    public function guard(): void
    {
        $this->authorizeFeature('loyalty');
        $this->authorize('commerce.loyalty.manage');
    }

    protected function status(LoyaltyRule $rule): string
    {
        return match (true) {
            ! $rule->active => 'Off',
            $rule->starts_at?->isFuture() ?? false => 'Scheduled',
            $rule->ends_at?->isPast() ?? false => 'Ended',
            default => 'Active',
        };
    }

    protected function form(LoyaltyRule $rule): Response
    {
        $action = app(SaveLoyaltyRule::class);
        $form = SchemaForm::make($action->fields(), $action->values($rule))->action(
            $rule->exists ? route('sunrice.admin.commerce.loyalty.rules.update', $rule, false) : route('sunrice.admin.commerce.loyalty.rules.store', [], false),
            $rule->exists ? 'put' : 'post',
        );

        return $this->page('Commerce/Shared/SchemaForm', [
            'title' => $rule->exists ? $rule->name : __('New loyalty rule'),
            'form' => $form,
            'breadcrumbs' => [['label' => 'Shop', 'href' => 'commerce'], ['label' => 'Loyalty', 'href' => 'commerce/loyalty/earning']],
            'deleteUrl' => $rule->exists ? "commerce/loyalty/rules/{$rule->id}" : null,
        ]);
    }
}
