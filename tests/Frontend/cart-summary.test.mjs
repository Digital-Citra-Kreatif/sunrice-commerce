import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../../stubs/theme/commerce.css', import.meta.url), 'utf8');

function element(extra = {}) {
    return {
        attributes: new Map(),
        children: [],
        hidden: false,
        textContent: '',
        style: {},
        classList: { toggled: new Map(), toggle(name, on) { this.toggled.set(name, on); }, add() {} },
        setAttribute(name, value) { this.attributes.set(name, String(value)); },
        getAttribute(name) { return this.attributes.get(name) ?? null; },
        removeAttribute(name) { this.attributes.delete(name); },
        hasAttribute(name) { return this.attributes.has(name); },
        appendChild(child) { this.children.push(child); return child; },
        append(...children) { this.children.push(...children); },
        ...extra,
    };
}

function storefront({ elements = {}, all = {}, fetchJson } = {}) {
    const handlers = {};
    const events = [];
    let posted = null;
    const document = {
        addEventListener: (name, handler) => { (handlers[name] ??= []).push(handler); },
        querySelector: (selector) => elements[selector] ?? null,
        querySelectorAll: (selector) => all[selector] ?? [],
        createElement: () => element(),
        createTextNode: (text) => ({ text }),
        dispatchEvent: (event) => events.push(event),
        documentElement: { classList: { add() {} } },
    };
    runInNewContext(theme, {
        document,
        window: {},
        fetch: async (url, options) => {
            posted = { url, options };
            return fetchJson();
        },
        FormData: class { constructor(form) { this.form = form; } },
        CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
        AbortSignal,
        setTimeout: (fn) => fn(),
        clearTimeout() {},
    });
    const fire = (name, event) => (handlers[name] || []).forEach((handler) => handler(event));
    return { fire, events, posted: () => posted };
}

const settle = () => new Promise((resolve) => setImmediate(resolve));

test('the free-shipping progress follows the cart: sentence, bold amount, bar and hiding', () => {
    const message = element();
    const fill = element();
    const bar = element({ querySelector: () => fill });
    const progress = element({
        closest: () => null,
        matches: (selector) => selector === '[data-commerce-free-shipping]',
        querySelector: (selector) => ({ '[data-commerce-free-shipping-message]': message, '[data-commerce-free-shipping-bar]': bar })[selector] ?? null,
    });
    const page = storefront({ all: { '[data-commerce-free-shipping]': [progress] } });

    page.fire('commerce:cart-updated', { detail: { free_shipping: {
        qualified: false, percent: 75, message: 'Add Rp2.000.000 more for free shipping', remaining: { formatted: 'Rp2.000.000' },
    } } });
    assert.deepEqual(message.children.map((c) => c.text ?? `<strong>${c.textContent}</strong>`), ['Add ', '<strong>Rp2.000.000</strong>', ' more for free shipping']);
    assert.equal(bar.getAttribute('aria-valuenow'), '75');
    assert.equal(fill.style.width, '75%');
    assert.equal(progress.classList.toggled.get('commerce-free-shipping--qualified'), false);
    assert.equal(progress.hidden, false);

    page.fire('commerce:cart-updated', { detail: { free_shipping: { qualified: true, percent: 100, message: 'You qualify for free shipping', remaining: { formatted: 'Rp0' } } } });
    assert.equal(progress.classList.toggled.get('commerce-free-shipping--qualified'), true);
    assert.equal(fill.style.width, '100%');

    page.fire('commerce:cart-updated', { detail: { free_shipping: null } });
    assert.equal(progress.hidden, true);
});

test('a voucher code applies in the background: the summary is swapped and the change announced', async () => {
    const status = element();
    const input = element({ focused: false, focus() { this.focused = true; } });
    const chipRemove = element({ focused: false, focus() { this.focused = true; } });
    const fresh = element({
        querySelector: (selector) => ({
            '[data-commerce-voucher-status]': status,
            '[data-commerce-cart-vouchers] input[name=code]': input,
            '.commerce-voucher-chip__remove': chipRemove,
        })[selector] ?? null,
    });
    const summary = element({ outerHTML: '<aside>old</aside>' });
    const counter = element();
    let submitted = 0;
    const form = {
        action: '/cart/vouchers', method: 'post',
        closest: (selector) => selector === '[data-commerce-voucher-form]' ? form : selector === '[data-commerce-summary]' ? summary : null,
        querySelector: () => null,
        submit: () => { submitted++; },
    };
    const page = storefront({
        elements: { '[data-commerce-summary]': fresh },
        all: { '[data-commerce-cart-count]': [counter] },
        fetchJson: async () => ({ status: 200, json: async () => ({ message: 'Code FURNI10 applied.', error: null, summary: '<aside>new</aside>', cart: { count: 3, free_shipping: null } }) }),
    });

    let prevented = false;
    page.fire('submit', { target: form, defaultPrevented: false, preventDefault: () => { prevented = true; } });
    await settle();
    await settle();

    assert.equal(prevented, true);
    assert.equal(page.posted().url, '/cart/vouchers');
    assert.equal(page.posted().options.headers.Accept, 'application/json');
    assert.equal(summary.outerHTML, '<aside>new</aside>');
    assert.equal(status.textContent, 'Code FURNI10 applied.');
    assert.equal(chipRemove.focused, true);
    assert.equal(counter.textContent, 3);
    assert.equal(submitted, 0);
    assert.ok(page.events.some((event) => event.type === 'commerce:cart-updated'));
});

