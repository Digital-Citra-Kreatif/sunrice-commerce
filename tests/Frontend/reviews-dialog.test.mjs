import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// All reviews (reviews-dialog): "See all reviews (23)" opens the <dialog>, loads page 1 of the server's
// fragment (partials.reviews-page), Previous / Next swap the page in place with aria-busy meanwhile, back at
// the top of the list with focus on it; a failed request follows the link; closing gives focus back to the link.
const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');

function element(props = {}) {
    const listeners = {};
    return {
        hidden: false,
        dataset: {},
        attributes: new Map(),
        listeners,
        focused: null,
        style: { setProperty() {}, getPropertyValue: () => '' },
        classList: { add() {}, remove() {}, contains: () => false, toggle() {} },
        setAttribute(name, value) { this.attributes.set(name, String(value)); },
        getAttribute(name) { return this.attributes.get(name) ?? null; },
        removeAttribute(name) { this.attributes.delete(name); },
        hasAttribute(name) { return this.attributes.has(name); },
        addEventListener(event, handler) { (listeners[event] ||= []).push(handler); },
        dispatchEvent() { return true; },
        appendChild() {},
        append() {},
        remove() {},
        matches: () => false,
        querySelector: () => null,
        querySelectorAll: () => [],
        closest: () => null,
        contains: () => false,
        focus(options) { this.focused = options ?? {}; },
        getBoundingClientRect: () => ({ top: 0, bottom: 0, left: 0, right: 0, height: 0 }),
        ...props,
    };
}

const fire = (target, name, event = {}) => (target.listeners[name] || []).forEach((handler) => handler(event));
const flush = () => new Promise((resolve) => setImmediate(resolve));
const click = (extra = {}) => ({ button: 0, defaultPrevented: false, prevented: false, preventDefault() { this.prevented = true; }, ...extra });

/** A product page with the link and its dialog. `respond(url)` answers each fetch (a Response-like object, or throws). */
function reviewsPage({ disabled = '', disableAround = false, respond } = {}) {
    const calls = { fetches: [], events: [] };
    const link = element({ href: 'https://shop.test/reviews/7', closest: (selector) => (disableAround && selector.includes('reviews-dialog') ? element() : null) });
    link.dataset.commerceReviewsAll = 'reviews-dialog';
    const close = element();
    const list = element();
    const body = element({ scrollTop: 480 });
    const content = element({ innerHTML: '<p>Loading reviews…</p>', querySelector: (selector) => (selector === '[data-commerce-reviews-list]' ? list : null) });
    const dialog = element({
        id: 'reviews-dialog',
        open: false,
        showModal() { this.open = true; },
        close() { this.open = false; fire(this, 'close'); },
        querySelector: (selector) => ({
            '[data-commerce-dialog-close]': close,
            '[data-commerce-reviews-dialog-content]': content,
            '[data-commerce-dialog-body]': body,
        })[selector] ?? null,
        dispatchEvent: (event) => { calls.events.push(event); return true; },
    });
    dialog.dataset.commerceReviewsDialog = 'https://shop.test/reviews/7/list';

    const location = { href: 'https://shop.test/products/mug' };
    const document = {
        currentScript: { getAttribute: (name) => (name === 'data-commerce-disable' && disabled ? disabled : null) },
        documentElement: element(),
        body: element(),
        addEventListener() {},
        dispatchEvent: () => true,
        getElementById: (id) => (id === 'reviews-dialog' ? dialog : null),
        querySelector: () => null,
        querySelectorAll: (selector) => ({ 'dialog[data-commerce-dialog]': [dialog], '[data-commerce-reviews-all]': [link] })[selector] ?? [],
        createElement: () => element(),
    };
    runInNewContext(theme, {
        document,
        window: element({ location, matchMedia: () => ({ matches: false }), requestAnimationFrame: () => 0, innerHeight: 800 }),
        fetch: (url, options) => { calls.fetches.push({ url, options }); return respond(url, calls.fetches.length); },
        IntersectionObserver: class { observe() {} disconnect() {} },
        ResizeObserver: class { observe() {} },
        MutationObserver: class { observe() {} },
        CustomEvent: class { constructor(type, init) { this.type = type; Object.assign(this, init); } },
        URL,
        URLSearchParams,
        FormData: class { forEach() {} },
        AbortSignal,
        setTimeout: (callback) => { callback(); return 0; },
        clearTimeout() {},
        getComputedStyle: () => ({ display: 'block', visibility: 'visible' }),
    });

    return { calls, link, dialog, content, body, list, location };
}

const ok = (html) => Promise.resolve({ ok: true, status: 200, text: () => Promise.resolve(html) });

/** A Previous / Next button (in the fragment) loading `page`; a click on it reaches the dialog. */
function pageButton(page, disabled = false) {
    const button = element({ disabled });
    button.dataset.commerceReviewsPage = String(page);
    return { target: { closest: (selector) => (selector === '[data-commerce-reviews-page]' ? button : null) } };
}

