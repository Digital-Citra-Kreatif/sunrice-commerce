import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// The storefront theme (stubs/theme/commerce.css) is plain CSS: check its rules as text.
const css = readFileSync(new URL('../../stubs/theme/commerce.css', import.meta.url), 'utf8');

function mediaBlock(query, containing = '') {
    const start = containing === '' ? css.indexOf(`@media ${query} {`) : css.lastIndexOf(`@media ${query} {`, css.indexOf(containing));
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
    // The lines are server-rendered (partials.mini-cart-lines): the script asks for that many and swaps the HTML.
    assert.match(js, /'lines=' \+ shown \+ '&drawer=1'/);
    assert.match(js, /querySelector\('\[data-commerce-drawer-body\]'\)\.innerHTML = html\.body/);
    assert.match(css, /\.commerce-drawer__more \{/);
    assert.match(css, /\.commerce-summary__more summary \{/);
});

test('theme: drawers keep focus inside and close with Escape', () => {
    const js = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
    assert.match(js, /function panel\(el, opener, backdropClass, backdropParent\)/);
    assert.match(js, /event\.key === 'Escape' && !event\.defaultPrevented\) close\(\);/);
    assert.match(js, /event\.key !== 'Tab'/);
    assert.match(js, /opener\.setAttribute\('aria-expanded', 'true'\)/);
    assert.match(js, /\[data-commerce-nav-toggle\]/);
    assert.match(js, /\[data-commerce-filters-open\]/);
    // Without JavaScript the filter button stays hidden and the form is shown in the page.
    assert.match(js, /button\.hidden = false/);
    assert.match(css, /\.js \.commerce-listing--drawer \.commerce-listing__filters \{[^}]*position: fixed/);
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
    assert.match(js, /if \(navShown && rect\.top >= limit\) return true;/);
    assert.match(js, /inView = controlsInView\(controls\.getBoundingClientRect\(\), edges\.top, edges\.bottom, window\.innerHeight, bottomNavHeight\(\) > 0\)/);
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
    assert.match(js, /new CustomEvent\('commerce:gallery', \{ bubbles: true, detail: \{ index: index, count: slides\.length, video: index === videoAt \} \}\)/);
    assert.match(css, /\.commerce-gallery__counter \{[^}]*position: absolute/);
});

