import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { transformSync } from 'esbuild';

const source = (path) => readFileSync(new URL(`../../resources/js/admin/${path}`, import.meta.url), 'utf8');
const { code } = transformSync(source('lib/cards.ts'), { loader: 'ts', format: 'esm' });
const { cardsPreference, parseCollapsed, withCollapsed, storedValue } = await import(`data:text/javascript,${encodeURIComponent(code)}`);

test('keeps folded cards under the page\'s own preference key', () => {
    assert.equal(cardsPreference('orders'), 'commerce.cards.orders');
    // Sunrice Admin's Preferences::KEY_PATTERN.
    assert.match(cardsPreference('orders'), /^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/);
});

test('reads a saved list as clean card ids; anything else folds nothing', () => {
    assert.deepEqual(parseCollapsed(['timeline', 'items', 'items', 3, null, 'bad id', '']), ['items', 'timeline']);
    assert.deepEqual(parseCollapsed(null), []);
    assert.deepEqual(parseCollapsed({ items: true }), []);
    assert.deepEqual(parseCollapsed('items'), []);
});

test('folds and opens one card; nothing folded forgets the preference (default open)', () => {
    const folded = withCollapsed([], 'items', true);
    assert.deepEqual(folded, ['items']);
    assert.deepEqual(withCollapsed(folded, 'items', true), ['items']);
    assert.deepEqual(withCollapsed(['timeline'], 'customer', true), ['customer', 'timeline']);
    const open = withCollapsed(folded, 'items', false);
    assert.deepEqual(open, []);
    assert.equal(storedValue(open), null);
    assert.deepEqual(storedValue(['items']), ['items']);
});

test('the card header is an accessible disclosure that honours reduced motion', () => {
    const card = source('components/Card.tsx');
    assert.match(card, /aria-expanded=\{open\}/);
    assert.match(card, /aria-controls=\{bodyId\}/);
    assert.match(card, /type="button"/);
    assert.match(card, /inert=\{!open\}/);
    // Both the chevron and the body's easing stop under prefers-reduced-motion.
    assert.equal((card.match(/cm:motion-reduce:transition-none/g) ?? []).length, 2);
});

test('every card on the order page folds and opens as the staff member left it', () => {
    const show = source('pages/Orders/Show.tsx');
    assert.match(show, /<CardFolds page="orders" initial=\{props\.collapsed\}>/);
    assert.doesNotMatch(show, /<Card[ >]/, 'order cards use AdminCard');
    for (const id of ['items', 'payments', 'shipments', 'downloads', 'refunds', 'timeline', 'customer', 'addresses', 'from-customer', 'details']) {
        assert.match(show, new RegExp(`<AdminCard id="${id}" collapsible`), id);
    }
    // Plugin panels (Biteship…) fold too.
    assert.match(show, /<AdminCard key=\{panel\.key\} id=\{`panel-/);
});
