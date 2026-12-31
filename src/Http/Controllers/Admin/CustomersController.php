<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Admin;

use Illuminate\Contracts\Auth\Access\Authorizable;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Response;
use Spatie\Permission\Models\Role;
use Sunrice\Account\Admin\Accounts;
use Sunrice\Account\Auth\Actions\SendPasswordResetLink;
use Sunrice\Account\Auth\Actions\SignInWithGoogle;
use Sunrice\Account\Auth\Actions\VerifyEmail;
use Sunrice\Account\Profiles\Actions\AnonymizeAccount;
use Sunrice\Account\Profiles\Models\Profile;
use Sunrice\Account\Settings\AccountSettings;
use Sunrice\Admin\Actions\Permissions\SyncPermissions;
use Sunrice\Admin\Preferences\Preferences;
use Sunrice\Admin\Users\PermissionRank;
use Sunrice\Cms\Support\Locales;
use Sunrice\Commerce\Admin\FormVersion;
use Sunrice\Commerce\Admin\PickerOptions;
use Sunrice\Commerce\Admin\Tables\Column;
use Sunrice\Commerce\Admin\Tables\TableQuery;
use Sunrice\Commerce\Analytics\ProductTitles;
use Sunrice\Commerce\Cart\Models\Cart;
use Sunrice\Commerce\Cart\Models\CartItem;
use Sunrice\Commerce\Checkout\Actions\ResolveCheckoutSession;
use Sunrice\Commerce\Customers\Actions\AnonymizeCustomer;
use Sunrice\Commerce\Customers\Actions\UpdateCustomer;
use Sunrice\Commerce\Customers\Listeners\RecordLastSignIn;
use Sunrice\Commerce\Customers\Models\Address as CustomerAddress;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Loyalty\Models\LoyaltyTransaction;
use Sunrice\Commerce\Orders\AdminOrderScopes;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\OrderStatus;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Support\ActivityRecorder;
use Sunrice\Commerce\Support\Address;
use Sunrice\Commerce\Support\CsvExport;
use Sunrice\Commerce\Support\MapPin;
use Sunrice\Commerce\Support\MoneyFormatter;
use Sunrice\Commerce\Support\Staff;
use Sunrice\Commerce\Support\StoreTime;
use Sunrice\Commerce\Wishlist\Wishlist;
use Sunrice\Commerce\Wishlist\WishlistItem;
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
                new Column('total_spent', 'Spent', sortable: true, type: 'number'),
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
                'last_order_at' => StoreTime::panel($c->last_order_at, false) ?: null,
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

    /** The preference that keeps which customer-page cards a staff member folded (AdminCard, lib/cards.ts). */
    public const CARDS = 'commerce.cards.customers';

    /** Orders listed on the customer page; "View all orders" opens the rest in Orders. */
    public const ORDERS_SHOWN = 10;

    /** Points movements listed on the customer page; the rest are under Loyalty points. */
    public const POINTS_SHOWN = 5;

    public function show(Request $request, Customer $customer, MoneyFormatter $money): Response
    {
        $this->authorize('commerce.customers.view');
        $staff = $request->user();
        $user = $customer->user();
        $givable = self::givableRoles($staff);
        $roles = $user !== null && method_exists($user, 'getRoleNames') ? $user->getRoleNames()->all() : [];
        $average = $customer->orders_count > 0 ? intdiv($customer->total_spent, $customer->orders_count) : null;

        return $this->page('Commerce/Customers/Show', [
            'customer' => [
                'id' => $customer->id, 'name' => $customer->name, 'email' => $customer->email, 'phone' => $customer->phone, 'note' => $customer->note,
                'accepts_marketing' => $customer->accepts_marketing, 'marketing_consent_at' => $customer->marketing_consent_at?->toIso8601String(), 'locale' => $customer->locale,
                'created_at' => $customer->created_at?->toIso8601String(),
                'deletion_requested_at' => $customer->deletion_requested_at?->toIso8601String(),
                'anonymized' => $customer->anonymized_at !== null,
                'version' => FormVersion::of($this->values($customer)),
                'addresses' => $customer->addresses()->orderByDesc('default_shipping')->orderByDesc('default_billing')->orderBy('id')->get()->map(fn (CustomerAddress $a) => [
                    'id' => $a->id, 'label' => $a->label, 'text' => Address::fromArray($a->toAddress())->format(),
                    'default_shipping' => $a->default_shipping, 'default_billing' => $a->default_billing,
                    'pin_url' => $a->latitude !== null && $a->longitude !== null ? MapPin::googleMapsUrl((string) $a->latitude, (string) $a->longitude) : null,
                ])->all(),
            ],
            'stats' => [
                'orders' => $customer->orders_count,
                // The two figures leave cancelled orders out; the page says so only when there are some.
                'has_cancelled' => Order::query()->where('customer_id', $customer->id)->where('type', 'order')->where('status', OrderStatus::CANCELLED)->exists(),
                'spent' => $money->format($customer->total_spent),
                'average' => $average !== null ? $money->format($average) : null,
                'first_order_at' => $customer->first_order_at?->toIso8601String(),
                'last_order_at' => $customer->last_order_at?->toIso8601String(),
            ],
            'account' => $user === null ? null : $this->account($user, $customer, $roles, $givable),
            // Only roles a customer may have and this staff member may give: never admin roles (see givableRoles()).
            'roleOptions' => $givable,
            'roleLabels' => collect([...$givable, ...$roles])->unique()->mapWithKeys(fn (string $r) => [$r => PickerOptions::roleName($r)])->all(),
            'orders' => $this->orders($customer, $staff, $money),
            'loyalty' => $this->loyalty($customer, $staff, $money),
            'saved' => $this->saved($customer),
            'collapsed' => app(Preferences::class)->get($staff, self::CARDS),
            'can' => [
                'edit' => $staff->can('commerce.customers.edit'),
                'delete' => $staff->can('commerce.customers.delete'),
            ],
        ]);
    }

    /**
     * The account card: verified, created, last sign-in and how they can sign in.
     *
     * @param  array<int, string>  $roles
     * @param  array<int, string>  $givable
     * @return array<string, mixed>
     */
    protected function account(Model&Authenticatable $user, Customer $customer, array $roles, array $givable): array
    {
        $verifiedAt = $user->getAttribute('email_verified_at');
        $createdAt = $user->getAttribute('created_at');
        $profile = Profile::query()->where('user_id', $user->getAuthIdentifier())->first(['password_set']);
        $last = $customer->meta[RecordLastSignIn::META] ?? null;

        return [
            'email_verified' => $verifiedAt !== null,
            'email_verified_at' => $verifiedAt instanceof \DateTimeInterface ? Carbon::instance($verifiedAt)->toIso8601String() : null,
            'created_at' => $createdAt instanceof \DateTimeInterface ? Carbon::instance($createdAt)->toIso8601String() : null,
            'roles' => $roles,
            // Roles this page doesn't give or take (admin roles, or above this staff member): shown, never edited here.
            'other_roles' => array_values(array_diff($roles, $givable)),
            'google' => DB::table(SignInWithGoogle::TABLE)->where('user_id', $user->getAuthIdentifier())->value('email'),
            'password' => $profile === null ? true : (bool) $profile->password_set,
            'code' => app(AccountSettings::class)->loginCode,
            'last_sign_in' => is_array($last) && is_string($last['at'] ?? null) ? ['at' => $last['at'], 'method' => is_string($last['method'] ?? null) ? $last['method'] : null] : null,
        ];
    }

    /**
     * The newest orders as the Orders list draws them, when this staff member may see orders.
     *
     * @return array{rows: array<int, array<string, mixed>>, total: int, url: string}|null
     */
    protected function orders(Customer $customer, mixed $staff, MoneyFormatter $money): ?array
    {
        if (! commerce_feature('orders') || ! $staff instanceof Authorizable || ! $staff->can('commerce.orders.view')) {
            return null;
        }
        $query = app(AdminOrderScopes::class)->apply(Order::query()->where('type', '!=', ResolveCheckoutSession::TYPE))->where('customer_id', $customer->id);
        $orders = (clone $query)->with('customer')
            ->withSum(['items as items_quantity' => fn (Builder $q) => $q->whereNull('parent_id')], 'quantity')
            ->latest('placed_at')->latest('id')->limit(self::ORDERS_SHOWN)->get();
        $list = app(OrdersController::class);

        return [
            // The day is enough here (the list's time made the card's table too wide).
            'rows' => $orders->map(fn (Order $o) => [...$list->row($o, $money), 'date' => StoreTime::panel($o->placed_at, false)])->all(),
            'total' => $orders->count() < self::ORDERS_SHOWN ? $orders->count() : (clone $query)->count(),
            'url' => 'commerce/orders?'.http_build_query(['filters' => ['customer' => $customer->id]]),
        ];
    }

    /**
     * Points: balance, what expires soon and the last movements, when loyalty is on and this staff member manages it.
     *
     * @return array<string, mixed>|null
     */
    protected function loyalty(Customer $customer, mixed $staff, MoneyFormatter $money): ?array
    {
        if (! commerce_feature('loyalty') || ! $staff instanceof Authorizable || ! $staff->can('commerce.loyalty.manage')) {
            return null;
        }
        $days = max(1, (int) app(StoreSettings::class)->get('loyalty.expiry_reminder_days', 14));
        $expiring = LoyaltyTransaction::query()->where('customer_id', $customer->id)->where('remaining', '>', 0)
            ->whereNotNull('expires_at')->where('expires_at', '>', now())->where('expires_at', '<=', now()->addDays($days))
            ->selectRaw('SUM(remaining) AS points, MIN(expires_at) AS first_at')->first();
        $expiringPoints = (int) ($expiring?->getAttribute('points') ?? 0);
        $firstAt = $expiring?->getAttribute('first_at');

        return [
            'balance' => $customer->loyalty_points,
            'value' => $money->format($customer->loyalty_points),
            'expiring' => $expiringPoints > 0 && $firstAt !== null ? ['points' => $expiringPoints, 'date' => Carbon::parse($firstAt)->toIso8601String()] : null,
            'recent' => LoyaltyTransaction::query()->where('customer_id', $customer->id)->latest('id')->limit(self::POINTS_SHOWN)->get()
                ->map(fn (LoyaltyTransaction $t) => [
                    'id' => $t->id, 'created_at' => $t->created_at?->toIso8601String(), 'points' => $t->points, 'note' => $t->note,
                    'kind' => __(LoyaltyController::HISTORY_TYPES[$t->kind] ?? ucfirst($t->kind)),
                ])->all(),
            'url' => "commerce/loyalty/{$customer->id}",
        ];
    }

    /**
     * What's in their bag now and what they saved, newest first.
     *
     * @return array{cart: array{lines: array<int, array{title: string, quantity: int}>, quantity: int, updated_at: string|null}|null, wishlist: array<int, array{title: string, href: string|null}>, wishlist_count: int}
     */
    protected function saved(Customer $customer): array
    {
        $cart = Cart::query()->where('customer_id', $customer->id)->where('status', 'active')->latest('last_activity_at')->latest('id')
            ->with(['items' => fn ($q) => $q->with('variant:id,product_id')])->first();
        $wishlistItems = WishlistItem::query()->whereIn('wishlist_id', Wishlist::query()->where('customer_id', $customer->id)->select('id'))
            ->latest('created_at')->latest('id')->limit(6)->get(['id', 'product_id']);
        $wishlistCount = $wishlistItems->count() < 6 ? $wishlistItems->count()
            : WishlistItem::query()->whereIn('wishlist_id', Wishlist::query()->where('customer_id', $customer->id)->select('id'))->count();
        $titles = ProductTitles::for([
            ...($cart?->items->map(fn (CartItem $i) => (int) $i->variant->product_id)->filter()->all() ?? []),
            ...$wishlistItems->pluck('product_id')->map(fn (mixed $id) => (int) $id)->all(),
        ]);
        $lines = $cart?->items->map(fn (CartItem $i) => ['title' => $titles[(int) $i->variant->product_id]['title'] ?? __('Removed product'), 'quantity' => $i->quantity])->values()->all() ?? [];

        return [
            'cart' => $lines === [] ? null : [
                'lines' => $lines,
                'quantity' => (int) array_sum(array_column($lines, 'quantity')),
                'updated_at' => $cart->last_activity_at?->toIso8601String(),
            ],
            'wishlist' => $wishlistItems->map(fn (WishlistItem $i) => $titles[(int) $i->product_id] ?? ['title' => __('Removed product'), 'href' => null])->values()->all(),
            'wishlist_count' => $wishlistCount,
        ];
    }

    public function update(Request $request, Customer $customer, UpdateCustomer $update): RedirectResponse
    {
        $this->authorize('commerce.customers.edit');
        $user = $customer->user();
        $givable = self::givableRoles($request->user());
        $current = $user !== null && method_exists($user, 'getRoleNames') ? $user->getRoleNames()->all() : [];
        $data = $request->validate([
            'name' => ['nullable', 'string', 'max:120'],
            'phone' => ['nullable', 'string', 'max:30'],
            'note' => ['nullable', 'string', 'max:5000'],
            'accepts_marketing' => ['boolean'],
            'roles' => ['array'],
            // A role this page can't give (an admin role, or one above yours) is refused, not quietly dropped;
            // roles the account already has may be sent back unchanged.
            'roles.*' => ['string', Rule::in([...$givable, ...$current])],
        ], ['roles.*.in' => __('That role can\'t be given from a customer\'s page.')]);
        FormVersion::guard($request, "customer:{$customer->id}", fn (): array => $this->values($customer->fresh() ?? abort(404)), function () use ($update, $customer, $data, $user, $givable, $current): void {
            $update->handle($customer, $data);
            $this->saveRoles($user, $data, $givable, $current);
        });
        app(ActivityRecorder::class)->record('updated', "Customer: {$customer->email}", [], 'customer');

        return back()->with('success', 'Customer saved.');
    }

    /**
     * What the customer's form changes, as stored now.
     *
     * @return array<string, mixed>
     */
    protected function values(Customer $customer): array
    {
        $user = $customer->user();

        return [
            ...$customer->only(['name', 'phone', 'note', 'accepts_marketing']),
            'roles' => $user !== null && method_exists($user, 'getRoleNames') ? $user->getRoleNames()->sort()->values()->all() : [],
        ];
    }

    /**
     * @param  array<string, mixed>  $data
     * @param  array<int, string>  $givable
     * @param  array<int, string>  $current
     */
    protected function saveRoles((Model&Authenticatable)|null $user, array $data, array $givable, array $current): void
    {
        if ($user !== null && array_key_exists('roles', $data) && method_exists($user, 'syncRoles')) {
            // Only customer roles this staff member may give are given or taken away here; the others the account has are kept.
            $allowed = array_values(array_intersect((array) $data['roles'], $givable));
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
    }

    /**
     * Roles staff may give customers here: customer roles only. Never the
     * super admin role (it opens the admin with no permission of its own,
     * so a permission check alone lets it through), never a role that opens
     * the admin or a staff role (AccountSettings::staffRoles()), and (with
     * Sunrice's PermissionRank) only roles below the staff member's own.
     *
     * @return array<int, string>
     */
    public static function givableRoles(mixed $staff): array
    {
        if (! $staff instanceof Model) {
            return [];
        }
        $staffRoles = [SyncPermissions::superAdminRole(), ...array_keys(AccountSettings::staffRoles())];

        return Role::query()->with('permissions')->whereNotIn('name', $staffRoles)
            ->whereDoesntHave('permissions', fn ($q) => $q->where('name', 'sunrice.access'))->orderBy('name')->get()
            ->filter(fn (Role $role) => app(PermissionRank::class)->canManageRole($staff, $role))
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
