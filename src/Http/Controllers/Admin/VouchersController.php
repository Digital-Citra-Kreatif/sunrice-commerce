<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Admin;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Response;
use Sunrice\Commerce\Admin\AdminWords;
use Sunrice\Commerce\Admin\FormVersion;
use Sunrice\Commerce\Admin\PanelNumber;
use Sunrice\Commerce\Admin\SchemaForm;
use Sunrice\Commerce\Admin\Tables\Column;
use Sunrice\Commerce\Admin\Tables\TableQuery;
use Sunrice\Commerce\Promotions\Actions\GenerateVoucherCodes;
use Sunrice\Commerce\Promotions\Actions\ManageVoucherCodes;
use Sunrice\Commerce\Promotions\Actions\SaveVoucher;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;
use Sunrice\Commerce\Promotions\Vouchers\VoucherCode;
use Sunrice\Commerce\Promotions\Vouchers\VoucherCodeList;
use Sunrice\Commerce\Promotions\Vouchers\VoucherCodesCsv;
use Sunrice\Commerce\Support\ActivityRecorder;
use Sunrice\Commerce\Support\CsvExport;
use Sunrice\Commerce\Support\MoneyFormatter;
use Sunrice\Commerce\Support\StoreTime;
use Symfony\Component\HttpFoundation\StreamedResponse;

/** Shop → Vouchers: discount codes and automatic discounts. */
class VouchersController extends Controller
{
    /** A status's badge tone (others neutral). */
    private const TONES = ['Active' => 'ok'];

    /** Off, Scheduled, Expired, Used up or Active (the list's Status column and the editor's header). */
    private function status(Voucher $v): string
    {
        return match (true) {
            ! $v->active => 'Off', $v->starts_at?->isFuture() ?? false => 'Scheduled', $v->ends_at?->isPast() ?? false => 'Expired',
            $v->usage_limit !== null && $v->times_used >= $v->usage_limit => 'Used up', default => 'Active',
        };
    }

    public function index(Request $request, MoneyFormatter $money): Response
    {
        $this->guard();
        $query = Voucher::query()->withSum(['redemptions as discount_given' => fn ($q) => $q->whereNull('released_at')], 'amount');
        $table = TableQuery::for($query)->searchable(['code', 'name'])
            ->filter('kind', fn ($q, $v) => $q->where('automatic', $v === 'automatic'))
            ->sortable(['code', 'name', 'times_used', 'ends_at'])->apply($request);
        if ($table->meta()['sort'] === null) {
            $table->builder()->latest('id');
        }
        $rows = $table->defaultPerPage(25)->paginate($request);

        return $this->page('Commerce/Shared/ResourceIndex', [
            'title' => 'Vouchers',
            'description' => 'Discount codes and automatic discounts.',
            'createUrl' => 'commerce/vouchers/create',
            'createLabel' => 'New voucher',
            ...$this->tableProps('commerce-vouchers', $table, [
                new Column('code', 'Code', sortable: true),
                new Column('name', 'Name', sortable: true, wrap: true),
                new Column('discount', 'Discount', wrap: true),
                new Column('times_used', 'Used', sortable: true, type: 'number'),
                new Column('discount_given', 'Discount given', type: 'number'),
                new Column('ends_at', 'Ends', sortable: true),
                new Column('status', 'Status', type: 'badge'),
            ], $rows->through(fn (Model $v) => $v instanceof Voucher ? [
                'id' => $v->id,
                'href' => "commerce/vouchers/{$v->id}/edit",
                'code' => $v->code === null ? __('Automatic') : ($v->unique_codes ? $v->code.' '.__('(single-use codes)') : $v->code),
                'name' => $v->name,
                'discount' => Voucher::normalTiers($v->tiers) !== [] ? __('Tiers: :tiers', ['tiers' => implode(', ', array_map(fn (array $t) => __('from :amount', ['amount' => $money->format($t['min_subtotal'])]).' '
                    .($v->type === 'percent' ? ($t['value'] / 100).'%' : $money->format($t['value'])), Voucher::normalTiers($v->tiers)))]) : match ($v->type) {
                        'percent' => ($v->value / 100).'%'.($v->max_discount ? ' '.__('(max :amount)', ['amount' => $money->format($v->max_discount)]) : ''),
                        'fixed_cart' => $money->format($v->value), 'fixed_item' => __(':amount per item', ['amount' => $money->format($v->value)]),
                        'free_shipping' => __('Free shipping').($v->value > 0 ? ' '.__('(max :amount)', ['amount' => $money->format($v->value)]) : ''),
                        default => __('Buy :buy get :get', ['buy' => $v->bxgy['buy_qty'] ?? 1, 'get' => $v->bxgy['get_qty'] ?? 1]),
                    },
                'times_used' => PanelNumber::format($v->times_used).($v->usage_limit ? ' / '.PanelNumber::format($v->usage_limit) : ''),
                'discount_given' => $money->format((int) $v->getAttribute('discount_given')),
                'ends_at' => StoreTime::panel($v->ends_at, false) ?: null,
                'status' => __($status = $this->status($v)),
                'status_tone' => self::TONES[$status] ?? 'neutral',
            ] : []), [[
                'key' => 'kind', 'label' => 'Kind', 'type' => 'select', 'options' => [['value' => 'code', 'label' => 'Codes'], ['value' => 'automatic', 'label' => 'Automatic discounts']],
            ]], []),
        ]);
    }

