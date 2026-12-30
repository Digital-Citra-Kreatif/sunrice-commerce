<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Admin;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Response;
use Sunrice\Commerce\Admin\FormVersion;
use Sunrice\Commerce\Admin\SchemaForm;
use Sunrice\Commerce\Settings\Actions\SaveStoreSettings;
use Sunrice\Commerce\Settings\SettingsRegistry;
use Sunrice\Commerce\Settings\SettingsSection;
use Sunrice\Commerce\Settings\StoreSettings;

/** Settings → Store: one section per page, with the section menu. */
class SettingsController extends Controller
{
    /** The first section (or the Features page) this user may open. */
    public function index(Request $request, SettingsRegistry $registry): RedirectResponse
    {
        $first = array_key_first($registry->visibleTo($request->user()));
        if ($first !== null) {
            return redirect()->route('sunrice.admin.commerce.settings.show', $first);
        }
        abort_unless($request->user()->can('commerce.settings.features'), 403);

        return redirect()->route('sunrice.admin.commerce.settings.features');
    }

    public function show(Request $request, string $section, SettingsRegistry $registry, StoreSettings $settings): Response
    {
        $definition = $this->section($request, $registry, $section);
        $form = SchemaForm::make($definition->fields(), $this->values($definition, $settings))
            ->action(route('sunrice.admin.commerce.settings.update', $section, false), 'put');

        return $this->page($definition->page ?? 'Commerce/Settings/Section', [
            'section' => ['key' => $definition->key, 'label' => $definition->label],
            'sections' => static::menu($request->user()),
            'form' => $form,
        ]);
    }

    /** GET commerce/settings/loyalty (before 0.6.129): the loyalty settings live in Shop → Loyalty's tabs now. */
    public function loyalty(Request $request, SettingsRegistry $registry): RedirectResponse
    {
        $this->section($request, $registry, 'loyalty');

        return redirect()->route('sunrice.admin.commerce.loyalty.tab', 'earning');
    }

    public function update(Request $request, string $section, SettingsRegistry $registry, SaveStoreSettings $save): RedirectResponse
    {
        $definition = $this->section($request, $registry, $section);
        FormVersion::guard($request, 'settings', fn (): array => $this->values($definition, app(StoreSettings::class)), function () use ($save, $section, $request): void {
            try {
                $save->handle($section, (array) $request->input('values', []));
            } catch (ValidationException $e) {
                throw SchemaForm::prefixed($e);
            }
        });

        return back()->with('success', 'Settings saved.');
    }

    /**
     * What the section's form shows, as stored now.
     *
     * @return array<string, mixed>
     */
    protected function values(SettingsSection $section, StoreSettings $settings): array
    {
        $settings->flush();

        return array_intersect_key($settings->section($section->key), array_flip(array_column($section->fields(), 'handle')));
    }

    protected function section(Request $request, SettingsRegistry $registry, string $key): SettingsSection
    {
        $section = $registry->get($key);
        abort_if($section === null || ($section->feature !== null && ! commerce_feature($section->feature)), 404);
        abort_unless($request->user()->can($section->permission()), 403);

        return $section;
    }

    /**
     * The section menu: the sections this user may open, and Features.
     *
     * @return array<int, array{key: string, label: string, href: string}>
     */
    public static function menu(mixed $user): array
    {
        $menu = [];
        foreach (app(SettingsRegistry::class)->visibleTo($user) as $key => $section) {
            // Loyalty's settings are tabs of Shop → Loyalty (0.6.129), not a settings section.
            if ($key === 'loyalty') {
                continue;
            }
            $menu[] = ['key' => $key, 'label' => $section->label, 'href' => "commerce/settings/{$key}"];
        }
        if (commerce_feature('payments') && $user->can('commerce.settings.payments')) {
            $menu[] = ['key' => 'payments', 'label' => 'Payments', 'href' => 'commerce/settings/payments'];
        }
        if (commerce_feature('shipping') && $user->can('commerce.settings.shipping')) {
            $menu[] = ['key' => 'shipping', 'label' => 'Shipping', 'href' => 'commerce/settings/shipping'];
        }
        if ($user->can('commerce.settings.emails')) {
            $menu[] = ['key' => 'emails', 'label' => 'Emails', 'href' => 'commerce/settings/emails'];
        }
        if (commerce_feature('taxes') && $user->can('commerce.settings.taxes')) {
            $menu[] = ['key' => 'tax-rates', 'label' => 'Tax rates', 'href' => 'commerce/settings/tax-rates'];
        }
        if (commerce_feature('webhooks') && $user->can('commerce.settings.webhooks')) {
            $menu[] = ['key' => 'webhooks', 'label' => 'Webhooks', 'href' => 'commerce/settings/webhooks'];
        }
        if ($user->can('commerce.settings.features')) {
            $menu[] = ['key' => 'features', 'label' => 'Features', 'href' => 'commerce/settings/features'];
        }

        return $menu;
    }
}
