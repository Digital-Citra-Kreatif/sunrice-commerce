import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// 0.6.1: the stock line and quantity follow the variant, the cart doesn't open the phone keyboard,
// the lightbox swipes and counts, toasts can sit at the bottom and open their action, and a cart
// line's message is a band of its own on phones.
const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../../stubs/theme/commerce.css', import.meta.url), 'utf8');
const picker = readFileSync(new URL('../../resources/views/storefront/partials/variant-picker.blade.php', import.meta.url), 'utf8');

function element(props = {}) {
    const listeners = {};
    const classes = new Set();
    const attributes = new Map();
    const style = new Map();
    return {
        hidden: false,
        dataset: {},
        attributes,
        listeners,
        classes,
        focused: false,
        textContent: '',
        style: { setProperty: (name, value) => style.set(name, value), removeProperty: (name) => style.delete(name), getPropertyValue: (name) => style.get(name) ?? '', values: style },
        classList: {
            add: (...names) => names.forEach((name) => classes.add(name)),
            remove: (...names) => names.forEach((name) => classes.delete(name)),
            contains: (name) => classes.has(name),
            toggle: (name, on) => (on ?? !classes.has(name)) ? classes.add(name) : classes.delete(name),
        },
        setAttribute(name, value) { attributes.set(name, String(value)); },
        getAttribute(name) { return attributes.has(name) ? attributes.get(name) : null; },
        removeAttribute(name) { attributes.delete(name); },
        hasAttribute(name) { return attributes.has(name); },
        addEventListener(event, handler) { (listeners[event] ||= []).push(handler); },
        dispatchEvent(event) { (listeners[event.type] || []).forEach((handler) => handler(event)); return true; },
        fire(type, event = {}) { (listeners[type] || []).forEach((handler) => handler({ type, target: this, preventDefault() {}, ...event })); },
        focus() { this.focused = true; },
        appendChild() {},
        append() {},
        remove() {},
        matches: () => false,
        querySelector: () => null,
        querySelectorAll: () => [],
        closest: () => null,
        contains: () => false,
        getBoundingClientRect: () => ({ top: 0, bottom: 0, left: 0, right: 0, height: 0 }),
        ...props,
    };
}

/** An input whose min/max/step properties reflect to attributes, like the DOM's. */
function numberInput(attrs) {
    const input = element({ type: 'number', value: attrs.value ?? '1' });
    for (const name of ['min', 'max', 'step']) {
        Object.defineProperty(input, name, {
            get: () => input.getAttribute(name) ?? '',
            set: (value) => input.setAttribute(name, value),
        });
        if (attrs[name] !== undefined) input.setAttribute(name, attrs[name]);
    }
    const set = input.setAttribute.bind(input);
    input.setAttribute = (name, value) => { set(name, value); observers.forEach((o) => o.target === input && o.callback([])); };
    const remove = input.removeAttribute.bind(input);
    input.removeAttribute = (name) => { remove(name); observers.forEach((o) => o.target === input && o.callback([])); };
    return input;
}

let observers = [];

function run({ nodes = {}, single = {}, coarse = false, reduce = false, hash = '', disabled = '' } = {}) {
    observers = [];
    const documentListeners = {};
    const document = {
        currentScript: { getAttribute: (name) => (name === 'data-commerce-disable' && disabled ? disabled : null) },
        documentElement: element(),
        body: element(),
        readyState: 'complete',
        addEventListener: (event, handler) => { (documentListeners[event] ||= []).push(handler); },
        dispatchEvent: () => true,
        querySelector: (selector) => single[selector] ?? null,
        querySelectorAll: (selector) => nodes[selector] ?? [],
        createElement: () => element(),
    };
    const window = element({
        matchMedia: (query) => ({ matches: (query.includes('pointer: coarse') && coarse) || (query.includes('reduced-motion') && reduce) }),
        requestAnimationFrame: (callback) => { callback(); return 0; },
        innerHeight: 800,
        location: { href: 'https://shop.test/cart' + hash, hash },
    });
    runInNewContext(theme, {
        document,
        window,
        IntersectionObserver: class { observe() {} disconnect() {} },
        ResizeObserver: class { observe() {} },
        MutationObserver: class { constructor(callback) { this.callback = callback; } observe(target) { this.target = target; observers.push(this); } },
        CustomEvent: class { constructor(type, init) { this.type = type; Object.assign(this, init); } },
        Event: class { constructor(type, init) { this.type = type; Object.assign(this, init); } },
        URL,
        URLSearchParams,
        FormData: class { forEach() {} },
        AbortSignal,
        setTimeout: () => 0,
        clearTimeout() {},
        getComputedStyle: () => ({ display: 'block' }),
    });
    return { documentListeners };
}

