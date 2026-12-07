import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// 0.6.46: a bundle's component choices (partials.bundle-items, the bundle-picker pattern) update the set's price,
// saving, worth and photo in place from data-commerce-bundle, and a sold-out combination turns Add to cart off.
const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');

function element(extra = {}) {
    const listeners = {};
    return {
        attributes: new Map(),
        listeners,
        hidden: false,
        textContent: '',
        dataset: {},
        style: {},
        classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
        setAttribute(name, value) { this.attributes.set(name, String(value)); },
        getAttribute(name) { return this.attributes.has(name) ? this.attributes.get(name) : null; },
        removeAttribute(name) { this.attributes.delete(name); },
        hasAttribute(name) { return this.attributes.has(name); },
        addEventListener(name, handler) { (listeners[name] ??= []).push(handler); },
        dispatchEvent(event) { (listeners[event.type] || []).forEach((handler) => handler(event)); return true; },
        querySelector: () => null,
        querySelectorAll: () => [],
        closest: () => null,
        ...extra,
    };
}

const combinations = {
    '14-20': { available: 4, max: 4, price_formatted: 'Rp18.128.000', worth_formatted: 'Rp20.600.000', savings: 2472000, savings_formatted: 'Rp2.472.000', percent: 12, items: ['Rp8.900.000', 'Rp11.700.000'] },
    '14-21': { available: 0, max: 0, price_formatted: 'Rp18.128.000', worth_formatted: 'Rp20.600.000', savings: 2472000, savings_formatted: 'Rp2.472.000', percent: 12, items: ['Rp8.900.000', 'Rp11.700.000'] },
    '15-20': { available: 1, max: 1, price: 19448000, price_formatted: 'Rp19.448.000', worth_formatted: 'Rp22.100.000', savings: 2652000, savings_formatted: 'Rp2.652.000', percent: 12, items: ['Rp10.400.000', 'Rp11.700.000'] },
};

function page({ disabled = '' } = {}) {
    const option = (value, extra = {}) => { const o = element({ value, textContent: extra.text ?? value }); for (const [k, v] of Object.entries(extra.attrs ?? {})) o.setAttribute(k, v); return o; };
    const tableOptions = [option('14', { attrs: { 'data-unit': 'Rp8.900.000', 'data-image': '/t-natural.jpg' } }), option('15', { attrs: { 'data-unit': 'Rp10.400.000', 'data-image': '/t-smoked.jpg' } })];
    const chairOptions = [option('20', { attrs: { 'data-unit': 'Rp1.950.000' } }), option('21', { attrs: { 'data-unit': 'Rp1.950.000' } })];
    const select = (options) => {
        const s = element({ options, selectedIndex: 0, querySelector: (q) => (q === 'option[selected]' ? options[0] : null) });
        Object.defineProperty(s, 'value', { get: () => s.options[s.selectedIndex].value });
        return s;
    };
    const tableSelect = select(tableOptions);
    const chairSelect = select(chairOptions);
    const itemParts = () => ({ worth: element(), unit: element(), image: element({ attributes: new Map([['src', '/old.jpg']]) }) });
    const parts = [itemParts(), itemParts()];
    const items = [tableSelect, chairSelect].map((s, i) => element({
        querySelector: (q) => ({ 'select[data-commerce-bundle-choice]': s, '[data-commerce-bundle-item-worth]': parts[i].worth, '[data-commerce-bundle-item-unit]': parts[i].unit, '[data-commerce-bundle-image]': parts[i].image })[q] ?? null,
    }));
    const unavailable = element({ hidden: true });
    const offer = element({
        querySelectorAll: (q) => ({ 'select[data-commerce-bundle-choice]': [tableSelect, chairSelect], '[data-commerce-bundle-item]': items })[q] ?? [],
        querySelector: (q) => (q === '[data-commerce-bundle-unavailable]' ? unavailable : null),
    });
    offer.setAttribute('data-commerce-bundle', JSON.stringify({ combinations }));
    if (disabled) offer.closest = (q) => (q === `[data-commerce-disable~="${disabled}"]` ? element() : null);
    const amount = element({ textContent: 'Rp18.128.000' });
    const deal = element();
    const dealParts = { savings: element(), percent: element(), worth: element() };
    deal.querySelector = (q) => ({ '[data-commerce-bundle-savings]': dealParts.savings, '[data-commerce-bundle-percent]': dealParts.percent, '[data-commerce-bundle-worth]': dealParts.worth })[q] ?? null;
    const button = element({ disabled: false });
    const variant = element({ value: '99' });
    const root = element({
        querySelector: (q) => ({ '[data-commerce-price] [data-commerce-amount]': amount, '[data-commerce-bundle-deal]': deal, 'button.commerce-add__button:not(.commerce-bundle-sets__add)': button, '[data-commerce-variant]': variant })[q] ?? null,
    });
    offer.closest = ((own) => (q) => (q === '[data-commerce-product]' ? root : own(q)))(offer.closest);
    const events = [];
    root.addEventListener('commerce:variant', (event) => events.push(event.detail));
    const document = element({
        querySelector: () => null,
        querySelectorAll: (s) => (s === '[data-commerce-bundle]' ? [offer] : []),
        createElement: () => element(),
        documentElement: { classList: { add() {} }, style: { setProperty() {} }, getAttribute: () => null },
        body: element(),
    });
    runInNewContext(theme, {
        document,
        window: {},
        CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
        Event: class { constructor(type) { this.type = type; } },
        FormData: class {},
        AbortSignal,
        setTimeout: (fn) => fn(),
        clearTimeout() {},
    });
    const choose = (s, index) => { s.selectedIndex = index; s.dispatchEvent({ type: 'change' }); };
    return { tableSelect, chairSelect, parts, unavailable, amount, deal, dealParts, button, events, choose };
}

