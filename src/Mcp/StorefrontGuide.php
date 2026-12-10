<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Mcp;

use Illuminate\Support\Facades\File;
use Sunrice\Commerce\Starters\StarterRegistry;
use Sunrice\Commerce\Storefront\Layout;

/**
 * How this store's pages are built, for AI agents (commerce_get_storefront_guide):
 * a short guide, what this store uses now (layout, skin, catalog
 * collections, starters, the app's template copies), and notes that
 * starters and apps add about their own views:
 *
 *     app(StorefrontGuide::class)->addNotes('Furnishop', 'The home page is furnishop::home …');
 *
 * @api
 */
class StorefrontGuide
{
    public const GUIDE = <<<'MD'
        # How the storefront is built

        **Engine and starter.** Sunrice Commerce is the engine: catalog, prices, stock, cart, checkout, orders, and working default pages, partials and `<x-commerce::…>` components. A starter (a theme package such as KAIN, Sela or Furnishop) supplies the look: the site layout, header and footer, home page, page composition, CSS and sample content. The CMS routes and renders content pages (products are CMS entries). Change behaviour in Commerce, look and placement in the starter or the app.

        **Which view renders a page.**
        - Home: the CMS homepage entry (Settings → Site), rendered with the CMS template rules (cms_get_template_guide); starters usually ship it (e.g. `cms.home` or the homepage entry's own template).
        - Product page: a product entry. The CMS's template wins when there is one (`cms.collections.products.show`, the entry's or collection's template); otherwise Commerce's `product` view.
        - Shop (catalogue): the product collection's listing page: `cms.collections.products.index` or Commerce's `shop`. Category, brand and tag pages: the taxonomy term templates, or Commerce's `category`, `brand`, `tag`.
        - Cart, checkout, order, wishlist, compare, flash sale, brands and My Account shop pages are Commerce routes rendering Commerce views (`cart`, `checkout`, `order`, `account.orders` …).
        - commerce_page_templates lists exactly which views render a URL, in order, with the file each comes from and where an override would go.

        **Layout, partials, components.** Store pages extend the layout in `commerce.storefront.layout` (default `cms.layout`, usually the starter's), else Commerce's minimal `layouts.store`. Commerce views include partials with `Layout::view('partials.x')`: the app's `resources/views/commerce/partials/x.blade.php` wins over the package's `commerce::storefront.partials.x`. Components: `<x-commerce::product-card>`, `<x-commerce::products>`, `<x-commerce::product-gallery>`, `<x-commerce::mini-cart>` and more (read_docs "store/blade-components"; theming: "store/theming"); starters add their own (`<x-starter::icon>`, `<x-{starter}::…>`).

        **Theme variables and CSS.** Colours, type, corners and spacing are `--commerce-*` custom properties (`--commerce-accent`, `--commerce-radius`, `--commerce-font` …) set in the starter's or app's stylesheet or a skin (`commerce.storefront.skin`); blocks have stable `commerce-*` classes. Extra content at fixed places goes in storefront slots (`product.after_summary` …).

        **Content.** Collections are kinds of content (products, pages, journal); entries are their items, edited and published with cms_save_entry. Product data (variants, prices, SKUs) is the entry's Product field. Text on a page usually comes from an entry, a global or a menu, so change the content before touching a template.

        **Where to change what, in order:** content (entries, globals, menus) → theme variables and CSS → component options, `commerce.storefront.*` config and slots → translations → a template copy, only when the markup really differs. A copy of a package view goes in the app (`resources/views/commerce/…` for Commerce views, `resources/views/vendor/{namespace}/…` for other packages' views, `resources/views/cms/…` for CMS templates, which cms_write_template writes); keep its `data-commerce-*` hooks and forms. After a change, check the page with cms_render_page.
        MD;

    /** @var array<string, string> notes by who added them */
    private array $notes = [];

    /** Notes about a starter's or the app's own views and conventions, shown after the guide. */
    public function addNotes(string $from, string $markdown): self
    {
        $this->notes[$from] = trim($markdown);

        return $this;
    }

    /** @return array<string, string> */
    public function notes(): array
    {
        return $this->notes;
    }

    /**
     * What this store uses now.
     *
     * @return array<string, mixed>
     */
    public function facts(): array
    {
        $catalog = (array) config('commerce.catalog', []);

        return [
            'layout' => Layout::name(),
            'layout_setting' => config('commerce.storefront.layout', 'cms.layout'),
            'skin' => config('commerce.storefront.skin'),
            'product_collections' => array_values((array) ($catalog['collections'] ?? ['products'])),
            'taxonomies' => array_filter([
                'category' => $catalog['category_taxonomy'] ?? null,
                'brand' => $catalog['brand_taxonomy'] ?? null,
                'tag' => $catalog['tag_taxonomy'] ?? null,
            ]),
            'starters' => app(StarterRegistry::class)->slugs(),
            'app_template_copies' => [
                'commerce' => self::files(resource_path('views/commerce')),
                'cms' => self::files(resource_path('views/cms')),
                'vendor' => self::files(resource_path('views/vendor')),
            ],
        ];
    }

    /** The guide, then what this store uses, then the notes. */
    public function markdown(): string
    {
        $parts = [self::GUIDE];
        foreach ($this->notes as $from => $markdown) {
            $parts[] = "## Notes: {$from}\n\n{$markdown}";
        }

        return implode("\n\n", $parts);
    }

    /** @return list<string> Blade files under the folder, relative to the app, at most 100 */
    private static function files(string $folder): array
    {
        if (! is_dir($folder)) {
            return [];
        }
        $files = [];
        foreach (File::allFiles($folder) as $file) {
            if (str_ends_with($file->getFilename(), '.blade.php')) {
                $files[] = ltrim(str_replace(base_path(), '', $file->getPathname()), '/');
            }
        }
        sort($files);

        return array_slice($files, 0, 100);
    }
}