test('the stock line and the quantity max follow the chosen variant', () => {
    const stock = element({ textContent: 'In stock' });
    stock.classes.add('commerce-stock--in_stock');
    const quantity = numberInput({ min: '1', step: '1', value: '1' });
    const root = element({ querySelector: (selector) => ({ '[data-commerce-stock]': stock, 'input[name=quantity]': quantity }[selector] ?? null) });
    run({ nodes: { '[data-commerce-product]': [root] } });

    root.dispatchEvent({ type: 'commerce:variant', detail: { id: 2, stock: 'in_stock', stock_message: 'Only 2 left', low_stock: true, max: 2, max_qty: null } });
    assert.equal(stock.textContent, 'Only 2 left');
    assert.ok(stock.classes.has('commerce-stock--low'));
    assert.equal(quantity.max, '2');

    root.dispatchEvent({ type: 'commerce:variant', detail: { id: 3, stock: 'in_stock', stock_message: 'In stock', low_stock: false, max: null, max_qty: null } });
    assert.equal(stock.textContent, 'In stock');
    assert.equal(stock.classes.has('commerce-stock--low'), false);
    assert.equal(quantity.hasAttribute('max'), false);

    // The picker shows "out of stock" for a variant the stock alert offers: its message isn't put back.
    stock.classes.delete('commerce-stock--in_stock');
    stock.classes.add('commerce-stock--out_of_stock');
    stock.textContent = 'Out of stock';
    root.dispatchEvent({ type: 'commerce:variant', detail: { id: 4, stock: 'in_stock', stock_message: 'Only 1 left', low_stock: true, max: 1 } });
    assert.equal(stock.textContent, 'Out of stock');
});

test('the picker script uses the variant row: its stock message, low class and max', () => {
    assert.match(picker, /var own = match && status === match\.stock && typeof match\.stock_message === 'string';/);
    assert.match(picker, /if \(own && match\.low_stock\) stock\.classList\.add\('commerce-stock--low'\);/);
    assert.match(picker, /var max = 'max' in match \? match\.max : match\.max_qty;/);
    assert.match(picker, /if \(max != null && Number\(quantity\.value\) > max\) quantity\.value = Math\.max\(max, match\.min_qty\);/);
});

function stepper(input) {
    const down = element({ hidden: true });
    const up = element({ hidden: true });
    const root = element({
        querySelector: (selector) => ({ 'input[type=number]': input, '[data-commerce-step="-1"]': down, '[data-commerce-step="1"]': up }[selector] ?? null),
        querySelectorAll: (selector) => (selector === '.commerce-stepper__button' ? [down, up] : []),
        hasAttribute: () => false,
    });
    return { root, down, up };
}

test('a stepper clamps its value and updates + when its max drops', () => {
    const input = numberInput({ min: '1', max: '10', step: '1', value: '5' });
    const { root, up } = stepper(input);
    const events = [];
    input.addEventListener('input', (event) => events.push(event.type));
    run({ nodes: { '[data-commerce-stepper]': [root] } });
    assert.equal(up.disabled, false);

    input.max = 3;
    assert.equal(String(input.value), '3');
    assert.equal(up.disabled, true);
    assert.deepEqual(events, ['input']);

    input.removeAttribute('max');
    assert.equal(up.disabled, false);
});

test('the stepper buttons change the value without focusing the input', () => {
    const input = numberInput({ min: '1', max: '', step: '1', value: '1' });
    const { root, up, down } = stepper(input);
    run({ nodes: { '[data-commerce-stepper]': [root] } });
    up.fire('click');
    assert.equal(String(input.value), '2');
    down.fire('click');
    assert.equal(input.focused, false);
});

function cartLine() {
    const message = element();
    const input = element();
    input.setAttribute('aria-describedby', 'cart-line-12-message');
    const line = element({ querySelector: (selector) => ({ 'input[name=quantity]': input, '#cart-line-12-message': message }[selector] ?? null) });
    return { line, input, message };
}

