<?php

declare(strict_types=1);

use Sunrice\Commerce\Support\DialogLinks;

it('opens navigating links in a new tab and leaves mailto, tel and anchors alone', function () {
    $html = DialogLinks::newTab('<p><a href="/delivery">delivery</a> <a href="https://x.test/a?b=1&amp;c=2" target="_self" rel="nofollow">x</a> '
        .'<a href="mailto:hi@x.test">mail</a> <a href="tel:+62">call</a> <a href="#top">up</a> <a name="n">no href</a></p>');

    expect($html)->toContain('<a href="/delivery" target="_blank" rel="noopener">delivery<span class="commerce-visually-hidden"> (')
        ->and($html)->toContain('<a href="https://x.test/a?b=1&amp;c=2" target="_blank" rel="noopener">x')
        ->and(substr_count($html, 'target="_blank"'))->toBe(2)
        ->and($html)->toContain('<a href="mailto:hi@x.test">mail</a>')->toContain('<a href="tel:+62">call</a>')->toContain('<a href="#top">up</a>');
});
