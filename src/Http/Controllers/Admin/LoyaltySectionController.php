<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Admin;

use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Response;
use Sunrice\Cms\Support\Locales;
use Sunrice\Commerce\Admin\AdminWords;
use Sunrice\Commerce\Admin\FormVersion;
use Sunrice\Commerce\Admin\PanelNumber;
use Sunrice\Commerce\Admin\PickerOptions;
use Sunrice\Commerce\Admin\SchemaForm;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Loyalty\EarnRules;
use Sunrice\Commerce\Loyalty\ProductPoints;
use Sunrice\Commerce\Notifications\Emails;
use Sunrice\Commerce\Settings\Actions\SaveStoreSettings;
use Sunrice\Commerce\Settings\SettingsRegistry;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Support\MoneyFormatter;

/**
 * Shop → Loyalty: every loyalty setting and list in one place, one tab each
 * (0.6.129; before, they were spread over Settings → Loyalty, Customers →
 * Loyalty rules / Loyalty points and Promotions → Gift cards). Settings tabs
 * save their own keys of the same `loyalty` settings section; each tab shows
 * to the users with its permission while the module is on.
 */
class LoyaltySectionController extends Controller
{
    /** The tabs, in order. */
    public const TABS = [
        'earning' => 'Earning',
        'spending' => 'Spending',
        'bonuses' => 'Bonuses',
        'expiry' => 'Expiry & display',
        'customers' => 'Customers',
        'gift-cards' => 'Gift cards',
    ];

    /** The `loyalty` settings each tab edits, with the card they sit in. */
    public const SETTINGS = [
        'earning' => ['earn_percent' => 'Default rate', 'min_subtotal' => 'Default rate', 'max_points' => 'Default rate', 'include' => 'Default rate', 'exclude' => 'Default rate'],
        'spending' => ['redeem_min_points' => null, 'redeem_max_points' => null, 'redeem_max_percent' => null, 'redeem_min_order' => null, 'redeem_step' => null, 'redeem_exclude_sale' => null],
        'bonuses' => ['bonus_signup' => null, 'bonus_first_order' => null, 'bonus_review' => null, 'bonus_review_verified' => null],
        'expiry' => ['expiry_days' => 'Expiry', 'expiry_reminder_days' => 'Expiry', 'show_on_product' => 'On the store'],
        'gift-cards' => ['gift_card_valid_days' => 'Gift card settings', 'gift_card_points_expiry_days' => 'Gift card settings'],
    ];

    /** Fields side by side in the tabs (the settings section stacks them). */
    protected const WIDTHS = [
        'earn_percent' => 33, 'min_subtotal' => 33, 'max_points' => 33, 'include' => 50, 'exclude' => 50,
        'expiry_days' => 50, 'expiry_reminder_days' => 50, 'gift_card_valid_days' => 50, 'gift_card_points_expiry_days' => 50,
    ];

    /** The emails linked from Expiry & display. */
    public const EMAILS = ['points_earned', 'points_expiring'];

    public const MANAGE = 'commerce.loyalty.manage';

    public const GIFT_CARDS = 'commerce.gift-cards.manage';

    /**
     * The tabs this user may open (none while the module is off).
     *
     * @return array<string, string> key => label
     */
    public static function tabs(mixed $user): array
    {
        if (! commerce_feature('loyalty') || ! is_object($user) || ! method_exists($user, 'can')) {
            return [];
        }
        $settings = $user->can(self::settingsPermission());
        $allowed = [
            'earning' => $settings || $user->can(self::MANAGE),
            'spending' => $settings,
            'bonuses' => $settings,
            'expiry' => $settings,
            'customers' => $user->can(self::MANAGE),
            'gift-cards' => $settings || $user->can(self::GIFT_CARDS),
        ];

        return array_filter(self::TABS, fn (string $key): bool => $allowed[$key], ARRAY_FILTER_USE_KEY);
    }

    public static function settingsPermission(): string
    {
        return app(SettingsRegistry::class)->get('loyalty')?->permission() ?? 'commerce.settings.loyalty';
    }