test('back on the cart, a touch screen focuses the line message instead of the quantity (no keyboard)', () => {
    const phone = cartLine();
    run({ hash: '#cart-line-12', coarse: true, single: { '[data-commerce-cart-line="12"]': phone.line } });
    assert.equal(phone.input.focused, false);
    assert.equal(phone.message.focused, true);
    assert.equal(phone.message.getAttribute('tabindex'), '-1');

    const desktop = cartLine();
    run({ hash: '#cart-line-12', single: { '[data-commerce-cart-line="12"]': desktop.line } });
    assert.equal(desktop.input.focused, true);
    assert.equal(desktop.message.focused, false);
});

function gallery({ count = 3 } = {}) {
    const slides = Array.from({ length: count }, (_, i) => element({ href: `/p${i}.jpg`, matches: (selector) => selector === 'a', querySelector: () => ({ alt: `Photo ${i + 1}` }) }));
    const main = element({ clientWidth: 400, scrollLeft: 0, querySelectorAll: () => slides, querySelector: () => null, scrollTo() {} });
    const zoom = element();
    const stageCounter = element({ textContent: '1' });
    const lightboxCounter = element({ textContent: '1' });
    const lightbox = element({
        open: true,
        showModal() { this.open = true; },
        close() { this.open = false; },
        querySelector: (selector) => ({ '[data-commerce-gallery-zoom]': zoom, '[data-commerce-gallery-close]': element() }[selector] ?? null),
    });
    const root = element({
        dataset: { commerceGallery: '{}' },
        querySelector: (selector) => ({ '.commerce-gallery__main': main, '[data-commerce-gallery-lightbox]': lightbox }[selector] ?? null),
        querySelectorAll: (selector) => (selector === '[data-commerce-gallery-current]' ? [stageCounter, lightboxCounter] : []),
        dispatchEvent() {},
    });
    return { root, lightbox, zoom, slides, stageCounter, lightboxCounter };
}

const touch = (type, x, y, extra = {}) => ({ pointerType: 'touch', isPrimary: true, pointerId: 1, clientX: x, clientY: y, ...extra });

test('the lightbox swipes between photos and keeps both counters current', () => {
    const g = gallery();
    run({ nodes: { '[data-commerce-gallery]': [g.root] } });

    g.lightbox.fire('pointerdown', touch('down', 300, 200));
    g.lightbox.fire('pointermove', touch('move', 260, 204));
    assert.equal(g.zoom.style.getPropertyValue('--commerce-lightbox-drag'), '-40px', 'the photo follows the finger');
    assert.ok(g.lightbox.classes.has('commerce-gallery__lightbox--dragging'));
    g.lightbox.fire('pointermove', touch('move', 200, 210));
    g.lightbox.fire('pointerup', touch('up', 200, 210));
    assert.equal(g.zoom.src, '/p1.jpg');
    assert.equal(g.stageCounter.textContent, '2');
    assert.equal(g.lightboxCounter.textContent, '2');
    assert.equal(g.zoom.style.getPropertyValue('--commerce-lightbox-drag'), '');
    assert.equal(g.lightbox.classes.has('commerce-gallery__lightbox--dragging'), false);
    // The click that ends the swipe on the backdrop doesn't close it.
    g.lightbox.fire('click', { target: g.lightbox });
    assert.equal(g.lightbox.open, true);

    // Back, from the first photo too (it wraps).
    g.lightbox.fire('pointerdown', touch('down', 100, 200));
    g.lightbox.fire('pointermove', touch('move', 180, 200));
    g.lightbox.fire('pointerup', touch('up', 180, 200));
    assert.equal(g.lightboxCounter.textContent, '1');
});

test('a short, vertical, mouse or two-finger gesture changes no photo', () => {
    const g = gallery();
    run({ nodes: { '[data-commerce-gallery]': [g.root] } });
    const gestures = [
        [touch('down', 300, 200), touch('move', 275, 200), touch('up', 275, 200)],
        [touch('down', 300, 200), touch('move', 290, 320), touch('up', 240, 330)],
        [touch('down', 300, 200, { pointerType: 'mouse' }), touch('move', 100, 200, { pointerType: 'mouse' }), touch('up', 100, 200, { pointerType: 'mouse' })],
    ];
    for (const [down, move, up] of gestures) {
        g.lightbox.fire('pointerdown', down);
        g.lightbox.fire('pointermove', move);
        g.lightbox.fire('pointerup', up);
    }
    // Pinch: a second finger cancels the swipe.
    g.lightbox.fire('pointerdown', touch('down', 300, 200));
    g.lightbox.fire('pointerdown', touch('down', 100, 200, { pointerId: 2, isPrimary: false }));
    g.lightbox.fire('pointermove', touch('move', 100, 200));
    g.lightbox.fire('pointerup', touch('up', 100, 200));
    assert.equal(g.lightboxCounter.textContent, '1');
    assert.equal(g.zoom.src, undefined);
});

