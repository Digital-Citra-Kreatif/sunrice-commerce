import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// The cart page's lines (cart-in-place): a quantity change or a removal is sent in the background and the
// server's lines and summary are swapped in, without reloading, scrolling or touching the address.
const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');

function element(props = {}) {
    const listeners = {};
    return {
        hidden: false,
        dataset: {},
        attributes: new Map(),
        listeners,
        focused: null,
        setAttribute(name, value) { this.attributes.set(name, String(value)); },
        getAttribute(name) { return this.attributes.get(name) ?? null; },
        removeAttribute(name) { this.attributes.delete(name); },
        hasAttribute(name) { return this.attributes.has(name); },
        addEventListener(event, handler) { (listeners[event] ||= []).push(handler); },
        dispatchEvent() { return true; },
        querySelector: () => null,
        querySelectorAll: () => [],
        closest: () => null,
        contains: () => false,
        focus(options) { this.focused = options ?? {}; },
        ...props,
    };
}

/**
 * A cart page with one line (#7) and its quantity form; after the swap the region and summary
 * answer with the new elements. `respond` returns the fetch response (or throws).
 */
function cartPage({ coarse = false, disabled = '', disableAround = false, respond, active = 'input', empty = false } = {}) {
    const calls = { scroll: 0, submitted: 0, fetches: [], events: [] };
    const cart = element({ outerHTML: '<div data-commerce-cart>old</div>' });
    const region = element({ innerHTML: '<table>old</table>' });
    const line = element();
    line.setAttribute('data-commerce-cart-line', '7');
    const input = element({ name: 'quantity', value: '3', defaultValue: '2' });
    const summary = element({ outerHTML: '<aside>old</aside>' });
    const freshSummary = element();
    const counter = element();
    const items = element({ textContent: '2 items' });
    const page = element({ querySelector: (selector) => (selector === '[data-commerce-cart-items]' ? items : null) });

    // After the swap: a new line with its own input, steppers and (visible) message.
    const newInput = element({ name: 'quantity' });
    const newMessage = element();
    const stepperParts = { 'input[type=number]': element({ value: '3', min: '1', max: '', step: '1' }), '[data-commerce-step="-1"]': element(), '[data-commerce-step="1"]': element() };
    const newStepper = element({ querySelector: (selector) => stepperParts[selector] ?? null, querySelectorAll: () => [] });
    const newLine = element({
        getAttribute: (name) => (name === 'data-commerce-cart-line' ? '7' : null),
        querySelector: (selector) => ({
            '[data-commerce-line-message]:not([hidden])': newMessage,
            'input[name=quantity]': newInput,
            'form[data-commerce-cart-quantity]': newForm,
        })[selector] ?? null,
    });
    const newForm = element({
        action: '/cart/items/7',
        submit: () => { calls.submitted++; },
        querySelector: (selector) => (selector === 'input[name=quantity]' ? newInput : null),
        closest: (selector) => ({ '[data-commerce-cart]': cart, '[data-commerce-cart-lines]': region, '[data-commerce-cart-line]': newLine })[selector] ?? null,
    });
    newForm.setAttribute('data-commerce-cart-quantity', '');
    let swapped = false;
    Object.defineProperty(region, 'innerHTML', {
        get: () => (swapped ? 'new' : '<table>old</table>'),
        set: (html) => { swapped = true; region.swappedWith = html; },
    });
    Object.defineProperty(summary, 'outerHTML', {
        get: () => '<aside>old</aside>',
        set: (html) => { summary.swappedWith = html; summary.gone = true; },
    });
    Object.defineProperty(cart, 'outerHTML', {
        get: () => '<div data-commerce-cart>old</div>',
        set: (html) => { cart.swappedWith = html; },
    });
    region.querySelectorAll = (selector) => {
        if (selector === '[data-commerce-cart-line]') return swapped ? [newLine] : [line];
        if (selector === '[data-commerce-stepper]') return swapped ? [newStepper] : [];
        return [];
    };
    region.querySelector = (selector) => (swapped && selector === '[data-commerce-cart-line="7"]' ? newLine : null);
    region.contains = (node) => node === input;
    line.querySelector = (selector) => (selector === 'input[name=quantity]' ? input : null);
    cart.querySelector = (selector) => {
        if (selector === '[data-commerce-summary]') return summary.gone ? freshSummary : summary;
        return null;
    };
    cart.closest = (selector) => (selector === '.commerce-cart-page' ? page : null);
    cart.dispatchEvent = (event) => { calls.events.push(event); return true; };

    const form = element({
        action: '/cart/items/7',
        method: 'post',
        submit: () => { calls.submitted++; },
        querySelector: (selector) => (selector === 'input[name=quantity]' ? input : null),
        closest: (selector) => ({
            '[data-commerce-cart]': cart,
            '[data-commerce-cart-lines]': region,
            '[data-commerce-cart-line]': line,
            [`[data-commerce-disable~="cart-in-place"]`]: disableAround ? cart : null,
        })[selector] ?? null,
    });
    form.setAttribute('data-commerce-cart-quantity', '');

    const handlers = {};
    const location = { hash: '', href: 'https://shop.test/cart' };
    const body = element({ appendChild() {} });
    const document = {
        currentScript: { getAttribute: (name) => (name === 'data-commerce-disable' && disabled ? disabled : null) },
        documentElement: element({ classList: { add() {} } }),
        body,
        activeElement: active === 'input' ? input : active === 'body' ? body : element({ name: 'code' }),
        addEventListener: (name, handler) => { (handlers[name] ||= []).push(handler); },
        dispatchEvent: (event) => { calls.events.push(event); return true; },
        querySelector: (selector) => (empty && selector === '[data-commerce-cart]' ? element() : null),
        querySelectorAll: (selector) => (selector === '[data-commerce-cart-count]' ? [counter] : []),
        createElement: () => element({ classList: { add() {} }, remove() {} }),
    };
    const window = {
        location,
        matchMedia: (query) => ({ matches: coarse && query === '(pointer: coarse)' }),
        scrollTo: () => { calls.scroll++; },
        scrollBy: () => { calls.scroll++; },
        requestAnimationFrame: (fn) => fn(),
        addEventListener() {},
    };
    runInNewContext(theme, {
        document,
        window,
        fetch: (url, options) => { calls.fetches.push({ url, options }); return respond(calls.fetches.length); },
        FormData: class { constructor(f) { this.form = f; this.quantity = f.querySelector('input[name=quantity]')?.value; } },
        CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
        Event: class { constructor(type) { this.type = type; } },
        AbortSignal,
        MutationObserver: class { observe() {} },
        setTimeout: (fn) => { fn(); return 0; },
        clearTimeout() {},
    });
    const submit = () => {
        const event = { target: form, defaultPrevented: false, prevented: false, preventDefault() { this.prevented = true; this.defaultPrevented = true; } };
        (handlers.submit || []).forEach((handler) => handler(event));
        return event;
    };
    return { calls, cart, region, summary, freshSummary, form, input, newInput, newMessage, newStepper, counter, items, location, submit };
}

