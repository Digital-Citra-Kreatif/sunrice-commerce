<?php

declare(strict_types=1);

use Sunrice\Commerce\Mcp\StorefrontGuide;
use Sunrice\Commerce\Mcp\StoreTools;
use Sunrice\Commerce\Mcp\Tools;

beforeEach(function () {
    $this->mug = checkoutStore();
    actingAsSuperAdmin();
});

it('explains how storefront pages are built, with what this store uses and the starter\'s notes', function () {
    app(StorefrontGuide::class)->addNotes('Test starter', 'The home page is `starter::home`.');

    $result = mcpTool(Tools\GetStorefrontGuideTool::class);

    expect($result['guide'])->toContain('Engine and starter', 'Which view renders a page', '--commerce-', 'commerce_page_templates', '## Notes: Test starter', '`starter::home`')
        ->and($result['this_store'])->toHaveKeys(['layout', 'skin', 'product_collections', 'taxonomies', 'starters', 'app_template_copies'])
        ->and($result['this_store']['product_collections'])->toContain('products');
});

it('lists the templates that render a product page, the layout first among them, with where a copy would go', function () {
    $result = mcpTool(Tools\PageTemplatesTool::class, ['path' => '/products/mug']);

    expect($result['status'])->toBe(200)->and($result['error'])->toBeNull();
    $views = collect($result['views'])->keyBy('view');
    expect($views)->toHaveKey('commerce::storefront.product')
        ->and($views['commerce::storefront.product'])->toMatchArray(['from' => 'sunrice/commerce', 'role' => 'view'])
        ->and($views['commerce::storefront.product']['change'])->toContain('resources/views/commerce/product.blade.php')
        ->and($views->firstWhere('role', 'layout')['view'])->toBe($result['layout'])
        ->and($views->contains(fn (array $v) => $v['role'] === 'partial'))->toBeTrue();
});

it('names the route of a commerce page and still answers for a missing one', function () {
    $cart = mcpTool(Tools\PageTemplatesTool::class, ['path' => '/cart']);
    expect($cart['status'])->toBe(200)->and($cart['route']['name'])->toBe('commerce.cart')
        ->and(collect($cart['views'])->pluck('view'))->toContain('commerce::storefront.cart');

    expect(mcpTool(Tools\PageTemplatesTool::class, ['path' => '/no-such-page'])['status'])->toBe(404);
});

it('renders only public pages, as a visitor, and leaves the admin signed in', function () {
    $admin = auth()->user();
    expect(mcpTool(Tools\PageTemplatesTool::class, ['path' => '/admin'])['error'])->toContain('public pages')
        ->and(mcpTool(Tools\PageTemplatesTool::class, ['path' => '/%61dmin/x'])['error'])->toContain('public pages')
        ->and(mcpTool(Tools\PageTemplatesTool::class, ['path' => '/_debugbar'])['error'])->toContain('public pages')
        ->and(mcpTool(Tools\PageTemplatesTool::class, ['path' => '/downloads/test-token'])['error'])->toContain('action endpoints')
        ->and(mcpTool(Tools\PageTemplatesTool::class, ['path' => '/cart/restore/'.str_repeat('a', 40)])['error'])->toContain('action endpoints')
        ->and(mcpTool(Tools\PageTemplatesTool::class, ['path' => '/go/whatsapp/1'])['error'])->toContain('action endpoints')
        ->and(mcpTool(Tools\PageTemplatesTool::class, ['path' => '/order/test-key/payment/return'])['error'])->toContain('action endpoints');

    mcpTool(Tools\PageTemplatesTool::class, ['path' => '/cart']);
    expect(auth()->id())->toBe($admin->id);
});

it('preserves query parameters when rendering the requested page', function () {
    $grid = mcpTool(Tools\PageTemplatesTool::class, ['path' => '/products']);
    $table = mcpTool(Tools\PageTemplatesTool::class, ['path' => '/products?view=table']);

    expect($grid['status'])->toBe(200)
        ->and(collect($grid['views'])->pluck('view'))->not->toContain('commerce::storefront.partials.product-table')
        ->and($table['status'])->toBe(200)->and($table['error'])->toBeNull()
        ->and(collect($table['views'])->pluck('view'))->toContain('commerce::storefront.partials.product-table');
});

it('registers both tools with the store tools and points agents to them', function () {
    expect(StoreTools::ALL)->toContain(Tools\GetStorefrontGuideTool::class, Tools\PageTemplatesTool::class)
        ->and(StoreTools::INSTRUCTIONS)->toContain('commerce_get_storefront_guide', 'commerce_page_templates');
});
