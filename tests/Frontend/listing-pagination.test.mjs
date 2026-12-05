import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// Listing pagination (docs/listing-pagination.md): the server renders the grid, the numbered links and the pager
// (partials.listing-pager); commerce.js fetches the next page's products (?page=N&fragment=products) and appends
// them: infinite scroll as the pager nears the screen (up to data-auto-pages pages, then the button), Load more on
// the button. The address follows with replaceState, filters kept; a page is asked for once; a failed request shows
// Try again; the last page stops; live filters abort a page on its way; Back/reload restores the earlier pages.
const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');

// ---- A small DOM: enough tree, attributes and selectors (tag, .class, [attr], [attr="v"], [attr~="v"], lists) ----
function matchesOne(el, selector) {
    const parts = selector.trim().match(/^([a-z]+)?((?:\.[\w-]+|\[[^\]]+\])*)$/i);
    if (!parts) return false;
    if (parts[1] && el.tagName !== parts[1].toUpperCase()) return false;
    for (const piece of (parts[2] || '').match(/\.[\w-]+|\[[^\]]+\]/g) || []) {
        if (piece[0] === '.') {
            if (!el.classes.has(piece.slice(1))) return false;
            continue;
        }
        const attr = piece.slice(1, -1).match(/^([\w-]+)(?:(~?=)"?([^"]*)"?)?$/);
        if (!el.attrs.has(attr[1])) return false;
        if (attr[2] === '=' && el.attrs.get(attr[1]) !== attr[3]) return false;
        if (attr[2] === '~=' && !el.attrs.get(attr[1]).split(/\s+/).includes(attr[3])) return false;
    }
    return true;
}
const matches = (el, selector) => selector.split(',').some((one) => matchesOne(el, one));

class El {
    constructor(tag = 'div', attrs = {}, children = []) {
        this.tagName = tag.toUpperCase();
        this.attrs = new Map(Object.entries(attrs).map(([k, v]) => [k, String(v)]));
        this.classes = new Set((attrs.class || '').split(/\s+/).filter(Boolean));
        this.children = [];
        this.parentElement = null;
        this.listeners = {};
        this.events = [];
        this.text = '';
        this.top = 0;
        this.classList = { add: (c) => this.classes.add(c), remove: (c) => this.classes.delete(c), contains: (c) => this.classes.has(c), toggle() {} };
        children.forEach((child) => this.append(child));
    }
    get hidden() { return this.attrs.has('hidden'); }
    set hidden(value) { if (value) this.attrs.set('hidden', ''); else this.attrs.delete('hidden'); }
    get textContent() { return this.text; }
    set textContent(value) { this.text = String(value); }
    get firstElementChild() { return this.children[0] || null; }
    get isConnected() { let node = this; while (node.parentElement) node = node.parentElement; return node.root === true; }
    getAttribute(name) { return this.attrs.has(name) ? this.attrs.get(name) : null; }
    setAttribute(name, value) { this.attrs.set(name, String(value)); }
    removeAttribute(name) { this.attrs.delete(name); }
    hasAttribute(name) { return this.attrs.has(name); }
    remove() { if (this.parentElement) { this.parentElement.children.splice(this.parentElement.children.indexOf(this), 1); this.parentElement = null; } }
    append(...nodes) { nodes.forEach((node) => { node.remove(); node.parentElement = this; this.children.push(node); }); }
    insertBefore(node, before) {
        node.remove();
        node.parentElement = this;
        const at = before ? this.children.indexOf(before) : -1;
        if (at < 0) this.children.push(node); else this.children.splice(at, 0, node);
    }
    all() { return this.children.flatMap((child) => [child, ...child.all()]); }
    querySelectorAll(selector) { return this.all().filter((el) => matches(el, selector)); }
    querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
    closest(selector) { for (let el = this; el; el = el.parentElement) if (matches(el, selector)) return el; return null; }
    addEventListener(type, handler) { (this.listeners[type] ||= []).push(handler); }
    dispatchEvent(event) { this.events.push(event); return true; }
    focus(options) { this.focused = options || {}; focused.current = this; }
    getBoundingClientRect() {
        const top = typeof this.top === 'function' ? this.top() : this.top;
        return { top, bottom: top + 100, left: 0, right: 0, height: 100, width: 100 };
    }
}
const focused = { current: null };
const fire = (el, type, event = {}) => (el.listeners[type] || []).forEach((handler) => handler(event));
const click = () => ({ button: 0, prevented: false, defaultPrevented: false, preventDefault() { this.prevented = true; } });
const flush = async () => { for (let i = 0; i < 6; i++) await new Promise((resolve) => setImmediate(resolve)); };

