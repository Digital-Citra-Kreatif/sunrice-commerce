import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { transformSync } from 'esbuild';

const source = (path) => readFileSync(new URL(`../../resources/js/admin/${path}`, import.meta.url), 'utf8');
const load = async (path) => import(`data:text/javascript,${encodeURIComponent(transformSync(source(path), { loader: 'ts', format: 'esm' }).code)}`);
const { stockAfter, wholeNumber } = await load('lib/stock.ts');
const { midSentence } = await load('lib/words.ts');

test('reads a typed stock change as a number only when it is complete', () => {
    assert.equal(wholeNumber('-5'), -5);
    assert.equal(wholeNumber('5'), 5);
    assert.equal(wholeNumber('+5'), 5);
    assert.equal(wholeNumber(' −5 '), -5);
    for (const text of ['', '-', '1.5', '1.000', '5 pcs', '05-', 'abc']) {
        assert.equal(wholeNumber(text), null, text);
    }
});

test('shows the stock an adjustment leaves', () => {
    assert.equal(stockAfter('-5', 'add', 206), 201);
    assert.equal(stockAfter('5', 'add', 206), 211);
    assert.equal(stockAfter('', 'add', 206), 206);
    assert.equal(stockAfter('-', 'add', 206), null);
    assert.equal(stockAfter('5', 'set', 206), 5);
    assert.equal(stockAfter('', 'set', 206), null);
});

test('the stock box keeps the text, and a history that fails to load says so', () => {
    const page = source('pages/Inventory/Index.tsx');
    assert.match(page, /form\.setData\('quantity', e\.target\.value\)/);
    assert.doesNotMatch(page, /Number\(e\.target\.value\)/);
    assert.match(page, /\.catch\(\(\) => setHistory\('failed'\)\)/);
});

test('a label inside a sentence keeps names in capitals', () => {
    assert.equal(midSentence('Payment instructions (QRIS, e-wallet…)'), 'payment instructions (QRIS, e-wallet…)');
    assert.equal(midSentence('QRIS'), 'QRIS');
    assert.equal(midSentence('Bank transfer'), 'bank transfer');
    assert.match(source('pages/Settings/Payments.tsx'), /method: midSentence\(type\.label\)/);
});

test('dark colours follow the panel, not the computer', () => {
    assert.match(source('admin.css'), /@custom-variant dark \(&:where\(\.dark, \.dark \*\)\);/);
    const built = readFileSync(new URL('../../dist/admin.css', import.meta.url), 'utf8');
    assert.doesNotMatch(built, /prefers-color-scheme/);
});

test('labels know every tone the server sends', () => {
    const variants = Object.fromEntries([...source('components/StatusBadge.tsx').matchAll(/(\w+): '(\w+)'/g)].map((m) => [m[1], m[2]]));
    assert.deepEqual(variants, { ok: 'success', success: 'success', warning: 'warning', error: 'destructive', danger: 'destructive', outline: 'outline' });
});
