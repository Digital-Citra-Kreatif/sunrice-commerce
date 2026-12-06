<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Admin;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Response;
use Spatie\Permission\Models\Role;
use Sunrice\Account\Admin\Accounts;
use Sunrice\Account\Auth\Actions\SendPasswordResetLink;
use Sunrice\Account\Auth\Actions\SignInWithGoogle;
use Sunrice\Account\Auth\Actions\VerifyEmail;
use Sunrice\Account\Profiles\Actions\AnonymizeAccount;
use Sunrice\Account\Settings\AccountSettings;
use Sunrice\Admin\Users\PermissionRank;
use Sunrice\Cms\Support\Locales;
use Sunrice\Commerce\Admin\PickerOptions;
use Sunrice\Commerce\Admin\Tables\Column;
use Sunrice\Commerce\Admin\Tables\TableQuery;
use Sunrice\Commerce\Customers\Actions\AnonymizeCustomer;
use Sunrice\Commerce\Customers\Actions\UpdateCustomer;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Orders\AdminOrderScopes;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\OrderStatus;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Support\ActivityRecorder;
use Sunrice\Commerce\Support\Address;
use Sunrice\Commerce\Support\CsvExport;
use Sunrice\Commerce\Support\MoneyFormatter;
use Sunrice\Commerce\Support\Staff;
use Sunrice\Commerce\Support\StoreTime;
use Symfony\Component\HttpFoundation\StreamedResponse;

/** Shop → Customers: everyone who registered or ordered. */
class CustomersController extends Controller
{
    public function index(Request $request, MoneyFormatter $money): Response
    {
        $this->authorize('commerce.customers.view');
        $table = $this->table($request);
        $rows = $table->defaultPerPage(25)->paginate($request);

        return $this->page('Commerce/Shared/ResourceIndex', [
            'title' => 'Customers',
            'description' => 'Everyone who registered or ordered.',
            'createUrl' => null,
            'exportUrl' => $request->user()->can('commerce.customers.export') ? route('sunrice.admin.commerce.customers.export', [], false) : null,
            ...$this->tableProps('commerce-customers', $table, [
                new Column('name', 'Name', sortable: true),
                new Column('email', 'Email', sortable: true),
                new Column('phone', 'Phone'),
                new Column('orders_count', 'Orders', sortable: true, type: 'number'),
                new Column('total_spent', 'Spent', sortable: true),
                new Column('last_order_at', 'Last order', sortable: true),
                new Column('account', 'Account', type: 'badge'),
            ], $rows->through(fn (Model $c) => $c instanceof Customer ? [
                'id' => $c->id,
                'href' => "commerce/customers/{$c->id}",
                'name' => $c->name ?? '—',
                'email' => $c->email,
                'phone' => $c->phone,
                'orders_count' => $c->orders_count,
                'total_spent' => $money->format($c->total_spent),
                'last_order_at' => StoreTime::date($c->last_order_at, 'j M Y') ?: null,
                'account' => __($c->deletion_requested_at ? 'Deletion requested' : ($c->user_id ? 'Registered' : 'No account yet')),
                'account_tone' => $c->deletion_requested_at ? 'warning' : ($c->user_id ? 'ok' : 'neutral'),
            ] : []), [
                ['key' => 'account', 'label' => 'Account', 'type' => 'select', 'options' => [['value' => 'registered', 'label' => 'Registered'], ['value' => 'guest', 'label' => 'No account yet']]],
                ['key' => 'marketing', 'label' => 'Marketing', 'type' => 'select', 'options' => [['value' => 'yes', 'label' => 'Accepts marketing'], ['value' => 'no', 'label' => "Doesn't"]]],
                ['key' => 'role', 'label' => 'Role', 'type' => 'select', 'options' => PickerOptions::roles(app(AccountSettings::class)->roles())],
                ['key' => 'orders', 'label' => 'Orders', 'type' => 'select', 'options' => [
                    ['value' => 'none', 'label' => 'No orders'], ['value' => 'one', 'label' => '1 order'], ['value' => 'repeat', 'label' => '2 or more'], ['value' => 'loyal', 'label' => '5 or more'],
                ]],
                ['key' => 'spent', 'label' => 'Spent', 'type' => 'select', 'options' => array_map(fn (array $b) => ['value' => $b[0], 'label' => $b[1]($money)], self::spentBands())],
                ['key' => 'joined', 'label' => 'Signed up', 'type' => 'select', 'options' => [
                    ['value' => '7d', 'label' => 'Last 7 days'], ['value' => '30d', 'label' => 'Last 30 days'], ['value' => 'month', 'label' => 'This month'], ['value' => 'year', 'label' => 'This year'],
                ]],
                ['key' => 'deletion', 'label' => 'Requests', 'type' => 'select', 'options' => [['value' => 'yes', 'label' => 'Deletion requested']]],
            ]),
        ]);
    }