// A card: a photo link out of the tab order (as some themes have), then the title link.
const card = (n) => new El('article', { class: 'commerce-card' }, [new El('a', { href: `/products/p-${n}`, tabindex: '-1' }), new El('a', { href: `/products/p-${n}` })]);
const BASE = 'https://shop.test/products?sort=name';
const pageUrl = (n) => (n === 1 ? BASE : `${BASE}&page=${n}`);

/** Partials.products for page `page` of `last` (per 2): the grid, numbered links and the pager. */
function productsMarkup({ page = 1, last = 4, mode = 'infinite', auto = 3, ids } = {}) {
    const cards = (ids || [page * 2 - 1, page * 2]).map(card);
    const pager = new El('div', {
        class: 'commerce-pager', 'data-commerce-pager': mode, 'data-page': page, 'data-last-page': last, 'data-per-page': 2,
        'data-total': last * 2, 'data-url': pageUrl(page), 'data-next-url': page < last ? pageUrl(page + 1) : '',
        'data-previous-url': page > 1 ? pageUrl(page - 1) : '', 'data-auto-pages': auto,
        'data-label-progress': 'Showing :shown of 8 products', 'data-label-showing': 'Showing :range of 8 products',
        'data-label-loaded-one': 'Loaded :count more product.', 'data-label-loaded-many': 'Loaded :count more products.',
        'data-label-loaded-previous-one': 'Loaded :count earlier product.', 'data-label-loaded-previous-many': 'Loaded :count earlier products.',
    }, [
        new El('p', { 'data-commerce-pager-progress': '' }),
        ...(page < last ? [new El('a', { href: pageUrl(page + 1), 'data-commerce-pager-more': '' })] : []),
        new El('p', { 'data-commerce-pager-loading': '', hidden: '' }),
        new El('p', { 'data-commerce-pager-error': '', hidden: '' }, [new El('button', { 'data-commerce-pager-retry': '' })]),
        new El('span', { 'data-commerce-pager-status': '', 'aria-live': 'polite' }),
    ]);
    const previous = page > 1 ? [new El('div', { 'data-commerce-pager-previous': '' }, [new El('a', { href: pageUrl(page - 1), 'data-commerce-pager-previous-link': '' })])] : [];
    return new El('div', { class: 'commerce-products' }, [
        ...previous,
        new El('p', { class: 'commerce-products__count', 'data-commerce-products-count': '' }),
        new El('div', { class: 'commerce-grid', 'data-commerce-products-grid': '' }, cards),
        new El('nav', { class: 'commerce-pagination', 'data-commerce-pages': '' }),
        pager,
    ]);
}

/**
 * A listing page and the script. `respond(url, n)` answers the nth fetch (a Response-like promise);
 * by default page N answers its products. Returns what tests look at.
 */
