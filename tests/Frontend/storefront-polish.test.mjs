import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// 0.6.1: the stock line and quantity follow the variant, the cart doesn't open the phone keyboard,
// the lightbox swipes (a scroll-snap track since 0.6.3) and counts, toasts can sit at the bottom and open their action, and a cart
// line's message is a band of its own on phones.
const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../../stubs/theme/commerce.css', import.meta.url), 'utf8');
// The picker's script is in commerce.js since 0.6.67 (it was an inline script in partials.variant-picker).
const picker = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');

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
    const main = element({ clientWidth: 400, scrollLeft: 0, querySelectorAll: () => slides, querySelector: () => null, calls: [], scrollTo(options) { this.calls.push(options); this.scrollLeft = options.left; } });
    // The lightbox track: one slide per photo, each with its full-size image (lazy in the markup).
    const images = Array.from({ length: count }, () => element({ loading: 'lazy' }));
    images[0].setAttribute('data-commerce-gallery-zoom', '');
    const views = images.map((image) => element({ querySelector: (selector) => (selector === 'img' ? image : null) }));
    const track = element({ clientWidth: 500, scrollLeft: 0, calls: [], querySelectorAll: (selector) => (selector === '[data-commerce-gallery-lightbox-slide]' ? views : []), scrollTo(options) { this.calls.push(options); } });
    const close = element();
    const stageCounter = element({ textContent: '1' });
    const lightboxCounter = element({ textContent: '1' });
    const lightbox = element({
        open: false,
        showModal() { this.open = true; },
        close() { this.open = false; this.fire('close'); },
        querySelector: (selector) => ({ '[data-commerce-gallery-track]': track, '[data-commerce-gallery-zoom]': images[0], '[data-commerce-gallery-close]': close }[selector] ?? null),
    });
    const prev = element({ hidden: true, dataset: { commerceGalleryStep: '-1' } });
    const next = element({ hidden: true, dataset: { commerceGalleryStep: '1' } });
    const events = [];
    const root = element({
        dataset: { commerceGallery: '{}' },
        querySelector: (selector) => ({ '.commerce-gallery__main': main, '[data-commerce-gallery-lightbox]': lightbox }[selector] ?? null),
        querySelectorAll: (selector) => ({ '[data-commerce-gallery-current]': [stageCounter, lightboxCounter], '[data-commerce-gallery-step]': [prev, next] }[selector] ?? []),
        dispatchEvent(event) { events.push(event.detail); },
    });
    const open = (index) => slides[index].fire('click', { preventDefault() {} });
    // The browser scrolling the track (a swipe, or the end of a smooth scroll).
    const scroll = (left, type = 'scroll') => { track.scrollLeft = left; track.fire(type); };
    return { root, main, lightbox, track, images, views, slides, prev, next, close, events, stageCounter, lightboxCounter, open, scroll };
}

const counts = (g) => [g.stageCounter.textContent, g.lightboxCounter.textContent];

test('the lightbox opens on the tapped photo, scrolled there instantly, and loads it and its neighbours', () => {
    const g = gallery({ count: 4 });
    run({ nodes: { '[data-commerce-gallery]': [g.root] } });
    g.open(2);
    assert.equal(g.lightbox.open, true);
    assert.deepEqual({ ...g.track.calls.at(-1) }, { left: 1000, behavior: 'instant' }, 'no visible scroll on open');
    assert.deepEqual(counts(g), ['3', '3']);
    assert.deepEqual(g.images.map((image) => image.loading), ['lazy', 'eager', 'eager', 'eager']);
    // The current slide's image carries the pre-0.6.3 zoom hook.
    assert.deepEqual(g.images.map((image) => image.hasAttribute('data-commerce-gallery-zoom')), [false, false, true, false]);

    // The first photo's neighbours wrap round to the last.
    const h = gallery({ count: 4 });
    run({ nodes: { '[data-commerce-gallery]': [h.root] } });
    h.open(0);
    assert.deepEqual(h.images.map((image) => image.loading), ['eager', 'eager', 'lazy', 'eager']);
});

test('the counters and the page gallery follow the track as it scrolls', () => {
    const g = gallery();
    run({ nodes: { '[data-commerce-gallery]': [g.root] } });
    g.open(0);
    g.scroll(260); // past half way: the next photo
    assert.deepEqual(counts(g), ['2', '2']);
    assert.equal(g.events.at(-1).index, 1);
    assert.equal(g.images[1].hasAttribute('data-commerce-gallery-zoom'), true);
    assert.equal(g.images[2].loading, 'eager');
    g.scroll(1000, 'scrollend');
    assert.deepEqual(counts(g), ['3', '3']);
    // There's no image swap: the track does the moving.
    assert.equal(g.images[0].src, undefined);
});

