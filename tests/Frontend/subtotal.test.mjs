import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// 0.6.44: the product page's live subtotal (partials.buy-subtotal) under the quantity and Add to cart: the cart's
// tier math (the step reached by quantity + what the cart holds, unit × quantity, saving against the variant's own
// price), IDR formatting, tier boundaries, variants, hidden prices and a debounced polite announcement.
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

const idr = { symbol: 'Rp', position: 'left', space: false, thousands: '.', decimal: ',', decimals: 0 };
// Aruna Dining Chair: Rp1.950.000; 4+ 5% off (Rp1.852.500), 6+ 10% off (Rp1.755.000), counted per product.
const steps = [
    { min_qty: 1, max_qty: 3, amount: 1950000, price: 'Rp1.950.000', basis: null },
    { min_qty: 4, max_qty: 5, amount: 1852500, price: 'Rp1.852.500', basis: 'product' },
    { min_qty: 6, max_qty: null, amount: 1755000, price: 'Rp1.755.000', basis: 'product' },
];

function page({ data = {}, inCart = {} } = {}) {
    const value = element();
    const saving = element();
    const live = element();
    const label = element({ textContent: 'Subtotal' });
    const box = element();
    box.setAttribute('data-commerce-subtotal', JSON.stringify({ basis: 'product', variants: [20, 21], price: 1950000, base: 1950000, steps, money: idr, ...data }));
    box.setAttribute('data-message-many', ':count × :price = :total');
    box.setAttribute('data-message-saving', 'You save :amount');
    box.querySelector = (selector) => ({ '[data-commerce-subtotal-value]': value, '[data-commerce-subtotal-saving]': saving, '[data-commerce-subtotal-live]': live, '.commerce-subtotal__label': label })[selector] ?? null;
    const quantity = element({ value: '1', name: 'quantity' });
    const limit = element();
    limit.setAttribute('data-in-cart', JSON.stringify(inCart));
    const variantInput = { value: '20' };
    const root = element({
        querySelector: (selector) => ({
            '[data-commerce-buy-controls] input[name=quantity]': quantity, 'input[name=quantity]': quantity,
            '[data-commerce-variant]': variantInput, '[data-commerce-quantity-limit]': limit,
        })[selector] ?? null,
    });
    box.closest = (selector) => (selector === '[data-commerce-product]' ? root : null);
    const documentListeners = {};
    const timers = [];
    const document = {
        currentScript: { getAttribute: () => null },
        documentElement: element(),
        body: element(),
        addEventListener: (name, handler) => { (documentListeners[name] ??= []).push(handler); },
        dispatchEvent: (event) => { (documentListeners[event.type] || []).forEach((handler) => handler(event)); return true; },
        querySelector: () => null,
        querySelectorAll: (selector) => (selector === '[data-commerce-subtotal]' ? [box] : []),
        createElement: () => element(),
    };
    runInNewContext(theme, {
        document,
        window: element({ matchMedia: () => ({ matches: false }) }),
        CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
        Event: class { constructor(type) { this.type = type; } },
        AbortSignal,
        setTimeout: (fn) => { timers.push(fn); return timers.length; },
        clearTimeout: (id) => { if (id) timers[id - 1] = null; },
    });
    const type = (v, kind = 'input') => { quantity.value = String(v); quantity.dispatchEvent({ type: kind }); };
    const flush = () => { const due = timers.splice(0); due.forEach((fn) => fn && fn()); };

    return { box, value, saving, live, quantity, limit, root, document, type, flush };
}

test('one chair: the price alone, nothing saved', () => {
    const p = page();
    assert.equal(p.value.textContent, 'Rp1.950.000');
    assert.equal(p.saving.textContent, '');
});

test('tier boundaries: 3 is the regular price, 4 and 5 the first step, 6 and 7 the second', () => {
    const p = page();
    const expect = {
        3: ['3 × Rp1.950.000 = Rp5.850.000', ''],
        4: ['4 × Rp1.852.500 = Rp7.410.000', 'You save Rp390.000'],
        5: ['5 × Rp1.852.500 = Rp9.262.500', 'You save Rp487.500'],
        6: ['6 × Rp1.755.000 = Rp10.530.000', 'You save Rp1.170.000'],
        7: ['7 × Rp1.755.000 = Rp12.285.000', 'You save Rp1.365.000'],
    };
    for (const [qty, [value, saving]] of Object.entries(expect)) {
        p.type(qty);
        assert.equal(p.value.textContent, value, `qty ${qty}`);
        assert.equal(p.saving.textContent, saving, `qty ${qty}`);
    }
    // The stepper sends change; back down to 1.
    p.type(1, 'change');
    assert.equal(p.value.textContent, 'Rp1.950.000');
    assert.equal(p.saving.textContent, '');
});

