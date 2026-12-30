import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../../resources/js/admin/${path}`, import.meta.url), 'utf8');

test('repeated controls say which row, line, method or variant they act on', () => {
    const table = read('components/DataTable.tsx');
    assert.match(table, /aria-label=\{t\('Select :name', \{ name: nameOf\(row\) \}\)\}/);
    assert.match(table, /aria-label=\{t\('Actions for :title', \{ title: nameOf\(row\) \}\)\}/);
    const editor = read('pages/Orders/Editor.tsx');
    for (const words of ['Quantity of :name', 'Price of :name', 'Remove :name']) assert.ok(editor.includes(`t('${words}', { name: line.label })`), words);
    const variants = read('fields/product/VariantsTab.tsx');
    for (const words of ['SKU of :name', 'Price of :name', 'Compare-at price of :name', 'Sell :name', 'Close :name', 'More about :name']) assert.ok(variants.includes(`t('${words}', { name })`), words);
    for (const path of ['pages/Settings/Payments.tsx', 'pages/Settings/Shipping.tsx']) {
        assert.doesNotMatch(read(path), /aria-label=\{t\('[^':]+'\)\} disabled=/, path);
        for (const way of ['up', 'down']) assert.match(read(path), new RegExp(`t\\('Move :name ${way}', \\{ name: `), path);
    }
});

test('money and SKU boxes in a table carry their name to the input', () => {
    assert.match(read('components/MoneyInput.tsx'), /<Input\s+id=\{id\}\s+aria-label=\{label\}/);
    assert.match(read('fields/product/controls.tsx'), /<MoneyInput id=\{id\} label=\{label\}/);
    assert.match(read('fields/product/controls.tsx'), /<Input id=\{id\} aria-label=\{label\}/);
    assert.match(read('fields/product/SkuInput.tsx'), /<TextInput id=\{id\} label=\{label\}/);
});
