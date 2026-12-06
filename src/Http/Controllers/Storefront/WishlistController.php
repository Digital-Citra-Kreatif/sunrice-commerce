<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Storefront;

use Illuminate\Contracts\View\View;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Sunrice\Commerce\Cart\CartException;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Catalog\ProductViewFactory;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Storefront\Layout;
use Sunrice\Commerce\Storefront\StorefrontRoutes;
use Sunrice\Commerce\Tracking\Events as TrackingEvents;
use Sunrice\Commerce\Tracking\Tracker;
use Sunrice\Commerce\Wishlist\Wishlist;
use Sunrice\Commerce\Wishlist\WishlistManager;
use Sunrice\Commerce\Wishlist\WishlistProducts;

/** The wishlist page and the shared page (both sorted by ?sort=, WishlistProducts), add/remove (forms or JSON) and sharing. */
class WishlistController
{
    public function show(Request $request, WishlistManager $wishlists, WishlistProducts $products): View
    {
        $wishlist = $wishlists->current();
        $sort = $products->sortFrom($request);

        return view(Layout::view('wishlist'), [
            'wishlist' => $wishlist,
            'products' => $products->get($wishlist, $sort),
            'sort' => $sort,
            'sorts' => $products->sorts(),
            'shareUrl' => $wishlist?->is_shared ? StorefrontRoutes::url('commerce.wishlist.shared', ['token' => $wishlist->share_token]) : null,
            'seoTitle' => __('commerce::storefront.wishlist.title'),
            'readOnly' => false,
        ]);
    }

    public function shared(Request $request, string $token, WishlistProducts $products): View
    {
        $wishlist = Wishlist::query()->where('share_token', $token)->where('is_shared', true)->firstOrFail();
        $owner = $wishlist->customer_id === null ? null : Customer::query()->find($wishlist->customer_id)?->realName();

        $sort = $products->sortFrom($request);

        return view(Layout::view('wishlist'), ['wishlist' => $wishlist, 'products' => $products->get($wishlist, $sort),
            'sort' => $sort, 'sorts' => $products->sorts(), 'shareUrl' => null,
            'seoTitle' => __('commerce::storefront.wishlist.title'), 'readOnly' => true,
            'ownerName' => is_string($owner) ? trim($owner) : '']);
    }

    public function add(Request $request, WishlistManager $wishlists): RedirectResponse|JsonResponse
    {
        $data = $request->validate(['product' => ['required', 'integer'], 'variant' => ['nullable', 'integer']]);
        try {
            $wishlists->add((int) $data['product'], isset($data['variant']) ? (int) $data['variant'] : null);
            app(Tracker::class)->recordUsing(function () use ($data): ?array {
                $entry = Product::query()->find((int) $data['product'])?->entry();
                $view = $entry !== null ? app(ProductViewFactory::class)->forEntry($entry) : null;

                return $view !== null ? app(TrackingEvents::class)->addToWishlist($view) : null;
            });
        } catch (CartException $e) {
            return $this->respond($request, $e->getMessage(), false, $wishlists);
        }

        return $this->respond($request, __('commerce::storefront.wishlist.added'), true, $wishlists);
    }

    public function remove(Request $request, int $product, WishlistManager $wishlists): RedirectResponse|JsonResponse
    {
        $wishlists->remove($product, $request->filled('variant') ? (int) $request->input('variant') : null);

        return $this->respond($request, __('commerce::storefront.wishlist.removed'), true, $wishlists);
    }

    /** Turns the current visitor's share link on or off; JSON callers get `shared`, `url` and `message`. */
    public function share(Request $request, WishlistManager $wishlists): RedirectResponse|JsonResponse
    {
        $on = $request->boolean('on', true);
        $wishlist = $wishlists->share($on);
        $message = __('commerce::storefront.wishlist.'.($on ? 'shared' : 'unshared'));

        if ($request->expectsJson()) {
            return response()->json([
                'shared' => $on,
                'url' => $on ? StorefrontRoutes::url('commerce.wishlist.shared', ['token' => $wishlist->share_token]) : null,
                'message' => $message,
            ]);
        }

        return back()->with('commerce.success', $message);
    }

    protected function respond(Request $request, string $message, bool $ok, WishlistManager $wishlists): RedirectResponse|JsonResponse
    {
        if ($request->expectsJson()) {
            return response()->json(['message' => $message, 'count' => $wishlists->current()?->items()->count() ?? 0], $ok ? 200 : 422);
        }

        return back()->with($ok ? 'commerce.success' : 'commerce.error', $message);
    }
}
