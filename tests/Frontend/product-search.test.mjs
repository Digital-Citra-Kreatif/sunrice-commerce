import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
const settle = () => new Promise((resolve) => setImmediate(resolve));

test('waits 350ms and shows only the current count, the first products, a suggestion and a link', async () => {
    const inputEvents = new Map();
    const formEvents = new Map();
    const input = { value: '', addEventListener: (type, handler) => inputEvents.set(type, handler) };
    const panel = { hidden: true };
    const count = {};
    const link = { hidden: true };
    const products = { hidden: true, innerHTML: '' };
    const suggestion = { hidden: true };
    const status = { textContent: '' };
    const fields = new Map([
        ['[name="q"]', input],
        ['[data-commerce-search-result]', panel],
        ['[data-commerce-search-count]', count],
        ['[data-commerce-search-link]', link],
        ['[data-commerce-search-products]', products],
        ['[data-commerce-search-suggestion]', suggestion],
        ['[data-commerce-search-status]', status],
    ]);
    const searches = [];
    const form = {
        action: 'https://store.test/en/products',
        dataset: { commerceProductSearch: '/en/commerce/api/product-search/count' },
        querySelector: (selector) => fields.get(selector),
        addEventListener: (type, handler) => formEvents.set(type, handler),
        dispatchEvent: (event) => searches.push(event),
    };
    const requests = [];
    const timers = new Map();
    let timerId = 0;
    runInNewContext(theme, {
        document: {
            querySelector: () => null,
            querySelectorAll: (selector) => selector === '[data-commerce-product-search]' ? [form] : [],
            addEventListener() {},
            documentElement: { classList: { add() {} } },
        },
        window: { addEventListener() {} },
        URL,
        AbortController,
        CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init.detail; } },
        setTimeout(callback, delay) { timers.set(++timerId, { callback, delay }); return timerId; },
        clearTimeout(id) { timers.delete(id); },
        fetch(url, { signal }) {
            return new Promise((resolve) => requests.push({ url, signal, respond: (data) => resolve({ ok: true, json: async () => data }) }));
        },
    });

    const type = (query) => { input.value = query; inputEvents.get('input')({}); };
    const runTimer = () => {
        assert.equal(timers.size, 1);
        const [{ callback, delay }] = timers.values();
        assert.equal(delay, 350);
        timers.clear();
        callback();
    };

    // 0.6.23: nothing below 3 characters (the default minimum).
    type('m');
    type('mu');
    assert.equal(timers.size, 0);
    type('mug');
    assert.equal(requests.length, 0);
    runTimer();
    assert.equal(requests[0].url.searchParams.get('q'), 'mug');

    type('mug & cup');
    assert.equal(requests[0].signal.aborted, true);
    runTimer();
    requests[1].respond({ count: 2, message: '2 products found', html: '<ul class="commerce-search__products"></ul>', suggestion: null });
    await settle();
    assert.equal(count.textContent, '2 products found');
    assert.equal(products.hidden, false);
    assert.equal(products.innerHTML, '<ul class="commerce-search__products"></ul>');
    assert.equal(suggestion.hidden, true);
    assert.equal(status.textContent, '2 products found');
    assert.deepEqual([searches[0].type, searches[0].detail.query, searches[0].detail.count], ['commerce:search', 'mug & cup', 2]);
    assert.equal(panel.hidden, false);
    assert.equal(link.hidden, false);
    assert.equal(new URL(link.href).searchParams.get('q'), 'mug & cup');
    assert.equal(new URL(link.href).pathname, '/en/products');

    requests[0].respond({ count: 0, message: 'Outdated result' });
    await settle();
    assert.equal(count.textContent, '2 products found');

    type('missing');
    runTimer();
    requests[2].respond({ count: 0, message: 'No products found', html: '', suggestion: 'mug', suggestion_message: 'Did you mean “mug”?' });
    await settle();
    assert.equal(count.textContent, 'No products found');
    assert.equal(link.hidden, true);
    assert.equal(products.hidden, true);
    assert.equal(products.innerHTML, '');
    assert.equal(suggestion.hidden, false);
    assert.equal(suggestion.textContent, 'Did you mean “mug”?');
    assert.equal(new URL(suggestion.href).searchParams.get('q'), 'mug');
    assert.equal(status.textContent, 'No products found. Did you mean “mug”?');
    formEvents.get('keydown')({ key: 'Escape' });
    assert.equal(panel.hidden, true);
    assert.equal(status.textContent, '');
    type('  ');
    assert.equal(timers.size, 0);
});

/** The live search on a form with these data attributes and a script tag minimum; returns type() and what was fetched. */
function liveSearch({ dataset = {}, scriptMin = null } = {}) {
    const inputEvents = new Map();
    const input = { value: '', addEventListener: (type, handler) => inputEvents.set(type, handler) };
    const panel = { hidden: false };
    const fields = new Map([
        ['[name="q"]', input],
        ['[data-commerce-search-result]', panel],
        ['[data-commerce-search-count]', {}],
        ['[data-commerce-search-link]', { hidden: true }],
    ]);
    const form = {
        action: 'https://store.test/products',
        dataset: { commerceProductSearch: '/commerce/api/product-search/count', ...dataset },
        querySelector: (selector) => fields.get(selector),
        addEventListener() {},
        dispatchEvent() {},
    };
    const timers = [];
    const requests = [];
    runInNewContext(theme, {
        document: {
            currentScript: { getAttribute: (name) => (name === 'data-commerce-search-min' ? scriptMin : null) },
            querySelector: () => null,
            querySelectorAll: (selector) => selector === '[data-commerce-product-search]' ? [form] : [],
            addEventListener() {},
            documentElement: { classList: { add() {} } },
        },
        window: { addEventListener() {} },
        URL,
        AbortController,
        CustomEvent: class {},
        setTimeout(callback) { timers.push(callback); return timers.length; },
        clearTimeout() {},
        fetch(url) { requests.push(url); return new Promise(() => {}); },
    });

    return {
        panel,
        requests,
        type(query) {
            timers.length = 0;
            input.value = query;
            inputEvents.get('input')({});
            timers.forEach((callback) => callback());
            return requests.length;
        },
    };
}

test('starts live search only at the minimum length: 3 trimmed characters by default, SKUs too', () => {
    const search = liveSearch();
    assert.equal(search.type('ta'), 0);
    assert.equal(search.type('  ta  '), 0);
    assert.equal(search.type('12'), 0);
    // Characters, not bytes or UTF-16 units: two emoji or two Indonesian letters are still two.
    assert.equal(search.type('😀😀'), 0);
    assert.equal(search.type('tab'), 1);
    assert.equal(search.requests[0].searchParams.get('q'), 'tab');
    assert.equal(search.type('123'), 2);
    // Going back below the minimum closes the list and fetches nothing.
    search.panel.hidden = false;
    assert.equal(search.type('ta'), 2);
    assert.equal(search.panel.hidden, true);
});

test('takes the minimum from the script tag (config), and a form\'s own data-commerce-search-min over it', () => {
    const fromConfig = liveSearch({ scriptMin: '1' });
    assert.equal(fromConfig.type('a'), 1);

    const fromForm = liveSearch({ scriptMin: '1', dataset: { commerceSearchMin: '5' } });
    assert.equal(fromForm.type('meja'), 0);
    assert.equal(fromForm.type('kursi'), 1);

    const invalid = liveSearch({ scriptMin: '0', dataset: { commerceSearchMin: 'x' } });
    assert.equal(invalid.type('ab'), 0);
    assert.equal(invalid.type('abc'), 1);
});
