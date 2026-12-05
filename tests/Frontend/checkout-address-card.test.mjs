import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');

// The checkout's applied-address card for a saved Indonesian address chosen on load (the account's default).
function checkout() {
    const el = (extra = {}) => ({
        hidden: false, dataset: {}, textContent: '',
        addEventListener() {}, setAttribute() {}, append() {}, focus() {},
        ...extra,
    });
    const field = (name, text, { region, disabled = false } = {}) => ({
        name: `shipping_address[${name}]`, value: text === null ? '' : (region ? `${name}-code` : text), disabled,
        dataset: region ? { commerceRegion: region } : {},
        selectedOptions: [{ text }],
    });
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
        querySelectorAll: (selector) => selector === '[name^="shipping_address["]' ? fields : [],
        querySelector: () => null,
        hasAttribute: () => false,
        before() {},
    });
    const summary = el({ hidden: true });
    const open = el({ dataset: { addLabel: 'Add address', changeLabel: 'Change' } });
    const card = el({ hidden: true, querySelector: (selector) => ({ '[data-commerce-address-summary]': summary, '[data-commerce-open-address]': open })[selector] ?? null });
    const dialog = el({
        showModal() {}, close() {},
        querySelector: (selector) => selector === '[data-commerce-address-dialog-body]' ? el() : el(),
    });
    const placeholder = el({ dataset: { placeholder: 'A new address' } });
    const saved = el({ value: '7', querySelector: () => placeholder });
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
    runInNewContext(theme, {
        document: {
            addEventListener() {},
            querySelector: () => null,
            querySelectorAll: (selector) => selector === '[data-commerce-checkout]' ? [form] : [],
            createElement: () => el(),
            documentElement: { classList: { add() {} } },
        },
        window: { addEventListener() {}, location: { reload() {} } },
        setTimeout, clearTimeout, AbortSignal, Event,
    });

    return { summary, card, open };
}

test('the card of a saved address chosen on load names its city, not the switched-off overseas city field', () => {
    const page = checkout();

    assert.equal(page.card.hidden, false);
    assert.equal(page.summary.hidden, false);
    assert.equal(page.summary.textContent, '0812\nJl. Sarijadi 1, Sukasari, Kota Bandung, Jawa Barat');
});
