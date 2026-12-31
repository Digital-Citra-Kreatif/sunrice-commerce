<?php

declare(strict_types=1);

namespace App\Providers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Mail\Events\MessageSending;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;
use Sunrice\Admin\Actions\Preferences\SetPanelLanguage;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Inventory\Actions\AdjustStock;
use Sunrice\Commerce\Loyalty\Actions\AdjustPoints;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Support\Staff;

/**
 * Test-only hooks for Commerce's browser suite (tests/E2E, docs/testing-e2e.md). Copied into the
 * disposable app by tests/E2E/bin/install and active only with COMMERCE_E2E=true on a local app:
 *
 * - a frozen clock per browser: the `e2e_now` cookie (ISO 8601) sets Carbon's test time for that request;
 * - outgoing mail kept in storage/e2e-mail.jsonl (sign-in codes are read from it);
 * - no rate limits (one IP runs every scenario) and a patient SQLite (parallel workers);
 * - /_e2e/* JSON endpoints the tests use to read and change stock, prices, points and orders, and to make a member of staff.
 */
final class E2eServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        if (! $this->enabled()) {
            return;
        }

        $now = $_COOKIE['e2e_now'] ?? null;
        if (is_string($now) && $now !== '') {
            Carbon::setTestNow(Carbon::parse(rawurldecode($now)));
            // Laravel clears old sessions on 2 in 100 requests, by this clock: one from a browser days
            // ahead would sign out the shoppers of the tests running beside it.
            config(['session.lottery' => [0, 100]]);
        }

        config([
            'cache.limiter' => 'array',
            'database.connections.sqlite.busy_timeout' => 10000,
            'database.connections.sqlite.journal_mode' => 'wal',
            // A deferred transaction that reads then writes fails at once with "database is locked"
            // when another worker writes meanwhile (no busy wait on the upgrade): take the write lock up front.
            'database.connections.sqlite.transaction_mode' => 'IMMEDIATE',
        ]);
    }

    public function boot(): void
    {
        if (! $this->enabled()) {
            return;
        }

        Event::listen(MessageSending::class, function (MessageSending $event): void {
            $message = $event->message;
            file_put_contents(storage_path('e2e-mail.jsonl'), json_encode([
                'to' => array_map(static fn ($address) => $address->getAddress(), $message->getTo()),
                'subject' => $message->getSubject(),
                'at' => now()->toIso8601String(),
            ])."\n", FILE_APPEND | LOCK_EX);
        });

        Route::prefix('_e2e')->group(function (): void {
            Route::get('mail', fn (Request $request): JsonResponse => response()->json($this->mail((string) $request->query('to'))));

            Route::get('variants/{sku}', fn (string $sku): JsonResponse => response()->json($this->variant($sku)));

            Route::post('variants/{sku}', function (Request $request, string $sku): JsonResponse {
                $variant = Variant::query()->where('sku', $sku)->firstOrFail();
                if ($request->has('stock')) {
                    app(AdjustStock::class)->handle($variant, (int) $request->input('stock'), true, 'correction', 'E2E');
                }
                if ($request->has('price')) {
                    DB::table($variant->getTable())->where('id', $variant->id)->update(['price' => (int) $request->input('price')]);
                }

                return response()->json($this->variant($sku));
            });

            Route::get('points', fn (Request $request): JsonResponse => response()->json([
                'points' => (int) Customer::query()->where('email', (string) $request->query('email'))->value('loyalty_points'),
            ]));

            Route::post('points', function (Request $request): JsonResponse {
                $customer = Customer::query()->where('email', (string) $request->input('email'))->firstOrFail();
                $delta = (int) $request->input('points') - (int) $customer->loyalty_points;
                if ($delta !== 0) {
                    app(AdjustPoints::class)->handle($customer, $delta, 'E2E', null);
                }

                return response()->json(['points' => (int) $customer->fresh()?->loyalty_points]);
            });

            // A member of staff who may do everything, to sign in to the admin with, in the panel language `locale` names.
            Route::post('staff', function (Request $request): JsonResponse {
                $model = Staff::userModel();
                $user = $model::query()->firstOrCreate(['email' => (string) $request->input('email')], ['name' => 'QA staff', 'password' => 'QA-staff-password-1']);
                $user->assignRole(Role::findOrCreate((string) config('sunrice-admin.super_admin_role', 'super-admin'), 'web'));
                if ($request->filled('locale')) {
                    app(SetPanelLanguage::class)->handle($user, $request->input('locale'));
                }

                return response()->json(['email' => $user->email, 'password' => 'QA-staff-password-1']);
            });

            // An order as given, for the admin's lists: it has no lines.
            Route::post('orders', fn (Request $request): JsonResponse => response()->json(['id' => Order::query()->create([
                'type' => 'order', 'order_key' => Str::random(40), 'status' => 'pending', 'payment_status' => 'unpaid', 'fulfillment_status' => 'unfulfilled',
                'currency' => 'IDR', 'placed_at' => now(), 'subtotal' => (int) $request->input('total'), ...$request->all(),
            ])->id]));

            Route::get('orders', fn (Request $request): JsonResponse => response()->json(
                Order::query()->where('email', (string) $request->query('email'))->where('type', 'order')->orderBy('id')->with('items')->get()
                    ->map(fn (Order $order): array => [
                        'number' => $order->number,
                        'key' => $order->order_key,
                        'status' => $order->status,
                        'payment_status' => $order->payment_status,
                        'subtotal' => $order->subtotal,
                        'discount_total' => $order->discount_total,
                        'shipping_total' => $order->shipping_total,
                        'fee_total' => $order->fee_total,
                        'total' => $order->total,
                        'payment_method' => $order->payment_method,
                        'shipping_method' => $order->shipping_method,
                        'items' => $order->items->map(fn ($item): array => [
                            'sku' => $item->sku, 'quantity' => $item->quantity, 'unit_price' => $item->unit_price, 'total' => $item->total,
                        ])->all(),
                    ])->all()
            ));
        });
    }

    private function enabled(): bool
    {
        return filter_var(env('COMMERCE_E2E'), FILTER_VALIDATE_BOOL) && ! $this->app->environment('production');
    }

    /** @return list<array{to: list<string>, subject: string, at: string}> */
    private function mail(string $to): array
    {
        $path = storage_path('e2e-mail.jsonl');
        $lines = is_file($path) ? file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) : [];

        return array_values(array_filter(
            array_map(static fn (string $line): array => (array) json_decode($line, true), $lines ?: []),
            static fn (array $mail): bool => $to === '' || in_array($to, (array) ($mail['to'] ?? []), true),
        ));
    }

    /** @return array<string, mixed> */
    private function variant(string $sku): array
    {
        $variant = Variant::query()->where('sku', $sku)->firstOrFail();

        return [
            'id' => $variant->id,
            'sku' => $variant->sku,
            'price' => $variant->price,
            'stock' => $variant->stock_quantity,
            'stock_status' => $variant->stock_status,
        ];
    }
}
