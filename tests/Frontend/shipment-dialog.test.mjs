import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { transformSync } from 'esbuild';

const source = (path) => readFileSync(new URL(`../../resources/js/admin/${path}`, import.meta.url), 'utf8');
const { code } = transformSync(source('lib/shipments.ts'), { loader: 'ts', format: 'esm' });
const { shippable, unitsLeft, piecesText, quantityProblem, quantityValue, shipmentPayload } = await import(`data:text/javascript,${encodeURIComponent(code)}`);

const line = (id, quantity, unfulfilled, components = []) => ({ id, quantity, unfulfilled, components });

test('counts the units left to ship across lines, skipping shipped ones', () => {
    const items = [line(1, 1, 1), line(2, 11, 11), line(3, 2, 0), line(4, 2, 2)];
    assert.deepEqual(shippable(items).map((i) => i.id), [1, 2, 4]);
    assert.equal(unitsLeft(items), 14);
});

test('lists a set\'s pieces per set, with a count only when a set holds several', () => {
    const set = line(7, 2, 2, [{ piece: 'Senja Sofa · Oatmeal Linen / 3-Seater', quantity: 2 }, { piece: 'Lembah Coffee Table · Travertine', quantity: 4 }]);
    assert.equal(piecesText(set), 'Senja Sofa · Oatmeal Linen / 3-Seater, 2 × Lembah Coffee Table · Travertine');
    assert.equal(piecesText(line(8, 1, 1)), '');
});

test('checks a typed quantity against what is left', () => {
    assert.equal(quantityProblem('2', 2), null);
    assert.equal(quantityProblem('', 2), null);
    assert.equal(quantityProblem('0', 2), null);
    assert.equal(quantityProblem('3', 2), 'max');
    assert.equal(quantityProblem('-1', 2), 'whole');
    assert.equal(quantityProblem('1.5', 2), 'whole');
    assert.equal(quantityValue(' 4 '), 4);
    assert.equal(quantityValue(''), null);
});

test('ship all sends only the flag; some sends every line (empty = 0)', () => {
    const rows = [{ order_item_id: 1, quantity: '1' }, { order_item_id: 2, quantity: '' }];
    assert.deepEqual(shipmentPayload(true, rows), { all: true, items: [] });
    assert.deepEqual(shipmentPayload(false, rows), { all: false, items: [{ order_item_id: 1, quantity: 1 }, { order_item_id: 2, quantity: 0 }] });
});

test('the dialog defaults to all, hides the lines behind a disclosure and keeps the reveal accessible', () => {
    const dialog = source('pages/Orders/dialogs.tsx');
    assert.match(dialog, /all: true, rows: defaults\(\)/);
    assert.match(dialog, /aria-expanded=\{!form\.data\.all\}/);
    assert.match(dialog, /aria-controls=\{listId\}/);
    assert.match(dialog, /<ul id=\{listId\} hidden=\{form\.data\.all\}/);
    assert.match(dialog, /t\('Ship all remaining items \(:count\)', \{ count: left \}\)/);
    assert.match(dialog, /t\('Ship only some items'\)/);
    assert.match(dialog, /aria-describedby=\{error \?/);
});

test('one line left, however many units, shows just that item with no toggle; 2+ lines keep it', () => {
    const dialog = source('pages/Orders/dialogs.tsx');
    assert.match(dialog, /const canChoose = items\.length > 1;/);
    assert.doesNotMatch(dialog, /left > 1/);
    assert.match(dialog, /const only = items\.length === 1 \? items\[0\] : null;/);
    assert.match(dialog, /\{title\(only\)\} × \{only\.unfulfilled\}/);
    assert.match(dialog, /\{canChoose && \(/);
});

test('the "Ship only some items" toggle looks like a link: underline, rotating chevron, focus ring', () => {
    const dialog = source('pages/Orders/dialogs.tsx');
    const start = dialog.indexOf('aria-expanded={!form.data.all}');
    const toggle = dialog.slice(start, dialog.indexOf('</button>', start));
    assert.match(toggle, /cm:underline /);
    assert.match(toggle, /cm:underline-offset-4/);
    assert.match(toggle, /cm:focus-visible:ring-2 cm:focus-visible:ring-ring/);
    assert.match(toggle, /cm:group-aria-expanded:rotate-180/);
    assert.match(toggle, /aria-hidden="true"/);
});

test('the dialog keeps the lines it opened with, so saving a shipment that finishes a line never blanks the page', () => {
    // The reload after saving shortens order.items while the dialog is still mounted: rows indexed off a fresh
    // shippable() list read past its end ("Cannot read properties of undefined (reading 'unfulfilled')").
    const dialog = source('pages/Orders/dialogs.tsx');
    assert.match(dialog, /const \[items\] = React\.useState\(\(\) => shippable\(order\.items\)\);/);
    assert.doesNotMatch(dialog, /const items = shippable\(order\.items\)/);
    assert.match(dialog, /items\[index\]\?\.unfulfilled \?\? 0/);
    assert.match(dialog, /cost: null as number \| null/);
});

test('the order page shows each parcel in full and the points the order earned or used', () => {
    const show = source('pages/Orders/Show.tsx');
    const cards = source('pages/Orders/cards.tsx');
    assert.match(show, /<ShipmentsCard /);
    assert.match(show, /<LoyaltyCard /);
    assert.match(show, /can\.add_shipment && !order\.pickup/);
    for (const fact of ['Courier', 'Tracking number', 'Recipient', 'Address', 'Shipping cost', 'Shipped', 'Delivered']) {
        assert.ok(cards.includes(`t('${fact}')`), fact);
    }
    assert.ok(cards.includes("t(':count of :total ordered'"));
    for (const row of ['Earned', 'Earns on completion', 'Paid with points', 'Given back', 'Taken back after refunds']) {
        assert.ok(cards.includes(`t('${row}')`), row);
    }
});

test('a PDF payment proof opens inline to read and still downloads', () => {
    const dialog = source('components/PaymentConfirmationDialog.tsx');
    assert.match(dialog, /export function ProofPreview/);
    assert.ok(dialog.includes("view=1`"));
    assert.match(dialog, /target="_blank"/);
    assert.match(dialog, /download/);
});
