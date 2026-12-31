<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Admin;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Response;
use Sunrice\Commerce\Admin\FormVersion;
use Sunrice\Commerce\Admin\SchemaForm;
use Sunrice\Commerce\Regions\Countries;
use Sunrice\Commerce\Regions\Region;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Shipping\Contracts\ShippingMethodType;
use Sunrice\Commerce\Shipping\Couriers;
use Sunrice\Commerce\Shipping\Models\ShippingMethod;
use Sunrice\Commerce\Shipping\Models\ShippingZone;
use Sunrice\Commerce\Shipping\ShippingTypes;
use Sunrice\Commerce\Shipping\ZoneMatcher;
use Sunrice\Commerce\Support\ActivityRecorder;

/** Settings → Store → Shipping: zones in order, their methods, courier presets. */
class ShippingController extends Controller
{
    public function index(Request $request, ShippingTypes $types, Couriers $couriers): Response
    {
        $this->guard();
        $labels = $types->options();
        $zones = ShippingZone::query()->with(['regions', 'methods'])->orderBy('position')->orderBy('id')->get();
        $coverage = [];
        $warnings = [];
        foreach ($zones as $zone) {
            if ($zone->everywhere_else) {
                continue;
            }
            $matched = [];
            foreach ($zone->regions as $region) {
                foreach ($coverage[$region->country] ?? [] as [$code, $name]) {
                    if (ZoneMatcher::covers($code, $region->region_code)) {
                        $matched[] = $name;
                        break;
                    }
                }
            }
            if ($matched !== []) {
                $warnings[$zone->id] = ['zones' => array_values(array_unique($matched)), 'all' => count($matched) === $zone->regions->count()];
            }
            foreach ($zone->regions as $region) {
                $coverage[$region->country][] = [$region->region_code, $zone->name];
            }
        }

        return $this->page('Commerce/Settings/Shipping', [
            'sections' => SettingsController::menu($request->user()),
            'zones' => $zones->map(fn (ShippingZone $zone) => [
                'id' => $zone->id,
                'name' => $zone->name,
                'everywhere_else' => $zone->everywhere_else,
                'regions' => $zone->everywhere_else ? [] : $this->regionLabels($zone),
                'overlap' => $warnings[$zone->id] ?? null,
                'edit_url' => "commerce/settings/shipping/zones/{$zone->id}/edit",
                'methods' => $zone->methods->map(fn (ShippingMethod $m) => [
                    'id' => $m->id, 'title' => $m->titleFor(), 'type' => $labels[$m->type] ?? $m->type, 'active' => $m->active, 'etd' => $m->etdFor(),
                    'edit_url' => "commerce/settings/shipping/methods/{$m->id}/edit",
                ])->values()->all(),
            ])->values()->all(),
            'types' => array_map(fn ($key, $label) => ['key' => $key, 'label' => $label], array_keys($labels), $labels),
            'couriers' => array_map(fn ($key, $c) => ['key' => $key, ...$c], array_keys($couriers->all()), $couriers->all()),
            'couriersUrl' => 'commerce/settings/shipping/couriers',
            'moveUrl' => route('sunrice.admin.commerce.settings.shipping.move', [], false),
        ]);
    }

    /** Settings → Shipping → Couriers: the presets offered when adding a shipment. */
    public function editCouriers(Request $request, Couriers $couriers): Response
    {
        $this->guard();

        return $this->page('Commerce/Settings/Section', [
            'section' => ['key' => 'shipping', 'label' => 'Courier'],
            'parent' => ['label' => 'Shipping', 'href' => 'commerce/settings/shipping'],
            'sections' => SettingsController::menu($request->user()),
            'form' => SchemaForm::make($this->courierFields(), $this->courierValues($couriers))
                ->action(route('sunrice.admin.commerce.settings.shipping.couriers.update', [], false), 'put'),
        ]);
    }

