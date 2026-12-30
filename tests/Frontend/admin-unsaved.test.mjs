import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = (path) => readFileSync(new URL(`../../resources/js/admin/pages/${path}`, import.meta.url), 'utf8');

test('leaving asks first in the order, quote, campaign and automation editors, and Ctrl/Cmd+S saves', () => {
    const order = page('Orders/Editor.tsx');
    assert.match(order, /useUnsavedChanges\(form\.isDirty, onlySaves \? save : undefined\);/);
    // Placing an order, sending a quote and telling the customer aren't saving.
    assert.match(order, /const onlySaves = mode === 'quote' \? !form\.data\.send : mode === 'edit' && !form\.data\.notify;/);
    assert.match(page('Marketing/Editor.tsx'), /useUnsavedChanges\(isDirty, save\);/);
    // An order's note: only an internal one is added by the shortcut.
    assert.match(page('Orders/Show.tsx'), /useUnsavedChanges\(note\.data\.message\.trim\(\) !== '', note\.data\.customer \? undefined : addNote\);/);
});

test('a second save while one is on its way does nothing', () => {
    for (const path of ['Orders/Editor.tsx', 'Marketing/Editor.tsx']) {
        assert.match(page(path), /if \(sending\.current[^)]*\) return;\s+sending\.current = true;/, path);
        assert.match(page(path), /onFinish: \(\) => \{ sending\.current = false; \}/, path);
    }
});

test('what emails a customer or takes a download away is asked first, with their name', () => {
    const show = page('Orders/Show.tsx');
    for (const words of ['Email :customer the link to pay for order :number?', 'Email :customer the links to their downloads again?',
        'Take ":file" away from :customer?', 'Mark order :number as completed? :customer', 'Mark order :number as ready for pickup? :customer']) {
        assert.ok(show.includes(`await sure(t('${words}`), words);
    }
    assert.match(show, /t\('Revoke'\), true\)/);
    // The ⋮ menu and the Account card ask the same.
    const customer = page('Customers/Show.tsx');
    assert.doesNotMatch(customer, /=> post\('(password-reset|verify)'\)/);
    for (const ask of ['sendPasswordReset', 'markVerified']) assert.equal(customer.split(ask).length, 4, ask);
});