function listingPage({ page = 1, last = 4, mode = 'infinite', auto = 3, respond, stored = null, navigation = 'navigate', disabled = '', pagerTop = 2000, pages = {} } = {}) {
    const calls = { fetches: [], replaced: [], scrolledTo: [], storage: {} };
    const root = new El('html');
    root.root = true;
    const body = new El('body', disabled ? { 'data-commerce-disable': disabled } : {});
    const results = new El('div', { 'data-commerce-listing-results': '' });
    const toolbarCount = new El('p', { class: 'commerce-products__count' });
    const products = productsMarkup({ page, last, mode, auto });
    results.append(toolbarCount, products);
    body.append(results);
    root.append(body);
    const pager = products.querySelector('[data-commerce-pager]');
    pager.top = pagerTop;
    const observers = [];
    const docListeners = {};
    if (stored) calls.storage['commerce-pager:/products?sort=name'] = JSON.stringify(stored);
    const location = new URL(pageUrl(page));
    const window = {
        location,
        innerHeight: 800,
        scrollY: 0,
        history: { state: { kept: true }, scrollRestoration: 'auto', replaceState(state, title, url) { calls.replaced.push({ state, url: String(url) }); } },
        sessionStorage: { getItem: (key) => calls.storage[key] ?? null, setItem: (key, value) => { calls.storage[key] = value; } },
        performance: { getEntriesByType: () => [{ type: navigation }] },
        requestAnimationFrame: (callback) => { callback(); return 0; },
        matchMedia: () => ({ matches: false, addEventListener() {} }),
        addEventListener() {},
        scrollBy() {},
        scrollTo(x, y) { calls.scrolledTo.push(y); },
    };
    const document = {
        currentScript: { getAttribute: () => null },
        documentElement: root,
        body,
        visibilityState: 'visible',
        querySelector: (selector) => root.querySelector(selector),
        querySelectorAll: (selector) => {
            try { return root.querySelectorAll(selector); } catch { return []; }
        },
        addEventListener: (type, handler) => { (docListeners[type] ||= []).push(handler); },
        createElement: (tag) => new El(tag),
        getElementById: () => null,
        fonts: { ready: Promise.resolve() },
    };
    const answer = respond || ((url) => {
        const n = Number(new URL(url).searchParams.get('page') || 1);
        return Promise.resolve({ ok: true, status: 200, text: () => Promise.resolve(`page:${n}`) });
    });
    runInNewContext(theme, {
        document,
        window,
        fetch: (url, options) => { calls.fetches.push({ url: String(url), options }); return answer(String(url), calls.fetches.length); },
        DOMParser: class {
            parseFromString(html) {
                const n = Number(String(html).replace('page:', ''));
                const doc = new El('body');
                doc.append(pages[n] ? pages[n]() : productsMarkup({ page: n, last, mode, auto }));
                return doc;
            }
        },
        IntersectionObserver: class {
            constructor(callback, options) { this.callback = callback; this.options = options; this.observed = []; this.disconnected = false; observers.push(this); }
            observe(el) { this.observed.push(el); }
            disconnect() { this.disconnected = true; }
        },
        ResizeObserver: class { observe() {} },
        MutationObserver: class { observe() {} },
        CustomEvent: class { constructor(type, init) { this.type = type; Object.assign(this, init); } },
        URL,
        URLSearchParams,
        FormData: class { forEach() {} },
        AbortController,
        AbortSignal,
        setTimeout: (callback) => { callback(); return 0; },
        clearTimeout() {},
        getComputedStyle: () => ({ display: 'block', visibility: 'visible' }),
        CSS: { escape: (s) => s },
    });
    const near = () => { pager.top = 900; observers[0]?.callback([{ isIntersecting: true }]); };
    const cards = () => products.querySelector('[data-commerce-products-grid]').children.map((el) => el.querySelector('a').getAttribute('href'));
    const events = (type) => products.events.filter((event) => event.type === type);
    return { calls, pager, products, toolbarCount, observers, near, cards, events, docListeners, results };
}

