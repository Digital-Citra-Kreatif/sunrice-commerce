import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// The storefront theme (stubs/theme/commerce.css) is plain CSS: check its rules as text.
const css = readFileSync(new URL('../../stubs/theme/commerce.css', import.meta.url), 'utf8');

function mediaBlock(query) {
    const start = css.indexOf(`@media ${query} {`);
    assert.notEqual(start, -1, `no @media ${query} block`);
    let depth = 0;
    for (let i = css.indexOf('{', start); i < css.length; i++) {
        depth += css[i] === '{' ? 1 : css[i] === '}' ? -1 : 0;
        if (depth === 0) return css.slice(start, i + 1);
    }
    return css.slice(start);
}

test('stacks cart items into two compact rows on narrow screens', () => {
    const block = mediaBlock('(max-width: 640px)');
    assert.match(block, /\.commerce-cart__lines tr \{[^}]*display: grid/);
    assert.match(block, /grid-template-areas: "product product remove" "qty total total"/);
    assert.match(css, /\.commerce-cart__info \{[^}]*overflow-wrap: anywhere/);
    for (const area of ['product', 'total', 'qty', 'remove']) {
        assert.match(block, new RegExp(`grid-area: ${area};`));
    }
});

test('scrolls a long cart inside the drawer, keeping its buttons in view', () => {
    assert.match(css, /\.commerce-drawer\[open\] \{[^}]*display: flex;[^}]*flex-direction: column/);
    assert.match(css, /\.commerce-drawer__body \{[^}]*min-height: 0;[^}]*overflow-y: auto/);
    assert.match(css, /\.commerce-drawer \{[^}]*max-width: 100vw;[^}]*box-sizing: border-box/);
});

test('lists the first lines in the drawer, then "and X more" to the cart page', () => {
    const js = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
    assert.match(js, /'lines=' \+ shown/);
    assert.match(js, /\.slice\(0, shown\)/);
    assert.match(js, /cart\.line_count \|\| 0\) - list\.children\.length/);
    assert.match(js, /commerceDrawerMore[^;]*\.replace\(':count', more\)/);
    assert.match(css, /\.commerce-drawer__more \{/);
    assert.match(css, /\.commerce-summary__more summary \{/);
});

test('theme: drawers keep focus inside and close with Escape', () => {
    const js = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
    assert.match(js, /function panel\(el, opener, backdropClass\)/);
    assert.match(js, /event\.key === 'Escape'\) \{ close\(\); return; \}/);
    assert.match(js, /event\.key !== 'Tab'/);
    assert.match(js, /opener\.setAttribute\('aria-expanded', 'true'\)/);
    assert.match(js, /\[data-commerce-nav-toggle\]/);
    assert.match(js, /\[data-commerce-filters-open\]/);
    // Without JavaScript the filter button stays hidden and the form is shown in the page.
    assert.match(js, /button\.hidden = false/);
    assert.match(css, /\.js \.commerce-listing__filters \{[^}]*position: fixed/);
    assert.match(css, /\.commerce-listing__filters \.commerce-filters__body \{[^}]*padding-inline: 5px;[^}]*overflow-y: auto;/);
    assert.match(css, /\.commerce-listing__filters \.commerce-filters__foot \{[^}]*flex-shrink: 0/);
});