    public function create(Request $request): Response
    {
        $this->guard();

        return $this->form(app(SaveVoucher::class)->blank($request->boolean('automatic')));
    }

    public function edit(Request $request, Voucher $voucher): Response
    {
        $this->guard();

        return $this->form($voucher->load('targets', 'customers'), $request);
    }

    public function store(Request $request): RedirectResponse
    {
        $this->guard();
        $voucher = $this->save(new Voucher, $request);

        return redirect()->route('sunrice.admin.commerce.vouchers.edit', $voucher)->with('success', 'Voucher created.');
    }

    public function update(Request $request, Voucher $voucher): RedirectResponse
    {
        $this->guard();
        FormVersion::guard($request, "voucher:{$voucher->id}", fn (): array => app(SaveVoucher::class)->values($voucher->fresh() ?? abort(404)),
            fn (): Voucher => $this->save($voucher, $request));

        return back()->with('success', 'Voucher saved.');
    }

    public function destroy(Voucher $voucher): RedirectResponse
    {
        $this->guard();
        $voucher->delete();
        app(ActivityRecorder::class)->record('deleted', 'Voucher: '.$voucher->label(), [], 'voucher');

        return redirect()->route('sunrice.admin.commerce.vouchers')->with('success', 'Voucher deleted.');
    }

    /** Shop → Vouchers → a voucher → Single-use codes → Generate: count (1–5000) and an optional prefix. */
    public function generateCodes(Request $request, Voucher $voucher, GenerateVoucherCodes $generate): RedirectResponse
    {
        $this->guard();
        $before = (int) VoucherCode::query()->where('voucher_id', $voucher->id)->max('id');
        $made = $generate->handle($voucher, (int) $request->input('count', 0), $request->filled('prefix') ? (string) $request->input('prefix') : null);

        // The list's first page (newest first) shows the new batch, highlighted.
        return redirect()->route('sunrice.admin.commerce.vouchers.edit', $voucher)
            ->with('commerce.voucher_codes.new', ['voucher' => $voucher->id, 'after' => $before])
            ->with('success', __(':count single-use codes added.', ['count' => count($made)]));
    }

    /** Switch one code off or on (disabled: bool). Only this voucher's codes. */
    public function updateCode(Request $request, Voucher $voucher, int $code, ManageVoucherCodes $manage): RedirectResponse
    {
        $this->guard();
        $row = $this->code($voucher, $code);
        $off = $request->boolean('disabled');
        $off ? $manage->disable($voucher, [$row->id]) : $manage->enable($voucher, [$row->id]);

        return back()->with('success', __($off ? 'Code :code switched off.' : 'Code :code switched on.', ['code' => $row->code]));
    }

    /** Delete one unused code. A used code stays (it belongs to its order and the reports). */
    public function destroyCode(Voucher $voucher, int $code, ManageVoucherCodes $manage): RedirectResponse
    {
        $this->guard();
        $row = $this->code($voucher, $code);
        if ($manage->delete($voucher, [$row->id])['deleted'] !== 1) {
            return back()->with('error', __('Code :code was used on an order, so it can\'t be deleted. Switch it off instead.', ['code' => $row->code]));
        }

        return back()->with('success', __('Code :code deleted.', ['code' => $row->code]));
    }

    /** The rows ticked in the list: disable, enable or delete (unused only), within this voucher's codes. */
    public function bulkCodes(Request $request, Voucher $voucher, ManageVoucherCodes $manage): RedirectResponse
    {
        $this->guard();
        $data = $request->validate(['action' => ['required', 'in:disable,enable,delete'], 'ids' => ['required', 'array', 'max:500'], 'ids.*' => ['integer']]);
        $ids = array_map('intval', $data['ids']);

        return match ($data['action']) {
            'disable' => back()->with('success', $this->counted($manage->disable($voucher, $ids), '1 code switched off.', ':count codes switched off.')),
            'enable' => back()->with('success', $this->counted($manage->enable($voucher, $ids), '1 code switched on.', ':count codes switched on.')),
            default => $this->deleted($manage->delete($voucher, $ids)),
        };
    }