test('with reduced motion the photo changes on release without following the finger', () => {
    const g = gallery();
    run({ reduce: true, nodes: { '[data-commerce-gallery]': [g.root] } });
    g.lightbox.fire('pointerdown', touch('down', 300, 200));
    g.lightbox.fire('pointermove', touch('move', 200, 200));
    assert.equal(g.zoom.style.getPropertyValue('--commerce-lightbox-drag'), '');
    g.lightbox.fire('pointerup', touch('up', 200, 200));
    assert.equal(g.lightboxCounter.textContent, '2');
});

test('without the lightbox there is no swipe to listen for', () => {
    const g = gallery();
    run({ disabled: 'gallery-lightbox', nodes: { '[data-commerce-gallery]': [g.root] } });
    assert.equal(g.lightbox.listeners.pointerdown, undefined);
});

test('css: bottom toasts clear the sticky bars, and an action toast opens its link anywhere', () => {
    assert.match(css, /\.commerce-toast--bottom:is\(\.commerce-toast--cart-success, \.commerce-toast--collection-success\) \{ top: auto;\s+bottom: calc\(16px \+ max\(var\(--commerce-sticky-space, 0px\), env\(safe-area-inset-bottom, 0px\)\) \+ var\(--commerce-toast-bottom-offset, 0px\)\); \}/);
    assert.match(css, /:is\(\.commerce-toast__cart, \.commerce-toast__action\)::after \{ content: ""; position: absolute; inset: 0; \}/);
    // The top position stays the default.
    assert.match(css, /:is\(\.commerce-toast--cart-success, \.commerce-toast--collection-success\) \{ top: max\(var\(--commerce-toast-top, 16px\)/);
});

test('css: the lightbox leaves vertical gestures and pinch zoom to the browser, and has its own counter', () => {
    assert.match(css, /\.commerce-gallery__lightbox\[open\] \{ touch-action: pan-y pinch-zoom; \}/);
    assert.match(css, /transform: translateX\(var\(--commerce-lightbox-drag, 0px\)\)/);
    assert.match(css, /\.commerce-gallery__lightbox \.commerce-gallery__counter--lightbox \{[^}]*var\(--commerce-lightbox-counter-bg/);
    // Self-contained: all four insets and the size are its own, so stage-counter theme rules can't stretch it.
    assert.match(css, /\.commerce-gallery__lightbox \.commerce-gallery__counter--lightbox \{[^}]*inset: auto auto [^;]+ 50%;[^}]*width: auto; height: auto;/);
    assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{ \.commerce-gallery__lightbox \[data-commerce-gallery-zoom\] \{ transition: none; transform: none; \} \}/);
});

test('css: on phones a cart line message is a full-width band, and "updated" fades out', () => {
    // An extra full-width row, not a named area: a theme's own grid-template-areas on the row stay in charge.
    assert.match(css, /\.commerce-cart__lines \.commerce-cart__qty > \.commerce-line-notice \{ grid-column: 1 \/ -1;[^}]*background: var\(--commerce-line-notice-bg\)/);
    assert.doesNotMatch(css, /tr:has\([^)]*commerce-line-notice[^{]*\{[^}]*grid-template-areas/);
    assert.doesNotMatch(css, /"notice notice notice"/);
    assert.match(css, /\.commerce-line-notice__message--done, [^{]+\{\s+animation: var\(--commerce-line-notice-done-fade\) \.4s ease var\(--commerce-line-notice-done-delay\) forwards; \}/);
    assert.match(css, /@keyframes commerce-line-notice-out \{ to \{ opacity: 0; visibility: hidden; \} \}/);
    assert.match(css, /\.commerce-stock--low \{ color: var\(--commerce-stock-low, var\(--commerce-ok\)\); \}/);
});

test('the drawer hands focus from a disabled + to − on a touch screen, not to the quantity', () => {
    assert.match(theme, /if \(target && target\.disabled\) target = coarsePointer\(\) \? again\.querySelector\('button:not\(:disabled\)'\) : again\.querySelector\('input'\);/);
    assert.match(theme, /return Boolean\(window\.matchMedia\?\.\('\(pointer: coarse\)'\)\.matches\);/);
});
