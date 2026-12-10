<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Mcp\Tools;

use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Attributes\Description;
use Laravel\Mcp\Server\Tools\Annotations\IsReadOnly;
use Sunrice\Commerce\Mcp\CommerceTool;
use Sunrice\Commerce\Storefront\PageTemplates;

#[IsReadOnly]
#[Description('Which Blade templates render a page of the site ("/", "/products", "/products/senja-sofa", "/cart"), in the order they render: each view\'s name, its file, where it comes from (the app, the starter, Commerce, the CMS), its role (layout, view, partial, component) and where a copy would go to change it. Rendered as a signed-out visitor; the page\'s HTML is not returned (cms_render_page shows it).')]
class PageTemplatesTool extends CommerceTool
{
    protected string $name = 'commerce_page_templates';

    protected function run(Request $request): Response
    {
        $args = $request->validate(['path' => ['required', 'string', 'max:2000', 'regex:#^/(?!/)#']]);

        try {
            return $this->json(app(PageTemplates::class)->for((string) $args['path']));
        } catch (\InvalidArgumentException $e) {
            return Response::error($e->getMessage());
        }
    }

    public function schema(JsonSchema $schema): array
    {
        return ['path' => $schema->string()->description('A path of the site starting with "/".')->required()];
    }
}
