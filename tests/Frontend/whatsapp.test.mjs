import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// <x-commerce::whatsapp>: the product's WhatsApp link (/go/whatsapp/{entry}) follows the chosen variant and the
// quantity, so the message the server writes names what the shopper is looking at.
const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');

function element(extra = {}) {
    const listeners = {};
    return {
        attributes: new Map(),
        listeners,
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

function link(product, href) {
    const a = element();
    a.setAttribute('href', href);
    a.setAttribute('data-commerce-whatsapp', product);
    return a;
}

/** A product page: the buy block (product 5), its WhatsApp button and a floating one outside it, another product's link. */
function page({ variant = '12', search = '', quantityValue = '1', picker = true } = {}) {
    const quantity = element({ value: quantityValue });
    const variantInput = variant === null ? null : { value: variant };
    const root = element({
        querySelector: (selector) => ({
            'input[name=quantity]': quantity, '[data-commerce-variant]': variantInput, '[data-commerce-picker]': picker ? {} : null,
        })[selector] ?? null,
    });
    root.setAttribute('data-commerce-product', '5');
    const button = link('5', 'https://shop.test/go/whatsapp/40?variant=11');
    const floating = link('5', '/go/whatsapp/40?variant=11');
    const other = link('9', '/go/whatsapp/90');
    const document = element({
        querySelector: () => null,
        querySelectorAll: (selector) => ({ '[data-commerce-product]': [root], '[data-commerce-whatsapp]': [button, floating, other] })[selector] ?? [],
        createElement: () => element(),
        documentElement: { classList: { add() {} }, style: { setProperty() {} } },
    });
    runInNewContext(theme, {
        document,
        window: { location: { href: 'https://shop.test/sofa' + search, search } },
        URL,
        URLSearchParams,
        CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
        Event: class { constructor(type) { this.type = type; } },
        AbortSignal,
        setTimeout: (fn) => fn(),
        clearTimeout() {},
    });
    return { root, quantity, button, floating, other };
}

test('starts from the variant in the form and the quantity, keeping each link relative or absolute', () => {
    const { button, floating, other } = page({ quantityValue: '2' });
    assert.equal(button.getAttribute('href'), 'https://shop.test/go/whatsapp/40?variant=12&qty=2');
    assert.equal(floating.getAttribute('href'), '/go/whatsapp/40?variant=12&qty=2');
    assert.equal(other.getAttribute('href'), '/go/whatsapp/90');
});

test('follows the variant the shopper picks, and drops it while no variant matches', () => {
    const { root, button, floating } = page();
    root.dispatchEvent({ type: 'commerce:variant', detail: { id: 31, title: 'Charcoal' } });
    assert.equal(button.getAttribute('href'), 'https://shop.test/go/whatsapp/40?variant=31&qty=1');
    assert.equal(floating.getAttribute('href'), '/go/whatsapp/40?variant=31&qty=1');
    root.dispatchEvent({ type: 'commerce:variant', detail: null });
    assert.equal(floating.getAttribute('href'), '/go/whatsapp/40?qty=1');
});

test('follows the quantity as it is typed or stepped', () => {
    const { quantity, floating } = page();
    quantity.value = '4';
    quantity.dispatchEvent({ type: 'input' });
    assert.equal(floating.getAttribute('href'), '/go/whatsapp/40?variant=12&qty=4');
    quantity.value = '';
    quantity.dispatchEvent({ type: 'change' });
    assert.equal(floating.getAttribute('href'), '/go/whatsapp/40?variant=12');
});

test('without an add-to-cart form (Catalog mode), starts from ?variant= in the address', () => {
    const { floating } = page({ variant: null, search: '?variant=77' });
    assert.equal(floating.getAttribute('href'), '/go/whatsapp/40?variant=77&qty=1');
    const plain = page({ variant: null, search: '?variant=77', picker: false });
    assert.equal(plain.floating.getAttribute('href'), '/go/whatsapp/40?variant=11&qty=1');
});