    public function updateCouriers(Request $request, Couriers $couriers): RedirectResponse
    {
        $this->guard();
        $trackingUrl = function (string $attribute, mixed $value, \Closure $fail): void {
            if (is_string($value) && trim($value) !== '' && (! preg_match('#^https?://#i', trim($value)) || ! str_contains($value, '{tracking}'))) {
                $fail(__('Use a web address with {tracking} where the tracking number goes.'));
            }
        };
        $values = SchemaForm::make($this->courierFields())->validate((array) $request->input('values', []), ['couriers.*.tracking_url' => [$trackingUrl]]);
        FormVersion::guard($request, 'settings', fn (): array => $this->courierValues($couriers), fn () => $couriers->save(array_values((array) ($values['couriers'] ?? []))));
        app(ActivityRecorder::class)->record('updated', 'Courier presets', [], 'store_setting');

        return redirect()->route('sunrice.admin.commerce.settings.shipping')->with('success', 'Courier presets saved.');
    }

    /** @return array{couriers: list<array<string, mixed>>} */
    protected function courierValues(Couriers $couriers): array
    {
        app(StoreSettings::class)->flush();
        $all = $couriers->all();

        return ['couriers' => array_map(fn ($key, $c) => ['key' => $key, 'name' => $c['name'], 'tracking_url' => $c['tracking_url'], 'active' => $c['active']], array_keys($all), $all)];
    }

    /** @return array<int, array<string, mixed>> */
    protected function courierFields(): array
    {
        return [
            ['handle' => 'couriers', 'type' => 'repeater', 'label' => 'Couriers', 'config' => ['max' => 100, 'item_label' => 'courier', 'fields' => [
                ['handle' => 'name', 'type' => 'text', 'label' => 'Name', 'required' => true, 'translatable' => false, 'width' => 33, 'config' => ['max' => 80]],
                ['handle' => 'tracking_url', 'type' => 'text', 'label' => 'Tracking link', 'translatable' => false, 'width' => 66,
                    'config' => ['max' => 500, 'placeholder' => 'https://example.com/track?awb={tracking}'],
                    'instructions' => '{tracking} is replaced with the tracking number. Empty: no tracking link.'],
                ['handle' => 'key', 'type' => 'text', 'label' => 'Code', 'translatable' => false, 'width' => 33, 'config' => ['max' => 40],
                    'instructions' => 'Saved on shipments. Empty: made from the name. Keep it once the courier is used.'],
                ['handle' => 'active', 'type' => 'toggle', 'label' => 'Offered for new shipments', 'width' => 66, 'config' => ['default' => true]],
            ]]],
        ];
    }

    public function createZone(): Response
    {
        $this->guard();

        return $this->zoneForm(null, ['regions' => [['region' => ['country' => 'ID']]]]);
    }

    public function storeZone(Request $request): RedirectResponse
    {
        $this->guard();
        $values = SchemaForm::make($this->zoneFields())->validate((array) $request->input('values', []));
        $zone = DB::transaction(function () use ($values): ShippingZone {
            $zone = ShippingZone::query()->create(['name' => $values['name'], 'everywhere_else' => (bool) $values['everywhere_else'],
                'position' => (int) ShippingZone::query()->max('position') + 1]);
            $this->syncRegions($zone, $values);

            return $zone;
        });
        app(ActivityRecorder::class)->record('created', "Shipping zone: {$zone->name}", [], 'store_setting');

        return redirect()->route('sunrice.admin.commerce.settings.shipping')->with('success', 'Zone added.');
    }

    public function editZone(ShippingZone $zone): Response
    {
        $this->guard();

        return $this->zoneForm($zone, $this->zoneValues($zone));
    }

    /** @return array<string, mixed> */
    protected function zoneValues(ShippingZone $zone): array
    {
        $regions = $zone->regions->map(function ($r) {
            $value = ['country' => $r->country];
            if ($r->region_code !== null) {
                $chain = [];
                $code = $r->region_code;
                while ($code !== null) {
                    $chain[Region::levelOf($code)] = $code;
                    $code = Region::query()->whereKey($code)->value('parent_code');
                }
                foreach ([1 => 'province_code', 2 => 'city_code', 3 => 'district_code'] as $level => $key) {
                    $value[$key] = $chain[$level] ?? null;
                }
            }

            return ['region' => $value];
        })->all();

        return ['name' => $zone->name, 'everywhere_else' => $zone->everywhere_else, 'regions' => $regions];
    }

