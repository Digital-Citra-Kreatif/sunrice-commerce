import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Plain TypeScript (erasable types only): Node strips the types itself.
const { audienceComplete, defaultValue, groupRules, insertTag, rate, unknownTags } = await import('../../resources/js/admin/lib/marketing.ts');

const defs = {
    no_order_for_days: { label: 'No order for', group: 'Orders', input: 'days' },
    never_ordered: { label: 'Never ordered', group: 'Orders', input: 'none' },
    bought_product: { label: 'Bought', group: 'Orders', input: 'products' },
    language: { label: 'Language', group: 'Customer', input: 'select', options: [{ value: 'id', label: 'Bahasa' }] },
    city: { label: 'City', group: 'Customer', input: 'text' },
};

test('gives each kind of rule a starting value', () => {
    assert.equal(defaultValue(defs.no_order_for_days), 30);
    assert.equal(defaultValue(defs.never_ordered), null);
    assert.deepEqual(defaultValue(defs.bought_product), []);
    assert.equal(defaultValue(defs.language), 'id');
    assert.equal(defaultValue(undefined), null);
});

test('groups rules in their order', () => {
    assert.deepEqual(groupRules(defs).map(([group, rules]) => [group, rules.map(([key]) => key)]), [
        ['Orders', ['no_order_for_days', 'never_ordered', 'bought_product']],
        ['Customer', ['language', 'city']],
    ]);
});

test('knows when an audience is ready to count', () => {
    assert.equal(audienceComplete({ match: 'all', rules: [] }, defs), true);
    assert.equal(audienceComplete({ match: 'all', rules: [{ rule: 'never_ordered' }, { rule: 'no_order_for_days', value: 60 }] }, defs), true);
    assert.equal(audienceComplete({ match: 'all', rules: [{ rule: 'no_order_for_days', value: '' }] }, defs), false);
    assert.equal(audienceComplete({ match: 'all', rules: [{ rule: 'bought_product', value: [] }] }, defs), false);
    assert.equal(audienceComplete({ match: 'all', rules: [{ rule: 'city', value: '  ' }] }, defs), false);
    assert.equal(audienceComplete({ match: 'all', rules: [{ rule: 'nope' }] }, defs), false);
});

test('inserts smart tags at the cursor', () => {
    assert.deepEqual(insertTag('Hi !', 'first_name', 3, 3), { text: 'Hi {first_name}!', cursor: 15 });
    assert.deepEqual(insertTag('Hi you', 'name', 3, 6), { text: 'Hi {name}', cursor: 9 });
    assert.deepEqual(insertTag('Hi', 'name', null, null), { text: 'Hi{name}', cursor: 8 });
});

test('finds unknown smart tags', () => {
    assert.deepEqual(unknownTags('{first_name|there} {frist_name} {frist_name} {store_name}', ['first_name', 'store_name']), ['frist_name']);
});

test('formats rates', () => {
    assert.equal(rate(1, 3), '33.3%');
    assert.equal(rate(1, 3, (value) => value.toLocaleString('id')), '33,3%');
    assert.equal(rate(0, 0), '—');
});

test('marketing editor renders email previews inside sandboxed iframes without blob object URLs', () => {
    const editor = readFileSync(new URL('../../resources/js/admin/pages/Marketing/Editor.tsx', import.meta.url), 'utf8');
    assert.equal(editor.includes('URL.createObjectURL'), false);
    assert.equal(editor.includes('sandbox=""'), true);
});

test('groups smart tags for the panel, unknown ones last', async () => {
    const { groupTags, TAG_GROUPS } = await import('../../resources/js/admin/lib/marketing.ts');
    const tags = { email: 'Email address', first_name: 'First name', cart_url: 'Cart link', voucher_code: 'Voucher', loyalty_points: 'Points' };
    assert.deepEqual(groupTags(tags).map(([group, items]) => [group, items.map(([tag]) => tag)]), [
        ['customer', ['first_name', 'email']],
        ['cart', ['cart_url']],
        ['voucher', ['voucher_code']],
        ['other', ['loyalty_points']],
    ]);
    assert.equal(new Set(Object.values(TAG_GROUPS).flat()).size, Object.values(TAG_GROUPS).flat().length, 'a tag sits in one group');
});

test('every smart tag the server knows has a group in the panel', async () => {
    const { TAG_GROUPS } = await import('../../resources/js/admin/lib/marketing.ts');
    const php = readFileSync(new URL('../../src/Marketing/SmartTags.php', import.meta.url), 'utf8');
    const list = php.slice(php.indexOf('function all()'), php.indexOf('function values('));
    const known = [...list.matchAll(/'([a-z_]+)' =>/g)].map((m) => m[1]);
    assert.ok(known.length >= 20);
    assert.deepEqual(known.filter((tag) => !Object.values(TAG_GROUPS).flat().includes(tag)), []);
});

test('smart tag panel rows are buttons with a whole-tag chip, inline feedback and a live region', () => {
    const panel = readFileSync(new URL('../../resources/js/admin/components/SmartTagsPanel.tsx', import.meta.url), 'utf8');
    assert.match(panel, /<button type="button"[^>]*onMouseDown=\{\(e\) => e\.preventDefault\(\)\}/);
    assert.match(panel, /<code className="[^"]*cm:whitespace-nowrap[^"]*cm:font-mono/);
    assert.match(panel, /t\('Inserted'\)/);
    assert.match(panel, /t\('Copied'\)/);
    assert.match(panel, /aria-live="polite"/);
    assert.match(panel, /cm:focus-visible:ring-2/);
    const editor = readFileSync(new URL('../../resources/js/admin/pages/Marketing/Editor.tsx', import.meta.url), 'utf8');
    assert.match(editor, /<SmartTagsPanel tags=\{tags\} onPick=\{insertSmartTag\} \/>/);
});