    /** Delete every unused code of the voucher (confirm=1); used ones stay. */
    public function destroyUnusedCodes(Request $request, Voucher $voucher, ManageVoucherCodes $manage): RedirectResponse
    {
        $this->guard();
        $request->validate(['confirm' => ['accepted']]);

        return $this->deleted($manage->deleteUnused($voucher));
    }

    /** @param array{deleted: int, kept: int} $result */
    protected function deleted(array $result): RedirectResponse
    {
        $message = $this->counted($result['deleted'], '1 code deleted.', ':count codes deleted.');
        if ($result['kept'] > 0) {
            $message .= ' '.$this->counted($result['kept'], '1 used code kept: it belongs to its order.', ':count used codes kept: they belong to their orders.');
        }

        return back()->with('success', $message);
    }

    /** A count in words: the singular line for 1. */
    protected function counted(int $count, string $one, string $many): string
    {
        return __($count === 1 ? $one : $many, ['count' => $count]);
    }

    /** One of this voucher's codes, or 404. */
    protected function code(Voucher $voucher, int $id): VoucherCode
    {
        return VoucherCode::query()->where('voucher_id', $voucher->id)->whereKey($id)->firstOrFail();
    }

    /** The batch's codes as CSV (code, link, status, order, used at). */
    public function exportCodes(Request $request, Voucher $voucher, VoucherCodesCsv $csv, VoucherCodeList $list): StreamedResponse
    {
        $this->guard();
        // The list's search and status filter, when given (?search=&filters[status]=).
        $filtered = $request->filled('search') || $request->filled('filters') ? $list->table($voucher, $request)->builder() : null;

        return response()->streamDownload(function () use ($voucher, $csv, $filtered): void {
            $writer = CsvExport::toOutput();
            $csv->write($voucher, $writer, $filtered);
            $writer->close();
        }, 'voucher-codes-'.Str::slug((string) $voucher->code ?: (string) $voucher->id).'-'.StoreTime::now()->format('Ymd-His').'.csv', ['Content-Type' => 'text/csv']);
    }

    protected function guard(): void
    {
        $this->authorizeFeature('vouchers');
        $this->authorize('commerce.vouchers.manage');
    }

    /** @return array<int, array<string, mixed>> */
    protected function fields(): array
    {
        return app(SaveVoucher::class)->fields();
    }

    protected function form(Voucher $voucher, ?Request $request = null): Response
    {
        $values = app(SaveVoucher::class)->values($voucher);

        $status = $voucher->exists ? $this->status($voucher) : null;

        return $this->page('Commerce/Shared/SchemaForm', [
            // The voucher's name, its code as a badge to copy, then "Active · Used 3 times" (0.6.119).
            'title' => $voucher->exists ? ($voucher->name ?: $voucher->label()) : __('New voucher'),
            'description' => $voucher->exists ? __('Used :count times.', ['count' => PanelNumber::format($voucher->times_used)]) : null,
            'copy' => $voucher->exists && filled($voucher->code) ? ['text' => $voucher->code, 'label' => 'Copy code'] : null,
            'status' => $status === null ? null : ['label' => $status, 'tone' => self::TONES[$status] ?? 'neutral'],
            'form' => SchemaForm::make($this->fields(), $values)->descriptions([
                'Basics' => '',
                'How shoppers get it' => '',
                'Voucher visibility' => '',
                'Discount' => 'What the customer gets.',
                'Products' => 'Which products it applies to. Empty: all of them.',
                'Requirements' => 'What the cart must have for the voucher to apply.',
                'Customers and limits' => 'Who may use it, how often, and with which other vouchers.',
                'Schedule' => '',
            ])->action(
                $voucher->exists ? route('sunrice.admin.commerce.vouchers.update', $voucher, false) : route('sunrice.admin.commerce.vouchers.store', [], false),
                $voucher->exists ? 'put' : 'post',
            ),
            'breadcrumbs' => [['label' => 'Shop', 'href' => 'commerce'], ['label' => 'Vouchers', 'href' => 'commerce/vouchers']],
            'deleteUrl' => $voucher->exists ? "commerce/vouchers/{$voucher->id}" : null,
            'deleteConfirm' => ! $voucher->exists ? null : (($usedCodes = $voucher->automatic ? 0 : VoucherCode::query()->where('voucher_id', $voucher->id)->whereNotNull('order_id')->count()) > 0
                // Vouchers are soft-deleted: the codes stay with their orders, reports and the activity log.
                ? __('Delete ":name"? Shoppers can no longer use it or any of its single-use codes. The :count orders that used a code keep their discount and stay in reports. To stop it for now, switch off Active instead.', ['name' => $voucher->label(), 'count' => $usedCodes])
                : __('Delete ":name"? Shoppers can no longer use it. To stop it for now, switch off Active instead.', ['name' => $voucher->label()])),
            // Single-use codes: counts, Generate, Download and the list (a page of codes; partial reloads ask for `codes` only).
            // Only for a voucher saved as single-use codes, or one that still has a batch (0.6.119).
            'codes' => $voucher->exists && ! $voucher->automatic && ($voucher->unique_codes || VoucherCode::query()->where('voucher_id', $voucher->id)->exists())
                ? fn () => $this->codes($voucher, $request ?? request()) : null,
        ]);
    }

