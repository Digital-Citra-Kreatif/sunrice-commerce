<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Mcp;

/** The store's MCP tools, in the order agents see them. */
final class StoreTools
{
    /** Added to the MCP server's instructions (Sunrice::addMcpInstructions). */
    public const INSTRUCTIONS = <<<'MD'
        ## Store
        Store tools start with commerce_get_store_info. Ask the user before approving payments, refunding,
        cancelling orders, switching store features or changing many prices (pricing rules, flash
        sales); those tools need confirm: true. Products are Sunrice entries: change their content and
        Product data with cms_save_entry (field `product`); commerce_get_product shows the field's shape.
        Before changing how the storefront looks, read commerce_get_storefront_guide (how pages are built:
        engine and starter, layouts, partials, components, theme variables); commerce_page_templates
        lists the templates that render a URL.
        MD;

    /** @var array<int, class-string<CommerceTool>> */
    public const ALL = [
        Tools\GetStoreInfoTool::class,
        Tools\ListOrdersTool::class,
        Tools\GetOrderTool::class,
        Tools\UpdateOrderTool::class,
        Tools\CreateOrderTool::class,
        Tools\RefundOrderTool::class,
        Tools\ListPaymentConfirmationsTool::class,
        Tools\ReviewPaymentConfirmationTool::class,
        Tools\ListProductsTool::class,
        Tools\GetProductTool::class,
        Tools\AdjustStockTool::class,
        Tools\ListCustomersTool::class,
        Tools\GetCustomerTool::class,
        Tools\ListVouchersTool::class,
        Tools\SaveVoucherTool::class,
        Tools\ListFlashSalesTool::class,
        Tools\SaveFlashSaleTool::class,
        Tools\SavePricingRuleTool::class,
        Tools\SalesReportTool::class,
        Tools\GetStoreSettingsTool::class,
        Tools\UpdateStoreSettingsTool::class,
        Tools\SetStoreFeatureTool::class,
        Tools\QuoteShippingTool::class,
        Tools\GetStorefrontGuideTool::class,
        Tools\PageTemplatesTool::class,
    ];
}
