<?php

declare(strict_types=1);

namespace Sunrice\Commerce\View\Components;

use Illuminate\Contracts\View\View;
use Illuminate\View\Component;
use Sunrice\Commerce\Http\Controllers\Storefront\FlashSaleController;
use Sunrice\Commerce\Promotions\FlashSales\FlashSale as Sale;
use Sunrice\Commerce\Storefront\Layout;

/**
 * <x-commerce::flash-sale /> — the running flash sale (or the one given
 * by slug) with its countdown and products; nothing when none runs.
 * `upcoming` (0.6.43): with no sale running, the next sale announced
 * before it starts (show_teaser), with "Starts in" and "Remind me"
 * (a home page section that is never empty between sales). Kept pages
 * expire when a sale starts or ends (FlashSaleSchedule), so the section
 * switches on time.
 */
class FlashSale extends Component
{
    public ?Sale $sale;

    public function __construct(?string $slug = null, public int $limit = 8, bool $upcoming = false)
    {
        if (! commerce_feature('flash_sales')) {
            $this->sale = null;

            return;
        }
        $this->sale = $slug !== null
            ? Sale::query()->running()->where('slug', $slug)->first()
            : Sale::query()->running()->orderBy('ends_at')->first();
        if ($this->sale === null && $upcoming) {
            $this->sale = Sale::query()->upcoming()->where('show_teaser', true)
                ->when($slug !== null, fn ($q) => $q->where('slug', $slug))->orderBy('starts_at')->first();
        }
    }

    public function shouldRender(): bool
    {
        return $this->sale !== null;
    }

    public function render(): View
    {
        return view(Layout::view('partials.flash-sale'), ['products' => FlashSaleController::products($this->sale)->take($this->limit)]);
    }
}
