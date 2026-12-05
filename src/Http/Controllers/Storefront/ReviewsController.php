<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Storefront;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Routing\Controller;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Customers\CurrentCustomer;
use Sunrice\Commerce\Reviews\Actions\SubmitReview;
use Sunrice\Commerce\Reviews\Models\Review;
use Sunrice\Commerce\Storefront\Layout;
use Sunrice\Commerce\Support\ValidationMessages;

/**
 * A product's reviews beyond its page:
 *  - GET  /reviews/{product}       every approved review, 10 a page (?page=2): where "See all reviews" links to;
 *  - GET  /reviews/{product}/list  one such page as an HTML fragment (partials.reviews-page) for the All reviews dialog;
 *  - POST /reviews/{product}       a review from the product page (signed-in buyers, honeypot, 5 an hour per address).
 */
class ReviewsController extends Controller
{
    /** Reviews a page on the reviews page and in the dialog. */
    public const PER_PAGE = 10;

    public function index(Request $request, Product $product): Response
    {
        $shown = $this->shown($product);
        $reviews = $this->page($product);
        // The product page is where its reviews belong in search results: these pages are followed, not indexed.
        $request->attributes->set('commerce.noindex', true);

        return response()->view(Layout::view('reviews'), [
            'product' => $product,
            'entry' => $shown,
            'productUrl' => (string) $shown->url(),
            'reviews' => $reviews,
            'seoTitle' => __('commerce::storefront.reviews.all_for', ['product' => $shown->title]),
        ])->header('X-Robots-Tag', 'noindex, follow');
    }

    public function list(Product $product): Response
    {
        $this->shown($product);

        return response()->view(Layout::view('partials.reviews-page'), ['reviews' => $this->page($product)])
            ->header('X-Robots-Tag', 'noindex');
    }

    public function store(Request $request, Product $product, CurrentCustomer $current, SubmitReview $submit): RedirectResponse
    {
        $url = (string) $this->shown($product)->url();

        $customer = $current->get();
        $data = $request->validate([
            'rating' => ['required', 'integer', 'between:1,5'],
            'title' => ['nullable', 'string', 'max:150'],
            'body' => ['required', 'string', 'min:10', 'max:5000'],
        ], ValidationMessages::all());
        $review = $submit->handle($product, ['rating' => (int) $data['rating'], ...$data], $customer, $request->ip());

        return redirect()->to($url)->withFragment('reviews')->with('commerce.success', __($review->status === 'approved'
            ? 'commerce::storefront.reviews.published' : 'commerce::storefront.reviews.thanks'));
    }

    /** The product's page in this language; 404 for a removed or unpublished product. */
    private function shown(Product $product): EntryTranslation
    {
        abort_if($product->removed_at !== null, 404);
        $shown = $product->entry()?->shownIn();
        abort_if($shown === null || $shown->url() === null, 404);

        return $shown;
    }

    /**
     * A page (?page=N) of the product's approved reviews, newest first; 404 past the last page.
     *
     * @return LengthAwarePaginator<int, Review>
     */
    private function page(Product $product): LengthAwarePaginator
    {
        $reviews = Review::query()->approved()->where('product_id', $product->id)->latest()->orderByDesc('id')
            ->paginate(self::PER_PAGE)->withPath(commerce_url('commerce.reviews.index', ['product' => $product->id]));
        abort_if($reviews->currentPage() > max(1, $reviews->lastPage()), 404);

        return $reviews;
    }
}
