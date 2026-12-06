import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');

// The checkout's applied-address card for a saved Indonesian address chosen on load (the account's default).
function checkout() {
    const el = (extra = {}) => ({
        hidden: false, dataset: {}, textContent: '', events: {},
        addEventListener(name, listener) { this.events[name] = listener; }, setAttribute() {}, removeAttribute() {}, append() {}, focus() {},
        ...extra,
    });
    const field = (name, text, { region, disabled = false } = {}) => ({
        name: `shipping_address[${name}]`, value: text === null ? '' : (region ? `${name}-code` : text), disabled,
        dataset: region ? { commerceRegion: region } : {},
        selectedOptions: [{ text }],
        hasAttribute: (attribute) => attribute === 'data-commerce-region' && !!region,
        setAttribute() {}, removeAttribute() {}, dispatchEvent() {}, add() {}, length: 1,
    });
    const save = el({ name: 'save_address', checked: false });
    const fields = [
        field('label', 'Rumah'),
        field('name', 'Rina'),
        field('phone', '0812'),
        field('country', 'Indonesia'),
        field('province_code', 'Jawa Barat', { region: 'province' }),
        field('city_code', 'Kota Bandung', { region: 'city' }),
        field('district_code', 'Sukasari', { region: 'district' }),
        // The overseas city and state: switched off in Indonesia, and after the region names.
        field('city', null, { disabled: true }),
        field('state', null, { disabled: true }),
        field('line1', 'Jl. Sarijadi 1'),
    ];
    fields[3].value = 'ID';
    const editor = el({
        querySelectorAll: (selector) => selector.startsWith('[name^="shipping_address["]') ? fields : [],
        querySelector: (selector) => selector === '[name=save_address]' ? save : (selector === '[data-commerce-country]' ? fields[3] : null),
        hasAttribute: () => false,
        before() {},
    });
    const summary = el({ hidden: true });
    const open = el({ dataset: { addLabel: 'Add address', changeLabel: 'Change' } });
    const card = el({ hidden: true, querySelector: (selector) => ({ '[data-commerce-address-summary]': summary, '[data-commerce-open-address]': open })[selector] ?? null });
    const applyButton = el();
    const dialog = el({
        open: false,
        showModal() { this.open = true; }, close() { this.open = false; },
        querySelector: (selector) => selector === '[data-commerce-apply-address]' ? applyButton : el(),
    });
    const placeholder = el({ dataset: { placeholder: 'A new address' } });
    const savedOption = el({ value: '7', textContent: 'Rumah · Rina' });
    const saved = el({ value: '7', querySelector: () => placeholder, options: [placeholder, savedOption] });
    const picker = el();
    const single = {
        '[data-commerce-address-editor]': editor,
        '[data-commerce-saved-address]': saved,
        '[data-commerce-saved-address-picker]': picker,
        '[data-commerce-address-card]': card,
    };
    const form = {
        dataset: { refresh: '/checkout/refresh' },
        elements: { namedItem: () => null },
        closest: () => ({ querySelector: (selector) => selector === '[data-commerce-address-dialog]' ? dialog : null }),
        querySelectorAll: () => [],
        querySelector: (selector) => single[selector] ?? null,
        addEventListener() {},
    };
    const sent = [];
    class FormData {
        constructor() { this.values = new Map(); }
        set(name, value) { this.values.set(name, value); }
        delete(name) { this.values.delete(name); }
    }
    runInNewContext(theme, {
        document: {
            addEventListener() {},
            querySelector: () => null,
            querySelectorAll: (selector) => selector === '[data-commerce-checkout]' ? [form] : [],
            createElement: () => el(),
            documentElement: { classList: { add() {} } },
        },
        window: { addEventListener() {}, location: { reload() {} } },
        setTimeout: (callback) => { callback(); return 0; }, clearTimeout() {}, AbortSignal, Event, FormData,
        Option: class { constructor(text, value) { Object.assign(this, { textContent: text, value, dataset: {} }); } },
        fetch: (url, options) => { sent.push(options.body.values); return new Promise(() => {}); },
    });

    return { summary, card, open, dialog, fields, save, applyButton, sent };
}

test('the card of a saved address chosen on load names its city, not the switched-off overseas city field', () => {
    const page = checkout();

    assert.equal(page.card.hidden, false);
    assert.equal(page.summary.hidden, false);
    assert.equal(page.summary.textContent, '0812\nJl. Sarijadi 1, Sukasari, Kota Bandung, Jawa Barat');
});

test('a chosen saved address is edited from the card, filled in, and saved back to that entry', () => {
    const page = checkout();
    assert.equal(page.open.textContent, 'Change');

    page.fields.forEach((field) => { if (!field.disabled) field.value = ''; });
    page.open.events.click();
    assert.equal(page.dialog.open, true);
    assert.equal(page.fields.find((field) => field.name === 'shipping_address[line1]').value, 'Jl. Sarijadi 1');
    assert.equal(page.fields.find((field) => field.name === 'shipping_address[city_code]').value, 'city_code-code');
    assert.equal(page.save.checked, true);

    page.applyButton.events.click();
    assert.equal(page.sent.length, 1);
    assert.equal(page.sent[0].get('action'), 'apply_address');
    assert.equal(page.sent[0].get('edit_address_id'), '7');
    assert.equal(page.sent[0].get('shipping_address[line1]'), 'Jl. Sarijadi 1');
});