    public function updateZone(Request $request, ShippingZone $zone): RedirectResponse
    {
        $this->guard();
        $values = SchemaForm::make($this->zoneFields())->validate((array) $request->input('values', []));
        FormVersion::guard($request, "shipping-zone:{$zone->id}", fn (): array => $this->zoneValues($zone->fresh() ?? abort(404)), fn () => DB::transaction(function () use ($zone, $values): void {
            $zone->update(['name' => $values['name'], 'everywhere_else' => (bool) $values['everywhere_else']]);
            $this->syncRegions($zone, $values);
        }));
        app(ActivityRecorder::class)->record('updated', "Shipping zone: {$zone->name}", [], 'store_setting');

        return redirect()->route('sunrice.admin.commerce.settings.shipping')->with('success', 'Zone saved.');
    }

    public function destroyZone(ShippingZone $zone): RedirectResponse
    {
        $this->guard();
        DB::transaction(function () use ($zone): void {
            $zone->methods()->delete();
            $zone->regions()->delete();
            $zone->delete();
        });
        app(ActivityRecorder::class)->record('deleted', "Shipping zone: {$zone->name}", [], 'store_setting');

        return redirect()->route('sunrice.admin.commerce.settings.shipping')->with('success', 'Zone deleted.');
    }

    public function createMethod(Request $request, ShippingZone $zone, ShippingTypes $types): Response
    {
        $this->guard();
        $type = $this->type($types, (string) $request->query('type'));

        return $this->methodForm($zone, $type, null, ['active' => true]);
    }

    public function storeMethod(Request $request, ShippingZone $zone, ShippingTypes $types): RedirectResponse
    {
        $this->guard();
        $type = $this->type($types, (string) $request->query('type', $request->input('type')));
        $values = SchemaForm::make($this->methodFields($type))->validate((array) $request->input('values', []), $this->prefixRules($type));
        $method = $zone->methods()->create([...$this->methodAttributes($values, $type), 'type' => $type::key(),
            'position' => (int) $zone->methods()->max('position') + 1]);
        app(ActivityRecorder::class)->record('created', "Shipping method: {$method->titleFor()}", [], 'store_setting');

        return redirect()->route('sunrice.admin.commerce.settings.shipping')->with('success', 'Method added.');
    }

    public function editMethod(ShippingMethod $method, ShippingTypes $types): Response
    {
        $this->guard();
        $type = $this->type($types, $method->type);

        return $this->methodForm($method->zone, $type, $method, $this->methodValues($method));
    }

    /** @return array<string, mixed> */
    protected function methodValues(ShippingMethod $method): array
    {
        return [
            'title' => $method->title, 'etd' => $method->etd, 'active' => $method->active,
            'min_subtotal' => $method->setting('min_subtotal'), 'max_subtotal' => $method->setting('max_subtotal'), 'max_weight' => $method->setting('max_weight'),
            'settings' => array_diff_key((array) $method->settings, array_flip(['min_subtotal', 'max_subtotal', 'max_weight'])),
        ];
    }

    public function updateMethod(Request $request, ShippingMethod $method, ShippingTypes $types): RedirectResponse
    {
        $this->guard();
        $type = $this->type($types, $method->type);
        $values = SchemaForm::make($this->methodFields($type))->validate((array) $request->input('values', []), $this->prefixRules($type));
        FormVersion::guard($request, "shipping-method:{$method->id}", fn (): array => $this->methodValues($method->fresh() ?? abort(404)),
            fn () => $method->update($this->methodAttributes($values, $type)));
        app(ActivityRecorder::class)->record('updated', "Shipping method: {$method->titleFor()}", [], 'store_setting');

        return redirect()->route('sunrice.admin.commerce.settings.shipping')->with('success', 'Method saved.');
    }

