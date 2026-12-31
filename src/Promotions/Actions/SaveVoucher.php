<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Promotions\Actions;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Sunrice\Commerce\Admin\PickerOptions;
use Sunrice\Commerce\Admin\SchemaForm;
use Sunrice\Commerce\Http\Controllers\Admin\TargetLabels;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;
use Sunrice\Commerce\Promotions\Vouchers\VoucherCode;
use Sunrice\Commerce\Regions\Countries;
use Sunrice\Commerce\Regions\Region;
use Sunrice\Commerce\Support\ActivityRecorder;
use Sunrice\Commerce\Support\Staff;

/**
 * Creates or updates a voucher or automatic discount.
 * The admin form and the MCP tools both save through here, with the
 * form's values (fields()); values() gives a voucher's current ones.
 */
class SaveVoucher
{
    /** How shoppers get it (the form's `mode`): stored as `automatic` and `unique_codes`. */
    public const MODE_CODE = 'code';

    public const MODE_AUTOMATIC = 'automatic';

    public const MODE_SINGLE_USE = 'single_use';

    /** A voucher's mode from its two switches (automatic wins: an automatic discount has no codes). */
    public static function modeOf(bool $automatic, bool $uniqueCodes): string
    {
        return $automatic ? self::MODE_AUTOMATIC : ($uniqueCodes ? self::MODE_SINGLE_USE : self::MODE_CODE);
    }

    /** A new voucher with the form's defaults (a random code unless automatic). */
    public function blank(bool $automatic = false): Voucher
    {
        return new Voucher(['active' => true, 'type' => 'percent', 'value' => 1000, 'audience' => 'everyone', 'subtotal_basis' => 'cart',
            'combinable' => true, 'automatic' => $automatic, 'code' => $automatic ? null : Str::upper(Str::random(8))]);
    }

