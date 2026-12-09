import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = (path) => readFileSync(new URL(`../../resources/js/admin/${path}`, import.meta.url), 'utf8');

test('Shop → Loyalty is a registered page whose tabs are links marking the current one', () => {
    assert.match(source('pages/index.ts'), /'Commerce\/Loyalty\/Section': \(\) => import\('\.\/Loyalty\/Section'\)/);
    const page = source('pages/Loyalty/Section.tsx');
    assert.match(page, /aria-current=\{tab\.key === current \? 'page' : undefined\}/);
    // Settings tabs save through the schema form (its unsaved-changes guard), from the header's Save.
    assert.match(page, /<SchemaFormView key=\{tab\} form=\{form\} id=\{FORM_ID\}/);
    assert.match(page, /form=\{FORM_ID\}/);
    // Lists inside the page reload only their own prop.
    assert.match(page, /only=\{\[prop, 'flash', 'errors'\]\}/);
    // No browser popups.
    assert.doesNotMatch(page, /window\.confirm\(|\balert\(/);
});

test('the product check asks the server after a pause and drops stale answers', () => {
    const page = source('pages/Loyalty/Section.tsx');
    assert.match(page, /new AbortController\(\)/);
    assert.match(page, /window\.setTimeout\(/);
    assert.match(page, /request\.abort\(\)/);
});