    public function destroyMethod(ShippingMethod $method): RedirectResponse
    {
        $this->guard();
        $method->delete();

        return redirect()->route('sunrice.admin.commerce.settings.shipping')->with('success', 'Method deleted.');
    }

    /** Move a zone or a method one place up or down. */
    public function move(Request $request): RedirectResponse
    {
        $this->guard();
        $data = $request->validate(['kind' => ['required', 'in:zone,method'], 'id' => ['required', 'integer'], 'direction' => ['required', 'in:up,down']]);
        DB::transaction(function () use ($data): void {
            $items = $data['kind'] === 'zone'
                ? ShippingZone::query()->orderBy('position')->orderBy('id')->get()
                : ShippingMethod::query()->where('zone_id', ShippingMethod::query()->findOrFail($data['id'])->zone_id)->orderBy('position')->orderBy('id')->get();
            $ids = $items->pluck('id')->all();
            $at = array_search((int) $data['id'], $ids, true);
            $to = $data['direction'] === 'up' ? $at - 1 : $at + 1;
            if ($at === false || ! isset($ids[$to])) {
                return;
            }
            [$ids[$at], $ids[$to]] = [$ids[$to], $ids[$at]];
            foreach ($ids as $position => $id) {
                $items->firstWhere('id', $id)?->forceFill(['position' => $position])->save();
            }
        });

        return back();
    }

    protected function guard(): void
    {
        $this->authorizeFeature('shipping');
        $this->authorize('commerce.settings.shipping');
    }

    /** @param  array<string, mixed>  $values */
    protected function zoneForm(?ShippingZone $zone, array $values): Response
    {
        $form = SchemaForm::make($this->zoneFields(), $values)->action($zone === null
            ? route('sunrice.admin.commerce.settings.shipping.zones.store', [], false)
            : route('sunrice.admin.commerce.settings.shipping.zones.update', $zone, false), $zone === null ? 'post' : 'put');

        return $this->page('Commerce/Shared/SchemaForm', [
            'settingsNavigation' => ['sections' => SettingsController::menu(request()->user()), 'current' => 'shipping'],
            'title' => $zone === null ? __('New shipping zone') : $zone->name,
            'description' => 'Zones are checked in order; the first that matches the address gives its methods.',
            'form' => $form,
            'breadcrumbs' => [['label' => 'Shop', 'href' => 'commerce'], ['label' => 'Store settings', 'href' => 'commerce/settings'], ['label' => 'Shipping', 'href' => 'commerce/settings/shipping']],
            'deleteUrl' => $zone === null ? null : "commerce/settings/shipping/zones/{$zone->id}",
            'deleteConfirm' => 'Delete this zone and its methods?',
        ]);
    }

    /** @return array<int, array<string, mixed>> */
    protected function zoneFields(): array
    {
        return [
            ['handle' => 'name', 'type' => 'text', 'label' => 'Zone name', 'required' => true, 'translatable' => false, 'config' => ['max' => 120]],
            ['handle' => 'everywhere_else', 'type' => 'toggle', 'label' => 'Everywhere else', 'instructions' => 'Catches addresses no other zone matches; its regions are ignored.'],
            ['handle' => 'regions', 'type' => 'repeater', 'label' => 'Regions', 'instructions' => 'A country, or in Indonesia a province, city or district (and everything in it).', 'config' => ['max' => 500, 'item_label' => 'region', 'fields' => [
                ['handle' => 'region', 'type' => 'commerce_region', 'label' => 'Region', 'config' => ['depth' => 'district']],
            ]]],
        ];
    }

    /** @param  array<string, mixed>  $values */
    protected function syncRegions(ShippingZone $zone, array $values): void
    {
        $zone->regions()->delete();
        $seen = [];
        foreach ((array) ($values['regions'] ?? []) as $row) {
            $region = (array) ($row['region'] ?? []);
            $country = strtoupper((string) ($region['country'] ?? ''));
            if ($country === '' || ! Countries::exists($country)) {
                continue;
            }
            $code = $country === 'ID' ? ($region['district_code'] ?? $region['city_code'] ?? $region['province_code'] ?? null) : null;
            $key = $country.'|'.$code;
            if (! isset($seen[$key])) {
                $zone->regions()->create(['country' => $country, 'region_code' => $code]);
                $seen[$key] = true;
            }
        }
    }

