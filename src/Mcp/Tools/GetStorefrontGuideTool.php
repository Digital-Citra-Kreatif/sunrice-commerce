<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Mcp\Tools;

use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Attributes\Description;
use Laravel\Mcp\Server\Tools\Annotations\IsReadOnly;
use Sunrice\Commerce\Mcp\CommerceTool;
use Sunrice\Commerce\Mcp\StorefrontGuide;

#[IsReadOnly]
#[Description('Read this before changing how the store looks: how storefront pages are built (Commerce is the engine, the starter theme the look), which view renders the home, catalogue, product and cart pages, layouts, partials, components, theme variables (--commerce-* CSS properties), CMS collections and entries, and where to make each kind of change. Also what this store uses now (layout, skin, starters, the app\'s template copies) and the starter\'s own notes.')]
class GetStorefrontGuideTool extends CommerceTool
{
    protected string $name = 'commerce_get_storefront_guide';

    protected function run(Request $request): Response
    {
        $guide = app(StorefrontGuide::class);

        return $this->json(['guide' => $guide->markdown(), 'this_store' => $guide->facts()]);
    }
}