    /** The filtered list as CSV (the same filters and search as the list). */
    public function export(Request $request): StreamedResponse
    {
        $this->authorize('commerce.customers.export');
        $query = $this->table($request)->builder();
        app(ActivityRecorder::class)->record('exported', 'Customers', [], 'customers');

        return response()->streamDownload(function () use ($query): void {
            $writer = CsvExport::toOutput();
            $query->reorder()->with('addresses')->chunkById(500, function ($customers) use ($writer): void {
                foreach ($customers as $c) {
                    if ($c instanceof Customer) {
                        $address = $c->addresses->firstWhere('default_shipping', true) ?? $c->addresses->first();
                        $writer->addRow(([
                            'name' => $c->name, 'email' => $c->email, 'phone' => $c->phone,
                            'account' => $c->user_id ? 'registered' : 'guest',
                            'orders' => $c->orders_count, 'spent' => $c->total_spent,
                            'last_order' => StoreTime::local($c->last_order_at)?->toDateTimeString(),
                            'accepts_marketing' => $c->accepts_marketing ? 'yes' : 'no',
                            'signed_up' => StoreTime::local($c->created_at)?->toDateTimeString(),
                            'city' => $address?->city, 'province' => $address?->province,
                        ]));
                    }
                }
            });
            $writer->close();
        }, 'customers-'.StoreTime::now()->format('Ymd-His').'.csv', ['Content-Type' => 'text/csv']);
    }

    /** The list's query: search, filters and sort. */
    protected function table(Request $request): TableQuery
    {
        $factor = 10 ** (int) app(StoreSettings::class)->get('general.currency.decimals', 0);
        $table = TableQuery::for(Customer::query()->whereNull('anonymized_at'))
            ->searchable(['name', 'email', 'phone'])
            ->filter('account', fn (Builder $q, mixed $v) => $v === 'registered' ? $q->whereNotNull('user_id') : $q->whereNull('user_id'))
            ->filter('marketing', fn (Builder $q, mixed $v) => $q->where('accepts_marketing', $v === 'yes'))
            ->filter('deletion', fn (Builder $q) => $q->whereNotNull('deletion_requested_at'))
            ->filter('role', fn (Builder $q, mixed $v) => $q->whereIn('user_id', DB::table('model_has_roles')
                ->join('roles', 'roles.id', '=', 'model_has_roles.role_id')->where('roles.name', (string) $v)
                ->where('model_has_roles.model_type', self::userMorphClass())->select('model_has_roles.model_id')))
            ->filter('orders', fn (Builder $q, mixed $v) => match ($v) {
                'none' => $q->where('orders_count', 0), 'one' => $q->where('orders_count', 1),
                'repeat' => $q->where('orders_count', '>=', 2), 'loyal' => $q->where('orders_count', '>=', 5), default => $q,
            })
            ->filter('spent', function (Builder $q, mixed $v) use ($factor) {
                foreach (self::spentBands() as [$key, , $min, $max]) {
                    if ($key === $v) {
                        $q->where('total_spent', '>=', $min * $factor);
                        if ($max !== null) {
                            $q->where('total_spent', '<', $max * $factor);
                        }
                    }
                }

                return $q;
            })
            ->filter('joined', fn (Builder $q, mixed $v) => match ($v) {
                '7d' => $q->where('created_at', '>=', StoreTime::startOfDay(StoreTime::now()->subDays(7))),
                '30d' => $q->where('created_at', '>=', StoreTime::startOfDay(StoreTime::now()->subDays(30))),
                'month' => $q->where('created_at', '>=', StoreTime::startOfDay(StoreTime::now()->startOfMonth())),
                'year' => $q->where('created_at', '>=', StoreTime::startOfDay(StoreTime::now()->startOfYear())),
                default => $q,
            })
            ->sortable(['name', 'email', 'orders_count', 'total_spent', 'last_order_at', 'created_at'])
            ->apply($request);
        if ($table->meta()['sort'] === null) {
            $table->builder()->latest('id');
        }

        return $table;
    }

