<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Admin;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Response;
use Sunrice\Commerce\Admin\SchemaForm;
use Sunrice\Commerce\Admin\Tables\Column;
use Sunrice\Commerce\Admin\Tables\TableQuery;
use Sunrice\Commerce\Catalog\CatalogVersion;
use Sunrice\Commerce\Loyalty\Actions\SaveLoyaltyRule;
use Sunrice\Commerce\Loyalty\EarnRules;
use Sunrice\Commerce\Loyalty\Models\LoyaltyRule;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Support\ActivityRecorder;
use Sunrice\Commerce\Support\StoreTime;

/** Shop → Customers → Loyalty rules: what products earn, for whom and when (on top of Settings → Loyalty's default rate). */
class LoyaltyRulesController extends Controller
{
    public function index(Request $request, StoreSettings $settings): Response
    {
        $this->guard();
        $table = TableQuery::for(LoyaltyRule::query())->searchable(['name'])->sortable(['name', 'priority', 'starts_at'])->apply($request);
        if ($table->meta()['sort'] === null) {
            $table->builder()->orderBy('type')->orderByDesc('priority')->orderBy('name');
        }
        $rows = $table->defaultPerPage(25)->paginate($request);
        $default = app(EarnRules::class)->defaultRate();

        return $this->page('Commerce/Shared/ResourceIndex', [
            'title' => 'Loyalty rules',
            'description' => __('Every product earns the default rate (:rate%, Settings → Loyalty) unless a rate rule covers it; multiplier rules (double points) multiply what it earns. Of several rules of a kind, the highest priority wins.', ['rate' => rtrim(rtrim(number_format($default / 100, 2, ',', ''), '0'), ',')]),
            'createUrl' => 'commerce/loyalty/rules/create',
            'createLabel' => 'New rule',
            ...$this->tableProps('commerce-loyalty-rules', $table, [
                new Column('name', 'Name', sortable: true),
                new Column('earns', 'Earns'),
                new Column('applies', 'Applies to'),
                new Column('dates', 'When'),
                new Column('priority', 'Priority', sortable: true),
                new Column('status', 'Status', type: 'badge'),
            ], $rows->through(fn (Model $rule) => $rule instanceof LoyaltyRule ? [
                'id' => $rule->id,
                'href' => "commerce/loyalty/rules/{$rule->id}/edit",
                'name' => $rule->name,
                'earns' => $rule->describe(),
                'applies' => ((array) $rule->targets === [] ? __('All products') : __(':count chosen', ['count' => count((array) $rule->targets)]))
                    .((array) $rule->exclude !== [] ? ' '.__('(except :count)', ['count' => count((array) $rule->exclude)]) : '')
                    .' · '.($rule->audience === 'roles' ? implode(', ', (array) $rule->roles) : __('every customer')),
                'dates' => trim(StoreTime::format($rule->starts_at, 'j M Y, H:i').' – '.StoreTime::format($rule->ends_at, 'j M Y, H:i'), ' –') ?: __('Always'),
                'priority' => $rule->priority,
                'status' => __($this->status($rule)),
                'status_tone' => match ($this->status($rule)) {
                    'Active' => 'ok', 'Scheduled' => 'info', default => 'neutral'
                },
            ] : []), [], []),
        ]);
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
        app(SaveLoyaltyRule::class)->handle($rule, (array) $request->input('values', []));

        return back()->with('success', 'Loyalty rule saved.');
    }

    public function destroy(LoyaltyRule $rule): RedirectResponse
    {
        $this->guard();
        $rule->delete();
        app(EarnRules::class)->flush();
        CatalogVersion::bump();
        app(ActivityRecorder::class)->record('deleted', "Loyalty rule: {$rule->name}", [], 'loyalty_rule');

        return redirect()->route('sunrice.admin.commerce.loyalty.rules')->with('success', 'Loyalty rule deleted.');
    }

    protected function guard(): void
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
            'breadcrumbs' => [['label' => 'Shop', 'href' => 'commerce'], ['label' => 'Loyalty rules', 'href' => 'commerce/loyalty/rules']],
            'deleteUrl' => $rule->exists ? "commerce/loyalty/rules/{$rule->id}" : null,
        ]);
    }
}
