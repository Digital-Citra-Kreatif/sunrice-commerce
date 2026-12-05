import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
const partial = readFileSync(new URL('../../resources/views/storefront/partials/wishlist-sort.blade.php', import.meta.url), 'utf8');

// Runs commerce.js against a stub page, then fires `change` on a select inside (or outside) the wishlist sort.
function changeSort({ inWishlist, requestSubmit = true }) {
    const changes = [];
    const submitted = [];
    const form = { submit() { submitted.push('submit'); } };
    if (requestSubmit) form.requestSubmit = () => submitted.push('requestSubmit');
    const select = { form };
    runInNewContext(theme, {
        window: { matchMedia: () => ({ matches: false, addEventListener() {} }) },
        navigator: {},
        document: {
            addEventListener: (event, handler) => { if (event === 'change') changes.push(handler); },
            querySelector: () => null,
            querySelectorAll: () => [],
            createElement: () => ({ style: {}, classList: { add() {} }, setAttribute() {}, append() {}, addEventListener() {} }),
            body: { append() {}, appendChild() {} },
            documentElement: { classList: { add() {} } },
        },
        setTimeout: () => 0,
        clearTimeout() {},
        CustomEvent: class {},
        Map, WeakMap, Promise, Array, Object, JSON, Math, Number, String, Boolean, Date, RegExp,
    });
    const target = {
        closest: (selector) => (selector === '[data-commerce-wishlist-sort] [data-commerce-sort]' && inWishlist ? select : null),
    };
    for (const handler of changes) {
        try { handler({ target }); } catch (error) { if (!(error instanceof TypeError)) throw error; }
    }
    return submitted;
}

test('choosing a wishlist order submits its form', () => {
    assert.deepEqual(changeSort({ inWishlist: true }), ['requestSubmit']);
    assert.deepEqual(changeSort({ inWishlist: true, requestSubmit: false }), ['submit']);
});

test('other selects are left alone', () => {
    assert.deepEqual(changeSort({ inWishlist: false }), []);
});

test('the wishlist sort works without the script: a GET form with an Apply button the script hides', () => {
    assert.match(partial, /<form method="GET" .*data-commerce-wishlist-sort>/);
    assert.match(partial, /<select id="commerce-wishlist-sort" name="sort" data-commerce-sort>/);
    assert.match(partial, /type="submit" class="[^"]*commerce-listing__sort-apply/);
    const css = readFileSync(new URL('../../stubs/theme/commerce.css', import.meta.url), 'utf8');
    assert.match(css, /\.js \.commerce-listing__sort-apply \{ display: none; \}/);
});