test('the arrows and arrow keys scroll the track, smoothly unless motion is reduced', () => {
    const g = gallery();
    run({ nodes: { '[data-commerce-gallery]': [g.root] } });
    assert.equal(g.next.hidden, false);
    g.open(0);
    g.next.fire('click');
    assert.deepEqual({ ...g.track.calls.at(-1) }, { left: 500, behavior: 'smooth' });
    assert.deepEqual(counts(g), ['2', '2']);
    // The photo it passes on the way doesn't flash in the counter (it is heading for photo 2).
    g.scroll(100);
    assert.deepEqual(counts(g), ['2', '2']);
    g.scroll(500);
    g.prev.fire('click');
    assert.deepEqual({ ...g.track.calls.at(-1) }, { left: 0, behavior: 'smooth' });
    g.scroll(0);

    const key = (k) => g.root.fire('keydown', { key: k, target: element({ closest: () => g.lightbox }) });
    key('ArrowLeft'); // wraps to the last photo
    assert.deepEqual({ ...g.track.calls.at(-1) }, { left: 1000, behavior: 'smooth' });
    assert.deepEqual(counts(g), ['3', '3']);
    // The stage doesn't move behind the lightbox.
    assert.equal(g.main.calls.length, 0);

    const r = gallery();
    run({ reduce: true, nodes: { '[data-commerce-gallery]': [r.root] } });
    r.open(0);
    r.next.fire('click');
    assert.deepEqual({ ...r.track.calls.at(-1) }, { left: 500, behavior: 'instant' });
});

test('closing the lightbox moves the page gallery to the last photo viewed and returns focus', () => {
    const g = gallery();
    run({ nodes: { '[data-commerce-gallery]': [g.root] } });
    g.open(0);
    g.scroll(1000);
    g.close.fire('click');
    assert.equal(g.lightbox.open, false);
    assert.deepEqual({ ...g.main.calls.at(-1) }, { left: 800, behavior: 'instant' });
    assert.equal(g.slides[2].focused, true);
    assert.deepEqual(counts(g), ['3', '3']);
    // A scroll of the track after closing changes nothing.
    g.scroll(0);
    assert.deepEqual(counts(g), ['3', '3']);
});

test('the backdrop and the space around a photo close the lightbox; the photo does not', () => {
    const g = gallery();
    run({ nodes: { '[data-commerce-gallery]': [g.root] } });
    g.open(1);
    g.lightbox.fire('click', { target: g.images[1] });
    assert.equal(g.lightbox.open, true);
    g.lightbox.fire('click', { target: g.views[1] });
    assert.equal(g.lightbox.open, false);
    g.open(1);
    g.lightbox.fire('click', { target: g.lightbox });
    assert.equal(g.lightbox.open, false);
});

test('there is no drag code left: no pointer tracking, no transform token', () => {
    const g = gallery();
    run({ nodes: { '[data-commerce-gallery]': [g.root] } });
    assert.equal(g.lightbox.listeners.pointermove, undefined);
    assert.doesNotMatch(theme, /--commerce-lightbox-drag|commerce-gallery__lightbox--dragging/);
    assert.doesNotMatch(css, /--commerce-lightbox-drag|commerce-gallery__lightbox--dragging/);
});

test('a lightbox copied from before 0.6.3 (one zoom image, no track) still changes photo with the arrows', () => {
    const g = gallery();
    const zoom = element();
    g.lightbox.querySelector = (selector) => ({ '[data-commerce-gallery-zoom]': zoom, '[data-commerce-gallery-close]': g.close }[selector] ?? null);
    run({ nodes: { '[data-commerce-gallery]': [g.root] } });
    g.open(1);
    assert.equal(zoom.src, '/p1.jpg');
    g.next.fire('click');
    assert.equal(zoom.src, '/p2.jpg');
    assert.equal(zoom.alt, 'Photo 3');
});

test('without the lightbox the track is left alone', () => {
    const g = gallery();
    run({ disabled: 'gallery-lightbox', nodes: { '[data-commerce-gallery]': [g.root] } });
    assert.equal(g.track.listeners.scroll, undefined);
    assert.equal(g.lightbox.listeners.click, undefined);
    assert.equal(g.slides[0].listeners.click, undefined);
});