    /** @return array<int, array<string, mixed>> */
    public function fields(): array
    {
        $roles = PickerOptions::roles();
        $options = fn (array $labels) => array_map(fn ($v, $l) => ['value' => $v, 'label' => $l], array_keys($labels), $labels);

        return [
            // Basics; then how shoppers get it (one choice: a code, automatic or a batch of single-use codes),
            // whether it runs and is listed; then what it gives and when it applies (0.6.119 layout).
            ['handle' => 'name', 'section' => 'Basics', 'width' => 66, 'type' => 'text', 'label' => 'Name', 'required' => true, 'translatable' => false, 'instructions' => 'Shown to shoppers in the cart.', 'config' => ['max' => 120]],
            ['handle' => 'description', 'section' => 'Basics', 'width' => 66, 'type' => 'textarea', 'label' => 'Voucher terms', 'translatable' => false,
                'instructions' => 'Shown in the voucher details.', 'config' => ['max' => 500]],
            ['handle' => 'mode', 'section' => 'How shoppers get it', 'type' => 'select', 'label' => 'How shoppers get it', 'required' => true, 'config' => ['display' => 'radio', 'options' => [
                ['value' => self::MODE_CODE, 'label' => 'Shoppers enter a code', 'hint' => 'One code for everyone you share it with.'],
                ['value' => self::MODE_AUTOMATIC, 'label' => 'Applied automatically', 'hint' => 'No code: the cart applies it when the order qualifies.'],
                ['value' => self::MODE_SINGLE_USE, 'label' => 'Single-use codes', 'hint' => 'A batch of unique codes, each works once.'],
            ]]],
            ['handle' => 'code', 'section' => 'How shoppers get it', 'width' => 50, 'condition' => ['field' => 'mode', 'operator' => 'not_equals', 'value' => self::MODE_AUTOMATIC], 'type' => 'text', 'label' => 'Code', 'translatable' => false,
                'instructions' => 'Letters, numbers, - and _ only. For single-use codes: the batch\'s prefix.', 'validation' => ['max:64']],
            ['handle' => 'active', 'section' => 'Voucher visibility', 'type' => 'toggle', 'label' => 'Active', 'instructions' => 'Off: nobody can use it until you switch it on again.'],
            ['handle' => 'show_on_storefront', 'section' => 'Voucher visibility', 'type' => 'toggle', 'label' => 'Show on product pages',
                'instructions' => 'Listed vouchers apply automatically in the cart when the order qualifies.'],
            ['handle' => 'type', 'section' => 'Discount', 'width' => 33, 'type' => 'select', 'label' => 'Discount type', 'required' => true, 'config' => ['options' => $options([
                'percent' => 'Percent off', 'fixed_cart' => 'Amount off the order', 'fixed_item' => 'Amount off each item', 'free_shipping' => 'Free shipping', 'buy_x_get_y' => 'Buy X get Y',
            ])]],
            ['handle' => 'percent', 'section' => 'Discount', 'width' => 33, 'condition' => ['field' => 'type', 'operator' => 'equals', 'value' => 'percent'], 'type' => 'number', 'label' => 'Percent', 'config' => ['min' => 0, 'max' => 100]],
            ['handle' => 'amount', 'section' => 'Discount', 'width' => 33, 'condition' => ['match' => 'any', 'rules' => [['field' => 'type', 'operator' => 'equals', 'value' => 'fixed_cart'], ['field' => 'type', 'operator' => 'equals', 'value' => 'fixed_item'], ['field' => 'type', 'operator' => 'equals', 'value' => 'free_shipping']]], 'type' => 'commerce_money', 'label' => 'Amount', 'instructions' => 'Free shipping: the most it covers (empty: all).'],
            ['handle' => 'max_discount', 'section' => 'Discount', 'width' => 33, 'condition' => ['field' => 'type', 'operator' => 'equals', 'value' => 'percent'], 'type' => 'commerce_money', 'label' => 'Maximum discount'],
            ['handle' => 'tiers', 'section' => 'Discount', 'condition' => ['match' => 'any', 'rules' => [['field' => 'type', 'operator' => 'equals', 'value' => 'percent'], ['field' => 'type', 'operator' => 'equals', 'value' => 'fixed_cart'], ['field' => 'type', 'operator' => 'equals', 'value' => 'fixed_item']]],
                'type' => 'repeater', 'label' => 'Spend tiers', 'instructions' => 'Optional. Spend more, save more: each tier replaces the discount above it. The lowest tier is also the minimum spend.',
                // 0.6.50: one row is a "tier" ("Add a tier"); it shows the percent or the amount by the voucher's
                // discount (a row's condition reads the form's `type`), and folds to "From Rp10.000.000 · 5%".
                'config' => ['max' => 10, 'item_label' => 'tier', 'fields' => [
                    ['handle' => 'min_subtotal', 'width' => 50, 'type' => 'commerce_money', 'label' => 'From a spend of', 'config' => ['summary_prefix' => 'From ']],
                    ['handle' => 'percent', 'width' => 50, 'condition' => ['field' => 'type', 'operator' => 'equals', 'value' => 'percent'], 'type' => 'number', 'label' => 'Percent off', 'config' => ['min' => 0, 'max' => 100, 'summary_suffix' => '%']],
                    ['handle' => 'amount', 'width' => 50, 'condition' => ['field' => 'type', 'operator' => 'not_equals', 'value' => 'percent'], 'type' => 'commerce_money', 'label' => 'Amount off'],
                ]]],
            ['handle' => 'bxgy', 'section' => 'Discount', 'condition' => ['field' => 'type', 'operator' => 'equals', 'value' => 'buy_x_get_y'], 'type' => 'group', 'label' => 'Buy X get Y', 'config' => ['fields' => [
                ['handle' => 'buy_qty', 'width' => 33, 'type' => 'number', 'label' => 'Buy (units)', 'config' => ['min' => 1], 'validation' => ['integer']],
                ['handle' => 'get_qty', 'width' => 33, 'type' => 'number', 'label' => 'Get (units)', 'config' => ['min' => 1], 'validation' => ['integer']],
                ['handle' => 'get_type', 'width' => 33, 'type' => 'select', 'label' => 'Those units', 'config' => ['options' => $options(['free' => 'Free', 'percent_off' => 'Percent off', 'amount_off' => 'Amount off'])]],
                ['handle' => 'get_percent', 'width' => 50, 'condition' => ['field' => 'get_type', 'operator' => 'equals', 'value' => 'percent_off'], 'type' => 'number', 'label' => 'Percent off', 'config' => ['min' => 0, 'max' => 100]],
                ['handle' => 'get_amount', 'width' => 50, 'condition' => ['field' => 'get_type', 'operator' => 'equals', 'value' => 'amount_off'], 'type' => 'commerce_money', 'label' => 'Amount off'],
                ['handle' => 'buy_targets', 'width' => 50, 'type' => 'commerce_targets', 'label' => 'Buy from', 'instructions' => 'Empty: any product.'],
                ['handle' => 'get_targets', 'width' => 50, 'type' => 'commerce_targets', 'label' => 'Get from', 'instructions' => 'Empty: the same products.'],
            ]]],
            ['handle' => 'include', 'section' => 'Products', 'width' => 50, 'type' => 'commerce_targets', 'label' => 'Only for', 'instructions' => 'Empty: every product.'],
            ['handle' => 'exclude', 'section' => 'Products', 'width' => 50, 'type' => 'commerce_targets', 'label' => 'Except'],
            ['handle' => 'exclude_sale_items', 'section' => 'Products', 'width' => 50, 'type' => 'toggle', 'label' => 'Not for items already on sale',
                'instructions' => 'Flash sale items and items below their compare-at price.'],
            ['handle' => 'exclude_bulk_priced', 'section' => 'Products', 'width' => 50, 'type' => 'toggle', 'label' => 'Not for items at a bulk price',
                'instructions' => 'Items at a bulk (tier) price. At their normal price they still count.'],
            ['handle' => 'min_subtotal', 'section' => 'Requirements', 'width' => 50, 'type' => 'commerce_money', 'label' => 'Minimum spend'],
            ['handle' => 'max_subtotal', 'section' => 'Requirements', 'width' => 50, 'type' => 'commerce_money', 'label' => 'Maximum spend'],
            ['handle' => 'subtotal_basis', 'section' => 'Requirements', 'width' => 50, 'type' => 'select', 'label' => 'Spend counted on', 'config' => ['options' => $options(['cart' => 'The whole cart', 'eligible' => 'The eligible products only'])]],
            ['handle' => 'min_quantity', 'section' => 'Requirements', 'width' => 50, 'type' => 'number', 'label' => 'Minimum items', 'config' => ['min' => 1], 'validation' => ['integer']],
            ['handle' => 'audience', 'section' => 'Customers and limits', 'width' => 66, 'type' => 'select', 'label' => 'Who can use it', 'config' => ['options' => $options([
                'everyone' => 'Everyone', 'signed_in' => 'Signed-in customers', 'roles' => 'Customers with these roles', 'customers' => 'These customers', 'first_order' => 'First order only',
            ])]],
            ['handle' => 'roles', 'section' => 'Customers and limits', 'condition' => ['field' => 'audience', 'operator' => 'equals', 'value' => 'roles'], 'type' => 'select', 'label' => 'Roles', 'config' => ['options' => $roles, 'multiple' => true]],
            ['handle' => 'emails', 'section' => 'Customers and limits', 'condition' => ['field' => 'audience', 'operator' => 'equals', 'value' => 'customers'], 'type' => 'textarea', 'label' => 'Customer emails', 'instructions' => 'One per line.', 'config' => ['max' => 20000]],
            ['handle' => 'payment_methods', 'section' => 'Requirements', 'width' => 50, 'type' => 'commerce_choices', 'label' => 'Only with payment methods', 'translatable' => false,
                'config' => ['source' => 'payment_methods', 'creatable' => false, 'placeholder' => 'Any payment method'], 'instructions' => 'Empty: any.'],
            ['handle' => 'shipping_methods', 'section' => 'Requirements', 'width' => 50, 'type' => 'commerce_choices', 'label' => 'Only with shipping methods', 'translatable' => false,
                'config' => ['source' => 'shipping_types', 'creatable' => false, 'placeholder' => 'Any shipping method'], 'instructions' => 'Empty: any.'],
            ['handle' => 'destinations', 'section' => 'Requirements', 'type' => 'repeater', 'label' => 'Only for shipping to', 'instructions' => 'Empty: anywhere you ship.',
                'config' => ['max' => 50, 'item_label' => 'destination', 'fields' => [
                    ['handle' => 'region', 'type' => 'commerce_region', 'label' => 'Ships to', 'config' => ['depth' => 'city']],
                ]]],
            ['handle' => 'usage_limit', 'section' => 'Customers and limits', 'width' => 50, 'type' => 'number', 'label' => 'Uses in total', 'config' => ['min' => 1], 'validation' => ['integer']],
            ['handle' => 'usage_limit_per_customer', 'section' => 'Customers and limits', 'width' => 50, 'type' => 'number', 'label' => 'Uses per customer', 'config' => ['min' => 1], 'validation' => ['integer']],
            ['handle' => 'combinable', 'section' => 'Customers and limits', 'width' => 50, 'type' => 'toggle', 'label' => 'Can be combined with other vouchers'],
            ['handle' => 'exclusive', 'section' => 'Customers and limits', 'width' => 50, 'type' => 'toggle', 'label' => 'Exclusive: no other voucher with it'],
            ['handle' => 'priority', 'section' => 'Customers and limits', 'width' => 50, 'condition' => ['field' => 'mode', 'operator' => 'equals', 'value' => self::MODE_AUTOMATIC], 'type' => 'number', 'label' => 'Priority', 'instructions' => 'Higher applies first.', 'validation' => ['integer']],
            ['handle' => 'dates', 'section' => 'Schedule', 'type' => 'commerce_datetime_range', 'label' => 'When', 'instructions' => 'Empty: always.'],
        ];
    }

