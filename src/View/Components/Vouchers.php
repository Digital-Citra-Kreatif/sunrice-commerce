<?php

declare(strict_types=1);

namespace Sunrice\Commerce\View\Components;

use Illuminate\Contracts\View\View;
use Illuminate\View\Component;
use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Commerce\Catalog\ProductView;
use Sunrice\Commerce\Pricing\PricingContext;
use Sunrice\Commerce\Promotions\Vouchers\AutoVouchers;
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
     * The popup's line on how a voucher is used: an automatic discount applies by itself; a listed code
     * is applied for the shopper while "Apply the best listed voucher automatically" is on (AutoVouchers:
     * in the cart, or at checkout for codes only signed-in shoppers can get); otherwise it is entered.
     */
    public function how(StoreVoucher $voucher): string
    {
        $key = 'commerce::storefront.vouchers.';
        if ($voucher->code === null) {
            return __($key.'automatic');
        }
        if (! app(AutoVouchers::class)->enabled()) {
            return __($key.'use_code');
        }

        // AutoVouchers gives guests (the cart before sign-in) only the codes for everyone.
        return __($key.($voucher->audience !== 'everyone' && PricingContext::current()->isGuest() ? 'auto_code_checkout' : 'auto_code'));
    }

    public function render(): View
    {
        return view(Layout::view('partials.vouchers'));
    }
}