test('css: bottom toasts clear the sticky bars, and an action toast opens its link anywhere', () => {
    // max(), not a sum: a theme's own bar and Commerce's reserved space overlap (0.6.3).
    const offset = 'calc\\(16px \\+ max\\(var\\(--commerce-sticky-space, 0px\\), var\\(--commerce-toast-bottom-offset, 0px\\), env\\(safe-area-inset-bottom, 0px\\)\\) \\+ var\\(--commerce-toast-stack, 0px\\)\\)';
    assert.match(css, new RegExp('\\.commerce-toast--bottom:is\\(\\.commerce-toast--cart-success, \\.commerce-toast--collection-success\\) \\{ top: auto;\\s+bottom: ' + offset + '; \\}'));
    // 0.6.5: every bottom toast (an error too, with or without commerce-toast--bottom) takes the same offset.
    assert.match(css, new RegExp('\\.commerce-toast \\{ position: fixed; right: 16px; left: 16px;\\s+bottom: ' + offset + ';'));
    assert.doesNotMatch(css, /\+ var\(--commerce-toast-bottom-offset/);
    assert.match(css, /\.commerce-toast--bottom \{ border-radius: var\(--commerce-toast-radius, var\(--commerce-radius\)\); \}/);
    assert.match(css, /:is\(\.commerce-toast__cart, \.commerce-toast__action\)::after \{ content: ""; position: absolute; inset: 0; \}/);
    // The top position stays the default.
    assert.match(css, /:is\(\.commerce-toast--cart-success, \.commerce-toast--collection-success\) \{ top: calc\(max\(var\(--commerce-toast-top, 16px\), env\(safe-area-inset-top\)\) \+ var\(--commerce-toast-stack, 0px\)\)/);
});

test('css: the lightbox is a native scroll-snap track, and has its own counter', () => {
    assert.match(css, /\.commerce-gallery__lightbox-track \{ display: flex; width: 100%; height: 100%; overflow-x: auto; overflow-y: hidden; scroll-snap-type: x mandatory;\s+overscroll-behavior: contain; touch-action: pan-x pinch-zoom;/);
    assert.match(css, /\.commerce-gallery__lightbox-slide \{[^}]*flex: 0 0 100%;[^}]*scroll-snap-align: center; scroll-snap-stop: always; \}/);
    assert.match(css, /\.commerce-gallery__lightbox-slide img \{ width: auto; height: auto; max-width: 100%; max-height: 100%; object-fit: contain; \}/);
    // The open scroll must be instant: no CSS smooth scrolling on the track.
    assert.doesNotMatch(css, /\.commerce-gallery__lightbox-track \{[^}]*(?<![-\w])scroll-behavior/);
    assert.doesNotMatch(css, /\.commerce-gallery__lightbox\[open\] \{ touch-action/);
    assert.match(css, /\.commerce-gallery__lightbox \.commerce-gallery__counter--lightbox \{[^}]*var\(--commerce-lightbox-counter-bg/);
    // Self-contained: all four insets and the size are its own, so stage-counter theme rules can't stretch it.
    assert.match(css, /\.commerce-gallery__lightbox \.commerce-gallery__counter--lightbox \{[^}]*inset: auto auto [^;]+ 50%;[^}]*width: auto; height: auto;/);
});

test('css: on phones a cart line message is a full-width band, and "updated" fades out', () => {
    // An extra full-width row, not a named area: a theme's own grid-template-areas on the row stay in charge.
    assert.match(css, /\.commerce-cart__lines \.commerce-cart__qty > \.commerce-line-notice \{ grid-column: 1 \/ -1;[^}]*background: var\(--commerce-line-notice-bg\)/);
    assert.doesNotMatch(css, /tr:has\([^)]*commerce-line-notice[^{]*\{[^}]*grid-template-areas/);
    assert.doesNotMatch(css, /"notice notice notice"/);
    assert.match(css, /\.commerce-line-notice__message--done, [^{]+\{\s+overflow: hidden; animation: var\(--commerce-line-notice-done-fade\) \.6s ease var\(--commerce-line-notice-done-delay\) forwards; \}/);
    // It folds away (no empty band left behind), not just fades.
    assert.match(css, /@keyframes commerce-line-notice-out \{[^}]*\}[^}]*\}\s*to \{ opacity: 0; visibility: hidden; max-height: 0; padding-block: 0; margin-block: 0; \}/);
    assert.match(css, /\.commerce-stock--low \{ color: var\(--commerce-stock-low, var\(--commerce-ok\)\); \}/);
});

test('the drawer hands focus from a disabled + to − on a touch screen, not to the quantity', () => {
    assert.match(theme, /if \(target && target\.disabled\) target = coarsePointer\(\) \? again\.querySelector\('button:not\(:disabled\)'\) : again\.querySelector\('input'\);/);
    assert.match(theme, /return Boolean\(window\.matchMedia\?\.\('\(pointer: coarse\)'\)\.matches\);/);
});
