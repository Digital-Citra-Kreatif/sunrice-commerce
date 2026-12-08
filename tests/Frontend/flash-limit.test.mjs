import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// 0.6.77: a flash sale's per-customer limit caps the units at the sale price, never the purchase. The product page's
// live subtotal follows the stepper: past the allowance (orders + bag counted) "2 × Rp2.137.500 + 1 × Rp2.850.000 =
// Rp7.125.000" and "2 at the sale price, 1 at the regular price"; with the allowance used, "You've used your sale limit
// — more will be at the regular price."; a bottom toast that would cover the buy row moves to the top.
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
        style: { setProperty() {}, removeProperty() {} },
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

// Rimba Bedside Table: Rp2.850.000, Year-End flash sale Rp2.137.500, limit 2 per customer; variants 30 (Natural
// Teak) and 31 (Smoked Teak), one product-wide sale item (7).
function page({ items = { 7: 2 }, inCart = {}, steps = [], regular = {}, base = 2850000 } = {}) {
    const value = element();
    const saving = element();
    const note = element();
    const live = element();
    const label = element({ textContent: 'Subtotal' });
    const box = element();
    box.setAttribute('data-commerce-subtotal', JSON.stringify({ basis: 'variant', variants: [30, 31], price: 2137500, base, steps, money: idr,
        flash: { items, item_of: { 30: 7, 31: 7 }, regular } }));
    box.setAttribute('data-message-many', ':count × :price = :total');
    box.setAttribute('data-message-saving', 'You save :amount');
    box.setAttribute('data-message-split', ':sale_count × :sale_price + :regular_count × :regular_price = :total');
    box.setAttribute('data-message-flash-split', ':sale at the sale price, :regular at the regular price');
    box.setAttribute('data-message-flash-used', 'You\'ve used your sale limit — more will be at the regular price.');
    box.querySelector = (selector) => ({ '[data-commerce-subtotal-value]': value, '[data-commerce-subtotal-saving]': saving, '[data-commerce-subtotal-flash]': note,
        '[data-commerce-subtotal-live]': live, '.commerce-subtotal__label': label })[selector] ?? null;
    const quantity = element({ value: '1', name: 'quantity' });
    const limit = element();
    limit.setAttribute('data-in-cart', JSON.stringify(inCart));
    const variantInput = { value: '30' };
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

    return { value, saving, note, live, limit, root, document, variantInput, type, flush };
}

test('within the allowance: the sale price, nothing extra said', () => {
    const p = page();
    assert.equal(p.value.textContent, 'Rp2.137.500');
    assert.equal(p.note.textContent, '');
    p.type(2);
    assert.equal(p.value.textContent, '2 × Rp2.137.500 = Rp4.275.000');
    assert.equal(p.note.textContent, '');
    assert.equal(p.saving.textContent, 'You save Rp1.425.000');
});

test('past the allowance: the stepper shows the split, folded into the subtotal, never a refusal', () => {
    const p = page();
    p.type(3);
    assert.equal(p.value.textContent, '2 × Rp2.137.500 + 1 × Rp2.850.000 = Rp7.125.000');
    assert.equal(p.note.textContent, '2 at the sale price, 1 at the regular price');
    assert.equal(p.saving.textContent, 'You save Rp1.425.000');
    p.type(5, 'change');
    assert.equal(p.value.textContent, '2 × Rp2.137.500 + 3 × Rp2.850.000 = Rp12.825.000');
    assert.equal(p.note.textContent, '2 at the sale price, 3 at the regular price');
    p.flush();
    assert.equal(p.live.textContent, 'Subtotal 2 × Rp2.137.500 + 3 × Rp2.850.000 = Rp12.825.000 2 at the sale price, 3 at the regular price You save Rp1.425.000');
    p.type(1);
    assert.equal(p.note.textContent, '');
});

test('counts what the bag holds of the sale item, in any of its variants, after each add', () => {
    const p = page({ inCart: { 31: 1 } });
    p.type(2);
    assert.equal(p.value.textContent, '1 × Rp2.137.500 + 1 × Rp2.850.000 = Rp4.987.500');
    assert.equal(p.note.textContent, '1 at the sale price, 1 at the regular price');
    // The add's answer: 2 now in the bag.
    p.limit.setAttribute('data-in-cart', JSON.stringify({ 30: 1, 31: 1 }));
    p.document.dispatchEvent({ type: 'commerce:cart', detail: { lines: [], line_count: 0 } });
    assert.equal(p.value.textContent, '2 × Rp2.850.000 = Rp5.700.000');
    assert.equal(p.note.textContent, 'You\'ve used your sale limit — more will be at the regular price.');
    assert.equal(p.saving.textContent, '');
});

test('earlier orders come from the server: an allowance used up reads so at once', () => {
    const p = page({ items: { 7: 0 } });
    assert.equal(p.value.textContent, 'Rp2.850.000');
    assert.equal(p.note.textContent, 'You\'ve used your sale limit — more will be at the regular price.');
});