test('infinite scroll: watches the pager 600px ahead and appends the next page as it nears the screen', async () => {
    const page = listingPage();
    assert.equal(page.observers.length, 1);
    assert.equal(page.observers[0].options.rootMargin, '0px 0px 600px 0px');
    assert.equal(page.observers[0].observed[0], page.pager);
    assert.equal(page.pager.hasAttribute('data-commerce-pager-auto'), true); // the button waits
    assert.equal(page.calls.fetches.length, 0); // far from the screen: nothing yet

    page.near();
    assert.equal(page.calls.fetches.length, 1);
    assert.equal(page.calls.fetches[0].url, 'https://shop.test/products?sort=name&page=2&fragment=products');
    assert.equal(page.calls.fetches[0].options.headers.Accept, 'text/html');
    assert.equal(page.calls.fetches[0].options.headers['X-Requested-With'], 'XMLHttpRequest');
    assert.equal(page.products.querySelector('[data-commerce-pager-loading]').hidden, false);
    assert.equal(page.products.querySelector('[data-commerce-products-grid]').getAttribute('aria-busy'), 'true');

    page.pager.top = 3000; // the new cards pushed it away
    await flush();
    assert.deepEqual(page.cards(), ['/products/p-1', '/products/p-2', '/products/p-3', '/products/p-4']);
    assert.equal(page.products.querySelector('[data-commerce-pager-loading]').hidden, true);
    assert.equal(page.products.querySelector('[data-commerce-products-grid]').getAttribute('aria-busy'), 'false');
    // Address, counts and the announcement follow; filters and sort stay; history state kept.
    assert.deepEqual(page.calls.replaced.at(-1), { state: { kept: true }, url: 'https://shop.test/products?sort=name&page=2' });
    assert.equal(page.products.querySelector('[data-commerce-pager-progress]').textContent, 'Showing 4 of 8 products');
    assert.equal(page.toolbarCount.textContent, 'Showing 1–4 of 8 products');
    assert.equal(page.products.querySelector('[data-commerce-products-count]').textContent, 'Showing 1–4 of 8 products');
    assert.equal(page.products.querySelector('[data-commerce-pager-status]').textContent, 'Loaded 2 more products. Showing 4 of 8 products');
    // Events for analytics and card scripts.
    const loaded = page.events('commerce:listing-page-loaded');
    assert.equal(loaded.length, 1);
    assert.deepEqual({ ...loaded[0].detail }, { page: 2, count: 2, url: 'https://shop.test/products?sort=name&page=2', mode: 'infinite', direction: 'next', trigger: 'auto' });
    assert.equal(loaded[0].bubbles, true);
    const added = page.events('commerce:cards-added');
    assert.equal(added[0].detail.cards.length, 2);
    assert.equal(added[0].detail.cards[0].classes.has('commerce-card--appended'), true);
    // Infinite scroll moves no focus.
    assert.equal(focused.current, null);
});

test('infinite scroll stops by itself after data-auto-pages pages and shows the Load more button', async () => {
    const page = listingPage({ last: 6, auto: 2 });
    page.near();
    await flush(); // page 2; the pager is still near, so it goes on
    assert.equal(page.calls.fetches.length, 2);
    await flush(); // page 3: two automatic pages, enough
    assert.equal(page.calls.fetches.length, 2);
    assert.equal(page.cards().length, 6);
    assert.equal(page.pager.hasAttribute('data-commerce-pager-auto'), false);
    const more = page.products.querySelector('[data-commerce-pager-more]');
    assert.equal(more.hidden, false);
    assert.equal(more.getAttribute('href'), 'https://shop.test/products?sort=name&page=4');

    page.near(); // scrolling on doesn't load: the footer can be reached
    assert.equal(page.calls.fetches.length, 2);

    const event = click();
    fire(more, 'click', event);
    assert.equal(event.prevented, true);
    await flush();
    assert.equal(page.cards().length, 8);
    assert.equal(page.events('commerce:listing-page-loaded').at(-1).detail.trigger, 'button');
});

test('load more: the button fetches the next page, focus moves to the first new product, the last page ends it', async () => {
    const page = listingPage({ mode: 'load_more', last: 3 });
    assert.equal(page.observers.length, 0); // no scroll trigger
    assert.equal(page.pager.hasAttribute('data-commerce-pager-auto'), false);
    const more = page.products.querySelector('[data-commerce-pager-more]');

    fire(more, 'click', click());
    assert.equal(more.hidden, true); // the spinner takes its place while loading
    await flush();
    const grid = page.products.querySelector('[data-commerce-products-grid]');
    assert.equal(focused.current, grid.children[2].querySelectorAll('a')[1]); // not the link out of the tab order
    assert.equal(focused.current.focused.preventScroll, true);
    assert.equal(more.hidden, false);

    fire(more, 'click', click());
    await flush();
    assert.deepEqual(page.cards(), ['/products/p-1', '/products/p-2', '/products/p-3', '/products/p-4', '/products/p-5', '/products/p-6']);
    assert.equal(more.hidden, true);
    assert.equal(page.pager.hasAttribute('data-commerce-pager-done'), true);
    assert.equal(page.products.querySelector('[data-commerce-pager-progress]').textContent, 'Showing 6 of 8 products');

    fire(more, 'click', click()); // nothing past the last page
    await flush();
    assert.equal(page.calls.fetches.length, 2);
});

