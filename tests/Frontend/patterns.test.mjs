import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// Storefront UI patterns switched off in config (the script tag's data-commerce-disable) or on part of a page
// (data-commerce-disable on an element around them) do no work in commerce.js.
const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../../stubs/theme/commerce.css', import.meta.url), 'utf8');

function element(props = {}) {
    const listeners = {};
    const classes = new Set();
    return {
        hidden: false,
        dataset: {},
        attributes: new Map(),
        listeners,
        classes,
        style: { setProperty() {}, getPropertyValue: () => '' },
        classList: { add: (name) => classes.add(name), remove: (name) => classes.delete(name), contains: (name) => classes.has(name), toggle() {} },
        setAttribute(name, value) { this.attributes.set(name, value); },
        getAttribute(name) { return this.attributes.get(name) ?? null; },
        removeAttribute(name) { this.attributes.delete(name); },
        hasAttribute(name) { return this.attributes.has(name); },
        addEventListener(event, handler) { (listeners[event] ||= []).push(handler); },
        appendChild() {},
        append() {},
        remove() {},
        matches: () => false,
        querySelector: () => null,
        querySelectorAll: () => [],
        closest: () => null,
        contains: () => false,
        getBoundingClientRect: () => ({ top: 0, bottom: 0, height: 0 }),
        ...props,
    };
}

/** Runs commerce.js against a page: `nodes` maps document.querySelectorAll selectors to elements. */
function run({ disabled = '', nodes = {}, single = {}, fetch = () => { throw new Error('no request expected'); } } = {}) {
    const documentListeners = {};
    const created = [];
    const appended = [];
    const body = element({ appendChild: (node) => { created.push(node); appended.push(node); } });
    const document = {
        currentScript: { getAttribute: (name) => (name === 'data-commerce-disable' && disabled ? disabled : null) },
        documentElement: element(),
        body,
        addEventListener: (event, handler) => { (documentListeners[event] ||= []).push(handler); },
        dispatchEvent: () => true,
        querySelector: (selector) => single[selector] ?? null,
        querySelectorAll: (selector) => nodes[selector] ?? [],
        createElement: () => { const node = element(); created.push(node); return node; },
    };
    const fetches = [];
    const observed = [];
    runInNewContext(theme, {
        document,
        window: element({ matchMedia: () => ({ matches: false }), requestAnimationFrame: () => 0, innerHeight: 800, location: { href: 'https://shop.test/products' } }),
        fetch: (...args) => { fetches.push(args); return fetch(...args); },
        IntersectionObserver: class { observe() {} disconnect() {} },
        ResizeObserver: class { observe(target) { observed.push(target); } },
        MutationObserver: class { observe() {} },
        CustomEvent: class { constructor(type, init) { this.type = type; Object.assign(this, init); } },
        URL,
        URLSearchParams,
        FormData: class { forEach() {} },
        AbortSignal,
        setTimeout: (callback) => { callback(); return 0; },
        clearTimeout() {},
        getComputedStyle: () => ({ display: 'block' }),
    });
    return { documentListeners, created, appended, fetches, body, observed };
}

/** An element whose closest() finds data-commerce-disable values given here (as if set on a parent). */
function inside(disabledAround, props = {}) {
    const self = element(props);
    const own = props.closest;
    self.closest = (selector) => {
        const match = /^\[data-commerce-disable~="([a-z-]+)"\]$/.exec(selector);
        if (match) return disabledAround.split(' ').includes(match[1]) ? element() : null;
        return own ? own(selector) : null;
    };
    return self;
}

function clickMiniCart(page, link) {
    let prevented = false;
    page.documentListeners.click.forEach((handler) => handler({ target: { closest: (selector) => (selector === '[data-commerce-mini-cart]' ? link : null), matches: () => false }, preventDefault: () => { prevented = true; } }));
    return prevented;
}

const drawer = () => element({ showModal() {}, querySelector: () => element() });

test('the cart drawer opens from the bag link while it is on', () => {
    const link = inside('', { dataset: { commerceCartApi: '/commerce/api/cart' }, href: '/cart' });
    const page = run({ single: { '[data-commerce-drawer]': drawer() }, fetch: () => new Promise(() => {}) });

    assert.equal(clickMiniCart(page, link), true);
    assert.equal(page.fetches.length, 1);
});

