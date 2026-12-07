import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// 0.6.5: the product page's quantity limit counts what the cart already holds of the variant, as the
// add endpoint does, and follows every commerce:cart event (the add response's cart) without a reload.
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

/** A product page: one root with the buy controls, the limit line and (optionally) a picker. */
function page({ inCart = {}, variants = null, value = '1', maxOrder = 6 } = {}) {
    const input = element({ type: 'number', value });
    for (const name of ['min', 'max', 'step']) {
        Object.defineProperty(input, name, { get: () => input.getAttribute(name) ?? '', set: (v) => input.setAttribute(name, v) });
    }
    input.min = '1'; input.max = String(maxOrder); input.step = '1';
    const button = element({ disabled: false });
    const limit = element({ hidden: true });
    [['data-message', 'Only :count available'], ['data-message-in-cart', 'You have :in_cart in your bag · :count more available'],
        ['data-message-all-in-cart', 'You already have all :count in your bag'], ['data-in-cart', JSON.stringify(inCart)],
        ['data-variant', '12'], ['data-min', '1'], ['data-order-max', String(maxOrder)]].forEach(([name, v]) => limit.setAttribute(name, v));
    const variantInput = { value: '12' };
    const picker = variants ? { dataset: { commercePicker: JSON.stringify({ options: [], variants }) } } : null;
    const root = element({
        querySelector: (selector) => ({
            '[data-commerce-quantity-limit]': limit, 'input[name=quantity]': input, 'button.commerce-add__button:not(.commerce-bundle-sets__add)': button,
            '[data-commerce-variant]': variantInput, '[data-commerce-picker]': picker,
        })[selector] ?? null,
    });
    const buttons = [];
    const controls = { parentElement: { querySelector: (selector) => (selector === '[data-commerce-quantity-limit]' ? limit : null) } };
    const stepper = element({
        closest: (selector) => (selector === '[data-commerce-buy-controls]' ? controls : null),
        querySelector: (selector) => (selector === 'input[type=number]' ? input : null),
        querySelectorAll: (selector) => (selector === '.commerce-stepper__button' ? buttons : []),
        insertBefore: (b) => { buttons.unshift(b); },
        appendChild: (b) => { buttons.push(b); },
    });
    const document = element({
        querySelector: () => null,
        querySelectorAll: (selector) => ({ '[data-commerce-product]': [root], '[data-commerce-stepper]': [stepper] })[selector] ?? [],
        createElement: () => element(),
        documentElement: { classList: { add() {} }, style: { setProperty() {} } },
    });
    runInNewContext(theme, {
        document,
        window: {},
        CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
        Event: class { constructor(type) { this.type = type; } },
        AbortSignal,
        setTimeout: (fn) => fn(),
        clearTimeout() {},
    });
    const cart = (lines, lineCount = lines.length) => document.dispatchEvent({ type: 'commerce:cart', detail: { count: lines.length, line_count: lineCount, lines } });
    return { input, button, limit, root, buttons, cart };
}

test('nothing in the cart: the plain “Only N available” at the max, as before', () => {
    const p = page({ value: '6' });
    assert.equal(p.input.max, '6');
    assert.equal(p.limit.hidden, false);
    assert.equal(p.limit.textContent, 'Only 6 available');
    assert.equal(p.button.disabled, false);
});

test('some in the cart: the max drops by them and the line says how many', () => {
    const p = page({ inCart: { 12: 2 } });
    assert.equal(p.input.max, '4');
    assert.equal(p.limit.hidden, false, 'shown at any quantity, not only at the max');
    assert.equal(p.limit.textContent, 'You have 2 in your bag · 4 more available');
    assert.equal(p.button.disabled, false);
    assert.equal(p.buttons[1].disabled, false);
});

test('all of it in the cart: Add to cart is off and the line says why', () => {
    const p = page({ inCart: { 12: 6 } });
    assert.equal(p.button.disabled, true);
    assert.equal(p.limit.textContent, 'You already have all 6 in your bag');
    assert.equal(p.limit.hidden, false);
    assert.equal(String(p.input.value), '1');
    assert.equal(p.input.max, '1');
    assert.equal(p.buttons[1].disabled, true, '+ is off too');
});

test('after an add (commerce:cart with the cart) the max and the message follow at once', () => {
    const p = page({ value: '3' });
    // Two lines of the variant (other meta) count together, like AddToCart; other variants don't.
    p.cart([{ variant_id: 12, quantity: 2 }, { variant_id: 12, quantity: 1 }, { variant_id: 99, quantity: 5 }]);
    assert.equal(p.limit.getAttribute('data-in-cart'), '{"12":3,"99":5}');
    assert.equal(p.input.max, '3');
    assert.equal(p.limit.textContent, 'You have 3 in your bag · 3 more available');
    p.cart([{ variant_id: 12, quantity: 6 }]);
    assert.equal(p.button.disabled, true);
    assert.equal(p.limit.textContent, 'You already have all 6 in your bag');
    // Emptied (the drawer, another tab): back to the plain limit, the button on again.
    p.cart([]);
    assert.equal(p.button.disabled, false);
    assert.equal(p.input.max, '6');
    assert.equal(p.limit.hidden, true);
});

test('a cart with only some of its lines listed is not trusted', () => {
    const p = page({ inCart: { 12: 2 } });
    p.cart([{ variant_id: 99, quantity: 1 }], 4);
    assert.equal(p.input.max, '4');
});

test('another variant from the picker uses its own max and what the cart holds of it', () => {
    const variants = [{ id: 12, max: 6, min_qty: 1, qty_step: 1, stock: 'in_stock' }, { id: 13, max: 2, min_qty: 1, qty_step: 1, stock: 'in_stock' }];
    const p = page({ inCart: { 12: 6, 13: 1 }, variants });
    assert.equal(p.button.disabled, true);
    p.input.max = '2';
    p.root.dispatchEvent({ type: 'commerce:variant', detail: variants[1] });
    assert.equal(p.button.disabled, false, 'the cart-full lock goes with the variant');
    assert.equal(p.input.max, '1');
    assert.equal(p.limit.textContent, 'You have 1 in your bag · 1 more available');
});

test('the add flow updates the cart (and so the limit) before its toast', () => {
    const flow = theme.slice(theme.indexOf("fetch(form.dataset.commerceCartApi"));
    assert.ok(flow.indexOf('updateMiniCart(result.json.cart)') < flow.indexOf('toast(result.json.message'));
    // A refused add (422) also carries the cart: the page corrects itself from it.
    assert.match(flow, /if \(Number\.isInteger\(result\.json\.cart\?\.count\)\) updateMiniCart\(result\.json\.cart\);/);
});