const settle = async () => { for (let i = 0; i < 4; i++) await new Promise((resolve) => setImmediate(resolve)); };
const answer = (json, status = 200) => Promise.resolve({ status, ok: status < 400, json: async () => json });
const updated = {
    message: 'Your cart was updated.', error: null, line: { item: 7, message: 'Your cart was updated.', code: 'updated', error: false },
    lines: '<table>3 of line 7</table>', summary: '<aside>new totals</aside>', empty: null, items: '3 items', cart: { count: 3 },
};

test('a quantity change swaps the lines and summary in place: no reload, no scroll, no hash', async () => {
    const page = cartPage({ respond: () => answer(updated) });
    const event = page.submit();
    assert.equal(event.prevented, true);
    assert.equal(page.region.getAttribute('aria-busy'), 'true', 'busy while the request runs');
    await settle();

    const request = page.calls.fetches[0];
    assert.equal(request.url, '/cart/items/7');
    assert.equal(request.options.method, 'POST');
    assert.equal(request.options.headers.Accept, 'application/json');
    assert.equal(page.region.swappedWith, '<table>3 of line 7</table>');
    assert.equal(page.summary.swappedWith, '<aside>new totals</aside>');
    assert.equal(page.region.hasAttribute('aria-busy'), false);
    assert.equal(page.counter.textContent, 3);
    assert.equal(page.items.textContent, '3 items');
    assert.equal(page.newStepper.dataset.commerceStepperReady, 'true', 'the new steppers are set up');
    assert.equal(page.calls.submitted, 0);
    assert.equal(page.calls.scroll, 0, 'the page is not scrolled');
    assert.equal(page.location.hash, '', 'the address does not change');
    // A mouse or keyboard: focus stays on the line's quantity, without scrolling to it.
    assert.equal(page.newInput.focused?.preventScroll, true);
    assert.equal(page.newMessage.focused, null);
    assert.ok(page.calls.events.some((e) => e.type === 'commerce:cart-page'));
});

