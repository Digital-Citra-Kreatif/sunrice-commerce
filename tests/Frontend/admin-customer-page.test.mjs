import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { transformSync } from 'esbuild';

const source = (path) => readFileSync(new URL(`../../resources/js/admin/${path}`, import.meta.url), 'utf8');
const load = async (path) => import(`data:text/javascript,${encodeURIComponent(transformSync(source(path), { loader: 'ts', format: 'esm' }).code)}`);
const { relativeDays } = await load('lib/relative.ts');
const { cardsPreference, parseCollapsed, withCollapsed } = await load('lib/cards.ts');

test('last order reads in calendar days of the store\'s zone, in the panel\'s language', () => {
    const now = new Date('2026-12-08T03:00:00Z'); // 10:00 in Jakarta
    const opts = { timeZone: 'Asia/Jakarta', locale: 'en', now };
    assert.equal(relativeDays('2026-12-08T01:00:00Z', opts), 'today');
    // 23:30 WIB the day before is "yesterday" in the store, though under 24 hours ago.
    assert.equal(relativeDays('2026-12-07T16:30:00Z', opts), 'yesterday');
    assert.equal(relativeDays('2026-12-04T03:00:00Z', opts), '4 days ago');
    assert.equal(relativeDays('2026-11-20T03:00:00Z', opts), '2 weeks ago');
    assert.equal(relativeDays('2026-08-01T03:00:00Z', opts), '4 months ago');
    assert.equal(relativeDays('2024-12-01T03:00:00Z', opts), '2 years ago');
    assert.equal(relativeDays('2026-12-08T01:00:00Z', { ...opts, locale: 'id' }), 'hari ini');
    assert.equal(relativeDays(null, opts), '—');
    assert.equal(relativeDays('nope', opts), '—');
});

test('the customer page\'s folded cards are kept under their own preference', () => {
    assert.equal(cardsPreference('customers'), 'commerce.cards.customers');
    assert.deepEqual(parseCollapsed(['orders', 'points', 'bad id']), ['orders', 'points']);
    assert.deepEqual(withCollapsed(['orders'], 'account', true), ['account', 'orders']);
});

test('the customer page folds its cards, asks in the panel\'s dialog and only offers the roles it is given', () => {
    const page = source('pages/Customers/Show.tsx');
    assert.match(page, /<CardFolds page="customers" initial=\{collapsed\}>/);
    for (const id of ['orders', 'points', 'addresses', 'saved', 'profile', 'roles', 'account']) {
        assert.match(page, new RegExp(`<AdminCard id="${id}" collapsible`), id);
    }
    assert.doesNotMatch(page, /window\.confirm/);
    assert.match(page, /useConfirm\(\)/);
    assert.match(page, /useUnsavedChanges\(form\.isDirty, save\)/);
    // Checkboxes come from roleOptions only (customer roles the server allows), never the account's other roles.
    assert.match(page, /roleOptions\.map\(\(role\) =>/);
    assert.doesNotMatch(page, /account\.roles\.map\(/);
});

test('the Orders and Total spent figures say "excl. cancelled" only when the customer has cancelled orders', () => {
    const page = readFileSync(new URL('../../resources/js/admin/pages/Customers/Show.tsx', import.meta.url), 'utf8');
    assert.equal((page.match(/hint: stats\.has_cancelled \? t\('excl\. cancelled'\) : undefined/g) ?? []).length, 2);
});

test('SchemaForm help is 13px, 1.4 line height, 4px under its input; the phone order list skips "Not required"', () => {
    const field = readFileSync(new URL('../../resources/js/admin/components/FieldRenderer.tsx', import.meta.url), 'utf8');
    assert.doesNotMatch(field, /id=\{help\} className="cm:text-sm/);
    assert.match(field, /cm:text-\[13px\] cm:leading-\[1\.4\] cm:text-muted-foreground cm:-mt-0\.5/);
    const table = readFileSync(new URL('../../resources/js/admin/components/DataTable.tsx', import.meta.url), 'utf8');
    assert.match(table, /mobileBadgeSkip\?\.\[badge\.key\]/);
});