    /** @return array<string, mixed> */
    public function values(Voucher $voucher): array
    {
        $targets = fn (string $mode) => $voucher->exists
            ? TargetLabels::for($voucher->targets->where('mode', $mode)->map(fn ($t) => ['type' => $t->target_type, 'id' => $t->target_id])->values()->all())
            : [];
        $bxgy = (array) $voucher->bxgy + ['buy_qty' => 2, 'get_qty' => 1, 'get_type' => 'free', 'get_value' => 0];
        $values = [
            'name' => $voucher->name, 'mode' => self::modeOf((bool) $voucher->automatic, (bool) $voucher->unique_codes), 'code' => $voucher->code, 'active' => $voucher->active,
            'show_on_storefront' => (bool) $voucher->show_on_storefront, 'description' => $voucher->description, 'type' => $voucher->type,
            'percent' => $voucher->type === 'percent' ? $voucher->value / 100 : null,
            'amount' => in_array($voucher->type, ['fixed_cart', 'fixed_item', 'free_shipping'], true) && $voucher->value > 0 ? $voucher->value : null,
            'max_discount' => $voucher->max_discount,
            'tiers' => array_map(fn (array $tier) => ['min_subtotal' => $tier['min_subtotal'],
                'percent' => $voucher->type === 'percent' ? $tier['value'] / 100 : null, 'amount' => $voucher->type !== 'percent' ? $tier['value'] : null], Voucher::normalTiers($voucher->tiers)),
            'bxgy' => ['buy_qty' => $bxgy['buy_qty'], 'get_qty' => $bxgy['get_qty'], 'get_type' => $bxgy['get_type'],
                'get_percent' => $bxgy['get_type'] === 'percent_off' ? $bxgy['get_value'] / 100 : null, 'get_amount' => $bxgy['get_type'] === 'amount_off' ? $bxgy['get_value'] : null,
                'buy_targets' => $targets('buy'), 'get_targets' => $targets('get')],
            'dates' => ['start' => $voucher->starts_at?->toIso8601String(), 'end' => $voucher->ends_at?->toIso8601String()],
            'include' => $targets('include'), 'exclude' => $targets('exclude'),
            'exclude_sale_items' => $voucher->exclude_sale_items, 'exclude_bulk_priced' => (bool) $voucher->exclude_bulk_priced, 'min_subtotal' => $voucher->min_subtotal, 'max_subtotal' => $voucher->max_subtotal,
            'subtotal_basis' => $voucher->subtotal_basis, 'min_quantity' => $voucher->min_quantity, 'audience' => $voucher->audience, 'roles' => $voucher->roles ?? [],
            'emails' => $voucher->exists ? $voucher->customers->pluck('email')->filter()->implode("\n") : '',
            'payment_methods' => array_values((array) $voucher->payment_methods), 'shipping_methods' => array_values((array) $voucher->shipping_methods),
            'destinations' => array_map(fn (array $d) => ['region' => ['country' => $d['country'], 'province_code' => strlen((string) ($d['region_code'] ?? '')) === 2 ? $d['region_code'] : null,
                'city_code' => strlen((string) ($d['region_code'] ?? '')) === 5 ? $d['region_code'] : null,
                // A folded row's name ("Kota Bandung, Jawa Barat"), not "Destination 2" (0.6.67).
                'label' => self::placeName((string) $d['country'], isset($d['region_code']) ? (string) $d['region_code'] : null)]], (array) $voucher->destinations),
            'usage_limit' => $voucher->usage_limit, 'usage_limit_per_customer' => $voucher->usage_limit_per_customer,
            'combinable' => $voucher->combinable, 'exclusive' => $voucher->exclusive, 'priority' => $voucher->priority,
        ];

        return $values;
    }