    protected static function userMorphClass(): string
    {
        $class = Staff::userModel();

        return (new $class)->getMorphClass();
    }

    /**
     * Total-spent bands for the filter, in whole currency units: [key, label, min, max).
     *
     * @return array<int, array{0: string, 1: \Closure(MoneyFormatter): string, 2: int, 3: int|null}>
     */
    protected static function spentBands(): array
    {
        $factor = fn () => 10 ** (int) app(StoreSettings::class)->get('general.currency.decimals', 0);

        return [
            ['none', fn (MoneyFormatter $m) => __('Nothing yet'), 0, 1],
            ['under_1m', fn (MoneyFormatter $m) => __('Under :amount', ['amount' => $m->format(1_000_000 * $factor())]), 1, 1_000_000],
            ['1m', fn (MoneyFormatter $m) => $m->format(1_000_000 * $factor()).' – '.$m->format(5_000_000 * $factor()), 1_000_000, 5_000_000],
            ['5m', fn (MoneyFormatter $m) => __(':amount or more', ['amount' => $m->format(5_000_000 * $factor())]), 5_000_000, null],
        ];
    }

    public function show(Request $request, Customer $customer, MoneyFormatter $money): Response
    {
        $this->authorize('commerce.customers.view');
        $user = $customer->user();
        $customerRoles = app(AccountSettings::class)->roles();

        return $this->page('Commerce/Customers/Show', [
            'customer' => [
                'id' => $customer->id, 'name' => $customer->name, 'email' => $customer->email, 'phone' => $customer->phone, 'note' => $customer->note,
                'accepts_marketing' => $customer->accepts_marketing, 'locale' => $customer->locale,
                'orders_count' => $customer->orders_count, 'total_spent' => $money->format($customer->total_spent),
                'first_order_at' => $customer->first_order_at?->toIso8601String(), 'last_order_at' => $customer->last_order_at?->toIso8601String(),
                'created_at' => $customer->created_at?->toIso8601String(),
                'deletion_requested_at' => $customer->deletion_requested_at?->toIso8601String(),
                'anonymized' => $customer->anonymized_at !== null,
                'addresses' => $customer->addresses()->get()->map(fn ($a) => ['id' => $a->id, 'label' => $a->label, 'text' => Address::fromArray($a->toAddress())->format(),
                    'default_shipping' => $a->default_shipping, 'default_billing' => $a->default_billing])->all(),
            ],
            'account' => $user === null ? null : [
                'email_verified' => $user->getAttribute('email_verified_at') !== null,
                'roles' => method_exists($user, 'getRoleNames') ? $user->getRoleNames()->all() : [],
                'google' => DB::table(SignInWithGoogle::TABLE)->where('user_id', $user->getAuthIdentifier())->value('email'),
            ],
            'roleOptions' => $roleOptions = array_values(array_unique([...$customerRoles, ...self::givableRoles($request->user())])),
            'roleLabels' => collect($roleOptions)->mapWithKeys(fn (string $r) => [$r => PickerOptions::roleName($r)])->all(),
            'orders' => app(AdminOrderScopes::class)->apply(Order::query())->where('customer_id', $customer->id)->latest('placed_at')->limit(20)->get()
                ->map(fn ($o) => ['id' => $o->id, 'number' => $o->displayNumber(), 'date' => $o->placed_at?->toIso8601String(),
                    'status' => OrderStatus::label($o->status), 'total' => $money->format($o->total), 'href' => "commerce/orders/{$o->id}"])->all(),
            'can' => [
                'edit' => $request->user()->can('commerce.customers.edit'),
                'delete' => $request->user()->can('commerce.customers.delete'),
            ],
        ]);
    }