test('rounding: the unit price is the server\'s rounded step, multiplied exactly (no float drift)', () => {
    // Rp1.299.999 at 7.5% off = 1.202.499,075 → the server rounds the unit to Rp1.202.499 like the cart.
    const p = page({ data: { price: 1299999, base: 1299999, steps: [
        { min_qty: 1, amount: 1299999 }, { min_qty: 3, amount: 1202499, basis: 'variant' },
    ] } });
    p.type(3);
    assert.equal(p.value.textContent, '3 × Rp1.202.499 = Rp3.607.497');
    assert.equal(p.saving.textContent, 'You save Rp292.500');
    p.type(999);
    assert.equal(p.value.textContent, '999 × Rp1.202.499 = Rp1.201.296.501');
});

test('what the cart holds counts toward the step, but only the quantity being added is totalled', () => {
    const p = page({ inCart: { 21: 3 } });
    assert.equal(p.value.textContent, 'Rp1.852.500', '3 Smoked in the bag + 1 Natural = 4 chairs');
    assert.equal(p.saving.textContent, 'You save Rp97.500');
    const own = page({ inCart: { 21: 3 }, data: { basis: 'variant', steps: steps.map((s) => ({ ...s, basis: s.basis && 'variant' })) } });
    assert.equal(own.value.textContent, 'Rp1.950.000');
    // An add's answer updates data-in-cart, then the subtotal.
    p.limit.setAttribute('data-in-cart', JSON.stringify({ 20: 2, 21: 3 }));
    p.document.dispatchEvent({ type: 'commerce:cart', detail: { lines: [], line_count: 0 } });
    assert.equal(p.value.textContent, 'Rp1.755.000');
});

test('a flash sale or pricing rule price counts, and saves against the variant\'s own price', () => {
    const p = page({ data: { price: 1813500, base: 1950000, steps: [{ min_qty: 1, amount: 1813500 }, { min_qty: 6, amount: 1755000, basis: 'product' }] } });
    assert.equal(p.value.textContent, 'Rp1.813.500');
    assert.equal(p.saving.textContent, 'You save Rp136.500');
    p.type(2);
    assert.equal(p.value.textContent, '2 × Rp1.813.500 = Rp3.627.000');
    // No ladder at all (a sale price only).
    const sale = page({ data: { price: 900000, base: 1000000, steps: [] } });
    sale.type(3);
    assert.equal(sale.value.textContent, '3 × Rp900.000 = Rp2.700.000');
    assert.equal(sale.saving.textContent, 'You save Rp300.000');
});

test('another variant brings its own price and ladder; one without a price hides the line in place', () => {
    const p = page();
    p.type(4);
    p.root.dispatchEvent({ type: 'commerce:variant', detail: { id: 21, price: 2100000, base: 2100000, tiers: [] } });
    assert.equal(p.value.textContent, '4 × Rp2.100.000 = Rp8.400.000');
    assert.equal(p.saving.textContent, '');
    p.root.dispatchEvent({ type: 'commerce:variant', detail: null });
    assert.equal(p.box.classes.has('is-unavailable'), true);
    p.root.dispatchEvent({ type: 'commerce:variant', detail: { id: 22, price: null, base: null, tiers: [] } });
    assert.equal(p.box.classes.has('is-unavailable'), true, 'price on request');
    p.root.dispatchEvent({ type: 'commerce:variant', detail: { id: 20, price: 1950000, base: 1950000, tiers: steps } });
    assert.equal(p.box.classes.has('is-unavailable'), false);
    assert.equal(p.value.textContent, '4 × Rp1.852.500 = Rp7.410.000');
});

test('announces politely once the quantity settles, not on every tap', () => {
    const p = page();
    p.type(2, 'change');
    p.type(3, 'change');
    p.type(4, 'change');
    assert.equal(p.live.textContent, '');
    p.flush();
    assert.equal(p.live.textContent, 'Subtotal 4 × Rp1.852.500 = Rp7.410.000 You save Rp390.000');
});

test('formats other currencies as the store does', () => {
    const p = page({ data: { price: 12345, base: 12345, steps: [], money: { symbol: '$', position: 'left', space: false, thousands: ',', decimal: '.', decimals: 2 } } });
    p.type(100);
    assert.equal(p.value.textContent, '100 × $123.45 = $12,345.00');
});
