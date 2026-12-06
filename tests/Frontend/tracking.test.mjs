import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');

// commerce.js on a page: data-commerce-track (or none), a product page's buy form, the commerce_track cookie.
function page({ track = '/commerce/api/track', variant = null, cookie = '', search = '', answers = {} } = {}) {
    const fetched = [];
    const dispatched = [];
    const timers = [];
    const buy = variant === null ? null : {
        getAttribute: () => '3',
        querySelector: (selector) => selector === '[data-commerce-variant]' ? { value: variant } : null,
    };
    const document = {
        currentScript: { getAttribute: (name) => name === 'data-commerce-track' ? track : null },
        readyState: 'complete',
        cookie,
        addEventListener() {},
        querySelector: (selector) => selector === '[data-commerce-product]' ? buy : null,
        querySelectorAll: () => [],
        dispatchEvent: (event) => { dispatched.push(event); return true; },
        documentElement: { classList: { add() {} }, getAttribute: () => null },
        body: { appendChild() {} },
        createElement: () => ({ setAttribute() {}, classList: { add() {} }, append() {}, addEventListener() {} }),
    };
    const window = { addEventListener() {} };
    const context = {
        document,
        window,
        location: { search, href: 'https://shop.test/products/mug', origin: 'https://shop.test', pathname: '/products/mug' },
        fetch: async (url) => {
            fetched.push(url);
            const key = Object.keys(answers).find((prefix) => url.startsWith(prefix));
            return Response.json(key ? answers[key] : {});
        },
        URL,
        URLSearchParams,
        Response,
        FormData: class {},
        CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
        AbortSignal,
        setTimeout: (fn) => { timers.push(fn); },
        clearTimeout() {},
    };
    runInNewContext(theme, context);
    timers.splice(0).forEach((fn) => { try { fn(); } catch { /* other patterns' timers need a fuller page */ } });

    return { window, document, fetched, dispatched };
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 10));

test('does nothing without data-commerce-track (tracking off)', async () => {
    const shop = page({ track: null, variant: '7', cookie: 'commerce_track=1', search: '?q=lamp' });
    await settle();

    assert.equal(shop.window.dataLayer, undefined);
    assert.deepEqual(shop.fetched, []);
    assert.equal(shop.dispatched.filter((event) => event.type === 'commerce:track').length, 0);
});

test('pushes view_item for the product page with the item the API answers', async () => {
    const item = { item_id: 'V7', item_name: 'Mug', price: 50000, quantity: 1 };
    const shop = page({ variant: '7', answers: { '/commerce/api/track/items?v=7': { currency: 'IDR', items: { v7: item } } } });
    await settle();

    const layer = shop.window.dataLayer;
    assert.deepEqual(JSON.parse(JSON.stringify(layer[0])), { ecommerce: null });
    assert.equal(layer[1].event, 'view_item');
    assert.deepEqual(JSON.parse(JSON.stringify(layer[1].ecommerce)), { currency: 'IDR', value: 50000, items: [item] });
    assert.match(layer[1].event_id, /^view_item\./);
    assert.equal(shop.dispatched.find((event) => event.type === 'commerce:track').detail, layer[1]);
});

test('fetches the events the server kept behind the cookie, once, and pushes them', async () => {
    const purchase = { event: 'purchase', event_id: 'purchase.ORD-1', ecommerce: { transaction_id: 'ORD-1', currency: 'IDR', value: 100000, items: [] } };
    const shop = page({ cookie: 'commerce_track=1', answers: { '/commerce/api/track/events': { track: [purchase] } } });
    await settle();

    assert.deepEqual(shop.fetched, ['/commerce/api/track/events']);
    assert.equal(shop.window.dataLayer.filter((entry) => entry.event === 'purchase').length, 1);
    assert.match(shop.document.cookie, /commerce_track=;/);
});

test('pushes search for a results page', async () => {
    const shop = page({ search: '?q=kursi+jati' });
    await settle();

    assert.equal(shop.window.dataLayer[0].event, 'search');
    assert.equal(shop.window.dataLayer[0].search_term, 'kursi jati');
});