test('without the cart drawer, in config or around the link, the bag link goes to the cart page', () => {
    for (const [disabled, around] of [['mini-cart-drawer', ''], ['', 'mini-cart-drawer']]) {
        const link = inside(around, { dataset: { commerceCartApi: '/commerce/api/cart' }, href: '/cart' });
        const page = run({ disabled, single: { '[data-commerce-drawer]': drawer() } });

        assert.equal(clickMiniCart(page, link), false);
        assert.equal(page.fetches.length, 0);
    }
});

test('no buy bar is built when it is off, in config or on the page', () => {
    for (const [disabled, around] of [['', ''], ['buy-bar', ''], ['', 'buy-bar']]) {
        const page = element();
        let built = false;
        page.after = () => { built = true; };
        const form = element({ querySelector: () => null, requestSubmit() {} });
        const sourceButton = element({ disabled: false });
        const sourceQuantity = element({ min: '1', max: '', step: '1', value: '1' });
        const controls = inside(around, {
            closest: (selector) => ({ '[data-commerce-add]': form, '.commerce-product': page }[selector] ?? null),
            querySelector: (selector) => ({ 'button[type=submit]': sourceButton, 'input[name=quantity]': sourceQuantity }[selector] ?? null),
            cloneNode: () => element({ querySelector: (selector) => (selector === 'button[type=submit]' ? element() : element()) }),
        });
        run({ disabled, nodes: { '.commerce-product [data-commerce-buy-controls]': [controls] } });

        assert.equal(built, disabled === '' && around === '', `disabled: "${disabled}", around: "${around}"`);
    }
});

function listing(around = '') {
    const button = element({ hidden: true });
    const aside = element({ querySelector: () => null });
    const results = element();
    const status = element({ dataset: { loading: 'Updating' } });
    // Blade renders .commerce-listing--drawer while the filter drawer is on; commerce.js drops it when a page turns it off.
    const root = inside(around, {
        querySelector: (selector) => ({
            '[data-commerce-filter-panel]': aside,
            '[data-commerce-filters-open]': button,
            '[data-commerce-listing-results]': results,
            '[data-commerce-listing-status]': status,
        }[selector] ?? null),
    });
    root.classes.add('commerce-listing--drawer');
    return { root, button, aside };
}

test('the filter drawer and live filter updates each turn off on their own', () => {
    const on = listing();
    run({ nodes: { '[data-commerce-listing]': [on.root] } });
    assert.equal(on.button.hidden, false);
    assert.ok(on.root.classes.has('commerce-listing--drawer'));
    assert.ok(on.root.listeners.submit, 'live updates on');

    const noDrawer = listing();
    run({ disabled: 'filter-drawer', nodes: { '[data-commerce-listing]': [noDrawer.root] } });
    assert.equal(noDrawer.button.hidden, true);
    assert.equal(noDrawer.root.classes.has('commerce-listing--drawer'), false);
    assert.ok(noDrawer.root.listeners.submit, 'live updates stay on without the drawer');

    const noLive = listing('live-filters');
    run({ nodes: { '[data-commerce-listing]': [noLive.root] } });
    assert.equal(noLive.button.hidden, false);
    assert.equal(noLive.root.listeners.submit, undefined);
    assert.ok(noLive.root.listeners.change, 'the sort and instant filters still submit, as a page load');
});

test('the gallery leaves photo clicks alone without the lightbox', () => {
    for (const disabled of ['', 'gallery-lightbox']) {
        const slide = element({ matches: () => true });
        const main = element({ querySelectorAll: () => [slide], querySelector: () => null, scrollTo() {} });
        const lightbox = element({ showModal() {}, querySelector: () => element() });
        const gallery = element({
            dataset: { commerceGallery: '{}' },
            querySelector: (selector) => ({ '.commerce-gallery__main': main, '[data-commerce-gallery-lightbox]': lightbox }[selector] ?? null),
            dispatchEvent() {},
        });
        run({ disabled, nodes: { '[data-commerce-gallery]': [gallery] } });

        assert.equal(Boolean(slide.listeners.click), disabled === '');
    }
});

test('quantity steppers use the Blade buttons, or none when switched off', () => {
    for (const disabled of ['', 'quantity-stepper']) {
        const down = element({ hidden: true });
        const up = element({ hidden: true });
        const input = element({ step: '1', min: '1', max: '', value: '1' });
        const stepper = element({
            querySelector: (selector) => ({ 'input[type=number]': input, '[data-commerce-step="-1"]': down, '[data-commerce-step="1"]': up }[selector] ?? null),
            hasAttribute: () => false,
        });
        const page = run({ disabled, nodes: { '[data-commerce-stepper]': [stepper] } });

        assert.equal(down.hidden, disabled !== '');
        assert.equal(up.hidden, disabled !== '');
        assert.equal(Boolean(up.listeners.click), disabled === '');
        assert.equal(page.created.length, 0, 'no buttons built in JavaScript');
    }
});