test('a refused code keeps focus in the field, and a failed request falls back to the form post', async () => {
    const input = element({ focused: false, focus() { this.focused = true; } });
    const fresh = element({ querySelector: (selector) => selector === '[data-commerce-cart-vouchers] input[name=code]' ? input : null });
    let submitted = 0;
    const summary = element({ outerHTML: '' });
    const form = {
        action: '/cart/vouchers', method: 'post',
        closest: (selector) => selector === '[data-commerce-voucher-form]' ? form : selector === '[data-commerce-summary]' ? summary : null,
        querySelector: () => null,
        submit: () => { submitted++; },
    };
    let fail = false;
    const page = storefront({
        elements: { '[data-commerce-summary]': fresh },
        fetchJson: async () => fail ? { status: 500, json: async () => ({}) }
            : { status: 422, json: async () => ({ message: null, error: 'Code NOPE was not found.', summary: '<aside>error</aside>', cart: { count: 1 } }) },
    });

    page.fire('submit', { target: form, preventDefault() {} });
    await settle(); await settle();
    assert.equal(summary.outerHTML, '<aside>error</aside>');
    assert.equal(input.focused, true);
    assert.equal(submitted, 0);

    fail = true;
    summary.removeAttribute('aria-busy');
    page.fire('submit', { target: form, preventDefault() {} });
    await settle(); await settle();
    assert.equal(submitted, 1);
});

test('the drawer swaps in the server-rendered lines and sends a line stepper through the cart API', async () => {
    const handlers = {};
    const body = element({ innerHTML: '' });
    const summary = element({ innerHTML: '' });
    const footer = element({ hidden: true });
    const close = element({ focused: false, focus() { this.focused = true; } });
    const input = element({ name: 'quantity', value: '2', step: '1', min: '1', max: '' });
    const plus = element({ name: 'step', value: '1' });
    const line = element({ dataset: { commerceDrawerLine: '7' }, querySelectorAll: () => [input, plus] });
    const form = element({
        action: '/cart/items/7',
        hasAttribute: (name) => name === 'data-commerce-drawer-quantity',
        closest: (selector) => selector.includes('data-commerce-drawer-quantity') ? form : selector === '[data-commerce-drawer-line]' ? line : null,
        querySelector: (selector) => selector === '[name=quantity]' ? input : null,
    });
    const drawer = element({
        dataset: { commerceDrawerLines: '10', commerceDrawerItemApi: '/commerce/api/cart/items/0' },
        addEventListener: (name, handler) => { handlers[name] = handler; },
        querySelector: (selector) => ({
            '[data-commerce-drawer-body]': body,
            '[data-commerce-drawer-summary]': summary,
            '[data-commerce-drawer-footer], .commerce-drawer__footer': footer,
            '[data-commerce-drawer-close]': close,
        })[selector] ?? null,
    });
    let request;
    runInNewContext(theme, {
        document: {
            addEventListener() {},
            activeElement: plus,
            querySelector: () => null,
            querySelectorAll: (selector) => selector === '[data-commerce-drawer]' ? [drawer] : [],
            dispatchEvent() {},
            documentElement: { classList: { add() {} } },
        },
        window: { location: {} },
        fetch: async (url, options) => {
            request = { url, options };
            return { ok: true, status: 200, json: async () => ({ cart: { count: 3 }, drawer: { body: '<ul>3 lines</ul>', summary: '<dl>totals</dl>' } }) };
        },
        CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
        AbortSignal,
        setTimeout: (fn) => fn(),
        clearTimeout() {},
    });

    let prevented = false;
    handlers.submit({ target: form, submitter: plus, preventDefault: () => { prevented = true; } });
    await settle(); await settle();

    assert.equal(prevented, true);
    assert.equal(request.url, '/commerce/api/cart/items/7?drawer=1&lines=10');
    assert.equal(request.options.method, 'PATCH');
    assert.equal(request.options.body, JSON.stringify({ quantity: 3 }));
    assert.equal(body.innerHTML, '<ul>3 lines</ul>');
    assert.equal(summary.innerHTML, '<dl>totals</dl>');
    assert.equal(footer.hidden, false);
    // Lines are never built in the script: only server HTML is put in the drawer.
    assert.doesNotMatch(theme, /commerce-drawer__line'/);
});

test('the drawer and the progress look quiet: tokens, a thin bar, a square thumbnail and a clamped title', () => {
    for (const token of ['--commerce-progress-track', '--commerce-progress-fill', '--commerce-progress-height', '--commerce-drawer-thumb']) {
        assert.match(css, new RegExp(`${token}: [^;]+;`));
    }
    assert.match(css, /\.commerce-free-shipping__track \{[^}]*height: var\(--commerce-progress-height\)/);
    assert.match(css, /\.commerce-drawer__thumb \{[^}]*aspect-ratio: 1;[^}]*border-radius: var\(--commerce-radius\)/);
    assert.match(css, /\.commerce-drawer__title \{[^}]*-webkit-line-clamp: 2/);
    assert.match(css, /\.commerce-drawer__close:focus-visible \{/);
    assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{ \.commerce-free-shipping__fill \{ transition: none; \} \}/);
});

