import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { buildSync } from 'esbuild';

const path = (file) => fileURLToPath(new URL(`../../resources/js/admin/${file}`, import.meta.url));
const source = (file) => readFileSync(path(file), 'utf8');
const { outputFiles } = buildSync({ entryPoints: [path('lib/refunds.ts')], bundle: true, format: 'esm', write: false });
const { returnable, returnableLines, unitsReturned, stepQuantity, amountProblem, refundPayload } = await import(`data:text/javascript,${encodeURIComponent(outputFiles[0].text)}`);

const line = (id, quantity, refunded_quantity) => ({ id, quantity, refunded_quantity });

test('lists only the lines that can still be returned, with how many', () => {
    const items = [line(1, 6, 0), line(2, 2, 2), line(3, 3, 1)];
    assert.deepEqual(returnableLines(items).map((i) => i.id), [1, 3]);
    assert.equal(returnable(items[2]), 2);
    assert.equal(returnable(line(4, 1, 3)), 0);
});

test('the stepper stays between 0 and what can be returned', () => {
    assert.equal(stepQuantity('0', -1, 2), '0');
    assert.equal(stepQuantity('1', 1, 2), '2');
    assert.equal(stepQuantity('2', 1, 2), '2');
    assert.equal(stepQuantity('', 1, 2), '1');
    assert.equal(stepQuantity('abc', 1, 2), '1');
    assert.equal(stepQuantity('9', -1, 2), '2');
});

test('counts the units coming back, treating empty and junk as 0', () => {
    assert.equal(unitsReturned([{ order_item_id: 1, quantity: '2' }, { order_item_id: 2, quantity: '' }, { order_item_id: 3, quantity: 'x' }, { order_item_id: 4, quantity: '1' }]), 3);
});

test('checks the amount against what is left to refund', () => {
    assert.equal(amountProblem(null, 5000), 'empty');
    assert.equal(amountProblem(0, 5000), 'empty');
    assert.equal(amountProblem(5001, 5000), 'max');
    assert.equal(amountProblem(5000, 5000), null);
});

test('posts only returned lines, a trimmed reason, and restock only when something comes back', () => {
    const rows = [{ order_item_id: 1, quantity: '0' }, { order_item_id: 2, quantity: ' 2 ' }, { order_item_id: 3, quantity: '' }];
    assert.deepEqual(refundPayload(100000, '  Arrived damaged ', true, rows), {
        amount: 100000, reason: 'Arrived damaged', restock: true, items: [{ order_item_id: 2, quantity: 2 }],
    });
    assert.deepEqual(refundPayload(100000, '   ', true, [{ order_item_id: 1, quantity: '0' }]), { amount: 100000, reason: null, restock: false, items: [] });
});

test('the dialog: aligned stepper rows with photo, variant and max, Rp prefix, full-amount shortcut, textarea, gated restock', () => {
    const dialog = source('pages/Orders/dialogs.tsx');
    const refund = dialog.slice(dialog.indexOf('export function RefundDialog'));
    assert.match(dialog, /function QuantityStepper/);
    assert.match(dialog, /cm:w-24 cm:sm:w-\[7\.25rem\] cm:shrink-0/, 'the stepper has a fixed width, so the rows line up');
    assert.match(refund, /useState\(\(\) => returnableLines\(order\.items\)\)/, 'lines are read once, when the dialog opens');
    assert.match(refund, /<QuantityStepper id=\{inputId\}/);
    assert.match(refund, /item\.image && <img/);
    assert.match(refund, /\{item\.variant_title && <p className="[^"]*cm:text-muted-foreground/, 'the variant is its own muted line, not glued on with a dot');
    assert.doesNotMatch(refund, /' · '\$\{item\.variant_title\}|` · \$\{item\.variant_title\}`/);
    assert.match(refund, /t\(':count can be returned', \{ count: max \}\)/);
    assert.match(refund, /cm:max-h-\[min\(22rem,45dvh\)\][^"]*cm:overflow-y-auto/, 'a long list scrolls inside the dialog');
    assert.match(refund, /<MoneyInput id="r-amount" symbol/);
    assert.match(refund, /t\('Refund the full amount'\)/);
    assert.match(refund, /<Textarea id="r-reason"[^>]*maxLength=\{255\}/);
    assert.match(refund, /disabled=\{units === 0\}/, 'restock waits until an item comes back');
    assert.match(refund, /refundPayload\(data\.amount, data\.reason, data\.restock, data\.rows\)/);
});

test('MoneyInput shows the store currency only when asked, on the side the store writes it', () => {
    const input = source('components/MoneyInput.tsx');
    assert.match(input, /symbol = false/);
    assert.match(input, /if \(!symbol\) \{\s*return input;/);
    assert.match(input, /format\.position === 'left' \? 'cm:left-3' : 'cm:right-3'/);
});
