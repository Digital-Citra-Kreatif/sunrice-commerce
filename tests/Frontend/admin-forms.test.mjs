import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { transformSync } from 'esbuild';

const load = async (path) => {
    const ts = readFileSync(new URL(`../../resources/js/admin/lib/${path}`, import.meta.url), 'utf8');
    const { code } = transformSync(ts, { loader: 'ts', format: 'esm' });

    return import(`data:text/javascript,${encodeURIComponent(code)}`);
};
const { tableQuery, cellText, searchChange, SEARCH_DEBOUNCE_MS } = await load('table.ts');
const { optionsOf, errorsUnder, numberValue, isShown, selectValue, fromSelect, toSelect, summaryValues, words } = await load('fields.ts');
const { toLocal, fromLocal, formatDateTime, formatDate, otherStoreTime, sameClock, setStoreTimeZone } = await load('dates.ts');

const meta = { search: 'mug', sort: 'code', direction: 'asc', filters: { kind: 'code', empty: '' }, perPage: 25 };

test('writes a list\'s query as TableQuery reads it', () => {
    assert.deepEqual(tableQuery(meta), { search: 'mug', filters: { kind: 'code' }, sort: 'code', per_page: 25 });
    assert.deepEqual(tableQuery(meta, { direction: 'desc', page: 3 }), { search: 'mug', filters: { kind: 'code' }, sort: '-code', per_page: 25, page: 3 });
    // A new search or filter starts at the first page.
    assert.deepEqual(tableQuery({ ...meta, search: null, sort: null, filters: {} }, { page: 1 }), { per_page: 25 });
});

test('clears a list\'s search at once when its box is emptied, and waits while typing', () => {
    // The box's ×, Esc or deleting the text: the full list comes back without waiting.
    assert.equal(searchChange('', 'senja'), 'now');
    assert.equal(searchChange('   ', 'senja'), 'now');
    // Typing searches after a pause; the same words don't search again.
    assert.equal(searchChange('senj', 'senja'), 'later');
    assert.equal(searchChange('senja', null), 'later');
    assert.equal(searchChange(' senja ', 'senja'), 'none');
    assert.equal(searchChange('', null), 'none');
    assert.ok(SEARCH_DEBOUNCE_MS > 0 && SEARCH_DEBOUNCE_MS <= 600);
    // The cleared search leaves the URL and the list starts at page 1, keeping its filters.
    assert.deepEqual(tableQuery(meta, { search: '' }), { filters: { kind: 'code' }, sort: 'code', per_page: 25 });
});