test('a line message from the drawer is announced, focus stays on the line, and there is no toast', async () => {
    const handlers = {};
    const status = element();
    const body = element({ innerHTML: '' });
    const input = element({ name: 'quantity', value: '1', step: '1', min: '1', max: '' });
    const plus = element({ name: 'step', value: '1' });
    const line = element({ dataset: { commerceDrawerLine: '7' }, querySelectorAll: () => [input, plus] });
    const form = element({
        action: '/cart/items/7',
        hasAttribute: (name) => name === 'data-commerce-drawer-quantity',
        closest: (selector) => selector.includes('data-commerce-drawer-quantity') ? form : selector === '[data-commerce-drawer-line]' ? line : null,
        querySelector: (selector) => selector === '[name=quantity]' ? input : null,
    });
    // After the swap the line is at its limit: + is disabled, so focus goes to the quantity.
    const newInput = element({ focused: false, focus() { this.focused = true; } });
    const newPlus = element({ disabled: true, focus() { throw new Error('a disabled + takes no focus'); } });
    const newLine = element({ querySelectorAll: () => [newInput, newPlus], querySelector: (selector) => selector === 'input' ? newInput : null });
    const drawer = element({
        dataset: { commerceDrawerLines: '10', commerceDrawerItemApi: '/commerce/api/cart/items/0' },
        addEventListener: (name, handler) => { handlers[name] = handler; },
        querySelector: (selector) => ({
            '[data-commerce-drawer-body]': body,
            '[data-commerce-drawer-summary]': element(),
            '[data-commerce-drawer-status]': status,
            '[data-commerce-drawer-line="7"]': newLine,
        })[selector] ?? null,
    });
    const toasts = [];
    runInNewContext(theme, {
        document: {
            addEventListener() {},
            activeElement: plus,
            body: { appendChild: (el) => toasts.push(el) },
            querySelector: () => null,
            querySelectorAll: (selector) => selector === '[data-commerce-drawer]' ? [drawer] : [],
            createElement: () => element(),
            dispatchEvent() {},
            documentElement: { classList: { add() {} } },
        },
        window: { location: {} },
        fetch: async () => ({ ok: true, status: 200, json: async () => ({
            message: 'Only 2 of Kaos (M) left.', line: { item: 7, message: 'Only 2 of Kaos (M) left.', code: 'out_of_stock', error: false },
            cart: { count: 2 }, drawer: { body: '<li>clamped</li>', summary: '' },
        }) }),
        CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
        AbortSignal,
        setTimeout: (fn) => fn(),
        clearTimeout() {},
    });

    handlers.submit({ target: form, submitter: plus, preventDefault() {} });
    await settle(); await settle();

    assert.equal(body.innerHTML, '<li>clamped</li>');
    assert.equal(status.textContent, 'Only 2 of Kaos (M) left.');
    assert.equal(newInput.focused, true);
    assert.equal(toasts.length, 0);
});

