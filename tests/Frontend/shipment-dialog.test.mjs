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
