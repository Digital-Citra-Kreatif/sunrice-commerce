import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { transformSync } from 'esbuild';

const source = (path) => readFileSync(new URL(`../../resources/js/admin/${path}`, import.meta.url), 'utf8');
const load = async (path) => import(`data:text/javascript,${encodeURIComponent(transformSync(source(path), { loader: 'ts', format: 'esm' }).code)}`);
const { orderLineBadges } = await load('lib/orderLine.ts');

const line = (over = {}) => ({ quantity: 2, fulfilled_quantity: 0, refunded_quantity: 0, requires_shipping: true, price_source: { type: 'base', label: 'Regular price' }, twin_label: null, ...over });

test('the regular price gets no label; other price sources keep theirs', () => {
    assert.equal(orderLineBadges(line(), true).priceSource, null);
    assert.equal(orderLineBadges(line({ price_source: { type: 'flash_sale', label: 'Flash sale: Harbolnas' } }), true).priceSource, 'Flash sale: Harbolnas');
    assert.equal(orderLineBadges(line({ price_source: { type: 'tier', label: 'Bulk price: from 4 units' } }), true).priceSource, 'Bulk price: from 4 units');
    // The twin label already says it.
    assert.equal(orderLineBadges(line({ price_source: { type: 'flash_sale', label: 'Flash sale' }, twin_label: 'Flash sale' }), true).priceSource, null);
});

test('shipping is its own status: all, some or none of the units', () => {
    assert.deepEqual(orderLineBadges(line({ fulfilled_quantity: 2 }), true).shipping, { state: 'all', tone: 'ok', done: 2, total: 2 });
    assert.deepEqual(orderLineBadges(line({ fulfilled_quantity: 1 }), true).shipping, { state: 'some', tone: 'warning', done: 1, total: 2 });
    assert.deepEqual(orderLineBadges(line(), true).shipping, { state: 'none', tone: 'neutral', done: 0, total: 2 });
});

test('no shipping badge for lines or orders that ship nothing', () => {
    assert.equal(orderLineBadges(line({ requires_shipping: false }), true).shipping, null);
    assert.equal(orderLineBadges(line(), false).shipping, null);
});

test('the line amount is quantity × unit price; order discounts stay in the totals', () => {
    const show = source('pages/Orders/Show.tsx');
    assert.match(show, /data-line-amount>\{item\.subtotal\}</);
    assert.doesNotMatch(show, /item\.discount/);
    assert.match(show, /t\('Save :amount', \{ amount: item\.saving \}\)/);
    // SKU on its own line, not joined with price and shipping into one meta string.
    assert.doesNotMatch(show, /meta\.join\(' · '\)/);
});