    public function show(Request $request, string $tab, StoreSettings $settings, MoneyFormatter $money): Response
    {
        $user = $request->user();
        $tabs = $this->allowedTab($request, $tab);
        $canSettings = $user->can(self::settingsPermission());

        $props = [
            'tab' => $tab,
            'tabs' => array_map(fn (string $key, string $label): array => ['key' => $key, 'label' => $label, 'href' => "commerce/loyalty/{$key}"], array_keys($tabs), $tabs),
            'form' => $canSettings && isset(self::SETTINGS[$tab]) ? $this->form($tab, $settings) : null,
        ];
        if ($tab === 'earning') {
            $props['defaultRate'] = self::percent(app(EarnRules::class)->defaultRate());
            $props['rules'] = $user->can(self::MANAGE) ? fn () => AdminWords::props(app(LoyaltyRulesController::class)->table($request)) : null;
            $props['check'] = ['url' => 'commerce/loyalty/check', 'roles' => PickerOptions::roles()];
        }
        if ($tab === 'expiry' && $user->can('commerce.settings.emails')) {
            $emails = app(Emails::class);
            $props['emails'] = array_values(array_filter(array_map(fn (string $key): ?array => ($email = $emails->get($key)) === null ? null
                : ['key' => $key, 'label' => $email->label, 'description' => $email->description, 'href' => "commerce/settings/emails/{$key}"], self::EMAILS)));
        }
        if ($tab === 'customers') {
            $props['customers'] = fn () => AdminWords::props(app(LoyaltyController::class)->table($request));
        }
        if ($tab === 'gift-cards') {
            $props['giftCards'] = $user->can(self::GIFT_CARDS) ? fn () => AdminWords::props(app(GiftCardsController::class)->table($request, $money)) : null;
        }

        return $this->page('Commerce/Loyalty/Section', $props);
    }

    /** PUT commerce/loyalty/settings/{tab}: that tab's settings only; the rest of the section stays as stored. */
    public function update(Request $request, string $tab, SaveStoreSettings $save): RedirectResponse
    {
        $this->authorizeFeature('loyalty');
        abort_unless(isset(self::SETTINGS[$tab]), 404);
        $this->authorize(self::settingsPermission());
        FormVersion::guard($request, 'settings', fn (): array => $this->values($tab, app(StoreSettings::class)), function () use ($save, $tab, $request): void {
            try {
                $save->handle('loyalty', (array) $request->input('values', []), array_keys(self::SETTINGS[$tab]));
            } catch (ValidationException $e) {
                throw SchemaForm::prefixed($e);
            }
        });

        return back()->with('success', 'Settings saved.');
    }

    /**
     * GET commerce/loyalty/check?q=sofa&role=vip: what matching products earn
     * today (at their regular price, for a customer with that role) and why.
     */
    public function check(Request $request, EarnRules $rules, ProductPoints $points, StoreSettings $settings, MoneyFormatter $money): JsonResponse
    {
        $this->authorizeFeature('loyalty');
        $user = $request->user();
        abort_unless($user->can(self::settingsPermission()) || $user->can(self::MANAGE), 403);
        $q = trim((string) $request->query('q', ''));
        if ($q === '') {
            return response()->json(['data' => []]);
        }
        $role = trim((string) $request->query('role', ''));
        $roles = $role !== '' ? [$role] : [];
        $like = '%'.str_replace(['%', '_'], ['\%', '\_'], $q).'%';
        $variants = Variant::query()
            ->select('commerce_variants.*', 't.title as product_title')
            ->join('commerce_products', 'commerce_products.id', '=', 'commerce_variants.product_id')
            ->join('sunrice_entry_translations as t', fn ($join) => $join->on('t.entry_id', '=', 'commerce_products.entry_id')->where('t.locale', Locales::default()))
            ->where('commerce_variants.active', true)->whereNull('commerce_products.removed_at')
            ->where(fn ($w) => $w->whereLike('t.title', $like)->orWhereLike('commerce_variants.sku', $like))
            ->orderBy('t.title')->orderBy('commerce_variants.position')
            ->limit(10)->with('product')->get();
        $rules->preload($variants->map(fn (Variant $v): int => (int) $v->product->entry_id)->filter()->unique()->values()->all());
        $now = CarbonImmutable::now();
        $default = $rules->defaultRate();
        $max = max(0, (int) $settings->get('loyalty.max_points', 0));

        return response()->json(['data' => $variants->map(function (Variant $variant) use ($rules, $points, $money, $now, $roles, $default, $max): array {
            $why = $rules->explain($variant, $now, $roles);
            $price = (int) $variant->price;
            $earned = intdiv($points->net($price, $variant->product->tax_class) * $why['rate'], 10000);
            $capped = $max > 0 && $earned > $max;

            return [
                'id' => $variant->id,
                'label' => implode(' — ', array_filter([(string) $variant->getAttribute('product_title'), (string) $variant->title])),
                'price' => $money->format($price),
                'rate' => self::percent($why['rate']),
                'points' => PanelNumber::format($capped ? $max : $earned),
                'capped' => $capped,
                'reason' => $this->reason($variant, $why, $default),
            ];
        })->values()]);
    }

