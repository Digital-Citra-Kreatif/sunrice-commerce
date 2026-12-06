import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// 0.6.37: the product page's bulk prices (partials.bulk-pricing): the row the quantity reaches is marked, the
// price block shows that unit price, the note says what the next step needs, quantities in the cart count
// as checkout counts them, and another variant brings its own ladder.
const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');

function element(extra = {}) {
    const listeners = {};
    const classes = new Set();
    return {
        attributes: new Map(),
        listeners,
        classes,
        hidden: false,
        textContent: '',
        dataset: {},
        style: {},
        classList: { add: (c) => classes.add(c), remove: (c) => classes.delete(c), contains: (c) => classes.has(c), toggle: (c, on) => (on ? classes.add(c) : classes.delete(c)) },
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

const steps = [
    { min_qty: 1, max_qty: 3, amount: 1950000, price: 'Rp1.950.000', was: null, label: '', basis: null },
    { min_qty: 4, max_qty: 5, amount: 1852500, price: 'Rp1.852.500', was: 'Rp1.950.000', label: '-5%', basis: 'product' },
    { min_qty: 6, max_qty: null, amount: 1755000, price: 'Rp1.755.000', was: 'Rp1.950.000', label: '-10%', basis: 'product' },
];

function row() {
    const cells = { '[data-commerce-tier-qty]': element(), '[data-commerce-tier-price]': element(), '[data-commerce-tier-saving]': element() };
    return element({ cells, querySelector: (selector) => cells[selector] ?? null, cloneNode() { return row(); } });
}

function page({ disabled = '', inCart = {}, basis = 'product', variants = [20, 21] } = {}) {
    const rows = element({ children: [] });
    rows.appendChild = (child) => rows.children.push(child);
    Object.defineProperty(rows, 'textContent', { get: () => '', set: () => { rows.children = []; } });
    steps.forEach(() => rows.children.push(row()));
    const template = element({ content: { firstElementChild: row() } });
    const note = element({ hidden: true });
    const block = element();
    [['data-commerce-tiers', JSON.stringify({ basis, variants, steps })],
        ['data-message-next', 'Add :count more to pay :price each (save :percent)'],
        ['data-message-next-any', 'Add :count more, in any option, to pay :price each (save :percent)'],
        ['data-label-range', ':min–:max pcs'], ['data-label-from', ':min+ pcs'], ['data-label-one', ':count pc|:count pcs']]
        .forEach(([name, value]) => block.setAttribute(name, value));
    const quantity = element({ value: '1', name: 'quantity' });
    const amount = element({ textContent: 'Rp1.950.000' });
    const compare = element({ textContent: '', hidden: true });
    const limit = element();
    limit.setAttribute('data-in-cart', JSON.stringify(inCart));
    const variantInput = { value: '20' };
    const root = element({
        querySelector: (selector) => ({
            '[data-commerce-buy-controls] input[name=quantity]': quantity, 'input[name=quantity]': quantity, '[data-commerce-variant]': variantInput,
            '[data-commerce-quantity-limit]': limit, '[data-commerce-amount]': amount, '[data-commerce-compare]': compare,
        })[selector] ?? null,
    });
    block.closest = (selector) => (selector === '[data-commerce-product]' ? root : null);
    block.querySelector = (selector) => ({ '[data-commerce-tier-rows]': rows, 'template[data-commerce-tier-row]': template, '[data-commerce-tier-next]': note })[selector] ?? null;
    const documentListeners = {};
    const document = {
        currentScript: { getAttribute: (name) => (name === 'data-commerce-disable' && disabled ? disabled : null) },
        documentElement: element(),
        body: element(),
        addEventListener: (name, handler) => { (documentListeners[name] ??= []).push(handler); },
        dispatchEvent: (event) => { (documentListeners[event.type] || []).forEach((handler) => handler(event)); return true; },
        querySelector: () => null,
        querySelectorAll: (selector) => (selector === '[data-commerce-tiers]' ? [block] : []),
        createElement: () => element(),
    };
    runInNewContext(theme, {
        document,
        window: element({ matchMedia: () => ({ matches: false }) }),
        CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
        Event: class { constructor(type) { this.type = type; } },
        AbortSignal,
        setTimeout: (fn) => fn(),
        clearTimeout() {},
    });
    const type = (value) => { quantity.value = String(value); quantity.dispatchEvent({ type: 'input' }); };
    const active = () => rows.children.findIndex((r) => r.getAttribute('aria-current') === 'true');

    return { block, rows, note, quantity, amount, compare, limit, root, type, active, document, quantity };
}

test('the quantity marks its row, shows that unit price and what the next step needs', () => {
    const p = page();
    assert.equal(p.active(), 0);
    assert.equal(p.note.hidden, false);
    assert.equal(p.note.textContent, 'Add 3 more, in any option, to pay Rp1.852.500 each (save 5%)');

    p.type(4);
    assert.equal(p.active(), 1);
    assert.equal(p.amount.textContent, 'Rp1.852.500');
    assert.equal(p.compare.hidden, false);
    assert.equal(p.compare.textContent, 'Rp1.950.000');
    assert.equal(p.note.textContent, 'Add 2 more, in any option, to pay Rp1.755.000 each (save 10%)');

    p.type(7);
    assert.equal(p.active(), 2);
    assert.equal(p.amount.textContent, 'Rp1.755.000');
    // 0.6.44: nothing under the table at the last step (the marked row and the live subtotal say it); 0.6.45:
    // reached by changing the quantity, the note keeps its room invisibly so the stepper below doesn't jump.
    assert.equal(p.note.hidden, false);
    assert.equal(p.note.classes.has('is-reached'), true);
    assert.equal(p.note.textContent, 'Add 2 more, in any option, to pay Rp1.755.000 each (save 10%)');

    // Back below the first step: the variant's own price again, nothing struck through.
    p.type(2);
    assert.equal(p.active(), 0);
    assert.equal(p.amount.textContent, 'Rp1.950.000');
    assert.equal(p.compare.hidden, true);
    assert.equal(p.note.classes.has('is-reached'), false);
    assert.equal(p.note.textContent, 'Add 2 more, in any option, to pay Rp1.852.500 each (save 5%)');
});

test('a page that opens at the last step (the bag counts) shows no note at all', () => {
    const p = page({ inCart: { 21: 7 } });
    assert.equal(p.active(), 2);
    assert.equal(p.note.hidden, true);
    assert.equal(p.note.classes.has('is-reached'), false);
});

test('what the cart holds counts: every finish for a product ladder, the variant only for its own', () => {
    const product = page({ inCart: { 21: 3 } });
    assert.equal(product.active(), 1, '3 Smoked in the bag + 1 Natural = 4 chairs');
    assert.equal(product.amount.textContent, 'Rp1.852.500');

    const own = page({ inCart: { 21: 3 }, basis: 'variant' });
    assert.equal(own.active(), 0);
    assert.equal(own.note.textContent, 'Add 3 more to pay Rp1.852.500 each (save 5%)');

    // An add's answer (commerce:cart) updates data-in-cart (the limit block) and then the marked row.
    product.limit.setAttribute('data-in-cart', JSON.stringify({ 20: 2, 21: 3 }));
    product.document.dispatchEvent({ type: 'commerce:cart', detail: { lines: [], line_count: 0 } });
    assert.equal(product.active(), 2);
});

test('another variant brings its own ladder; none hides the table and restores the price', () => {
    const p = page();
    p.type(4);
    p.amount.textContent = 'Rp2.100.000'; // the picker shows the new variant's price first
    p.root.dispatchEvent({ type: 'commerce:variant', detail: { id: 21, tiers: [] } });
    assert.equal(p.block.hidden, true);
    assert.equal(p.amount.textContent, 'Rp2.100.000');

    p.root.dispatchEvent({ type: 'commerce:variant', detail: { id: 20, tiers: steps.slice(0, 2).map((s, i) => (i === 0 ? { ...s, max_qty: 3 } : { ...s, max_qty: null })) } });
    assert.equal(p.block.hidden, false);
    assert.equal(p.rows.children.length, 2);
    assert.equal(p.rows.children[1].cells['[data-commerce-tier-qty]'].textContent, '4+ pcs');
    assert.equal(p.rows.children[0].cells['[data-commerce-tier-qty]'].textContent, '1–3 pcs');
    assert.equal(p.active(), 1);
});

test('switched off, in config or around the table, the table stays as rendered', () => {
    const p = page({ disabled: 'bulk-pricing' });
    p.type(6);
    assert.equal(p.amount.textContent, 'Rp1.950.000');
    assert.equal(p.note.hidden, true);
    assert.equal(p.quantity.listeners.input, undefined);
});
