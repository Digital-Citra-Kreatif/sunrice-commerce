<?php

declare(strict_types=1);

namespace Sunrice\Commerce\View\Components;

use Closure;
use Illuminate\Contracts\View\View;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\View\Component;
use Sunrice\Cms\Models\Term;
use Sunrice\Commerce\Storefront\Layout;
use Sunrice\Commerce\Storefront\MegaMenu as MegaMenuData;

/**
 * <x-commerce::mega-menu /> — the store's category menu: a row of top
 * items whose panels show columns of subcategories on wide screens, and a
 * drawer with the same links on phones. The data comes from
 * Storefront\MegaMenu (config commerce.storefront.mega_menu, then these
 * props); pass `items` to render a tree built elsewhere. The markup is in
 * partials.mega-menu and its parts (menu, item, panel, column, featured).
 *
 * @phpstan-import-type MegaMenuItem from MegaMenuData
 */
class MegaMenu extends Component
{
    /** @var list<MegaMenuItem> */
    public array $items;

    public string $layout;

    public int $columns;

    public bool $interactive;

    public string $menuId;

    public string $menuLabel;

    /** Menus on the page so far: their ids stay unique and stable. */
    protected static int $rendered = 0;

    /**
     * @param  array<int, array<string, mixed>>|null  $items  a prebuilt tree (label, url, children…): no query at all
     * @param  array<int, int|string>|string|null  $roots  top categories (ids or slugs), in this order
     * @param  array<int, int|string>|string|null  $exclude  categories left out
     * @param  array<int, int|string>|string|null  $plain  top items shown as a plain link, without a panel
     * @param  (Closure(Builder<Term>, array<string, mixed>): mixed)|null  $query  this menu's own change to the categories query (not cached)
     */
    public function __construct(
        ?array $items = null,
        ?string $source = null,
        ?string $menu = null,
        ?string $taxonomy = null,
        array|string|null $roots = null,
        array|string|null $exclude = null,
        array|string|null $plain = null,
        ?int $depth = null,
        ?int $limit = null,
        ?string $order = null,
        ?bool $hideEmpty = null,
        ?bool $counts = null,
        ?bool $images = null,
        ?bool $shopAll = null,
        ?Closure $query = null,
        ?string $layout = null,
        ?int $columns = null,
        ?bool $interactive = null,
        ?string $label = null,
        ?string $id = null,
    ) {
        $data = app(MegaMenuData::class);
        $config = (array) config('commerce.storefront.mega_menu', []);
        $this->layout = in_array($layout ?? ($config['layout'] ?? 'full'), ['full', 'dropdown'], true) ? (string) ($layout ?? ($config['layout'] ?? 'full')) : 'full';
        $this->columns = max(1, min(6, (int) ($columns ?? ($config['columns'] ?? 4))));
        $this->interactive = (bool) ($interactive ?? ($config['interactive'] ?? true));
        $this->menuId = $id ?? 'commerce-mega-'.(++self::$rendered);
        $this->menuLabel = $label ?? __('commerce::storefront.mega_menu.label');

        if (! $data->enabled()) {
            $this->items = [];

            return;
        }
        $this->items = $items !== null
            ? $data->normalize($items)
            : $data->tree(compact('source', 'menu', 'taxonomy', 'roots', 'exclude', 'plain', 'depth', 'limit', 'order', 'counts', 'images')
                + ['hide_empty' => $hideEmpty, 'shop_all' => $shopAll], $query);
    }

    public function shouldRender(): bool
    {
        return $this->items !== [];
    }

    public function render(): View
    {
        return view(Layout::view('partials.mega-menu.menu'));
    }
}