    /** @return array<string, mixed> the codes card's props (VoucherCodesPanel) */
    protected function codes(Voucher $voucher, Request $request): array
    {
        $list = app(VoucherCodeList::class);
        $totals = $list->totals($voucher);
        $table = $list->table($voucher, $request);
        $page = $table->paginate($request);
        $orders = $list->orders($page->items());
        $user = $request->user();
        $seeOrders = $user !== null && $user->can('commerce.orders.view');
        $seeCustomers = $user !== null && $user->can('commerce.customers.view');
        $new = session('commerce.voucher_codes.new');
        $labels = ['available' => 'Available', 'reserved' => 'Reserved', 'used' => 'Used', 'disabled' => 'Switched off'];
        $tones = ['available' => 'ok', 'reserved' => 'neutral', 'used' => 'neutral', 'disabled' => 'neutral'];
        $base = route('sunrice.admin.commerce.vouchers.codes.generate', $voucher, false);

        return AdminWords::props([
            'enabled' => (bool) $voucher->unique_codes,
            ...$totals,
            'generateUrl' => $base,
            'exportUrl' => route('sunrice.admin.commerce.vouchers.codes.export', $voucher, false),
            'codeUrl' => $base,
            'bulkUrl' => route('sunrice.admin.commerce.vouchers.codes.bulk', $voucher, false),
            'prefix' => $voucher->code,
            'max' => GenerateVoucherCodes::MAX,
            // Codes made by the last Generate (ids above this), highlighted once.
            'newAfter' => is_array($new) && ($new['voucher'] ?? null) === $voucher->id ? (int) ($new['after'] ?? 0) : null,
            'tableKey' => 'commerce-voucher-codes',
            'columns' => [
                new Column('code', 'Code', sortable: true),
                new Column('status', 'Status', type: 'badge'),
                new Column('order', 'Used on'),
                new Column('customer', 'Used by'),
                new Column('used_at', 'Used at', sortable: true, type: 'datetime'),
                new Column('created_at', 'Created', sortable: true),
                new Column('actions', ''),
            ],
            'meta' => $table->meta(),
            'filters' => [[
                'key' => 'status', 'label' => 'Status', 'type' => 'select',
                'options' => array_map(fn (string $s) => ['value' => $s, 'label' => $labels[$s]], VoucherCodeList::STATUSES),
            ]],
            'bulkActions' => [
                ['key' => 'disable', 'label' => 'Switch off'],
                ['key' => 'enable', 'label' => 'Switch on'],
                ['key' => 'delete', 'label' => 'Delete', 'variant' => 'destructive',
                    'confirm' => 'Delete the selected codes? Used codes are kept: they belong to their orders.'],
            ],
            'rows' => $page->through(function (Model $code) use ($orders, $seeOrders, $seeCustomers, $labels, $tones): array {
                /** @var VoucherCode $code */
                $order = $code->order_id !== null ? ($orders[$code->order_id] ?? null) : null;
                $status = VoucherCodeList::statusOf($code, $order);

                return [
                    'id' => $code->id,
                    'code' => $code->code,
                    'status' => AdminWords::say($labels[$status]),
                    'status_key' => $status,
                    'status_tone' => $tones[$status],
                    'disabled' => $code->disabled_at !== null,
                    'order' => $code->order_id === null ? null : [
                        'number' => $order !== null ? ($order->number ?? '#'.$order->id) : '#'.$code->order_id,
                        'href' => $order !== null && $seeOrders ? "commerce/orders/{$order->id}" : null,
                    ],
                    'customer' => $order === null ? null : [
                        'name' => $order->customer_name ?: $order->email,
                        'href' => $order->customer_id !== null && $seeCustomers ? "commerce/customers/{$order->customer_id}" : null,
                    ],
                    'used_at' => StoreTime::panel($code->used_at) ?: null,
                    // The batch's day; the time is in the CSV and the sort (the column must stay narrow).
                    'created_at' => StoreTime::panel($code->created_at, false) ?: null,
                    'deletable' => $code->order_id === null,
                ];
            }),
        ]);
    }

    protected function save(Voucher $voucher, Request $request): Voucher
    {
        return app(SaveVoucher::class)->handle($voucher, (array) $request->input('values', []));
    }
}