    public function update(Request $request, Customer $customer, UpdateCustomer $update): RedirectResponse
    {
        $this->authorize('commerce.customers.edit');
        $data = $request->validate([
            'name' => ['nullable', 'string', 'max:120'],
            'phone' => ['nullable', 'string', 'max:30'],
            'note' => ['nullable', 'string', 'max:5000'],
            'accepts_marketing' => ['boolean'],
            'roles' => ['array'],
            'roles.*' => ['string', Rule::exists('roles', 'name')],
        ]);
        $update->handle($customer, $data);
        $user = $customer->user();
        if ($user !== null && array_key_exists('roles', $data) && method_exists($user, 'syncRoles')) {
            // Only roles without admin access, and with less access than yours, are given or taken
            // away here; the others the account has are kept.
            $givable = self::givableRoles($request->user());
            $allowed = array_values(array_intersect((array) $data['roles'], $givable));
            $current = $user->getRoleNames()->all();
            $kept = array_values(array_diff($current, $givable));
            $next = array_values(array_unique([...$kept, ...$allowed]));
            $sortedCurrent = $current;
            sort($sortedCurrent);
            $sortedNext = $next;
            sort($sortedNext);
            if ($sortedCurrent !== $sortedNext) {
                abort_if(Accounts::isStaff($user), 403, __('Staff accounts are managed in Users.'));
                $user->syncRoles($next);
            }
        }
        app(ActivityRecorder::class)->record('updated', "Customer: {$customer->email}", [], 'customer');

        return back()->with('success', 'Customer saved.');
    }

    /**
     * Roles staff may give customers here: no admin access, and (with
     * Sunrice's PermissionRank) less access than their own.
     *
     * @return array<int, string>
     */
    protected static function givableRoles(mixed $staff): array
    {
        return Role::query()->with('permissions')->whereDoesntHave('permissions', fn ($q) => $q->where('name', 'sunrice.access'))->get()
            ->filter(fn (Role $role) => $staff instanceof Model && app(PermissionRank::class)->canManageRole($staff, $role))
            ->pluck('name')->values()->all();
    }

    public function sendPasswordReset(Customer $customer): RedirectResponse
    {
        $this->authorize('commerce.customers.edit');
        $user = $customer->user();
        abort_if($user === null, 404);
        abort_if(Accounts::isStaff($user), 403, __('Staff accounts are managed in Users.'));
        app(SendPasswordResetLink::class)->handle((string) $user->getAttribute('email'), $customer->locale ?? Locales::default());

        return back()->with('success', 'Password reset link sent.');
    }

    public function markVerified(Customer $customer): RedirectResponse
    {
        $this->authorize('commerce.customers.edit');
        $user = $customer->user();
        abort_if($user === null, 404);
        abort_if(Accounts::isStaff($user), 403, __('Staff accounts are managed in Users.'));
        app(VerifyEmail::class)->handle($user, $customer->locale ?? Locales::default());
        app(ActivityRecorder::class)->record('verified email', "Customer: {$customer->email}", [], 'customer');

        return back()->with('success', 'Email marked as verified.');
    }

    public function anonymize(Customer $customer, AnonymizeCustomer $anonymize): RedirectResponse
    {
        $this->authorize('commerce.customers.delete');
        $user = $customer->user();
        abort_if($user !== null && Accounts::isStaff($user), 403, __('Staff accounts are managed in Users.'));
        // An account's personal data goes with the account (the Accounts plugin), which has the store clear its own
        // records (the Anonymized listener); a customer without an account has only the store's.
        $user !== null ? app(AnonymizeAccount::class)->handle($user) : $anonymize->handle($customer);

        return redirect()->route('sunrice.admin.commerce.customers')->with('success', 'Personal data removed.');
    }
}