    /**
     * Why a product earns what it does, in one line.
     *
     * @param  array{rate: int, base: int, rule: mixed, multiplier: mixed}  $why
     */
    protected function reason(Variant $variant, array $why, int $default): string
    {
        if ($variant->product->gift_card) {
            return __('Gift cards earn no points.');
        }
        $line = match (true) {
            $why['rule'] !== null => __('Rule: :rule (instead of the :default default)', ['rule' => $why['rule']->name, 'default' => self::percent($default)]),
            $default <= 0 => __('No default rate.'),
            $why['base'] === 0 => __('Left out of the default rate by Only for / Except.'),
            default => __('The default rate.'),
        };
        if ($why['multiplier'] !== null) {
            $line .= ' '.__(':times from the rule :rule.', ['times' => $why['multiplier']->describe(PanelNumber::decimal()), 'rule' => $why['multiplier']->name]);
        }

        return $line;
    }

    /** Basis points as staff read them: 250 → "2.5%", "2,5%" in Indonesian. */
    public static function percent(int $basisPoints): string
    {
        return PanelNumber::format($basisPoints / 100, 2).'%';
    }

    /**
     * 404 while the module is off or for an unknown tab, 403 without its permission.
     *
     * @return array<string, string> the user's tabs
     */
    protected function allowedTab(Request $request, string $tab): array
    {
        $this->authorizeFeature('loyalty');
        abort_unless(isset(self::TABS[$tab]), 404);
        $tabs = self::tabs($request->user());
        abort_unless(isset($tabs[$tab]), 403);

        return $tabs;
    }

    /** A settings tab's form: its fields of the loyalty section, in its cards. */
    protected function form(string $tab, StoreSettings $settings): SchemaForm
    {
        $cards = self::SETTINGS[$tab];
        $fields = [];
        foreach (app(SettingsRegistry::class)->get('loyalty')?->fields() ?? [] as $field) {
            $handle = (string) ($field['handle'] ?? '');
            if (array_key_exists($handle, $cards)) {
                $field['section'] = $cards[$handle];
                if ($cards[$handle] === null) {
                    unset($field['section']);
                }
                if (isset(self::WIDTHS[$handle])) {
                    $field['width'] = self::WIDTHS[$handle];
                }
                $fields[$handle] = $field;
            }
        }
        // The Earning tab lists the rules under the default rate: its line needn't point elsewhere.
        if (isset($fields['earn_percent'])) {
            $fields['earn_percent']['instructions'] = __('Of each completed order\'s products, after discounts (not shipping or tax). 1 point = :price. 0: none.', ['price' => app(MoneyFormatter::class)->format(1)]);
        }
        $ordered = array_values(array_filter(array_map(fn (string $h): ?array => $fields[$h] ?? null, array_keys($cards))));

        return SchemaForm::make($ordered, $this->values($tab, $settings))
            ->action(route('sunrice.admin.commerce.loyalty.settings', $tab, false), 'put');
    }

    /**
     * The tab's own settings, as stored now: what another tab saves is none of its business.
     *
     * @return array<string, mixed>
     */
    protected function values(string $tab, StoreSettings $settings): array
    {
        $settings->flush();

        return array_intersect_key($settings->section('loyalty'), self::SETTINGS[$tab]);
    }
}