test('theme: every bottom-anchored toast clears the bottom navigation (0.6.5: one offset in the base rule)', () => {
    assert.match(css, /\.commerce-toast \{ position: fixed; right: 16px; left: 16px;\s+bottom: calc\(16px \+ max\(var\(--commerce-sticky-space, 0px\)/);
    assert.doesNotMatch(css, /html:has\(\.commerce-bottom-nav\) \.commerce-toast:not/);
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

test('theme: the buy bar shows the product summary on wider screens and keeps it in step with the picker', () => {
    const js = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
    // Copied from the buy form's template, before the controls, and only when the template is there.
    assert.match(js, /form\.querySelector\('template\[data-commerce-buy-bar-summary\]'\)/);
    assert.match(js, /bar\.appendChild\(summary\);\s+bar\.classList\.add\('commerce-buy-bar--summary'\);\s+\}\s+bar\.appendChild\(buttons\)/);
    // The variant's own photo, else the product's; the chosen values, or "Choose options".
    assert.match(js, /\(variant && images\.variants\?\.\[variant\.id\]\) \|\| images\.default/);
    assert.match(js, /labels\.includes\(null\) \? summaryTemplate\.dataset\.chooseLabel : labels\.join\(' · '\)/);
    // A copy of the live price without the data-commerce hooks the picker looks for.
    assert.match(js, /attribute\.name\.startsWith\('data-commerce'\)/);
    assert.match(js, /price\.replaceChildren\(copy\)/);
    // No extra requests: the picker's commerce:variant event drives it.
    assert.match(js, /addEventListener\('commerce:variant', function \(event\) \{\s+syncQuantity\(\);\s+updateSummary\(event\.detail\);/);
    // 0.6.21: when the sold-out block and the controls swap places, where the shopper is counts again.
    assert.match(js, /if \(soldOut\(\) !== wasSoldOut\) \{\s+wasSoldOut = soldOut\(\);\s+checkPosition\(\);\s+\} else updateBar\(\);/);
});

test('theme: with an option still to choose, the buy bar stays and its button leads to the picker', () => {
    const js = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
    // 0.6.21: a sold-out variant keeps the bar too, offering "Notify me" (sold-out.test.mjs).
    assert.match(js, /var visible = !inView && \(out \|\| !sourceButton\.disabled \|\| choosing\)/);
    assert.match(js, /button\.setAttribute\('aria-disabled', out \? String\(!notify\) : choosing \? 'false' : /);
    assert.match(js, /var group = missingOption\(\);\s+if \(!group && soldOut\(\)\) \{[\s\S]*?\}\s+if \(group\) \{[^}]*group\.scrollIntoView\(\{ block: 'center'/);
    assert.match(js, /group\.querySelector\('input\[type=radio\]:not\(:disabled\)'\)\?\.focus\(\{ preventScroll: true \}\)/);
});

test('theme: the buy bar lines up with the page container and stays quiet', () => {
    // Phones keep the compact bar; the summary shows from 768px.
    assert.match(css, /\.commerce-buy-bar__summary \{ display: none; \}/);
    const start = css.indexOf('.commerce-buy-bar__summary { display: none; }');
    const block = css.slice(css.indexOf('@media (min-width: 768px) {', start), css.indexOf('\n}\n', start) + 2);
    assert.match(block, /\.commerce-buy-bar__summary \{ display: flex;/);
    assert.match(block, /\.commerce-buy-bar--summary \.commerce-buy-bar__controls \{ flex: 0 1 var\(--commerce-buy-bar-controls-width\); margin-inline: auto 0; \}/);
    assert.match(css, /\.commerce-buy-bar \{[^}]*padding-inline: max\(var\(--commerce-gutter\), env\(safe-area-inset-left\), calc\(\(100% - var\(--commerce-container\)\) \/ 2 \+ var\(--commerce-gutter\)\)\)/);
    for (const token of ['--commerce-buy-bar-shadow', '--commerce-buy-bar-stepper-border', '--commerce-buy-bar-button-transform', '--commerce-buy-bar-controls-width']) {
        assert.match(css, new RegExp(`${token}: [^;]+;`));
    }
    assert.match(css, /--commerce-buy-bar-button-transform: none;/);
    assert.match(css, /\.commerce-buy-bar \.commerce-add__button \{[^}]*text-transform: var\(--commerce-buy-bar-button-transform\)/);
    assert.match(css, /\.commerce-buy-bar \.commerce-stepper \{ border-color: var\(--commerce-buy-bar-stepper-border\); \}/);
});

// The buy bar's in-view rule, taken from commerce.js and run on its own.
function controlsInView() {
    const js = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
    const source = js.match(/function controlsInView\(rect, top, bottom, viewportHeight, navShown\) \{[\s\S]*?\n    \}/);
    assert.ok(source, 'controlsInView is in commerce.js');
    return new Function(`${source[0]}; return controlsInView;`)();
}

test('theme: the buy bar follows where the form is, also after a jump that skips over it', () => {
    const inView = controlsInView();
    // A 390 × 844 phone: header 56px, bottom navigation 60px, controls 46px tall.
    const at = (top) => ({ top, bottom: top + 46, height: 46 });
    const phone = (top) => inView(at(top), 56, 60, 844, true);

    assert.equal(phone(400), true, 'controls on screen');
    assert.equal(phone(-900), false, 'scrolled past: the buy bar shows');
    // Jump from the bottom of the page straight to the top (status-bar tap, Home key): no intersection
    // change happens between those two states, so the bar must follow the position itself.
    assert.equal(phone(1600), true, 'form still below the screen: the navigation is back');
    assert.equal(phone(784), true, 'about to come into view above the navigation');
    assert.equal(phone(30), false, 'under the header');

    // Wider screens have no bottom navigation: below the screen means the bar shows.
    assert.equal(inView(at(1600), 68, 62, 900, false), false);
    assert.equal(inView(at(300), 68, 62, 900, false), true);

    const js = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
    assert.match(js, /window\.addEventListener\('scroll', checkSoon, \{ passive: true \}\)/);
    assert.match(js, /window\.addEventListener\('resize', checkSoon\)/);
    assert.match(js, /window\.addEventListener\('pageshow', checkSoon\)/);
    assert.match(js, /scrollFrame = requestAnimationFrame\(/);
    assert.match(js, /new IntersectionObserver\(checkPosition,/);
});

test('theme: the filter column scrolls on its own, never sideways, and its swatches fit a narrow column', () => {
    const desktop = mediaBlock('(min-width: 1024px)', '.commerce-listing { grid-template-columns: var(--commerce-filters-width)');
    assert.match(desktop, /\.commerce-listing__filters \.commerce-filters__body \{[^}]*overflow-y: auto;[^}]*overflow-x: hidden;[^}]*overscroll-behavior: contain/);
    assert.match(desktop, /grid-template-columns: var\(--commerce-filters-width\) minmax\(0, 1fr\)/);
    // No "Filter" heading in the column; it stays for screen readers.
    assert.match(desktop, /\.commerce-listing__filters \.commerce-filters__head \{[^}]*position: absolute;[^}]*clip: rect\(0 0 0 0\)/);
    assert.match(desktop, /\.js \.commerce-listing__filters \[data-commerce-filters-instant\] \[data-commerce-filters-apply\] \{ display: none; \}/);
    assert.match(css, /\.commerce-filters__options--swatches \{ grid-template-columns: repeat\(auto-fill, minmax\(min\(100%, 150px\), 1fr\)\); \}/);
    assert.match(css, /--commerce-filters-width: 240px;/);
    assert.match(css, /--commerce-filters-drawer-width: min\(100% - 48px, var\(--commerce-drawer-width\)\);/);
});

test('theme: the filter drawer slides from either side and scrolls inside', () => {
    const small = mediaBlock('(max-width: 1023px)', '.js .commerce-listing--drawer .commerce-listing__filters {');
    assert.match(small, /\.js \.commerce-listing--drawer \.commerce-listing__filters \{[^}]*width: var\(--commerce-filters-drawer-width\);[^}]*background: var\(--commerce-bg\);[^}]*transform: translateX\(100%\)/);
    assert.match(small, /\.js \.commerce-listing--drawer\[data-commerce-filters-side="left"\] > \.commerce-listing__filters \{[^}]*inset: 0 auto 0 0;[^}]*transform: translateX\(-100%\)/);
    assert.match(small, /\.js \.commerce-listing--drawer \.commerce-filters__body \{[^}]*overflow-x: hidden;[^}]*overscroll-behavior: contain/);
    // The toolbar's own Apply is the no-JavaScript fallback for the sort.
    assert.match(css, /\.js \.commerce-listing__sort-apply \{ display: none; \}/);
});

test('theme: filters apply at once on wide screens, count in the drawer and remember open sections', () => {
    const js = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
    assert.match(js, /document\.documentElement\.classList\.add\('js'\)/);
    // Instant apply on wide screens; elsewhere, count what the change would show.
    assert.match(js, /desktop\.matches && form\.hasAttribute\('data-commerce-filters-instant'\)/);
    assert.match(js, /if \(form && \(sort \|\| instant\(form\)\)\) form\.requestSubmit\(\);/);
    assert.match(js, /if \(instant\(form\)\) return; \/\/ applied by the listing's change listener above/);
    assert.match(js, /countTimer = window\.setTimeout\(countProducts, 250\)/);
    assert.match(js, /getAttribute\('data-commerce-show-label'\)/);
    // Applying reuses the counted response; with nothing changed, the button closes the drawer.
    assert.match(js, /prefetched && prefetched\.href === url\.href \? prefetched\.promise : null/);
    assert.match(js, /=== appliedFilters\) \{\s*filters\.close\(\);\s*return;/);
    assert.doesNotMatch(js, /apply\.disabled =/);
    // Open sections survive updates and pages.
    assert.match(js, /var filterSectionsKey = 'commerce-filter-sections'/);
    assert.match(js, /var shown = shownSections\(\);/);
    assert.match(js, /restoreSections\(shown\);/);
    assert.match(js, /section\.open = open \|\| sectionInUse\(section\)/);
    // The Filters button takes the new listing's contents and the panel's count after an update.
    assert.match(js, /button\.replaceChildren\(\.\.\.nextButton\.childNodes\)/);
    assert.match(js, /querySelector\('\[data-commerce-filters-badge\]'\)/);
    // The sort applies when it changes, and focus returns to the control the shopper used.
    assert.match(js, /event\.target\.closest\('\[data-commerce-sort\]'\)/);
    assert.match(js, /var form = sort \? sort\.form : event\.target\.closest\('\[data-commerce-filters\]'\)/);
    assert.match(js, /sameControl \? listing\.querySelector\(sameControl\)/);
});

test('theme: short attribute sets are one-line chips with a clear selected state', () => {
    assert.match(css, /\.commerce-filters__options--boxes \{ display: flex; flex-wrap: wrap; gap: 8px; \}/);
    assert.match(css, /\.commerce-filters__options--boxes \.commerce-filters__option \{[^}]*min-height: 36px;[^}]*padding: 0 12px;[^}]*border: 1px solid var\(--commerce-line\);[^}]*white-space: nowrap/);
    assert.match(css, /\.commerce-filters__option:has\(input:checked\) \{ background: var\(--commerce-fg\);[^}]*color: var\(--commerce-bg\)/);
    assert.match(css, /\.commerce-filters__option:has\(input:checked\)::before \{ content: "✓"/);
    assert.doesNotMatch(css, /\.commerce-filters__options--boxes \.commerce-filters__option \{[^}]*flex-direction: column/);
});

test('theme: Apply reads "Apply" except in the drawer, where it shows the count', () => {
    const js = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
    assert.match(css, /\.commerce-filters__show \{ display: none; \}/);
    const small = mediaBlock('(max-width: 1023px)', '.js .commerce-listing--drawer .commerce-listing__filters {');
    assert.match(small, /\.js \.commerce-listing--drawer \.commerce-filters__show:not\(:empty\) \+ \.commerce-filters__apply-label \{ display: none; \}/);
    assert.match(js, /querySelector\('\[data-commerce-filters-show\]'\)/);
});

test('theme: one star colour token for every rating', () => {
    assert.match(css, /:where\(:root\) \{[^}]*--commerce-review-star: #956300;[^}]*--commerce-review-star-empty: var\(--commerce-review-star\);/);
    assert.match(css, /\.commerce-rating \[aria-hidden\] \{ color: var\(--commerce-review-star\);/);
    assert.match(css, /\.commerce-rating__empty \{ color: var\(--commerce-review-star-empty\); \}/);
    assert.doesNotMatch(css, /#e0a800/);
    assert.doesNotMatch(css, /\.commerce-reviews \{[^}]*--commerce-review-star:/);
});

const themeJs = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');

test('theme: the listing writes the clean filter address, as Catalog\\FilterUrls does', () => {
    const source = themeJs.slice(themeJs.indexOf('function filterParams(form)'), themeJs.indexOf('function filterUrl(form)'));
    const run = (fields, search = '') => {
        const form = {
            getAttribute: (name) => ({ 'data-commerce-filter-params': 'category brand tag color min_price max_price in_stock on_sale sort', 'data-commerce-filter-separator': ',' })[name],
            elements: { namedItem: (name) => fields.some(([field]) => field === name) ? {} : null },
        };
        return runInNewContext(`${source}; filterParams(form)`, {
            form,
            window: { location: { search } },
            URLSearchParams,
            encodeURIComponent,
            FormData: class { constructor() { this.forEach = (callback) => fields.forEach(([name, value]) => callback(value, name)); } },
        });
    };

    assert.equal(run([['q', 'kursi'], ['color[]', 'walnut'], ['brand[]', 'nusa'], ['brand[]', 'acme'], ['min_price', ''], ['in_stock', '1'], ['sort', 'featured']]),
        'brand=acme,nusa&color=walnut&in_stock=1&q=kursi');
    // Parameters the form doesn't hold stay; the page number and old filter forms don't.
    assert.equal(run([['brand[]', 'acme'], ['sort', 'price']], '?utm_source=news&page=3&brand%5B%5D=14&attr%5Bcolors%5D%5B%5D=2'),
        'brand=acme&sort=price&utm_source=news');
});

test('theme: the listing follows the server to the clean address instead of reloading', () => {
    assert.match(themeJs, /function fetchListing\(url, signal\)/);
    assert.match(themeJs, /landed\.pathname !== url\.pathname/);
    assert.doesNotMatch(themeJs, /response\.redirected\) throw/);
});

test('theme: the phone bottom sheet wins over a dialog\'s own width', () => {
    const sheet = mediaBlock('(max-width: 599px)', '.commerce-dialog--sheet {');
    // Two classes against the share dialog's one, so source order no longer matters.
    assert.match(sheet, /\.commerce-dialog\.commerce-dialog--sheet \{ width: 100%; max-width: 100%; margin: auto 0 0;/);
    assert.match(css, /\n\.commerce-wishlist-share__dialog \{ width: min\(480px, calc\(100% - 24px\)\); \}/);
});

test('theme: Commerce dialogs centre themselves, under a reset that zeroes margins', () => {
    // dialog:where(...) is 0,0,1: above Tailwind preflight's * { margin: 0 }, below every class placement.
    assert.match(css, /\ndialog:where\(\[class\*="commerce-"\]\) \{ margin: auto; \}/);
    assert.match(css, /\.commerce-drawer \{ margin: 0 0 0 auto;/);
    // Every <dialog> Commerce renders carries a commerce- class, so the rule reaches it.
    const views = new URL('../../resources/views/', import.meta.url);
    const files = readdirSync(views, { recursive: true }).filter((f) => f.endsWith('.blade.php'));
    let count = 0;
    for (const file of files) {
        for (const [tag] of readFileSync(new URL(file, views), 'utf8').matchAll(/<dialog\s[^\n]*/g)) {
            count++;
            assert.match(tag, /class="[^"]*\bcommerce-|class\(\['commerce-/, `${file}: ${tag}`);
        }
    }
    assert.ok(count >= 6);
});

// 0.6.5: a phone keeps :hover on the last tapped element ("sticky hover"), so a hover colour there
// looks like a state (the dark Add to cart button stayed grey and read as disabled). Rules whose
// selector only applies on :hover live in @media (hover: hover); a selector that also covers a real
// state (`:is(:hover, :focus-within)`, `a[aria-current]` in its own selector) stays outside.
function hoverOnlyRulesOutsideHoverMedia(source) {
    const text = source.replace(/\/\*[\s\S]*?\*\//g, '');
    const found = [];
    const stack = [];
    let prelude = '';
    const splitTop = (selector) => {
        const out = []; let depth = 0; let current = '';
        for (const ch of selector) {
            if (ch === '(' || ch === '[') depth++;
            if (ch === ')' || ch === ']') depth--;
            if (ch === ',' && depth === 0) { out.push(current.trim()); current = ''; } else current += ch;
        }
        return [...out, current.trim()];
    };
    // :is()/:where() groups that list another alternative beside :hover don't depend on hover alone.
    const hoverOnly = (selector) => selector
        .replace(/:(?:is|where)\(([^()]*(?:\([^()]*\))*[^()]*)\)/g, (group, inner) => (splitTop(inner).some((s) => !s.includes(':hover')) ? '' : group))
        .includes(':hover');
    for (const ch of text) {
        if (ch === '{') {
            const head = prelude.trim();
            if (!head.startsWith('@') && !stack.some((h) => /^@media[^{]*\(hover:\s*hover\)/.test(h))) {
                splitTop(head).filter(hoverOnly).forEach((selector) => found.push(selector));
            }
            stack.push(head);
            prelude = '';
        } else if (ch === '}') {
            stack.pop();
            prelude = '';
        } else if (ch === ';' ) {
            prelude = '';
        } else {
            prelude += ch;
        }
    }
    return found;
}

test('css: no rule that only applies on :hover sits outside @media (hover: hover)', () => {
    assert.deepEqual(hoverOnlyRulesOutsideHoverMedia(css), []);
    // The check itself: it catches a bare hover rule, and leaves real states and wrapped rules alone.
    assert.deepEqual(hoverOnlyRulesOutsideHoverMedia('.a:hover, .a[aria-current] { color: red; }'), ['.a:hover']);
    assert.deepEqual(hoverOnlyRulesOutsideHoverMedia('@media (min-width: 1px) { .b:hover .c { color: red; } }'), ['.b:hover .c']);
    assert.deepEqual(hoverOnlyRulesOutsideHoverMedia('.d:is(:hover, :focus-within) > .e { opacity: 1; } @media (hover: hover) { .f:hover { color: red; } }'), []);
    // The button that turned grey after a tap.
    assert.match(css, /@media \(hover: hover\) \{ \.commerce-button--primary:hover, \.commerce-add__button:hover \{ background: #3a3a3a; \} \}/);
    // Split rules keep their state outside.
    assert.match(css, /\n\.commerce-listing__views a\[aria-current\] \{ background: var\(--commerce-surface\); \}\n@media \(hover: hover\) \{ \.commerce-listing__views a:hover \{/);
});