test('the cart stepper disables − and + at the line’s min and max', () => {
    const input = element({ type: 'number', value: '2', min: '1', max: '2', step: '1', listeners: {},
        addEventListener(name, handler) { (this.listeners[name] ??= []).push(handler); }, dispatchEvent() {} });
    const buttons = [];
    const stepper = element({
        dataset: {},
        closest: () => null,
        querySelector: (selector) => selector === 'input[type=number]' ? input : null,
        querySelectorAll: (selector) => selector === '.commerce-stepper__button' ? buttons : [],
        insertBefore: (button) => { buttons.unshift(button); },
        appendChild: (button) => { buttons.push(button); },
        hasAttribute: () => false,
    });
    runInNewContext(theme, {
        document: {
            addEventListener() {},
            querySelector: () => null,
            querySelectorAll: (selector) => selector === '[data-commerce-stepper]' ? [stepper] : [],
            createElement: () => element({ addEventListener() {} }),
            dispatchEvent() {},
            documentElement: { classList: { add() {} } },
        },
        window: {},
        CustomEvent: class {},
        AbortSignal,
        setTimeout: (fn) => fn(),
        clearTimeout() {},
    });

    assert.equal(buttons.length, 2);
    assert.equal(buttons[0].disabled, false);
    assert.equal(buttons[1].disabled, true, '+ is off at the most the line can hold');
    input.value = '1';
    input.listeners.input.forEach((handler) => handler());
    assert.equal(buttons[0].disabled, true);
    assert.equal(buttons[1].disabled, false);
});

test('on a product page, “Only N available” shows under the quantity while it is at its max', () => {
    const input = element({ type: 'number', value: '6', min: '1', max: '6', step: '1', listeners: {},
        addEventListener(name, handler) { (this.listeners[name] ??= []).push(handler); }, dispatchEvent() {} });
    const buttons = [];
    const limit = element({ hidden: true, textContent: '', getAttribute: (name) => (name === 'data-message' ? 'Only :count available' : null) });
    const controls = { parentElement: { querySelector: (selector) => (selector === '[data-commerce-quantity-limit]' ? limit : null) } };
    const stepper = element({
        dataset: {},
        closest: (selector) => (selector === '[data-commerce-buy-controls]' ? controls : null),
        querySelector: (selector) => selector === 'input[type=number]' ? input : null,
        querySelectorAll: (selector) => selector === '.commerce-stepper__button' ? buttons : [],
        insertBefore: (button) => { buttons.unshift(button); },
        appendChild: (button) => { buttons.push(button); },
        hasAttribute: () => false,
    });
    runInNewContext(theme, {
        document: {
            addEventListener() {},
            querySelector: () => null,
            querySelectorAll: (selector) => selector === '[data-commerce-stepper]' ? [stepper] : [],
            createElement: () => element({ addEventListener() {} }),
            dispatchEvent() {},
            documentElement: { classList: { add() {} } },
        },
        window: {},
        CustomEvent: class {},
        AbortSignal,
        setTimeout: (fn) => fn(),
        clearTimeout() {},
    });

    assert.equal(buttons[1].disabled, true);
    assert.equal(limit.hidden, false);
    assert.equal(limit.textContent, 'Only 6 available');
    input.value = '5';
    input.listeners.input.forEach((handler) => handler());
    assert.equal(limit.hidden, true);
    assert.equal(limit.textContent, '');
});

test('“Code … applied.” shows under the field with its check icon, in the success colour', async () => {
    const text = element();
    const icon = element({ hidden: true });
    const status = element({ querySelector: (selector) => ({ '[data-commerce-voucher-status-text]': text, '[data-commerce-voucher-status-icon]': icon })[selector] ?? null });
    const fresh = element({ querySelector: (selector) => (selector === '[data-commerce-voucher-status]' ? status : null) });
    const summary = element({ outerHTML: '' });
    const form = {
        action: '/cart/vouchers', method: 'post',
        closest: (selector) => selector === '[data-commerce-voucher-form]' ? form : selector === '[data-commerce-summary]' ? summary : null,
        querySelector: () => null,
        submit() {},
    };
    const page = storefront({
        elements: { '[data-commerce-summary]': fresh },
        fetchJson: async () => ({ status: 200, json: async () => ({ message: 'Code FURNI10 applied.', error: null, summary: '<aside>new</aside>', cart: { count: 1 } }) }),
    });
    page.fire('submit', { target: form, preventDefault() {} });
    await settle(); await settle();

    assert.equal(text.textContent, 'Code FURNI10 applied.');
    assert.equal(icon.hidden, false);
    assert.equal(status.textContent, '', 'the icon stays: only the text part is filled');
    assert.match(css, /--commerce-voucher-success: var\(--commerce-ok\);/);
    assert.match(css, /\.commerce-voucher-status \{[^}]*color: var\(--commerce-voucher-success\)/);
});