test('the regular units take a bulk step the whole quantity reaches; a step as low as the sale wins the line', () => {
    // 3+ at 10% off: Rp2.565.000, above the sale price (so not in the shown ladder), but the regular units' price.
    const p = page({ regular: { 30: [{ min_qty: 3, amount: 2565000 }] } });
    p.type(2);
    assert.equal(p.value.textContent, '2 × Rp2.137.500 = Rp4.275.000');
    p.type(3);
    assert.equal(p.value.textContent, '2 × Rp2.137.500 + 1 × Rp2.565.000 = Rp6.840.000');
    const low = page({ steps: [{ min_qty: 1, amount: 2137500 }, { min_qty: 3, amount: 2000000, basis: 'variant' }] });
    low.type(3);
    assert.equal(low.value.textContent, '3 × Rp2.000.000 = Rp6.000.000');
    assert.equal(low.note.textContent, '');
});

test('a variant the sale doesn\'t cover gets no split', () => {
    const p = page();
    p.variantInput.value = '99';
    p.root.dispatchEvent({ type: 'commerce:variant', detail: { id: 99, price: 2850000, base: 2850000, tiers: [] } });
    p.type(3);
    assert.equal(p.value.textContent, '3 × Rp2.850.000 = Rp8.550.000');
    assert.equal(p.note.textContent, '');
});

// The toast: always at the bottom above the bar (0.6.105: it no longer jumps to the top); when it would cover the buy
// row or its lines, the page scrolls just enough to lift them above it.
function toastPage({ rowTop, reduced = false }) {
    const created = [];
    const scrolls = [];
    const row = element({ getBoundingClientRect: () => ({ top: rowTop, bottom: rowTop + 56, height: 56 }) });
    const product = element({ querySelectorAll: (selector) => (selector.includes('[data-commerce-buy-controls]') ? [row] : []) });
    const form = element({ dataset: { commerceCartApi: '/api/cart/items' }, closest: (selector) => (selector === '[data-commerce-add]' ? form : selector === '[data-commerce-product]' ? product : null),
        getBoundingClientRect: () => ({ top: rowTop - 200, bottom: rowTop - 150, height: 50 }) });
    form.querySelector = () => null;
    const documentListeners = {};
    const document = {
        currentScript: { getAttribute: () => null },
        documentElement: element(),
        body: element({ appendChild: () => {} }),
        addEventListener: (name, handler) => { (documentListeners[name] ??= []).push(handler); },
        dispatchEvent: (event) => { (documentListeners[event.type] || []).forEach((handler) => handler(event)); return true; },
        querySelector: () => null,
        querySelectorAll: () => [],
        createElement: () => {
            const el = element({ remove() {}, getBoundingClientRect: () => ({ top: 700, bottom: 760, height: 60 }) });
            created.push(el);
            return el;
        },
    };
    let resolveFetch;
    runInNewContext(theme, {
        document,
        window: element({ matchMedia: () => ({ matches: reduced }), innerHeight: 844, scrollBy: (options) => scrolls.push(options) }),
        innerHeight: 844,
        CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
        Event: class { constructor(type) { this.type = type; } },
        FormData: class {},
        AbortSignal: { timeout: () => null },
        fetch: () => new Promise((resolve) => { resolveFetch = resolve; }),
        setTimeout: () => 0,
        clearTimeout: () => {},
    });
    return { created, scrolls, body: document.body, form, documentListeners, answer: (ok, json) => resolveFetch({ ok, status: ok ? 200 : 422, json: () => Promise.resolve(json) }) };
}

async function submitAdd(p, ok, message) {
    (p.documentListeners.submit || []).forEach((handler) => handler({ target: p.form, submitter: null, preventDefault() {} }));
    p.answer(ok, { message, cart: { count: 3, lines: [], line_count: 0 } });
    await new Promise((resolve) => setImmediate(resolve));
    await new Promise((resolve) => setImmediate(resolve));
}

test('the add toast stays at the bottom and the page lifts the buy row clear of it (no jump to the top)', async () => {
    const p = toastPage({ rowTop: 720 });
    await submitAdd(p, true, 'Added 3. 2 at the sale price, 1 at the regular price.');
    const shown = p.created.find((el) => el.textContent === 'Added 3. 2 at the sale price, 1 at the regular price.');
    assert.ok(shown, 'toast shown');
    assert.equal(shown.classes.has('commerce-toast--clear-top'), false);
    // The row's bottom (776) goes 8px above the toast's top (700): 84px.
    assert.equal(JSON.stringify(p.scrolls), JSON.stringify([{ top: 84, behavior: 'smooth' }]));
    const reduced = toastPage({ rowTop: 720, reduced: true });
    await submitAdd(reduced, true, 'Added');
    assert.equal(JSON.stringify(reduced.scrolls), JSON.stringify([{ top: 84, behavior: 'instant' }]));
});

test('the add toast stays at the bottom when the buy row is clear of it, and nothing scrolls', async () => {
    const p = toastPage({ rowTop: 300 });
    await submitAdd(p, true, 'Added 3. 2 at the sale price, 1 at the regular price.');
    const shown = p.created.find((el) => el.textContent === 'Added 3. 2 at the sale price, 1 at the regular price.');
    assert.equal(shown.classes.has('commerce-toast--clear-top'), false);
    assert.equal(p.scrolls.length, 0);
});