test('wires the list search box: its own ×, Esc and emptying clear the search; chips remove their filter', () => {
    const source = readFileSync(new URL('../../resources/js/admin/components/DataTable.tsx', import.meta.url), 'utf8');
    assert.match(source, /onChange=\{\(e: React\.ChangeEvent<HTMLInputElement>\) => changeSearch\(e\.target\.value\)\}/);
    assert.match(source, /e\.key === 'Escape'[^\n]*changeSearch\(''\)/);
    assert.match(source, /aria-label=\{t\('Clear search'\)\}\s*onClick=\{\(\) => \{ changeSearch\(''\)/);
    assert.match(source, /onClick=\{\(\) => setFilter\(filter\.key, ''\)\}/);
    // One ×: the browser's own search cancel button is hidden.
    const css = readFileSync(new URL('../../resources/js/admin/admin.css', import.meta.url), 'utf8');
    assert.match(css, /\.commerce-table-search__input::-webkit-search-cancel-button/);
});

test('shows empty cells as a dash and booleans as words', () => {
    assert.equal(cellText(null), '—');
    assert.equal(cellText(''), '—');
    assert.equal(cellText(true), 'Yes');
    assert.equal(cellText(0), '0');
});

test('reads select options as strings or value and label', () => {
    assert.deepEqual(optionsOf({ handle: 'x', type: 'select', config: { options: ['a', { value: 1, label: 'One' }] } }),
        [{ value: 'a', label: 'a' }, { value: '1', label: 'One' }]);
    assert.deepEqual(optionsOf({ handle: 'x', type: 'select' }), []);
});

test('gives an input the errors under its path, its own as \'\'', () => {
    const errors = { 'values.price': 'Required.', 'values.price.min': 'Too low.', 'values.prices': 'Other.' };
    assert.deepEqual(errorsUnder(errors, 'values.price'), { '': 'Required.', min: 'Too low.' });
});

test('reads number inputs as numbers, empty as null', () => {
    assert.equal(numberValue(''), null);
    assert.equal(numberValue(' 12.5 '), 12.5);
    assert.equal(numberValue('abc'), null);
});

test('keeps an empty option apart from nothing chosen in the panel\'s Select', () => {
    const options = [{ value: '', label: 'None (1000)' }, { value: '.', label: 'Dot (1.000)' }];

    assert.equal(selectValue('', options), toSelect(''));
    assert.notEqual(toSelect(''), '');
    assert.equal(fromSelect(toSelect(''), false), '');
    assert.equal(selectValue(null, options), selectValue(undefined, options));
    assert.equal(fromSelect(selectValue(null, options), false), null);
    // Without an empty option, '' is nothing chosen; ids come back as numbers.
    assert.equal(selectValue('', [{ value: '.', label: 'Dot' }]), selectValue(null, options));
    assert.equal(fromSelect('12', true), 12);
    assert.equal(fromSelect('.', false), '.');
});

test('shows a field only when its condition holds, as the CMS decides', () => {
    const percent = { handle: 'percent', type: 'number', condition: { field: 'type', operator: 'equals', value: 'percent' } };
    assert.equal(isShown(percent, { type: 'percent' }), true);
    assert.equal(isShown(percent, { type: 'fixed_cart' }), false);

    const code = { handle: 'code', type: 'text', condition: { field: 'automatic', operator: 'not_equals', value: true } };
    assert.equal(isShown(code, { automatic: false }), true);
    assert.equal(isShown(code, { automatic: true }), false);

    const amount = { handle: 'amount', type: 'text', condition: { match: 'any', rules: [
        { field: 'type', operator: 'equals', value: 'fixed_cart' }, { field: 'type', operator: 'equals', value: 'free_shipping' },
    ] } };
    assert.equal(isShown(amount, { type: 'free_shipping' }), true);
    assert.equal(isShown(amount, { type: 'percent' }), false);
    assert.equal(isShown({ handle: 'x', type: 'text', condition: { field: 'roles', operator: 'filled' } }, { roles: [] }), false);
    assert.equal(isShown({ handle: 'x', type: 'text' }, {}), true);
});

test('sums up a folded card from what a reader sees: labels for options, groups flattened, no switches or hidden fields', () => {
    const fields = [
        { handle: 'kind', type: 'select', config: { options: [{ value: 'percent', label: 'Percentage off' }, { value: 'fixed', label: 'Fixed amount' }] } },
        { handle: 'percent', type: 'number', condition: { field: 'kind', operator: 'equals', value: 'percent' } },
        { handle: 'amount', type: 'commerce_money', condition: { field: 'kind', operator: 'equals', value: 'fixed' } },
        { handle: 'active', type: 'toggle' },
        { handle: 'area', type: 'commerce_region' },
        { handle: 'limits', type: 'group', fields: [{ handle: 'per_customer', type: 'number' }] },
    ];
    assert.deepEqual(summaryValues(fields, { kind: 'percent', percent: 10, amount: 5000, active: true, area: { country: 'ID' }, limits: { per_customer: 2 } }),
        ['Percentage off', 10, 2]);
    assert.deepEqual(summaryValues(fields, null), []);
});

test('names a place by its label, never its codes', () => {
    const field = { handle: 'region', type: 'commerce_region' };
    assert.deepEqual(summaryValues([field], { region: { country: 'ID', province_code: '32', city_code: '32.73', label: 'Kota Bandung, Jawa Barat' } }), ['Kota Bandung, Jawa Barat']);
    assert.deepEqual(summaryValues([field], { region: { country: 'ID', province_code: '32' } }), []);
});

test('summarizes a choices field by its options\' labels', () => {
    const field = { handle: 'countries', type: 'commerce_choices', config: { options: [{ value: 'ID', label: 'Indonesia' }] } };
    assert.deepEqual(summaryValues([field], { countries: ['ID', 'XX'] }), ['Indonesia, XX']);
});

const { toUnit, fromUnit } = await load('units.ts');

test('shows grams and millimetres in the store\'s units and stores what is typed back whole', () => {
    assert.equal(toUnit(250, 'kg'), '0.25');
    assert.equal(toUnit(1500, 'g'), '1500');
    assert.equal(toUnit(125, 'cm'), '12.5');
    assert.equal(toUnit(null, 'kg'), '');
    assert.equal(fromUnit('1,5', 'kg'), 1500);
    assert.equal(fromUnit('0.0004', 'kg'), 0);
    assert.equal(fromUnit('12.5', 'cm'), 125);
    assert.equal(fromUnit('', 'cm'), null);
    assert.equal(fromUnit('abc', 'm'), null);
});

const tokenText = readFileSync(new URL('../../resources/js/admin/fields/TokenText.tsx', import.meta.url), 'utf8');
const { insertToken } = await import(`data:text/javascript,${encodeURIComponent(transformSync(tokenText.replace(/^import .*$/gm, ''), { loader: 'tsx', format: 'esm' }).code)}`);

test('puts a placeholder where the caret is, apart from the words around it', () => {
    assert.deepEqual(insertToken('Order received', ':number', 5, 5), { text: 'Order :number received', caret: 13 });
    assert.deepEqual(insertToken('Thanks', ':name', 6, 6), { text: 'Thanks :name', caret: 12 });
    assert.deepEqual(insertToken('Hi , welcome', ':name', 3, 3), { text: 'Hi :name, welcome', caret: 8 });
    assert.deepEqual(insertToken('', ':store', 0, 0), { text: ':store', caret: 6 });
    // A selection is replaced.
    assert.deepEqual(insertToken('Order NUM is in', ':number', 6, 9), { text: 'Order :number is in', caret: 13 });
});

test('folds a repeater row with money formatted, number words and the form\'s values (0.6.50)', () => {
    const tierFields = [
        { handle: 'min_subtotal', type: 'commerce_money', config: { summary_prefix: 'From ' } },
        { handle: 'percent', type: 'number', config: { summary_suffix: '%' }, condition: { field: 'type', operator: 'equals', value: 'percent' } },
        { handle: 'amount', type: 'commerce_money', condition: { field: 'type', operator: 'not_equals', value: 'percent' } },
    ];
    const money = (n) => `Rp${n.toLocaleString('id-ID')}`;
    // The row has no `type`: the voucher form's decides which of percent / amount shows.
    assert.deepEqual(summaryValues(tierFields, { min_subtotal: 5000000, percent: 5, amount: null }, { type: 'percent' }, money), ['From Rp5.000.000', '5%']);
    assert.deepEqual(summaryValues(tierFields, { min_subtotal: 5000000, percent: 5, amount: 250000 }, { type: 'fixed_cart' }, money), ['From Rp5.000.000', 'Rp250.000']);
    assert.deepEqual(summaryValues([{ handle: 'min_qty', type: 'number', config: { summary_prefix: 'From ', summary_suffix: ' units' } }], { min_qty: 10 }), ['From 10 units']);
    // A field's own row value still wins over the form's.
    assert.equal(isShown(tierFields[1], { ...{ type: 'fixed_cart' }, ...{ type: 'percent' } }), true);
});

test('shows and sends date-times in the store\'s time zone, not the device\'s (0.6.50)', () => {
    // 13 Dec 22:00 UTC is 14 Dec 05:00 in Jakarta, whatever zone the browser is in.
    assert.equal(toLocal('2026-12-13T22:00:00+00:00', 'Asia/Jakarta'), '2026-12-14T05:00');
    assert.equal(toLocal('2026-12-14T05:00:00+07:00', 'UTC'), '2026-12-13T22:00');
    // A time typed here and not saved yet is already the store's wall clock.
    assert.equal(toLocal('2027-01-10T10:00:00', 'Asia/Jakarta'), '2027-01-10T10:00');
    assert.equal(toLocal(null, 'UTC'), '');
    // Sent without an offset: the server reads it in the store's zone.
    assert.equal(fromLocal('2027-01-10T10:00'), '2027-01-10T10:00:00');
    assert.equal(fromLocal(''), null);
});

test('keeps an option\'s hint (a code shown muted only where names collide) and reads keys as words', () => {
    const field = { config: { options: [{ value: 'cod', label: 'Cash on delivery' }, { value: 'a', label: 'Pay later', hint: 'a' }, { value: 'b', label: 'Pay later', hint: '' }, 'x'] } };
    assert.deepEqual(optionsOf(field), [{ value: 'cod', label: 'Cash on delivery' }, { value: 'a', label: 'Pay later', hint: 'a' }, { value: 'b', label: 'Pay later' }, { value: 'x', label: 'x' }]);
    assert.equal(words('zero_rated'), 'Zero rated');
    assert.equal(words('shop-manager'), 'Shop manager');
    assert.equal(words('VIP Club'), 'VIP Club');
});

test('shows admin times in the store\'s zone not the device\'s, as a date and a time without the zone', () => {
    // 15:00 UTC is 22:00 WIB, whatever zone this machine runs in.
    setStoreTimeZone('Asia/Jakarta', 'WIB', 'en');
    const text = formatDateTime('2026-12-13T15:00:00Z');
    assert.equal(text, '13 Dec 2026, 22:00');
    // 17:30 UTC on the 10th is already the 11th in Jakarta.
    assert.equal(formatDate('2026-03-10T17:30:00Z'), '11 Mar 2026');
    // A day without a time is that day, in every zone.
    assert.equal(formatDate('2026-03-10'), '10 Mar 2026');
    setStoreTimeZone('Asia/Jakarta', 'WIB', 'id');
    assert.equal(formatDateTime('2026-08-13T15:00:00Z'), '13 Agu 2026, 22.00');
    // The page names the store's zone only for a device whose clock reads something else.
    assert.equal(otherStoreTime('Asia/Jakarta'), null);
    assert.equal(otherStoreTime('Asia/Pontianak'), null);
    assert.deepEqual(otherStoreTime('Europe/Paris'), { city: 'Jakarta', label: 'WIB' });
    // Morocco moves its clock for Ramadan only: the same in January and July, not in between.
    assert.equal(sameClock('Africa/Casablanca', 'Africa/Lagos', 2026), false);
    assert.equal(sameClock('Asia/Jakarta', 'Asia/Pontianak', 2026), true);
    assert.equal(formatDateTime(null), '—');
    assert.equal(toLocal('2026-12-13T15:00:00Z', 'Asia/Jakarta'), '2026-12-13T22:00');
    setStoreTimeZone();
});

test('SchemaForm page remounts the form per method and action (no false unsaved warning after create)', async () => {
    const { readFile } = await import('node:fs/promises');
    const src = await readFile(new URL('../../resources/js/admin/pages/Shared/SchemaForm.tsx', import.meta.url), 'utf8');
    assert.match(src, /<SchemaFormView key=\{`\$\{form\.method\}:\$\{form\.action\}`\}/);
});