    /** @return array<int, string> */
    protected function regionLabels(ShippingZone $zone): array
    {
        $names = Region::query()->whereIn('code', $zone->regions->pluck('region_code')->filter()->all())->pluck('name', 'code');

        return $zone->regions->map(fn ($r) => $r->region_code === null ? Countries::name($r->country) : (string) ($names[$r->region_code] ?? $r->region_code))->values()->all();
    }

    protected function type(ShippingTypes $types, string $key): ShippingMethodType
    {
        $type = $types->get($key);
        abort_if($type === null, 404);

        return $type;
    }

    /** @param  array<string, mixed>  $values */
    protected function methodForm(ShippingZone $zone, ShippingMethodType $type, ?ShippingMethod $method, array $values): Response
    {
        $form = SchemaForm::make($this->methodFields($type), $values)->action($method === null
            ? route('sunrice.admin.commerce.settings.shipping.methods.store', ['zone' => $zone, 'type' => $type::key()], false)
            : route('sunrice.admin.commerce.settings.shipping.methods.update', $method, false), $method === null ? 'post' : 'put');

        return $this->page('Commerce/Shared/SchemaForm', [
            'settingsNavigation' => ['sections' => SettingsController::menu(request()->user()), 'current' => 'shipping'],
            'title' => $method === null ? __('New :type method', ['type' => __($type->label())]) : $method->titleFor(),
            'description' => __($type->label())." · {$zone->name}",
            'form' => $form,
            'breadcrumbs' => [['label' => 'Shop', 'href' => 'commerce'], ['label' => 'Store settings', 'href' => 'commerce/settings'], ['label' => 'Shipping', 'href' => 'commerce/settings/shipping']],
            'deleteUrl' => $method === null ? null : "commerce/settings/shipping/methods/{$method->id}",
            'deleteConfirm' => 'Delete this shipping method?',
        ]);
    }

    /** @return array<int, array<string, mixed>> */
    protected function methodFields(ShippingMethodType $type): array
    {
        $perLanguage = fn (string $handle, string $label, bool $required): array => SchemaForm::perLanguage($handle, $label, 'text', 120, requireMain: $required);

        return [
            $perLanguage('title', 'Title', true),
            $perLanguage('etd', 'Estimated delivery (e.g. 2–3 days)', false),
            ['handle' => 'active', 'type' => 'toggle', 'label' => 'Active'],
            ['handle' => 'settings', 'type' => 'group', 'label' => $type->label(), 'config' => ['fields' => $type->settingsSchema()]],
            ['handle' => 'min_subtotal', 'type' => 'commerce_money', 'label' => 'Only from a subtotal of'],
            ['handle' => 'max_subtotal', 'type' => 'commerce_money', 'label' => 'Only up to a subtotal of'],
            ['handle' => 'max_weight', 'type' => 'number', 'label' => 'Only up to a weight of (kg)', 'config' => ['min' => 0]],
        ];
    }

    /** @return array<string, mixed> the type's own rules, under settings. */
    protected function prefixRules(ShippingMethodType $type): array
    {
        $rules = [];
        foreach ($type->settingsRules() as $key => $rule) {
            $rules["settings.{$key}"] = $rule;
        }

        return $rules;
    }

    /**
     * @param  array<string, mixed>  $values
     * @return array<string, mixed>
     */
    protected function methodAttributes(array $values, ShippingMethodType $type): array
    {
        $settings = (array) ($values['settings'] ?? []);
        foreach (['min_subtotal', 'max_subtotal', 'max_weight'] as $key) {
            $settings[$key] = $values[$key] === '' ? null : $values[$key];
        }

        return ['title' => (array) $values['title'], 'etd' => (array) $values['etd'], 'active' => (bool) $values['active'], 'settings' => $settings];
    }
}
