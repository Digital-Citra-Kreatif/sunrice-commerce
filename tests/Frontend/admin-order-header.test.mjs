import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { transformSync } from 'esbuild';

const source = (path) => readFileSync(new URL(`../../resources/js/admin/${path}`, import.meta.url), 'utf8');
const load = async (path) => import(`data:text/javascript,${encodeURIComponent(transformSync(source(path), { loader: 'ts', format: 'esm' }).code)}`);
const { orderBadges, distinctBadges } = await load('lib/orderBadges.ts');
const { formatMoney } = await load('lib/money.ts');

const order = (status, payment, fulfillment, type = 'order') => {
    const label = (s) => s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, ' ');
    return { type, status, status_label: label(status), payment_status: payment, payment_label: label(payment), fulfillment_status: fulfillment, fulfillment_label: label(fulfillment) };
};
const shown = (o) => orderBadges(o).map((b) => `${b.kind}:${b.label}`);

test('a refunded order whose payment is refunded too shows "Refunded" once', () => {
    assert.deepEqual(shown(order('refunded', 'refunded', 'shipped')), ['status:Refunded', 'fulfillment:Shipped']);
    assert.deepEqual(shown(order('refunded', 'refunded', 'not_required')), ['status:Refunded']);
});

test('different states keep a badge each, in order, with their kind', () => {
    assert.deepEqual(shown(order('processing', 'paid', 'unfulfilled')), ['status:Processing', 'payment:Paid', 'fulfillment:Unfulfilled']);
    assert.deepEqual(shown(order('pending', 'unpaid', 'unfulfilled')), ['status:Pending', 'payment:Unpaid', 'fulfillment:Unfulfilled']);
    assert.deepEqual(shown(order('pending', 'awaiting_confirmation', 'unfulfilled')), ['status:Pending', 'payment:Awaiting confirmation', 'fulfillment:Unfulfilled']);
    assert.deepEqual(shown(order('processing', 'partially_refunded', 'shipped')), ['status:Processing', 'payment:Partially refunded', 'fulfillment:Shipped']);
    assert.deepEqual(shown(order('cancelled', 'unpaid', 'unfulfilled')), ['status:Cancelled', 'payment:Unpaid', 'fulfillment:Unfulfilled']);
    assert.deepEqual(shown(order('completed', 'paid', 'delivered')), ['status:Completed', 'payment:Paid', 'fulfillment:Delivered']);
    // The tone follows the raw state.
    assert.deepEqual(orderBadges(order('processing', 'paid', 'unfulfilled')).map((b) => b.status), ['processing', 'paid', 'unfulfilled']);
});

test('labels compare as words, in any language (translated labels)', () => {
    const o = { ...order('refunded', 'refunded', 'shipped'), status_label: 'Dikembalikan', payment_label: 'dikembalikan ', fulfillment_label: 'Dikirim' };
    assert.deepEqual(shown(o), ['status:Dikembalikan', 'fulfillment:Dikirim']);
});

test('a quote shows its status only', () => {
    assert.deepEqual(shown(order('quoted', 'unpaid', 'unfulfilled', 'quote')), ['status:Quoted']);
});

test('the order list\'s phone badges drop repeats and empty values', () => {
    const row = { status: 'Refunded', payment: 'Refunded', fulfillment: 'Shipped' };
    assert.deepEqual(distinctBadges(['status', 'payment', 'fulfillment'], (k) => row[k]), ['status', 'fulfillment']);
    assert.deepEqual(distinctBadges(['status', 'payment', 'fulfillment'], (k) => ({ status: 'Processing', payment: 'Paid', fulfillment: null })[k]), ['status', 'payment']);
    const table = source('components/DataTable.tsx');
    assert.match(table, /distinctBadges\(mobileBadges\.filter/);
});

test('the order header uses the badge list, with each kind said to screen readers', () => {
    const show = source('pages/Orders/Show.tsx');
    assert.match(show, /orderBadges\(order\)\.map/);
    assert.match(show, /cm:sr-only">\{kind\}: </);
    assert.doesNotMatch(show, /\{order\.payment_label\}<\/StatusBadge>/);
});

test('folded card summaries show money as the store formats it', () => {
    // Rupiah: a space that doesn't break, dots between thousands, no decimals.
    assert.equal(formatMoney(26665374), 'Rp\u00a026.665.374');
    assert.equal(formatMoney(224785860), 'Rp\u00a0224.785.860');
    const show = source('pages/Orders/Show.tsx');
    // Summaries take the server's formatted strings (Money::format), never raw amounts.
    assert.match(show, /summary=\{`\$\{units === 1 \? t\('1 item'\) : t\(':count items', \{ count: formatNumber\(units\) \}\)\} · \$\{order\.totals\.total\}`\}/);
    assert.match(show, /id="refunds" collapsible title=\{t\('Refunds'\)\} summary=\{order\.totals\.refunded \?\? undefined\}/);
    assert.doesNotMatch(show, /summary=\{[^}]*total_amount/);
    assert.doesNotMatch(show, /summary=\{[^}]*\.(amount|refundable)\b/);
});

test('the folded summary drops the title\'s tight tracking, so thousands dots stay visible', () => {
    const card = source('components/Card.tsx');
    assert.match(card, /cm:text-\[13px\] cm:font-normal cm:tracking-normal cm:tabular-nums cm:text-muted-foreground">\{typeof summary === 'string' \? summaryParts\(summary\) : summary\}/);
    // Inner separators sit 8px either side, like the one after the title (gap-2).
    assert.match(card, /<span key=\{i\} aria-hidden="true" className="cm:mx-2">·<\/span>/);
});