    /**
     * @param  array<string, mixed>  $input  the form's values
     *
     * @throws ValidationException
     */
    public function handle(Voucher $voucher, array $input): Voucher
    {
        // Codes are stored uppercase (and deleted vouchers keep theirs).
        $input['code'] = is_string($input['code'] ?? null) ? mb_strtoupper(trim($input['code'])) : null;
        // `mode` (the form) or the older `automatic` / `unique_codes` switches (MCP agents, API callers): a switch
        // sent wins over the mode, the other half comes from the mode. Nothing sent: a code.
        $mode = is_string($input['mode'] ?? null) ? $input['mode'] : self::MODE_CODE;
        if (array_key_exists('automatic', $input) || array_key_exists('unique_codes', $input)) {
            $mode = self::modeOf(
                filter_var($input['automatic'] ?? ($mode === self::MODE_AUTOMATIC), FILTER_VALIDATE_BOOL),
                filter_var($input['unique_codes'] ?? ($mode === self::MODE_SINGLE_USE), FILTER_VALIDATE_BOOL),
            );
        }
        $input['mode'] = $mode;
        $values = SchemaForm::make($this->fields())->validate($input, [
            'mode' => ['in:'.implode(',', [self::MODE_CODE, self::MODE_AUTOMATIC, self::MODE_SINGLE_USE])],
            'code' => ['required_unless:mode,'.self::MODE_AUTOMATIC, Rule::unique('commerce_vouchers', 'code')->ignore($voucher->id),
                // 0.6.50: said "The code field format is invalid." (a regex rule) before.
                function (string $attribute, mixed $value, \Closure $fail): void {
                    if (is_string($value) && preg_match('/^[A-Za-z0-9_-]*$/', $value) !== 1) {
                        $fail(__('Use only letters, numbers, - and _ in the code (no spaces).'));
                    }
                }],
            'type' => ['in:'.implode(',', Voucher::TYPES)],
            'audience' => ['in:'.implode(',', Voucher::AUDIENCES)],
            'roles' => ['required_if:audience,roles'],
            'emails' => ['required_if:audience,customers'],
        ]);
        $fail = fn (string $key, string $message) => throw SchemaForm::prefixed(ValidationException::withMessages([$key => __($message)]));
        $value = match ($values['type']) {
            'percent' => (int) round((float) ($values['percent'] ?? 0) * 100),
            'buy_x_get_y' => 0,
            default => (int) ($values['amount'] ?? 0),
        };
        $tiered = in_array($values['type'], Voucher::TIERED_TYPES, true) && array_filter((array) ($values['tiers'] ?? [])) !== [];
        if ($values['type'] === 'percent' && (($value <= 0 && ! $tiered) || $value > 10000)) {
            $fail('percent', 'Enter a percentage between 0 and 100.');
        }
        if (in_array($values['type'], ['fixed_cart', 'fixed_item'], true) && $value <= 0 && ! $tiered) {
            $fail('amount', 'Enter the amount.');
        }
        $tiers = [];
        if (in_array($values['type'], Voucher::TIERED_TYPES, true)) {
            foreach (array_values((array) ($values['tiers'] ?? [])) as $i => $row) {
                $row = (array) $row;
                $tierValue = $values['type'] === 'percent' ? (int) round((float) ($row['percent'] ?? 0) * 100) : (int) ($row['amount'] ?? 0);
                if ((int) ($row['min_subtotal'] ?? 0) <= 0 || $tierValue <= 0 || ($values['type'] === 'percent' && $tierValue > 10000)) {
                    $fail("tiers.{$i}.min_subtotal", 'Enter the spend and the percent or amount of each tier.');
                }
                $tiers[] = ['min_subtotal' => (int) $row['min_subtotal'], 'value' => $tierValue];
            }
            $tiers = Voucher::normalTiers($tiers);
            if (count(array_unique(array_column($tiers, 'min_subtotal'))) !== count($tiers)) {
                $fail('tiers', 'Give each tier its own spend.');
            }
            // Without its own value the voucher shows (and starts at) its first tier.
            $value = $value <= 0 && $tiers !== [] ? $tiers[0]['value'] : $value;
        }
        $bxgy = null;
        if ($values['type'] === 'buy_x_get_y') {
            $b = (array) $values['bxgy'];
            $getType = in_array($b['get_type'] ?? 'free', ['free', 'percent_off', 'amount_off'], true) ? $b['get_type'] : 'free';
            $bxgy = ['buy_qty' => max(1, (int) ($b['buy_qty'] ?? 1)), 'get_qty' => max(1, (int) ($b['get_qty'] ?? 1)), 'get_type' => $getType,
                'get_value' => match ($getType) {
                    'percent_off' => (int) round((float) ($b['get_percent'] ?? 0) * 100), 'amount_off' => (int) ($b['get_amount'] ?? 0), default => 0
                }];
        }
        // Lists from the multi-selects (a comma-separated string, from older clients, reads as its parts).
        $list = fn (mixed $value): array => array_values(array_filter(array_map(fn ($v) => trim((string) $v), is_array($value) ? $value : explode(',', (string) $value))));
        $emails = array_values(array_unique(array_filter(array_map(fn ($e) => mb_strtolower(trim($e)), preg_split('/[\s,;]+/', (string) $values['emails']) ?: []),
            fn ($e) => filter_var($e, FILTER_VALIDATE_EMAIL) !== false)));

        $automatic = $values['mode'] === self::MODE_AUTOMATIC;
        if (! $automatic && filled($values['code']) && VoucherCode::query()->where('code', $values['code'])->exists()) {
            $fail('code', 'A single-use code of another voucher already has this code.');
        }

        DB::transaction(function () use ($voucher, $values, $automatic, $value, $bxgy, $tiers, $list, $emails): void {
            $voucher->fill([
                'name' => $values['name'], 'automatic' => $automatic, 'code' => $automatic ? null : $values['code'],
                'active' => (bool) $values['active'], 'type' => $values['type'], 'value' => $value,
                'show_on_storefront' => (bool) ($values['show_on_storefront'] ?? false),
                'description' => filled($values['description'] ?? null) ? trim((string) $values['description']) : null,
                'max_discount' => $values['type'] === 'percent' ? $values['max_discount'] : null, 'bxgy' => $bxgy, 'tiers' => $tiers ?: null,
                'unique_codes' => $values['mode'] === self::MODE_SINGLE_USE,
                'starts_at' => $values['dates']['start'] ?? null, 'ends_at' => $values['dates']['end'] ?? null,
                'min_subtotal' => $values['min_subtotal'], 'max_subtotal' => $values['max_subtotal'], 'subtotal_basis' => $values['subtotal_basis'] ?: 'cart',
                'min_quantity' => $values['min_quantity'], 'exclude_sale_items' => (bool) $values['exclude_sale_items'],
                'exclude_bulk_priced' => (bool) ($values['exclude_bulk_priced'] ?? false),
                'audience' => $values['audience'] ?: 'everyone', 'roles' => $values['audience'] === 'roles' ? array_values((array) $values['roles']) : null,
                'payment_methods' => $list($values['payment_methods']) ?: null, 'shipping_methods' => $list($values['shipping_methods']) ?: null,
                'destinations' => array_values(array_filter(array_map(fn ($row) => isset($row['region']['country']) ? [
                    'country' => $row['region']['country'], 'region_code' => $row['region']['city_code'] ?? $row['region']['province_code'] ?? null,
                ] : null, (array) $values['destinations']))) ?: null,
                'usage_limit' => $values['usage_limit'], 'usage_limit_per_customer' => $values['usage_limit_per_customer'],
                'combinable' => (bool) $values['combinable'], 'exclusive' => (bool) $values['exclusive'], 'priority' => (int) ($values['priority'] ?? 0),
            ])->save();
            $voucher->targets()->delete();
            foreach (['include' => $values['include'], 'exclude' => $values['exclude'], 'buy' => $values['bxgy']['buy_targets'] ?? [], 'get' => $values['bxgy']['get_targets'] ?? []] as $mode => $targets) {
                foreach ((array) $targets as $target) {
                    $voucher->targets()->create(['mode' => $mode, 'target_type' => $target['type'], 'target_id' => $target['id']]);
                }
            }
            $voucher->customers()->delete();
            if ($voucher->audience === 'customers') {
                $users = Staff::userModel();
                $ids = $users::query()->whereIn('email', $emails)->pluck('id', 'email');
                foreach ($emails as $email) {
                    $voucher->customers()->create(['email' => $email, 'customer_id' => $ids[$email] ?? null]);
                }
            }
        });
        app(ActivityRecorder::class)->record($voucher->wasRecentlyCreated ? 'created' : 'updated', 'Voucher: '.$voucher->label(), [], 'voucher');

        return $voucher;
    }

    /** A destination's name, smallest place first ("Kota Bandung, Jawa Barat"); a country without a region by its name. */
    private static function placeName(string $country, ?string $region): ?string
    {
        if ($region === null || $region === '') {
            return $country === '' ? null : Countries::name($country);
        }
        $names = Region::query()->whereIn('code', Region::lineage($region))->orderByDesc('level')->pluck('name')->all();

        return $names === [] ? $region : implode(', ', $names);
    }
}
