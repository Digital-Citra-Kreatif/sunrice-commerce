import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// 0.6.29: commerce.js is deferred and runs before a product page's first paint, so its start-up must not force a
// style and layout pass of the whole page or restyle it from <html>; and the phone menu must look the same before
// and after the script marks it ready (no layout shift in the header).
const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../../stubs/theme/commerce.css', import.meta.url), 'utf8');
const menu = readFileSync(new URL('../../resources/views/storefront/partials/mega-menu/menu.blade.php', import.meta.url), 'utf8');

test('the gallery marks its first photo without reading layout; the thumbnail rail follows a later photo in the next frame', () => {
    const mark = theme.slice(theme.indexOf('function mark(index, initial)'), theme.indexOf('function followRail(index)'));
    assert.ok(mark.length > 0, 'mark(index, initial) comes before followRail(index)');
    assert.doesNotMatch(mark, /getBoundingClientRect|offsetWidth|clientWidth|scrollLeft/);
    assert.match(mark, /if \(initial\) \{\n\s+if \(index > 0\) window\.requestAnimationFrame\(function \(\) \{ if \(active === index\) followRail\(index\); \}\);\n\s+return;\n\s+\}\n\s+followRail\(index\);/);
    assert.match(theme, /function followRail\(index\) \{\n\s+var selected = thumbs\[index\];[\s\S]{0,200}getBoundingClientRect\(\)/);
    assert.match(theme, /mark\(start, true\);/);
    // Unchanged values aren't written again (each write restyles the gallery).
    assert.match(mark, /if \(gallery\.style\.getPropertyValue\('--commerce-gallery-index'\) !== String\(index\)\)/);
});

test('the buy bar measures after the first paint and writes --commerce-buy-bar-space on <html> only when it changes', () => {
    assert.match(theme, /var measured = false;\n\s+var resizer = new ResizeObserver\(function \(\) \{\n\s+if \(measured\) \{ observeControls\(\); return; \}\n\s+measured = true;\n\s+window\.setTimeout\(observeControls, 0\);/);
    assert.match(theme, /if \(barSpace !== barHeight \+ 'px'\) \{\n\s+barSpace = barHeight \+ 'px';\n\s+document\.documentElement\.style\.setProperty\('--commerce-buy-bar-space', barSpace\);/);
});

test('phones with scripting on show the menu button and keep the drawer off the screen before commerce.js runs', () => {
    assert.match(css, /@media \(max-width: 1023\.98px\) and \(scripting: enabled\) \{\n\s+\.commerce-mega\[data-commerce-mega="on"\]:not\(\.is-ready\) \.commerce-mega__toggle \{ display: inline-flex;/);
    assert.match(css, /\.commerce-mega\[data-commerce-mega="on"\]:not\(\.is-ready\) \.commerce-mega__drawer \{ position: fixed;[^}]*transform: translateX\(-100%\); visibility: hidden; \}/);
    // No hidden attribute on the button: a theme's `[hidden] { display: none !important }` (Tailwind's preflight)
    // would beat the rule above. Without CSS for the ready state it stays display: none.
    assert.match(menu, /<button type="button" class="commerce-mega__toggle" data-commerce-mega-toggle aria-expanded="false" aria-controls="\{\{ \$menuId \}\}-drawer">/);
    assert.match(css, /\.commerce-mega__drawer-head, \.commerce-mega__toggle \{ display: none; \}/);
});
