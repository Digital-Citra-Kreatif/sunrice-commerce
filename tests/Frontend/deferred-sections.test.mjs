import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// Deferred sections (deferred-sections, <x-commerce::deferred>): empty placeholders are swapped for their part of
// the page's ?deferred=1 answer once one comes near the screen (one request for all), the part's dialogs are set
// up and commerce:deferred fires; a failed request leaves the placeholders to try again; no placeholders, no work.
const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');

function element(props = {}) {
    const listeners = {};
    return {
        hidden: false, dataset: {}, attributes: new Map(), listeners, children: [],
        style: { setProperty() {}, getPropertyValue: () => '' },
        classList: { add() {}, remove() {}, contains: () => false, toggle() {} },
        setAttribute(name, value) { this.attributes.set(name, String(value)); },
        getAttribute(name) { return this.attributes.get(name) ?? null; },
        removeAttribute(name) { this.attributes.delete(name); },
        hasAttribute(name) { return this.attributes.has(name); },
        addEventListener(event, handler) { (listeners[event] ||= []).push(handler); },
        dispatchEvent() { return true; }, appendChild() {}, append() {}, remove() { this.removed = true; },
        matches: () => false, querySelector: () => null, querySelectorAll: () => [], closest: () => null, contains: () => false,
        focus() {}, getBoundingClientRect: () => ({ top: 0, bottom: 0, left: 0, right: 0, height: 0 }),
        ...props,
    };
}
const flush = () => new Promise((resolve) => setImmediate(resolve));

function page({ holders = [], respond, hash = '' } = {}) {
    const calls = { fetches: [], events: [], placed: [], observers: [] };
    const document = {
        currentScript: { getAttribute: () => null },
        documentElement: element(), body: element(),
        addEventListener() {},
        dispatchEvent: (event) => { calls.events.push(event); return true; },
        getElementById: () => null,
        querySelector: () => null,
        querySelectorAll: (selector) => (selector === '[data-commerce-deferred]' ? holders : []),
        createElement: () => element(),
        createRange: () => ({
            selectNode(node) { this.node = node; },
            createContextualFragment(html) { const node = element({ html }); return { html, children: [node] }; },
        }),
    };
    holders.forEach((holder) => { holder.replaceWith = (fragment) => { calls.placed.push([holder.dataset.commerceDeferred, fragment.html]); }; });
    runInNewContext(theme, {
        document,
        window: element({ location: { href: 'https://shop.test/products/mug', hash }, matchMedia: () => ({ matches: false }), requestAnimationFrame: () => 0, innerHeight: 800 }),
        fetch: (url, options) => { calls.fetches.push({ url, options }); return respond(url); },
        IntersectionObserver: class { constructor(callback, options) { this.callback = callback; this.options = options; calls.observers.push(this); } observe() {} disconnect() { this.off = true; } },
        ResizeObserver: class { observe() {} },
        MutationObserver: class { observe() {} },
        CustomEvent: class { constructor(type, init) { this.type = type; Object.assign(this, init); } },
        URL, URLSearchParams, FormData: class { forEach() {} }, AbortSignal,
        setTimeout: (callback) => { callback(); return 0; }, clearTimeout() {},
        getComputedStyle: () => ({ display: 'block', visibility: 'visible' }),
    });
    return calls;
}

function holder(name, id = null) {
    const el = element({ id });
    el.dataset.commerceDeferred = name;
    el.dataset.commerceDeferredUrl = 'https://shop.test/products/mug?deferred=1';
    return el;
}
const answer = '<!--commerce:deferred:reviews--><section id="reviews">R</section><!--/commerce:deferred-->\n<!--commerce:deferred:recommendations--><section>P</section><!--/commerce:deferred-->';
const ok = (html) => Promise.resolve({ ok: true, status: 200, text: () => Promise.resolve(html) });

test('nothing is fetched until a placeholder comes near, then one request fills them all', async () => {
    const calls = page({ holders: [holder('reviews', 'reviews'), holder('recommendations')], respond: () => ok(answer) });
    assert.equal(calls.fetches.length, 0);
    const [observer] = calls.observers;
    assert.equal(observer.options.rootMargin, '1000px 0px');

    observer.callback([{ isIntersecting: true }]);
    observer.callback([{ isIntersecting: true }]);
    await flush(); await flush();
    assert.equal(calls.fetches.length, 1);
    assert.equal(calls.fetches[0].url, 'https://shop.test/products/mug?deferred=1');
    assert.deepEqual(calls.placed, [['reviews', '<section id="reviews">R</section>'], ['recommendations', '<section>P</section>']]);
    assert.deepEqual(calls.events.filter((e) => e.type === 'commerce:deferred').map((e) => e.detail.name), ['reviews', 'recommendations']);
});

test('a #hash naming a placeholder loads at once; a part missing from the answer removes its placeholder', async () => {
    const lonely = holder('questions');
    const calls = page({ holders: [holder('reviews', 'reviews'), lonely], hash: '#reviews', respond: () => ok(answer) });
    await flush(); await flush();
    assert.equal(calls.fetches.length, 1);
    assert.equal(lonely.removed, true);
});

test('a failed request leaves the placeholders to try again', async () => {
    let n = 0;
    const calls = page({ holders: [holder('reviews')], respond: () => (++n === 1 ? Promise.resolve({ ok: false, status: 500 }) : ok(answer)) });
    calls.observers[0].callback([{ isIntersecting: true }]);
    await flush(); await flush();
    assert.equal(calls.placed.length, 0);
    calls.observers[0].callback([{ isIntersecting: true }]);
    await flush(); await flush();
    assert.equal(calls.fetches.length, 2);
    assert.equal(calls.placed.length, 1);
});

test('a page without placeholders does no work', () => {
    const calls = page({ holders: [], respond: () => ok(answer) });
    assert.equal(calls.observers.filter((o) => o.options?.rootMargin === '1000px 0px').length, 0);
    assert.equal(calls.fetches.length, 0);
});
