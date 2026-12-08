<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Admin;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Response;
use Sunrice\Commerce\Admin\SchemaForm;
use Sunrice\Commerce\Admin\Tables\Column;
use Sunrice\Commerce\Admin\Tables\TableQuery;
use Sunrice\Commerce\Promotions\Actions\GenerateVoucherCodes;
use Sunrice\Commerce\Promotions\Actions\SaveVoucher;
use Sunrice\Commerce\Promotions\Vouchers\Voucher;
use Sunrice\Commerce\Promotions\Vouchers\VoucherCode;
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
    private const TONES = ['Active' => 'ok', 'Scheduled' => 'info', 'Used up' => 'warning'];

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
                new Column('times_used', 'Used', sortable: true),
                new Column('discount_given', 'Discount given'),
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
                'times_used' => $v->times_used.($v->usage_limit ? " / {$v->usage_limit}" : ''),
                'discount_given' => $money->format((int) $v->getAttribute('discount_given')),
                'ends_at' => StoreTime::date($v->ends_at, 'j M Y') ?: null,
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

    public function edit(Voucher $voucher): Response
    {
        $this->guard();

        return $this->form($voucher->load('targets', 'customers'));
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
        $this->save($voucher, $request);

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
        $made = $generate->handle($voucher, (int) $request->input('count', 0), $request->filled('prefix') ? (string) $request->input('prefix') : null);

        return back()->with('success', __(':count single-use codes added.', ['count' => count($made)]));
    }

    /** The batch's codes as CSV (code, link, status, order, used at). */
    public function exportCodes(Voucher $voucher, VoucherCodesCsv $csv): StreamedResponse
    {
        $this->guard();

        return response()->streamDownload(function () use ($voucher, $csv): void {
            $writer = CsvExport::toOutput();
            $csv->write($voucher, $writer);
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

    protected function form(Voucher $voucher): Response
    {
        $values = app(SaveVoucher::class)->values($voucher);

        $status = $voucher->exists ? $this->status($voucher) : null;

        return $this->page('Commerce/Shared/SchemaForm', [
            // The voucher's name, its code as a badge to copy, then "Active · Used 3 times" (0.6.117).
            'title' => $voucher->exists ? ($voucher->name ?: $voucher->label()) : __('New voucher'),
            'description' => $voucher->exists ? __('Used :count times.', ['count' => $voucher->times_used]) : null,
            'copy' => $voucher->exists && filled($voucher->code) ? ['text' => $voucher->code, 'label' => 'Copy code'] : null,
            'status' => $status === null ? null : ['label' => $status, 'tone' => self::TONES[$status] ?? 'neutral'],
            'form' => SchemaForm::make($this->fields(), $values)->descriptions([
                'Basics' => '',
                'How shoppers get it' => '',
                'Visibility' => '',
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
            'deleteConfirm' => $voucher->exists ? __('Delete ":name"? Shoppers can no longer use it. To stop it for now, switch off Active instead.', ['name' => $voucher->label()]) : null,
            // Single-use codes: the batch's counts, Generate and Download (rendered under the form).
            // Only for a voucher saved as single-use codes (or one that still has a batch).
            'codes' => $voucher->exists && ! $voucher->automatic && ($voucher->unique_codes || VoucherCode::query()->where('voucher_id', $voucher->id)->exists()) ? [
                'enabled' => (bool) $voucher->unique_codes,
                'total' => $total = VoucherCode::query()->where('voucher_id', $voucher->id)->count(),
                'used' => $total === 0 ? 0 : VoucherCode::query()->where('voucher_id', $voucher->id)->whereNotNull('order_id')->count(),
                'generateUrl' => route('sunrice.admin.commerce.vouchers.codes.generate', $voucher, false),
                'exportUrl' => route('sunrice.admin.commerce.vouchers.codes.export', $voucher, false),
                'prefix' => $voucher->code,
                'max' => GenerateVoucherCodes::MAX,
            ] : null,
        ]);
    }

    protected function save(Voucher $voucher, Request $request): Voucher
    {
        return app(SaveVoucher::class)->handle($voucher, (array) $request->input('values', []));
    }
}
