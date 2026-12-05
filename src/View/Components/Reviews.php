<?php

declare(strict_types=1);

namespace Sunrice\Commerce\View\Components;

use Illuminate\Contracts\View\View;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\HtmlString;
use Illuminate\View\Component;
use Sunrice\Cms\Models\Entry;
use Sunrice\Cms\Models\EntryTranslation;
use Sunrice\Commerce\Catalog\LiveEntries;
use Sunrice\Commerce\Catalog\Models\Product;
use Sunrice\Commerce\Customers\CurrentCustomer;
use Sunrice\Commerce\Reviews\Actions\SubmitReview;
use Sunrice\Commerce\Reviews\Models\Review;
use Sunrice\Commerce\Reviews\ProductRating;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Storefront\Layout;
use Sunrice\Commerce\Storefront\PageCache;
use Sunrice\Commerce\Storefront\Patterns;

/**
 * <x-commerce::reviews :entry="$entry" />: the product's rating, its newest
 * approved reviews (Settings → Store → Catalog → Reviews shown on the product
 * page, catalog.reviews_on_product, default 5), a "See all reviews (N)" link
 * when it has more (the reviews page, or the All reviews dialog) and the form
 * to write one.
 */
class Reviews extends Component
{
    public ?Product $product;

    /**
     * The newest approved reviews, at most $limit. A paginator with one page,
     * so review templates published before 0.6.6 (which call links()) still work.
     *
     * @var LengthAwarePaginator<int, Review>|null
     */
    public ?LengthAwarePaginator $reviews = null;

    /** How many reviews the product page shows (catalog.reviews_on_product). */
    public int $limit = 5;

    /** The product's approved reviews in all. */
    public int $total = 0;

    /** The reviews page ("See all reviews"), when there are more than $limit. */
    public ?string $allUrl = null;

    /** The All reviews dialog's fragment endpoint, while the reviews-dialog pattern is on. */
    public ?string $dialogUrl = null;

    /** @var array<int, int> */
    public array $breakdown = [];

    /** sign_in | buyers_only | null (the form shows) */
    public ?string $blocked = null;

    public ?Review $ownReview = null;

    /** Kept for published review templates from earlier versions. */
    public bool $guest = false;

    public ?HtmlString $captcha = null;

    public function __construct(Entry|EntryTranslation $entry, ?Product $projectedProduct = null)
    {
        $this->product = $projectedProduct ?? Product::query()->where('entry_id', LiveEntries::id($entry))->first();
        if (! $this->shouldRender() || $this->product === null) {
            return;
        }
        $this->limit = self::limit();
        $newest = Review::query()->approved()->where('product_id', $this->product->id)->latest()->orderByDesc('id')->limit($this->limit)->get();
        $this->reviews = new LengthAwarePaginator($newest, $newest->count(), $this->limit, 1, ['pageName' => 'reviews']);
        $this->total = max((int) $this->product->rating_count, $newest->count());
        if ($this->total > $newest->count()) {
            $this->allUrl = commerce_url('commerce.reviews.index', ['product' => $this->product->id]);
            $this->dialogUrl = Patterns::enabled('reviews-dialog') ? commerce_url('commerce.reviews.list', ['product' => $this->product->id]) : null;
        }
        $this->breakdown = $this->product->rating_count > 0 ? ProductRating::breakdown($this->product->id) : [];

        $customer = app(CurrentCustomer::class)->get();
        $this->blocked = match (true) {
            $customer === null => commerce_feature('accounts') ? 'sign_in' : 'buyers_only',
            app(SubmitReview::class)->purchase($this->product, $customer) === null => 'buyers_only',
            default => null,
        };
        if ($customer !== null && $this->blocked === null) {
            PageCache::markDynamic();
            $this->ownReview = Review::query()->where('product_id', $this->product->id)->where('customer_id', $customer->id)->first();
        }
    }

    /** The store's catalog.reviews_on_product, from 1 to 50 (5 when unset). */
    public static function limit(): int
    {
        $limit = app(StoreSettings::class)->get('catalog.reviews_on_product', 5);

        return is_numeric($limit) ? max(1, min(50, (int) $limit)) : 5;
    }

    public function shouldRender(): bool
    {
        return $this->product !== null && commerce_feature('reviews');
    }

    public function render(): View
    {
        return view(Layout::view('partials.reviews'));
    }
}