test('picking a longer table updates the set price, saving, the table\'s worth and photo', () => {
    const p = page();
    p.choose(p.tableSelect, 1);
    assert.equal(p.amount.textContent, 'Rp19.448.000');
    assert.equal(p.dealParts.savings.textContent, 'Rp2.652.000');
    assert.equal(p.dealParts.percent.textContent, '12');
    assert.equal(p.dealParts.worth.textContent, 'Rp22.100.000');
    assert.equal(p.deal.hidden, false);
    assert.equal(p.parts[0].worth.textContent, 'Rp10.400.000');
    assert.equal(p.parts[0].unit.textContent, 'Rp10.400.000');
    assert.equal(p.parts[0].image.getAttribute('src'), '/t-smoked.jpg');
    assert.equal(p.events.at(-1).id, 99);
    assert.equal(p.events.at(-1).max, 1);
    assert.equal(p.events.at(-1).stock, 'in_stock');
    // The live subtotal follows the set's price (no bulk ladder for a set).
    assert.equal(p.events.at(-1).price, 19448000);
    assert.equal(p.events.at(-1).tiers.length, 0);
});

test('a sold-out combination turns Add to cart off and says so; another brings it back', () => {
    const p = page();
    p.choose(p.chairSelect, 1);
    assert.equal(p.button.disabled, true);
    assert.equal(p.unavailable.hidden, false);
    assert.equal(p.events.at(-1).stock, 'out_of_stock');
    assert.equal(p.events.at(-1).max, null, 'sold out is not a quantity limit');
    p.choose(p.chairSelect, 0);
    assert.equal(p.button.disabled, false);
    assert.equal(p.unavailable.hidden, true);
});

test('switched off (bundle-picker), the choices change nothing on the page', () => {
    const p = page({ disabled: 'bundle-picker' });
    p.choose(p.tableSelect, 1);
    assert.equal(p.amount.textContent, 'Rp18.128.000');
    assert.equal(p.events.length, 0);
});