test('theme: quantity steppers respect min, max and step, and the cart saves itself', () => {
    const js = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
    assert.match(js, /\[data-commerce-stepper\]/);
    assert.match(js, /Math\.min\(max, Math\.max\(min, \(parseFloat\(input\.value\) \|\| 0\) \+ pair\[1\] \* step\)\)/);
    assert.match(js, /data-commerce-autosubmit/);
    assert.match(css, /\.commerce-stepper__button \{/);
});

test('theme: the product gallery uses one slide per viewport on every screen', () => {
    const js = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
    assert.match(js, /\[data-commerce-thumb\]/);
    assert.match(js, /Math\.round\(main\.scrollLeft \/ main\.clientWidth\)/);
    assert.match(css, /\.commerce-gallery__main \{[^}]*scroll-snap-type: x mandatory/);
    assert.match(css, /\.commerce-gallery__main > \* \{[^}]*flex: 0 0 100%/);
});

test('theme: colours and the font are design tokens', () => {
    for (const token of ['--commerce-fg', '--commerce-accent', '--commerce-surface', '--commerce-line', '--commerce-radius', '--commerce-font']) {
        assert.match(css, new RegExp(`${token}: [^;]+;`));
    }
});

test('theme: one sticky bar at a time, with the page bottom kept clear for the taller one', () => {
    const js = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
    assert.match(js, /setStickyBar\(visible \? 'buy-bar' : ''\)/);
    assert.match(js, /root\.dataset\.commerceSticky = name/);
    assert.match(js, /bottomNav\.inert = hide/);
    assert.match(js, /'--commerce-bottom-nav-space', \(visible \? bottomNav\.offsetHeight : 0\) \+ 'px'/);
    assert.match(js, /Math\.max\(barHeight, bottomNavHeight\(\)\)/);
    // Before the shopper reaches the buy form (it is still below the screen), the navigation stays.
    assert.match(js, /notReached = bottomNavHeight\(\) > 0 && entry\.rootBounds\s+&& entry\.boundingClientRect\.top >= entry\.rootBounds\.bottom/);
    assert.match(js, /inView = entry\.intersectionRatio >= 0\.95 \|\| notReached/);
    assert.match(js, /template\[data-commerce-buy-bar-extra\]/);
    assert.match(css, /--commerce-sticky-space: max\(var\(--commerce-bottom-nav-space, 0px\), var\(--commerce-buy-bar-space, 0px\)\)/);
    assert.match(css, /html\[data-commerce-sticky=buy-bar\] \.commerce-bottom-nav \{[^}]*visibility: hidden/);
    assert.match(css, /body:has\(\.commerce-bottom-nav\) \{ padding-bottom: var\(--commerce-sticky-space\)/);
    assert.match(css, /\.commerce-bottom-nav \{[^}]*env\(safe-area-inset-bottom\)/);
    assert.match(css, /@media \(min-width: 1024px\) \{\n    \.commerce-bottom-nav \{ display: none; \}/);
});

test('theme: the gallery counts photos and announces the selected one', () => {
    const js = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
    assert.match(js, /current\.textContent = String\(index \+ 1\)/);
    assert.match(js, /new CustomEvent\('commerce:gallery', \{ bubbles: true, detail: \{ index: index, count: slides\.length \} \}\)/);
    assert.match(css, /\.commerce-gallery__counter \{[^}]*position: absolute/);
});

test('theme: the bottom navigation offsets only bottom-anchored toasts', () => {
    assert.match(css, /html:has\(\.commerce-bottom-nav\) \.commerce-toast:not\(\.commerce-toast--cart-success, \.commerce-toast--collection-success\) \{ bottom:/);
});

test('theme: wishlist sharing lives in a dialog that is a bottom sheet on phones', () => {
    const js = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
    const sheet = mediaBlock('(max-width: 599px)');
    assert.match(sheet, /\.commerce-dialog--sheet \{[^}]*margin: auto 0 0;[^}]*env\(safe-area-inset-bottom\)/);
    assert.match(css, /prefers-reduced-motion: reduce\) \{ \.commerce-dialog--sheet\[open\] \{ animation: none; \}/);
    assert.match(css, /\.commerce-wishlist-share__note \{[^}]*color: var\(--commerce-muted\)/);
    assert.match(css, /\.commerce-wishlist-share__copy\[data-commerce-copied\] \{[^}]*var\(--commerce-ok\)/);
    // Share posts the same form as JSON, then opens the dialog; Stop sharing asks first.
    assert.match(js, /headers: \{ Accept: 'application\/json'/);
    assert.match(js, /setShared\(json\.url\);\s*open\(\);/);
    assert.match(js, /typeof navigator\.share === 'function'\) native\.hidden = false/);
    assert.match(js, /live\.textContent = copied \? copy\.dataset\.announce : hint\.textContent/);
    assert.match(js, /ask\.hidden = true;\s*confirmBox\.hidden = false;/);
    assert.match(js, /dialog\.addEventListener\('close', resetStop\)/);
});
