<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Storefront;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Sunrice\Commerce\Catalog\Catalog;
use Sunrice\Commerce\Catalog\Models\Variant;
use Sunrice\Commerce\Customers\CurrentCustomer;
use Sunrice\Commerce\StockAlerts\Actions\SubscribeToStockAlert;
use Sunrice\Commerce\Support\ValidationMessages;

/** POST /stock-alerts: "email me when it's back" for a sold-out variant (honeypot, 20 an hour per address). */
class StockAlertsController extends Controller
{
    public function store(Request $request, CurrentCustomer $current, SubscribeToStockAlert $subscribe, Catalog $catalog): RedirectResponse|JsonResponse
    {
        $customer = $current->get();
        $data = $request->validate([
            'variant' => ['required', 'integer'],
            'email' => [$customer === null ? 'required' : 'nullable', 'email', 'max:255'],
        ], ValidationMessages::all());
        $variant = Variant::query()->with('product')->find($data['variant']);
        // Only for what shoppers can see: a draft or removed product's name would otherwise reach the address once it's back.
        abort_if($variant === null || $variant->product->removed_at !== null || ! $catalog->isPublished($variant->product), 404);
        $subscribe->handle($variant, (string) ($customer->email ?? $data['email']), $customer);
        // The cart notice's one-click form (`compact`) answers in its own short words.
        $message = __($request->boolean('compact') ? 'commerce::storefront.stock_alert.subscribed' : 'commerce::storefront.stock_alert.saved');

        return $request->expectsJson() ? response()->json(['message' => $message]) : back()->with('commerce.success', $message);
    }
}
