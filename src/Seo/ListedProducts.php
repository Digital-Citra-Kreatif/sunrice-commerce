<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Seo;

use Illuminate\Pagination\LengthAwarePaginator;
use Sunrice\Cms\Models\EntryTranslation;

/**
 * The products the page's listing shows (the shop, category, brand and tag
 * pages): the first page of a request-driven ProductQuery to paginate()
 * records them here as it loads them, so the head (StoreSeo: the ItemList,
 * "Shop 24 sofas …", the share image) reads them without a query of its
 * own. Templates render their content before the layout's head, so it's
 * filled by the time the head is printed. One per request.
 */
final class ListedProducts
{
    /** @var list<EntryTranslation> */
    private array $entries = [];

    private ?int $total = null;

    private int $offset = 0;

    /** @param  LengthAwarePaginator<int, EntryTranslation>  $page */
    public function record(LengthAwarePaginator $page): void
    {
        // The page's main listing comes first; later lists (related products…) don't replace it.
        if ($this->total !== null) {
            return;
        }
        $this->entries = array_values($page->items());
        $this->total = $page->total();
        $this->offset = max(0, ($page->currentPage() - 1) * $page->perPage());
    }

    public function recorded(): bool
    {
        return $this->total !== null;
    }

    /** @return list<EntryTranslation> */
    public function entries(): array
    {
        return $this->entries;
    }

    /** How many products the listing has in all (every page). */
    public function total(): ?int
    {
        return $this->total;
    }

    /** The position of the page's first product in the whole listing, from 0. */
    public function offset(): int
    {
        return $this->offset;
    }
}
