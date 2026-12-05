import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// 0.6.21: the sold-out block takes the quantity's and Add to cart's place while the chosen variant is
// sold out; "Email me when it's back" is sent in place; the low-stock count is said once.
const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');

function classes(initial = []) {
    const set = new Set(initial);
    return {
        set,
        add: (...names) => names.forEach((n) => set.add(n)),
        remove: (...names) => names.forEach((n) => set.delete(n)),
        toggle(name, force) { const on = force === undefined ? !set.has(name) : Boolean(force); if (on) set.add(name); else set.delete(name); return on; },
        contains: (name) => set.has(name),
    };
}

function element(extra = {}) {
    const listeners = {};
    return {
        attributes: new Map(),
        listeners,
        hidden: false,
        textContent: '',
        dataset: {},
        style: {},
        classList: classes(),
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

function page({ lowCount = null, max = 2, value = '2', soldOut = false, fetchResult = null } = {}) {
    const input = element({ type: 'number', value });
    for (const name of ['min', 'max', 'step']) {
        Object.defineProperty(input, name, { get: () => input.getAttribute(name) ?? '', set: (v) => input.setAttribute(name, v) });
    }
    input.min = '1'; input.max = String(max); input.step = '1';
    const limit = element({ hidden: true });
    limit.setAttribute('data-message', 'Only :count available');
    const stock = element({ classList: classes(['commerce-stock', lowCount !== null ? 'commerce-stock--low' : 'commerce-stock--in_stock']) });
    if (lowCount !== null) stock.setAttribute('data-low-count', String(lowCount));
    const note = element({ textContent: 'Ivory is sold out.' });
    note.setAttribute('data-template', ':variant is sold out.');
    const done = element({ hidden: true });
    const submit = element({ disabled: false });
    const form = element({
        action: '/stock-alerts',
        classList: classes(['commerce-stock-alert']),
        querySelector: (s) => ({ '[data-commerce-stock-alert-done]': done, 'button[type=submit]': submit })[s] ?? null,
        submitted: 0,
        submit() { this.submitted++; },
    });
    form.closest = (s) => (s === '[data-commerce-stock-alert]' ? form : null);
    const block = element({ hidden: !soldOut, querySelector: (s) => ({ '[data-commerce-sold-out-note]': note, '[data-commerce-stock-alert]': form })[s] ?? null });
    const root = element({
        classList: classes(['commerce-buy', ...(soldOut ? ['commerce-buy--sold-out'] : [])]),
        querySelector: (s) => ({ '[data-commerce-sold-out]': block, '[data-commerce-stock]': stock, 'input[name=quantity]': input })[s] ?? null,
    });
    const buttons = [];
    const controls = { parentElement: { querySelector: (s) => (s === '[data-commerce-quantity-limit]' ? limit : null) } };
    const stepper = element({
        closest: (s) => (s === '[data-commerce-buy-controls]' ? controls : s === '[data-commerce-product]' ? root : null),
        querySelector: (s) => (s === 'input[type=number]' ? input : null),
        querySelectorAll: (s) => (s === '.commerce-stepper__button' ? buttons : []),
        insertBefore: (b) => { buttons.unshift(b); },
        appendChild: (b) => { buttons.push(b); },
    });
    const document = element({
        querySelector: () => null,
        querySelectorAll: (s) => ({ '[data-commerce-product]': [root], '[data-commerce-stepper]': [stepper] })[s] ?? [],
        createElement: () => element(),
        documentElement: { classList: { add() {} }, style: { setProperty() {} } },
    });
    const requests = [];
    const settle = [];
    runInNewContext(theme, {
        document,
        window: {},
        CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
        Event: class { constructor(type) { this.type = type; } },
        FormData: class { constructor(f) { this.form = f; } },
        AbortSignal,
        fetch: (url, init) => {
            requests.push({ url, init });
            const p = fetchResult === null ? Promise.reject(new Error('offline'))
                : Promise.resolve({ ok: fetchResult.ok, status: fetchResult.ok ? 200 : 422, json: () => Promise.resolve(fetchResult.json) });
            settle.push(p.catch(() => {}));
            return p;
        },
        setTimeout: (fn) => fn(),
        clearTimeout() {},
    });
    const submitAlert = () => {
        let prevented = false;
        document.dispatchEvent({ type: 'submit', target: form, preventDefault() { prevented = true; } });
        return prevented;
    };
    const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
    return { input, limit, stock, root, block, note, form, done, submit, buttons, requests, submitAlert, flush };
}

test('at the max of a low-stock variant the stock line says it once: no second “Only N available”', () => {
    const p = page({ lowCount: 2, max: 2, value: '2' });
    assert.equal(p.limit.hidden, true);
    assert.equal(p.limit.textContent, '');
    assert.equal(p.stock.classList.contains('commerce-stock--at-max'), true);
    assert.equal(p.buttons[1].disabled, true, '+ stays off');
});

test('a max below the low count (a per-order limit) still says why + stopped', () => {
    const p = page({ lowCount: 4, max: 2, value: '2' });
    assert.equal(p.limit.hidden, false);
    assert.equal(p.limit.textContent, 'Only 2 available');
    assert.equal(p.stock.classList.contains('commerce-stock--at-max'), false);
});

test('without a low stock line the limit line works as before', () => {
    const p = page({ lowCount: null, max: 6, value: '6' });
    assert.equal(p.limit.textContent, 'Only 6 available');
});

test('a sold-out variant shows the block in the controls’ place; another variant brings them back', () => {
    const p = page();
    p.root.dispatchEvent({ type: 'commerce:variant', detail: { id: 9, title: 'Ivory Bouclé', stock: 'out_of_stock' } });
    assert.equal(p.root.classList.contains('commerce-buy--sold-out'), true);
    assert.equal(p.block.hidden, false);
    assert.equal(p.note.textContent, 'Ivory Bouclé is sold out.');

    p.root.dispatchEvent({ type: 'commerce:variant', detail: { id: 10, title: 'Charcoal Bouclé', stock: 'in_stock' } });
    assert.equal(p.root.classList.contains('commerce-buy--sold-out'), false);
    assert.equal(p.block.hidden, true);

    // Backorder is not sold out; an unavailable combination (null) neither.
    p.root.dispatchEvent({ type: 'commerce:variant', detail: { id: 11, title: 'Oat', stock: 'backorder' } });
    assert.equal(p.block.hidden, true);
    p.root.dispatchEvent({ type: 'commerce:variant', detail: null });
    assert.equal(p.root.classList.contains('commerce-buy--sold-out'), false);
});

test('“Email me when it’s back” is sent in place and confirmed in the block', async () => {
    const p = page({ soldOut: true, fetchResult: { ok: true, json: { message: 'Done: we will email you.' } } });
    assert.equal(p.submitAlert(), true, 'the page stays');
    assert.equal(p.requests[0].url, '/stock-alerts');
    assert.equal(p.requests[0].init.headers.Accept, 'application/json');
    await p.flush();
    assert.equal(p.done.hidden, false);
    assert.equal(p.done.textContent, 'Done: we will email you.');
    assert.equal(p.form.classList.contains('is-done'), true);
    assert.equal(p.form.submitted, 0);

    // Another variant: the confirmation doesn't belong to it.
    p.root.dispatchEvent({ type: 'commerce:variant', detail: { id: 12, title: 'Sand', stock: 'out_of_stock' } });
    assert.equal(p.done.hidden, true);
    assert.equal(p.form.classList.contains('is-done'), false);
});

test('a refused or failed alert posts the form, so the page says why', async () => {
    const refused = page({ soldOut: true, fetchResult: { ok: false, json: { message: 'The email field must be a valid email address.' } } });
    refused.submitAlert();
    await refused.flush();
    assert.equal(refused.form.submitted, 1);
    assert.equal(refused.done.hidden, true);

    const offline = page({ soldOut: true, fetchResult: null });
    offline.submitAlert();
    await offline.flush();
    assert.equal(offline.form.submitted, 1);
});

test('the buy bar offers Notify me, never Add to cart, while sold out; a variant link opens the gallery on its photo', () => {
    assert.match(theme, /var visible = !inView && \(out \|\| !sourceButton\.disabled \|\| choosing\)/);
    assert.match(theme, /soldOutBlock\.dataset\.notifyLabel : soldOutBlock\.dataset\.soldOutLabel/);
    assert.match(theme, /bar\.classList\.toggle\('commerce-buy-bar--sold-out', out\)/);
    // A copy of a button that was off at load (a sold-out variant first) is never left disabled.
    assert.match(theme, /button\.type = 'button';\n[\s\S]{0,300}button\.disabled = false;/);
    assert.match(theme, /parseInt\(gallery\.dataset\.commerceGalleryStart \|\| '0', 10\)/);
    assert.match(theme, /mark\(start, true\);/);
    const css = readFileSync(new URL('../../stubs/theme/commerce.css', import.meta.url), 'utf8');
    assert.match(css, /\.commerce-buy\.commerce-buy--sold-out \.commerce-add__controls,/);
    assert.match(css, /\.commerce-buy-bar--sold-out \.commerce-add__qty \{ display: none; \}/);
    assert.match(css, /\[data-commerce-gallery-initial\] \{ scroll-initial-target: nearest; \}/);
});