test('on a touch screen the line’s message takes focus, never the number (no keyboard)', async () => {
    const page = cartPage({ coarse: true, respond: () => answer(updated) });
    page.submit();
    await settle();

    assert.equal(page.newInput.focused, null);
    assert.equal(page.newMessage.focused?.preventScroll, true);
    assert.equal(page.calls.scroll, 0);
});

test('focus elsewhere on the page stays there; after a tap that left it on the page, the line takes it', async () => {
    const elsewhere = cartPage({ active: 'outside', respond: () => answer(updated) });
    elsewhere.submit();
    await settle();
    assert.equal(elsewhere.newInput.focused, null);
    assert.equal(elsewhere.newMessage.focused, null);

    const tapped = cartPage({ active: 'body', respond: () => answer(updated) });
    tapped.submit();
    await settle();
    assert.equal(tapped.newInput.focused?.preventScroll, true);
});

test('changes made while a request is out wait, and the latest goes next', async () => {
    let release;
    const page = cartPage({ respond: (n) => (n === 1 ? new Promise((resolve) => { release = () => resolve({ status: 200, json: async () => updated }); }) : answer(updated)) });
    page.submit();
    page.input.value = '4';
    const second = page.submit();
    page.input.value = '5';
    page.submit();
    assert.equal(second.prevented, true);
    assert.equal(page.calls.fetches.length, 1, 'one request at a time');

    release();
    await settle();
    assert.equal(page.calls.fetches.length, 2);
    assert.equal(page.calls.fetches[1].options.body.quantity, '5', 'the latest value is sent');
});

test('a failed request (5xx, 419, network) posts the form as before', async () => {
    for (const respond of [() => answer({}, 500), () => answer({}, 419), () => Promise.reject(new TypeError('offline')), () => answer({ message: 'no lines' })]) {
        const page = cartPage({ respond });
        page.submit();
        await settle();
        assert.equal(page.calls.submitted, 1);
        assert.equal(page.region.hasAttribute('aria-busy'), false);
        assert.equal(page.region.swappedWith, undefined);
    }
});

test('the last line going swaps in the empty cart', async () => {
    const page = cartPage({ empty: true, respond: () => answer({ message: 'Removed.', lines: null, summary: null, empty: '<div data-commerce-cart>empty</div>', cart: { count: 0 } }) });
    page.submit();
    await settle();
    assert.equal(page.cart.swappedWith, '<div data-commerce-cart>empty</div>');
    assert.equal(page.items.hidden, true);
    assert.equal(page.counter.hidden, true);
    assert.equal(page.calls.submitted, 0);
});

test('switched off (config or around the cart), the forms post as normal', async () => {
    for (const options of [{ disabled: 'cart-in-place' }, { disableAround: true }]) {
        const page = cartPage({ ...options, respond: () => { throw new Error('no request expected'); } });
        const event = page.submit();
        await settle();
        assert.equal(event.prevented, false);
        assert.equal(page.calls.fetches.length, 0);
    }
});

test('Remove in the confirm dialog goes through the submit event, so it is removed in place too', () => {
    assert.match(theme, /remove\?\.requestSubmit \? remove\.requestSubmit\(\) : remove\?\.submit\(\)/);
});
