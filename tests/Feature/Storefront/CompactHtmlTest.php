<?php

declare(strict_types=1);

use Sunrice\Commerce\Http\Middleware\CompactHtml;

it('drops indentation, tidies tags and makes the site\'s own links relative in the body only', function () {
    $html = "<!doctype html>\n<html>\n    <head>\n        <link rel=\"canonical\" href=\"https://shop.test/products/a\">\n    </head>\n    <body class=\"x\">\n        <a   href=\"https://shop.test/cart?x=1\"   class=\"y\" >Cart</a>\n"
        ."        <img src=\"https://shop.test/a.jpg\" srcset=\"https://shop.test/a.jpg 1x, https://shop.test/b.jpg 2x\" alt=\"\">\n"
        ."        <div data-share-url=\"https://shop.test/products/a\" data-x=\"{&quot;a&quot;:1}\" hidden></div>\n"
        ."        <a href=\"https://other.test/shop.test\">Other</a>\n"
        ."        <pre>\n    keep  this\n</pre>\n        <textarea>\n  as typed</textarea>\n    </body>\n</html>\n";

    $out = CompactHtml::compact($html, 'https://shop.test');

    expect($out)
        ->toContain('<link rel="canonical" href="https://shop.test/products/a">')
        ->toContain("\n<body class=\"x\">")
        ->toContain('<a href="/cart?x=1" class="y">Cart</a>')
        ->toContain('src="/a.jpg" srcset="/a.jpg 1x, /b.jpg 2x"')
        ->toContain('data-share-url="https://shop.test/products/a"')
        ->toContain("data-x='{\"a\":1}' hidden>")
        ->toContain('<a href="https://other.test/shop.test">')
        ->toContain("<pre>\n    keep  this\n</pre>")
        ->toContain("<textarea>\n  as typed</textarea>")
        ->not->toContain("\n        <a");
});

it('drops trailing spaces and blank lines between tags, and tidies a script\'s start tag only', function () {
    $html = "<!doctype html>\n<body>\n<p>Hi   </p>\n\n\n<a href=\"https://shop.test/x\">X</a>   \n<script src=\"https://shop.test/app.js\"   data-x=\"{&quot;a&quot;:1}\">var a = '  keep  ';\n\n</script>\n</body>";

    expect(CompactHtml::compact($html, 'https://shop.test'))
        ->toContain("<p>Hi </p>\n<a href=\"/x\">X</a>\n<script src=\"/app.js\" data-x='{\"a\":1}'>var a = '  keep  ';\n\n</script>");
});

it('compacts storefront pages, and can be switched off', function () {
    config(['commerce.storefront.compact_html' => true]);
    $route = Route::middleware('web')->get('/_compact', fn () => response("<!doctype html>\n<html>\n<body>\n        <p>Hi</p>\n</body>\n</html>"));

    expect($this->get('/_compact')->getContent())->toContain("\n<p>Hi</p>");

    config(['commerce.storefront.compact_html' => false]);
    expect($this->get('/_compact')->getContent())->toContain("\n        <p>Hi</p>");
});

it('shows a flash sale\'s end in the store\'s time beside the clock on cart lines', function () {
    $html = view('commerce::storefront.partials.countdown', ['until' => now()->addDays(2)->toIso8601String(), 'date' => true])->render();

    expect($html)->toContain('commerce-countdown__date')
        ->and(view('commerce::storefront.partials.countdown', ['until' => now()->addDay()->toIso8601String()])->render())->not->toContain('commerce-countdown__date');
});