test('the link opens the dialog and loads page 1 of the fragment, busy meanwhile', async () => {
    let answer;
    const page = reviewsPage({ respond: () => new Promise((resolve) => { answer = resolve; }) });
    assert.equal(page.link.getAttribute('aria-haspopup'), 'dialog');
    assert.equal(page.link.getAttribute('aria-controls'), 'reviews-dialog');

    const event = click();
    fire(page.link, 'click', event);
    assert.equal(event.prevented, true);
    assert.equal(page.dialog.open, true);
    assert.equal(page.calls.fetches.length, 1);
    assert.equal(page.calls.fetches[0].url, 'https://shop.test/reviews/7/list');
    assert.equal(page.calls.fetches[0].options.headers.Accept, 'text/html');
    assert.equal(page.content.getAttribute('aria-busy'), 'true');

    answer({ ok: true, status: 200, text: () => Promise.resolve('<div data-commerce-reviews-list>page 1</div>') });
    await flush();
    assert.equal(page.content.innerHTML, '<div data-commerce-reviews-list>page 1</div>');
    assert.equal(page.content.getAttribute('aria-busy'), null);
    assert.equal(page.calls.events.at(-1).type, 'commerce:reviews');
    assert.equal(page.calls.events.at(-1).detail.page, 1);
    // Opening shows page 1 without taking focus from the close button (autofocus).
    assert.equal(page.list.focused, null);
});

test('a modified click or a click already handled keeps the link', () => {
    const page = reviewsPage({ respond: () => ok('') });
    for (const event of [click({ metaKey: true }), click({ ctrlKey: true }), click({ shiftKey: true }), click({ button: 1 }), click({ defaultPrevented: true })]) {
        fire(page.link, 'click', event);
        assert.equal(event.prevented, false);
    }
    assert.equal(page.dialog.open, false);
    assert.equal(page.calls.fetches.length, 0);
});

test('Next and Previous swap their page in place, at the top of the list with focus on it', async () => {
    const page = reviewsPage({ respond: (url) => ok(`<div>${url}</div>`) });
    fire(page.link, 'click', click());
    await flush();

    page.body.scrollTop = 900;
    const next = click(pageButton(2));
    fire(page.dialog, 'click', next);
    assert.equal(next.prevented, true);
    assert.equal(page.content.getAttribute('aria-busy'), 'true');
    assert.equal(page.calls.fetches.at(-1).url, 'https://shop.test/reviews/7/list?page=2');
    await flush();
    assert.equal(page.content.innerHTML, '<div>https://shop.test/reviews/7/list?page=2</div>');
    assert.equal(page.content.getAttribute('aria-busy'), null);
    assert.equal(page.body.scrollTop, 0);
    assert.equal(page.list.focused?.preventScroll, true);

    fire(page.dialog, 'click', click(pageButton(1)));
    assert.equal(page.calls.fetches.at(-1).url, 'https://shop.test/reviews/7/list');
    await flush();
    assert.equal(page.content.innerHTML, '<div>https://shop.test/reviews/7/list</div>');
});

test('a disabled button, or one clicked while a page loads, sends nothing', async () => {
    let answer;
    const page = reviewsPage({ respond: (url, n) => (n === 1 ? ok('<p>1</p>') : new Promise((resolve) => { answer = resolve; })) });
    fire(page.link, 'click', click());
    await flush();

    fire(page.dialog, 'click', click(pageButton(2, true)));
    assert.equal(page.calls.fetches.length, 1);
    fire(page.dialog, 'click', click(pageButton(2)));
    fire(page.dialog, 'click', click(pageButton(3)));
    assert.equal(page.calls.fetches.length, 2);
    answer({ ok: true, status: 200, text: () => Promise.resolve('<p>2</p>') });
    await flush();
    assert.equal(page.content.innerHTML, '<p>2</p>');
});

test('a failed request follows the link to that page', async () => {
    const broken = reviewsPage({ respond: () => Promise.reject(new TypeError('offline')) });
    fire(broken.link, 'click', click());
    await flush();
    assert.equal(broken.location.href, 'https://shop.test/reviews/7');

    const server = reviewsPage({ respond: (url, n) => (n === 1 ? ok('<p>1</p>') : Promise.resolve({ ok: false, status: 500, text: () => Promise.resolve('error') })) });
    fire(server.link, 'click', click());
    await flush();
    fire(server.dialog, 'click', click(pageButton(3)));
    await flush();
    assert.equal(server.location.href, 'https://shop.test/reviews/7?page=3');
    assert.equal(server.content.innerHTML, '<p>1</p>');
});

test('closing gives focus back to the link; opening again keeps page 1 without a new request', async () => {
    const page = reviewsPage({ respond: () => ok('<p>1</p>') });
    fire(page.link, 'click', click());
    await flush();
    page.dialog.close();
    assert.equal(page.link.focused?.preventScroll, true);

    fire(page.link, 'click', click());
    assert.equal(page.dialog.open, true);
    assert.equal(page.calls.fetches.length, 1);
});

test('reviews-dialog off in config or around the link: the link stays a link', () => {
    for (const options of [{ disabled: 'reviews-dialog' }, { disableAround: true }]) {
        const page = reviewsPage({ ...options, respond: () => ok('') });
        assert.equal(page.link.listeners.click, undefined);
        assert.equal(page.link.getAttribute('aria-haspopup'), null);
    }
});
