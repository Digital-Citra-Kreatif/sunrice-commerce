<?php

declare(strict_types=1);

namespace Sunrice\Commerce\View\Components;

use Illuminate\Contracts\View\View;
use Illuminate\View\Component;
use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Commerce\Catalog\ProductView;
use Sunrice\Commerce\Promotions\Vouchers\StoreVoucher;
use Sunrice\Commerce\Promotions\Vouchers\StoreVouchers;
use Sunrice\Commerce\Storefront\Layout;

/**
 * <x-commerce::vouchers :entry="$entry" /> — the store vouchers the visitor
 * can use on a product, as badges that open their details; `compact` for
 * product cards (badges up to `limit`, then "+N", linking to the product).
 */
class Vouchers extends Component
{
    public ?ProductView $product;

    /** @var array<int, StoreVoucher> */
    public array $vouchers = [];

    public int $limit;

    public string $id;

    protected static int $count = 0;

    public function __construct(Entry|EntryTranslation|null $entry = null, ?ProductView $product = null, public bool $compact = false, ?int $limit = null)
    {
        $this->product = $product ?? ($entry !== null ? commerce_product($entry) : null);
        $store = app(StoreVouchers::class);
        $this->vouchers = $store->forProduct($this->product);
        $this->limit = max(1, $limit ?? ($compact ? $store->cardLimit() : count($this->vouchers)));
        $this->id = 'commerce-vouchers-'.($this->product?->id() ?? 0).'-'.(++self::$count);
    }

    public function shouldRender(): bool
    {
        return $this->vouchers !== [];
    }

    /**
     * @deprecated 0.6.93: the details no longer say how a voucher is used (listed codes apply by themselves). Kept
     * empty so theme copies of the 0.6.90 partial (`$how($voucher)`) still render.
     */
    public function how(StoreVoucher $voucher): string
    {
        return '';
    }

    public function render(): View
    {
        return view(Layout::view('partials.vouchers'));
    }
}
