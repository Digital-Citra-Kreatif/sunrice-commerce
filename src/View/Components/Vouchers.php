<?php

declare(strict_types=1);

namespace Sunrice\Commerce\View\Components;

use Illuminate\Contracts\View\View;
use Illuminate\View\Component;
use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Commerce\Cart\CartManager;
use Sunrice\Commerce\Cart\CartView;
use Sunrice\Commerce\Catalog\ProductView;
use Sunrice\Commerce\Http\Middleware\DeferredSections;
use Sunrice\Commerce\Promotions\Vouchers\StoreVoucher;
use Sunrice\Commerce\Promotions\Vouchers\StoreVouchers;
use Sunrice\Commerce\Storefront\Layout;

/**
 * <x-commerce::vouchers :entry="$entry" /> — the store vouchers the visitor
 * can use on a product, as badges that open their details; `compact` for
 * product cards (badges up to `limit`, then "+N", linking to the product).
 * Each code's details have a Use button that puts it on the cart (UseVoucher).
 */
class Vouchers extends Component
{
    public ?ProductView $product;

    /** @var array<int, StoreVoucher> */
    public array $vouchers = [];

    public int $limit;

    public string $id;

    protected static int $count = 0;

    /** @var array<int, string>|null */
    protected ?array $usedCodes = null;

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
     * Whether a code is on the visitor's cart already (typed, kept by Use, or applied for them by
     * AutoVouchers): its Use button shows "Used". Read only where the details render (the deferred part,
     * or in place): visitors with a cart never get kept pages (Storefront\PageCache::personal()), so the
     * answer is theirs alone, and without a cart nothing is used.
     */
    public function used(?string $code): bool
    {
        if ($code === null) {
            return false;
        }
        if ($this->usedCodes === null) {
            $this->usedCodes = [];
            $cart = request()->query(DeferredSections::PARAM) === DeferredSections::VALUE || ! Deferred::defers() ? app(CartManager::class)->current() : null;
            if ($cart !== null) {
                $auto = $cart->items()->exists() ? CartView::for($cart)->autoCodes : [];
                $this->usedCodes = array_values(array_unique(array_map('strval', [...(array) $cart->vouchers, ...$auto])));
            }
        }

        return in_array($code, $this->usedCodes, true);
    }

    /**
     * @deprecated 0.6.92: the details no longer say how a voucher is used (Use puts it on the cart). Kept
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
