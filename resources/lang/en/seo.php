<?php

declare(strict_types=1);

// Words the store's SEO writes when a page has none of its own (Seo\StoreSeo).
return [
    // A product's title in search results: "Senja Sofa — Sofas".
    'product_title' => ':product — :category',
    // A product without a summary: "Senja Sofa by Furnishop Workshop. Rp 12.450.000. Sofas at Furnishop."
    'product_by' => ':product by :brand.',
    'product_in' => ':category at :store.',
    'product_at' => 'At :store.',
    'listing' => '{0} :name at :store.|{1} :count :name product at :store.|[2,*] Shop :count :name products at :store.',
    'shop' => '{0} Shop :store.|{1} Shop :count product at :store.|[2,*] Shop all :count products at :store.',
    'shop_filtered' => '{0} Shop :store.|{1} Shop :count product at :store.|[2,*] Shop :count products at :store.',
    'including' => 'Including :items.',
    'and' => 'and',
    'brands' => 'Brands at :store: :items.',
    'flash_sales' => 'Flash sales at :store: limited-time prices while stock lasts.',
    'flash_sale' => ':name at :store, until :date.',
];
