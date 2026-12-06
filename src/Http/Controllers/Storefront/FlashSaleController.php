<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Storefront;

use Illuminate\Contracts\View\View;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\ProductQuery;
use Sunrice\Commerce\Customers\CurrentCustomer;
use Sunrice\Commerce\Promotions\Actions\RemindOfFlashSale;
use Sunrice\Commerce\Promotions\FlashSales\EndedSales;
use Sunrice\Commerce\Promotions\FlashSales\FlashSale;
use Sunrice\Commerce\Seo\StoreSeo;
use Sunrice\Commerce\Storefront\Layout;
use Sunrice\Commerce\Support\StoreTime;
use Sunrice\Commerce\Support\ValidationMessages;

/**
 * GET /flash-sale (running and upcoming sales) and /flash-sale/{slug};
 * 0.6.43: POST /flash-sale/{id}/remind ("Remind me") and GET
 * /flash-sale/_clock (the server's time, for countdowns).
 */
class FlashSaleController
{
    public function index(): View
    {
        abort_unless(commerce_feature('flash_sales'), 404);
        StoreSeo::describe(__('commerce::seo.flash_sales', ['store' => commerce_store_name()]));

        return view(Layout::view('flash-sales'), [
            'running' => FlashSale::query()->running()->orderBy('ends_at')->get(),
            'upcoming' => FlashSale::query()->upcoming()->where('show_teaser', true)->orderBy('starts_at')->limit(6)->get(),
            'seoTitle' => __('commerce::storefront.flash.title'),
        ]);
    }

    public function show(string $sale): View
    {
        abort_unless(commerce_feature('flash_sales'), 404);
        $model = FlashSale::query()->where('slug', $sale)->where('active', true)->firstOrFail();
        // 0.6.43: a sale that ended in the last 30 days says so (its countdown reloads the page at the end, and
        // reminder emails link here), with its products at their prices now; older ones are gone.
        $ended = $model->ends_at->isPast();
        abort_if(($ended && $model->ends_at->lt(now()->subDays(EndedSales::DAYS))) || ($model->starts_at->isFuture() && ! $model->show_teaser), 404);
        if ($ended) {
            request()->attributes->set('commerce.noindex', true);
        }
        StoreSeo::describe(__('commerce::seo.flash_sale', ['name' => $model->name, 'store' => commerce_store_name(), 'date' => StoreTime::date($model->ends_at)]));

        return view(Layout::view('flash-sale'), ['sale' => $model, 'products' => static::products($model), 'seoTitle' => $model->name, 'ended' => $ended]);
    }

    /** "Remind me": one email when the sale starts. */
    public function remind(Request $request, int $sale, CurrentCustomer $current, RemindOfFlashSale $remind): RedirectResponse|JsonResponse
    {
        $model = FlashSale::query()->where('active', true)->where('show_teaser', true)->findOrFail($sale);
        $customer = $current->get();
        $data = $request->validate([
            'email' => [$customer === null ? 'required' : 'nullable', 'email', 'max:255'],
        ], ValidationMessages::all());
        $remind->handle($model, (string) ($customer->email ?? $data['email']), $customer);
        $message = __('commerce::storefront.flash.remind.saved');

        return $request->expectsJson() ? response()->json(['message' => $message]) : back()->with('commerce.success', $message);
    }

    /** The server's time in milliseconds, never cached: countdowns correct a device clock that is off. */
    public function clock(): JsonResponse
    {
        return response()->json(['now' => now()->getTimestampMs()])->header('Cache-Control', 'no-store, private');
    }

    /** @return Collection<int, EntryTranslation> */
    public static function products(FlashSale $sale): Collection
    {
        $entryIds = Product::query()->whereIn('id', $sale->items()->pluck('product_id'))->pluck('entry_id')->all();

        return ProductQuery::make()->entries($entryIds)->get(100);
    }
}