test('asks for a page once: a second click while it loads adds nothing twice, and repeated products are skipped', async () => {
    let release;
    const page = listingPage({
        mode: 'load_more',
        respond: () => new Promise((resolve) => { release = () => resolve({ ok: true, status: 200, text: () => Promise.resolve('page:2') }); }),
        // Page 2 repeats product 2 (the catalog changed between requests).
        pages: { 2: () => productsMarkup({ page: 2, ids: [2, 3, 4] }) },
    });
    const more = page.products.querySelector('[data-commerce-pager-more]');
    fire(more, 'click', click());
    fire(more, 'click', click());
    page.products.querySelector('[data-commerce-pager]').commercePager.load('next', 'button');
    assert.equal(page.calls.fetches.length, 1);
    release();
    await flush();
    assert.deepEqual(page.cards(), ['/products/p-1', '/products/p-2', '/products/p-3', '/products/p-4']);
    assert.equal(page.events('commerce:listing-page-loaded').length, 1);
    assert.equal(page.events('commerce:listing-page-loaded')[0].detail.count, 2);
});

test('a failed page shows Try again, which loads it; infinite scroll waits meanwhile', async () => {
    let fail = true;
    const page = listingPage({
        respond: (url) => (fail ? Promise.reject(new TypeError('offline')) : Promise.resolve({ ok: true, status: 200, text: () => Promise.resolve('page:' + new URL(url).searchParams.get('page')) })),
    });
    page.near();
    await flush();
    const error = page.products.querySelector('[data-commerce-pager-error]');
    assert.equal(error.hidden, false);
    assert.equal(page.products.querySelector('[data-commerce-pager-loading]').hidden, true);
    page.near(); // no retry loop on scroll
    assert.equal(page.calls.fetches.length, 1);

    fail = false;
    page.pager.top = 3000;
    fire(page.products.querySelector('[data-commerce-pager-retry]'), 'click', {});
    await flush();
    assert.equal(error.hidden, true);
    assert.equal(page.cards().length, 4);
    // A server error (a 404 past the last page, a 500) is a failure too, never an empty append.
    const broken = listingPage({ mode: 'load_more', respond: () => Promise.resolve({ ok: false, status: 404, text: () => Promise.resolve('') }) });
    fire(broken.products.querySelector('[data-commerce-pager-more]'), 'click', click());
    await flush();
    assert.equal(broken.cards().length, 2);
    assert.equal(broken.products.querySelector('[data-commerce-pager-error]').hidden, false);
});

test('after Try again, infinite scroll goes on by itself while the pager is still near the screen', async () => {
    let fail = true;
    const page = listingPage({
        last: 4,
        respond: (url) => (fail ? Promise.reject(new TypeError('offline')) : Promise.resolve({ ok: true, status: 200, text: () => Promise.resolve('page:' + new URL(url).searchParams.get('page')) })),
    });
    page.near();
    await flush();
    assert.equal(page.products.querySelector('[data-commerce-pager-error]').hidden, false);
    fail = false;
    fire(page.products.querySelector('[data-commerce-pager-retry]'), 'click', {}); // pager still at 900px: near
    await flush();
    await flush();
    // Page 2 by the button, then pages 3 and 4 by themselves: nothing left waiting behind a hidden button.
    assert.equal(page.cards().length, 8);
    assert.equal(page.pager.hasAttribute('data-commerce-pager-done'), true);
});

