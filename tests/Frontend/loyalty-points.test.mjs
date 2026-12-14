import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// Loyalty points on the product page (partials.points-earn, pattern points-earn): "Earn N points" follows the
// chosen variant and the quantity, up to the order maximum; at checkout, Enter in the points amount updates
// the total instead of placing the order.
const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');

function element(extra = {}) {
    const listeners = {};
    return {
        attributes: new Map(),
        listeners,
        dataset: {},
        style: {},
        hidden: false,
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

function page({ disabled = '', max = '0', around = null, combinations = null } = {}) {
    const quantity = element({ value: '1', name: 'quantity' });
    const variantInput = { value: '12' };
    const root = element({
        querySelector: (selector) => ({ 'input[name=quantity]': quantity, '[data-commerce-variant]': variantInput })[selector] ?? null,
    });
    const amount = element({ textContent: '1.095' });
    const line = element({
        querySelector: (selector) => selector === '[data-commerce-points-earn-amount]' ? amount : null,
        closest: (selector) => selector === '[data-commerce-product]' ? root
            : (around && selector === '[data-commerce-disable~="' + around + '"]' ? {} : null),
    });
    line.setAttribute('data-points', JSON.stringify({ 12: 1095, 31: 0, 40: 250000 }));
    line.setAttribute('data-max', max);
    if (combinations) line.setAttribute('data-combinations', JSON.stringify(combinations));
    const documentListeners = {};
    const document = element({
        currentScript: { getAttribute: (name) => (name === 'data-commerce-disable' ? disabled : null) },
        addEventListener(name, handler) { (documentListeners[name] ??= []).push(handler); },
        querySelector: () => null,
        querySelectorAll: (selector) => ({ '[data-commerce-points-earn]': [line] })[selector] ?? [],
        createElement: () => element(),
        documentElement: { classList: { add() {} }, style: { setProperty() {} }, getAttribute: () => null },
    });
    runInNewContext(theme, {
        document,
        window: { location: { href: 'https://shop.test/sofa', search: '' } },
        URL,
        URLSearchParams,
        CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
        Event: class { constructor(type, init) { this.type = type; this.bubbles = init?.bubbles; } },
        AbortSignal,
        setTimeout: (fn) => fn(),
        clearTimeout() {},
    });
    return { root, quantity, line, amount, documentListeners };
}

test('follows the chosen variant and the quantity, hiding when the variant earns nothing', () => {
    const { root, quantity, line, amount } = page();
    quantity.value = '3';
    root.dispatchEvent({ type: 'input', target: quantity });
    assert.equal(amount.textContent, '3.285');
    root.dispatchEvent({ type: 'commerce:variant', detail: { id: 31 } });
    assert.equal(line.hidden, true);
    root.dispatchEvent({ type: 'commerce:variant', detail: { id: 12 } });
    assert.equal(line.hidden, false);
    assert.equal(amount.textContent, '3.285');
});

test('a set follows its chosen finishes (commerce:bundle), times the quantity', () => {
    const { root, quantity, amount } = page({ combinations: { '14-20': 362560, '15-20': 388960 } });
    root.dispatchEvent({ type: 'commerce:variant', detail: { id: 12 } });
    root.dispatchEvent({ type: 'commerce:bundle', detail: { key: '15-20' } });
    assert.equal(amount.textContent, '388.960');
    quantity.value = '2';
    root.dispatchEvent({ type: 'input', target: quantity });
    assert.equal(amount.textContent, '777.920');
    // An unknown combination keeps the last figure.
    root.dispatchEvent({ type: 'commerce:bundle', detail: { key: '99-99' } });
    assert.equal(amount.textContent, '777.920');
});

test('stops at the order maximum', () => {
    const { root, quantity, amount } = page({ max: '500000' });
    root.dispatchEvent({ type: 'commerce:variant', detail: { id: 40 } });
    assert.equal(amount.textContent, '250.000');
    quantity.value = '4';
    root.dispatchEvent({ type: 'change', target: quantity });
    assert.equal(amount.textContent, '500.000');
});

test('does nothing when the pattern is switched off, in config or around the line', () => {
    for (const options of [{ disabled: 'points-earn' }, { around: 'points-earn' }]) {
        const { root, quantity, amount } = page(options);
        quantity.value = '2';
        root.dispatchEvent({ type: 'input', target: quantity });
        assert.equal(amount.textContent, '1.095');
        assert.equal(root.listeners['commerce:variant'], undefined);
    }
});

function checkout() {
    const form = element({ dataset: { refresh: '/checkout/refresh' }, elements: { namedItem: () => null } });
    const document = element({
        querySelector: () => null,
        querySelectorAll: (selector) => (selector === '[data-commerce-checkout]' ? [form] : []),
        createElement: () => element(),
        documentElement: { classList: { add() {} }, style: { setProperty() {} }, getAttribute: () => null },
    });
    runInNewContext(theme, {
        document,
        window: element({ location: { href: 'https://shop.test/checkout', search: '' } }),
        URL, URLSearchParams, AbortSignal,
        CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
        Event: class { constructor(type, init) { this.type = type; this.bubbles = init?.bubbles; } },
        setTimeout: () => 0,
        clearTimeout() {},
        FormData: class { get() { return null; } set() {} delete() {} },
        fetch: () => new Promise(() => {}),
    });
    // The points card (checkout.points): max 20.000, steps of 1.000, at least 10.000; "You save" in rupiah.
    const saving = element({ textContent: 'Rp20.000' });
    const money = element();
    money.setAttribute('data-money', JSON.stringify({ symbol: 'Rp', position: 'left', space: false, thousands: '.', decimal: ',', decimals: 0 }));
    const card = element({ querySelector: (selector) => ({ '[data-commerce-points-saving]': saving, '[data-commerce-points-input]': input })[selector] ?? null });
    const changes = [];
    const input = element({ value: '20.000', name: 'points_amount', matches: () => false, dispatchEvent: (event) => { changes.push(event.type); form.dispatchEvent({ type: event.type, target: input }); return true; } });
    input.setAttribute('data-max', '20000');
    input.setAttribute('data-step', '1000');
    input.setAttribute('data-min', '10000');
    input.closest = (selector) => (selector === '[data-commerce-points-input]' ? input : selector === '[data-commerce-points]' ? card : null);
    saving.closest = (selector) => (selector === '[data-money]' ? money : null);
    const max = element();
    max.setAttribute('data-points', '20000');
    max.closest = (selector) => (selector === '[data-commerce-points-max]' ? max : selector === '[data-commerce-points]' ? card : null);
    return { form, input, saving, max, changes };
}

test('turns Enter in the checkout points amount into a change, not a submit', () => {
    const { form, input, changes } = checkout();
    let prevented = false;
    form.dispatchEvent({ type: 'keydown', key: 'Enter', target: input, preventDefault: () => { prevented = true; } });
    assert.equal(prevented, true);
    assert.equal(changes[0], 'change');
});

test('normalises a typed amount to the step and the maximum on change, as the server does, and keeps "You save" live', () => {
    const { form, input, saving } = checkout();
    const change = (value) => { input.value = value; form.dispatchEvent({ type: 'change', target: input }); return input.value; };
    assert.equal(change('12345'), '12.000');
    assert.equal(saving.textContent, 'Rp12.000');
    assert.equal(change('99.999'), '20.000'); // above the maximum
    assert.equal(change('5000'), '10.000'); // below the minimum at once
    assert.equal(change(''), '20.000'); // empty: as many as allowed
    // Typing shows what will be used, without rewriting the field under the cursor.
    input.value = '15.';
    form.dispatchEvent({ type: 'input', target: input });
    assert.equal(input.value, '15.');
    assert.equal(saving.textContent, 'Rp0'); // 15 points so far: below one step
    input.value = '15500';
    form.dispatchEvent({ type: 'input', target: input });
    assert.equal(saving.textContent, 'Rp15.000');
});

test('"Use max" fills the maximum and sends it like a typed change', () => {
    const { form, input, saving, max, changes } = checkout();
    input.value = '11.000';
    form.dispatchEvent({ type: 'click', target: max });
    assert.equal(input.value, '20.000');
    assert.equal(saving.textContent, 'Rp20.000');
    assert.ok(changes.includes('change'));
});

test('the order pages\' points card (pattern order-points) and parcels restyle from tokens and hide with their switch', () => {
    const css = readFileSync(new URL('../../stubs/theme/commerce.css', import.meta.url), 'utf8');
    assert.match(css, /\[data-commerce-disable~="order-points"\] \[data-commerce-order-points\][^{]*\{ display: none; \}/);
    assert.match(css, /\.commerce-order-points__earn \{[^}]*var\(--commerce-points-color/);
    assert.match(css, /\.commerce-order-points__balance \{[^}]*var\(--commerce-line\)/);
    for (const name of ['.commerce-shipments', '.commerce-shipment__head', '.commerce-shipment__facts', '.commerce-shipment__items']) {
        assert.ok(css.includes(name), name);
    }
});

test('the order pages lay out in a main and a side column from tokens, the side column after the items on phones (0.6.141)', () => {
    const css = readFileSync(new URL('../../stubs/theme/commerce.css', import.meta.url), 'utf8');
    assert.match(css, /\.commerce-order__layout \{[^}]*gap: var\(--commerce-order-gap/);
    assert.match(css, /\.commerce-order__main \{[^}]*gap: var\(--commerce-order-gap/);
    assert.match(css, /@media \(max-width: 1023px\) \{[\s\S]*?> \.commerce-order__main \{ display: contents; \}[\s\S]*?\.commerce-order__main > :is\(\.commerce-order__shipments-box, \.commerce-order__details\) \{ order: 2; \}/);
    assert.match(css, /\.commerce-account-order \{[^}]*container-type: inline-size/);
    assert.match(css, /@container \(min-width: 760px\) \{\s*\.commerce-account-order__layout \{ grid-template-columns:/);
    assert.match(css, /@container \(max-width: 759px\) \{\s*\.commerce-account-order__main \{ display: contents; \}/);
    assert.match(css, /\.commerce-order-facts \{[^}]*border-bottom: 1px solid var\(--commerce-line\)/);
    assert.match(css, /\.commerce-shipment \{[^}]*padding: var\(--commerce-shipment-space, 20px\) 0; border-top: 1px solid var\(--commerce-line\)/);
    assert.match(css, /\.commerce-shipment__facts \{[^}]*var\(--commerce-shipment-fact-width, 180px\)/);
});

test('the order pages\' Shipments section hides with its switch (pattern order-shipments)', () => {
    const css = readFileSync(new URL('../../stubs/theme/commerce.css', import.meta.url), 'utf8');
    assert.match(css, /\[data-commerce-disable~="order-shipments"\] \[data-commerce-order-shipments\][^{]*\{ display: none; \}/);
});