test('the bottom navigation is left alone on a page that turns it off', () => {
    const shown = element();
    assert.deepEqual(run({ single: { '[data-commerce-bottom-nav]': shown } }).observed, [shown]);

    // Its space comes from CSS (display: none, --commerce-bottom-nav-space: 0px), not from a measurement.
    const nav = inside('bottom-nav');
    assert.deepEqual(run({ single: { '[data-commerce-bottom-nav]': nav } }).observed, []);
    assert.match(css, /\[data-commerce-disable~="bottom-nav"\] \.commerce-bottom-nav, \[data-commerce-disable~="gallery-counter"\] \.commerce-gallery__counter \{ display: none; \}/);
    assert.match(css, /html\[data-commerce-disable~="bottom-nav"\], html:has\(\[data-commerce-disable~="bottom-nav"\] \.commerce-bottom-nav\) \{ --commerce-bottom-nav-space: 0px; \}/);
});

test('the live search count stays quiet when switched off', () => {
    const input = element();
    const form = inside('live-search', {
        querySelector: (selector) => ({ '[name="q"]': input, '[data-commerce-search-result]': element(), '[data-commerce-search-count]': element(), '[data-commerce-search-link]': element() }[selector] ?? null),
    });
    run({ nodes: { '[data-commerce-product-search]': [form] } });
    assert.equal(input.listeners.input, undefined);
});

async function addToCart({ disabled = '', around = '', cancel = false } = {}) {
    const action = { cloneNode: () => ({ action: true }) };
    const notices = [];
    const form = inside(around, {
        dataset: { commerceCartApi: '/commerce/api/cart/items' },
        querySelector: (selector) => (selector === '[data-commerce-add-success-action]' ? { content: { firstElementChild: action } } : null),
        after: (node) => notices.push(node),
        dispatchEvent: (event) => { form.toastEvent = event; return !cancel; },
    });
    form.closest = ((own) => (selector) => (selector === '[data-commerce-add]' ? form : own(selector)))(form.closest);
    const page = run({ disabled, fetch: async () => Response.json({ cart: { count: 1 }, message: 'Added' }) });
    page.documentListeners.submit.forEach((handler) => handler({ target: form, submitter: null, preventDefault() {} }));
    await new Promise((resolve) => setImmediate(resolve));
    return { form, notices, page };
}

test('the add-to-cart toast can be replaced with commerce:toast, or turned off and only announced', async () => {
    const shown = await addToCart();
    assert.equal(shown.form.toastEvent.type, 'commerce:toast');
    assert.equal(shown.form.toastEvent.cancelable, true);
    assert.equal(shown.form.toastEvent.detail.message, 'Added');
    assert.equal(shown.form.toastEvent.detail.error, false);
    assert.equal(shown.form.toastEvent.detail.form, shown.form);
    // 0.6.105: the toast goes straight into <body> (one fixed box), never next to the form.
    assert.equal(shown.notices.length, 0);
    const toasts = shown.page.appended.filter((node) => node.classes.has('commerce-toast--cart-success'));
    assert.equal(toasts.length, 1);

    const replaced = await addToCart({ cancel: true });
    assert.equal(replaced.page.appended.length, 0);
    assert.equal(replaced.page.created.length, 0);

    for (const options of [{ disabled: 'add-toast' }, { around: 'add-toast' }]) {
        const off = await addToCart(options);
        assert.equal(off.notices.length, 0);
        assert.equal(off.page.appended.filter((node) => node.classes.has('commerce-toast--cart-success')).length, 0);
        const [announcer] = off.page.created;
        assert.equal(announcer.getAttribute('role'), 'status');
        assert.equal(announcer.textContent, 'Added');
    }
});

test('toasts clone partials/toast, can be replaced with commerce:toast and announced instead when off', () => {
    const js = theme;
    assert.match(js, /template\[data-commerce-toast\]/);
    assert.match(js, /new CustomEvent\('commerce:toast', \{ bubbles: true, cancelable: true/);
    assert.match(js, /target\.dispatchEvent\(request\) === false\) return;/);
    assert.match(js, /if \(!isError && form && patternOff\('add-toast', form\)\) \{\s+announce\(message\);/);
});