test('aborts a page on its way when the listing changes (filters, sort), and adds nothing afterwards', async () => {
    let signal;
    let release;
    const page = listingPage({
        mode: 'load_more',
        respond: (url) => new Promise((resolve) => { release = () => resolve({ ok: true, status: 200, text: () => Promise.resolve('page:2') }); }),
    });
    const more = page.products.querySelector('[data-commerce-pager-more]');
    fire(more, 'click', click());
    signal = page.calls.fetches[0].options.signal;
    page.pager.commercePager.abort(); // what live filters do before swapping the results
    assert.equal(signal.aborted, true);
    release();
    await flush();
    assert.equal(page.cards().length, 2);
    assert.equal(page.calls.replaced.length, 0);
});

test('a deeper page offers the earlier products above the grid, keeping the address at the deepest page', async () => {
    const page = listingPage({ page: 3, mode: 'load_more' });
    const previous = page.products.querySelector('[data-commerce-pager-previous]');
    assert.equal(previous.hidden, false);
    const event = click();
    fire(previous.querySelector('a'), 'click', event);
    assert.equal(event.prevented, true);
    assert.equal(page.calls.fetches[0].url, 'https://shop.test/products?sort=name&page=2&fragment=products');
    await flush();
    assert.deepEqual(page.cards(), ['/products/p-3', '/products/p-4', '/products/p-5', '/products/p-6']);
    assert.equal(previous.querySelector('a').getAttribute('href'), 'https://shop.test/products?sort=name');
    assert.equal(page.toolbarCount.textContent, 'Showing 3–6 of 8 products');
    assert.equal(page.products.querySelector('[data-commerce-pager-status]').textContent, 'Loaded 2 earlier products. Showing 4 of 8 products');
    assert.equal(page.calls.replaced.length, 0);

    fire(previous.querySelector('a'), 'click', click());
    await flush();
    assert.equal(page.cards().length, 6);
    assert.equal(previous.hidden, true);
});

test('Back or reload to a deeper page loads the earlier pages again and returns to the same product', async () => {
    const stored = { first: 1, last: 3, anchor: { index: 3, offset: 40 } };
    const page = listingPage({ page: 3, mode: 'infinite', stored, navigation: 'back_forward' });
    await flush();
    assert.deepEqual(page.calls.fetches.map((f) => f.url), [
        'https://shop.test/products?sort=name&page=2&fragment=products',
        'https://shop.test/products?sort=name&fragment=products', // page 1 is the listing's own address
    ]);
    assert.deepEqual(page.cards(), ['/products/p-1', '/products/p-2', '/products/p-3', '/products/p-4', '/products/p-5', '/products/p-6']);
    assert.equal(page.calls.scrolledTo.length, 1);
    // Restoring isn't news: no announcement, no events counted as the shopper's.
    assert.equal(page.products.querySelector('[data-commerce-pager-status]').textContent, '');

    // A plain visit (a shared link to ?page=3) doesn't: it offers "Show previous products".
    const fresh = listingPage({ page: 3, stored, navigation: 'navigate' });
    await flush();
    assert.equal(fresh.calls.fetches.length, 0);
    assert.equal(fresh.products.querySelector('[data-commerce-pager-previous]').hidden, false);
});

test('remembers how far the shopper got, per listing and filters', async () => {
    const page = listingPage({ mode: 'load_more' });
    fire(page.products.querySelector('[data-commerce-pager-more]'), 'click', click());
    await flush();
    const saved = JSON.parse(page.calls.storage['commerce-pager:/products?sort=name']);
    assert.equal(saved.first, 1);
    assert.equal(saved.last, 2);
});

test('data-commerce-disable="listing-pagination" leaves the numbered links', () => {
    const page = listingPage({ disabled: 'listing-pagination' });
    assert.equal(page.pager.hidden, true);
    assert.equal(page.observers.length, 0);
    assert.equal(page.pager.commercePager, undefined);
});

test('pagers in listings swapped in by live filters are set up from commerce:listing', () => {
    const page = listingPage({ mode: 'load_more' });
    const swapped = productsMarkup({ mode: 'load_more' });
    page.results.append(swapped);
    page.docListeners['commerce:listing'].forEach((handler) => handler({ target: page.results }));
    assert.equal(typeof swapped.querySelector('[data-commerce-pager]').commercePager.load, 'function');
});
