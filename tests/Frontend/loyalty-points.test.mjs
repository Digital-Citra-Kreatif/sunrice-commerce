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

test('turns Enter in the checkout points amount into a change, not a submit, and shows the amount when ticked', () => {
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
    const changes = [];
    const input = element({ dispatchEvent: (event) => { changes.push(event.type); return true; } });
    input.closest = (selector) => (selector === '[data-commerce-points-input]' ? input : null);
    let prevented = false;
    form.dispatchEvent({ type: 'keydown', key: 'Enter', target: input, preventDefault: () => { prevented = true; } });
    assert.equal(prevented, true);
    assert.deepEqual(changes, ['change']);

    const amount = element({ hidden: true });
    const toggle = element({ checked: true, name: 'use_points', matches: () => false });
    toggle.closest = (selector) => (selector === '[data-commerce-points-toggle]' ? toggle
        : selector === '[data-commerce-points]' ? { querySelector: () => amount } : null);
    form.listeners.change[0]({ target: toggle });
    assert.equal(amount.hidden, false);
});
