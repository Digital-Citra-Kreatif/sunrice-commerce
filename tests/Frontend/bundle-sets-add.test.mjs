import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// 0.6.75: "Buy it as a set and save" on a piece's page (product.bundles). The row is rendered for the variant on
// show; picking another fetches the sets' offers once (cart API sets/{product}) and the row follows it — choices,
// price, saving, finish line, button state — and Add set to cart posts through the cart API without leaving the
// page (mini cart + toast). "change finishes" submits the form normally (a GET of the set's page).
const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');

function element(extra = {}) {
    const listeners = {};
    return {
        attributes: new Map(),
        listeners,
        hidden: false,
        disabled: false,
        textContent: '',
        dataset: {},
        style: { setProperty() {}, removeProperty() {} },
        classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
        setAttribute(name, value) { this.attributes.set(name, String(value)); },
        getAttribute(name) { return this.attributes.has(name) ? this.attributes.get(name) : null; },
        removeAttribute(name) { this.attributes.delete(name); },
        hasAttribute(name) { return this.attributes.has(name); },
        addEventListener(name, handler) { (listeners[name] ??= []).push(handler); },
        dispatchEvent(event) { (listeners[event.type] || []).forEach((handler) => handler(event)); return true; },
        querySelector: () => null,
        querySelectorAll: () => [],
        closest: () => null,
        getBoundingClientRect: () => ({ top: 0, bottom: 0, height: 0 }),
        appendChild() {},
        append() {},
        after() {},
        remove() {},
        ...extra,
    };
}

// Natural (11) and Smoked (12) chairs; the smoked set is short, so the page falls back and says so (13: sold out).
const offers = {
    11: [[21, 11], 'Rp18.128.000', 'Save Rp2.472.000', 'In Natural Teak', 1],
    12: [[22, 12], 'Rp19.448.000', 'Save Rp2.652.000', 'In Smoked Teak', 1],
    13: [[21, 11], 'Rp18.128.000', '', 'Sold out', 0],
};

function page() {
    const fields = [element({ name: 'bundle[0]', value: '21' }), element({ name: 'bundle[1]', value: '11' })];
    const finish = element({ textContent: 'In Natural Teak' });
    const change = element();
    change.setAttribute('data-commerce-set-change', '');
    const button = element({ type: 'submit' });
    const price = element({ textContent: 'Rp18.128.000' });
    const save = element({ textContent: 'Save Rp2.472.000' });
    const row = element({ querySelector: (q) => ({ '[data-commerce-set-price]': price, '[data-commerce-set-save]': save })[q] ?? null });
    const form = element({
        dataset: { commerceSet: '40', variant: '30' },
        querySelector: (q) => ({ '[data-commerce-set-finish]': finish, 'button:not([data-commerce-set-change])': button })[q] ?? null,
        querySelectorAll: (q) => (q === 'input[name^="bundle["]' ? fields : []),
        closest: (q) => (q === 'li' ? row : q === 'form[data-commerce-set]' ? form : null),
    });
    const section = element({
        dataset: { commerceSets: '7', commerceSetsApi: '/commerce/api/cart/items', commerceSetsOffers: '/commerce/api/sets/7', piece: '11' },
        querySelectorAll: (q) => (q === 'form[data-commerce-set]' ? [form] : []),
    });
    const buy = element();
    buy.setAttribute('data-commerce-product', '7');
    const counts = [element()];
    const posts = [];
    const gets = [];
    const appended = [];
    const document = element({
        querySelectorAll: (s) => (s === '[data-commerce-sets]' ? [section] : s === '[data-commerce-cart-count]' ? counts : []),
        createElement: () => element(),
        documentElement: { classList: { add() {} }, style: { setProperty() {} }, getAttribute: () => null },
        body: element({ appendChild: (el) => appended.push(el) }),
    });
    class FormData {
        constructor(f) { this.entries = f === form ? fields.map((x) => [x.name, x.value]) : []; }
        append(name, value) { this.entries.push([name, value]); }
    }
    let answer = { status: 200, json: { message: 'Surya Dining Set added to your cart.', cart: { count: 3 } } };
    const fetch = (url, options) => {
        if (!options?.method) {
            gets.push(url);
            return Promise.resolve({ ok: true, json: () => Promise.resolve({ sets: { 40: offers } }) });
        }
        posts.push({ url, body: Object.fromEntries(options.body.entries) });
        return Promise.resolve({ ok: answer.status < 400, status: answer.status, headers: { get: () => 'application/json' }, json: () => Promise.resolve(answer.json) });
    };
    runInNewContext(theme, {
        document,
        window: {},
        fetch,
        CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
        Event: class { constructor(type) { this.type = type; } },
        FormData,
        AbortSignal,
        Promise,
        setTimeout: () => 0,
        clearTimeout() {},
    });
    const variant = (id, target = buy) => document.dispatchEvent({ type: 'commerce:variant', detail: { id }, target: { closest: () => target } });
    const settle = () => new Promise((resolve) => setImmediate(() => setImmediate(resolve)));
    const submit = (submitter = button) => new Promise((resolve) => {
        let prevented = false;
        section.dispatchEvent({ type: 'submit', target: form, submitter, preventDefault() { prevented = true; } });
        setImmediate(() => setImmediate(() => resolve(prevented)));
    });
    return { fields, finish, change, button, price, save, counts, posts, gets, appended, variant, submit, settle, setAnswer: (a) => { answer = a; } };
}

test('the variant on show needs nothing; choosing Smoked Teak fetches the offers once and moves the row to the smoked set', async () => {
    const p = page();
    p.variant(11);
    await p.settle();
    assert.equal(p.gets.length, 0, 'the row was rendered for this variant');
    p.variant(12);
    await p.settle();
    assert.deepEqual(p.gets, ['/commerce/api/sets/7']);
    assert.deepEqual(p.fields.map((f) => f.value), ['22', '12']);
    assert.equal(p.price.textContent, 'Rp19.448.000');
    assert.equal(p.save.textContent, 'Save Rp2.652.000');
    assert.equal(p.finish.textContent, 'In Smoked Teak');
    assert.equal(p.button.disabled, false);
    p.variant(11);
    await p.settle();
    assert.equal(p.gets.length, 1, 'fetched once');
    assert.equal(p.finish.textContent, 'In Natural Teak');
});

test('a variant whose set can\'t be sold turns the button off with the reason; another brings it back', async () => {
    const p = page();
    p.variant(13);
    await p.settle();
    assert.equal(p.button.disabled, true);
    assert.equal(p.finish.textContent, 'Sold out');
    p.variant(12);
    await p.settle();
    assert.equal(p.button.disabled, false);
    assert.equal(p.finish.textContent, 'In Smoked Teak');
});

test('another product\'s variant (a set\'s own picker) leaves the rows alone', async () => {
    const p = page();
    p.variant(12, { getAttribute: () => '99' });
    await p.settle();
    assert.equal(p.gets.length, 0);
    assert.equal(p.finish.textContent, 'In Natural Teak');
});

test('Add set to cart posts the set with the chosen pieces to the cart API, then updates the mini cart and toasts', async () => {
    const p = page();
    p.variant(12);
    await p.settle();
    const prevented = await p.submit();
    assert.equal(prevented, true, 'the button never navigates');
    assert.equal(p.posts.length, 1);
    assert.equal(p.posts[0].url, '/commerce/api/cart/items');
    assert.deepEqual(p.posts[0].body, { 'bundle[0]': '22', 'bundle[1]': '12', variant: '30', quantity: '1' });
    assert.equal(p.counts[0].textContent, 3);
    assert.equal(p.appended.at(-1)?.textContent, 'Surya Dining Set added to your cart.');
    assert.equal(p.button.hasAttribute('aria-disabled'), false);
});

test('"change finishes" opens the set\'s page (the form\'s own GET), posting nothing', async () => {
    const p = page();
    const prevented = await p.submit(p.change);
    assert.equal(prevented, false);
    assert.equal(p.posts.length, 0);
});

test('a disabled set button posts nothing', async () => {
    const p = page();
    p.variant(13);
    await p.settle();
    await p.submit();
    assert.equal(p.posts.length, 0);
});

// 0.6.95: Add set to cart is the main Add to cart button (.commerce-add__button) — same fill, size, disabled and busy
// look — on its own line 16px under the finish line, with room before whatever follows the block.
test('Add set to cart shares the main button style and has room around it', () => {
    const css = readFileSync(new URL('../../stubs/theme/commerce.css', import.meta.url), 'utf8');
    const view = readFileSync(new URL('../../resources/views/storefront/product/bundles.blade.php', import.meta.url), 'utf8');
    assert.match(view, /<button class="commerce-add__button commerce-bundle-sets__add"/);
    assert.doesNotMatch(view, /commerce-button--secondary commerce-bundle-sets__add/);
    assert.match(css, /\.commerce-buy-bar \.commerce-add__button, \.commerce-bundle-sets__buy > \.commerce-add__button \{ min-height: 46px; width: 100%;/);
    assert.match(css, /\.commerce-bundle-sets__add\[aria-disabled="true"\] \{ opacity: \.4;/);
    assert.match(css, /\.commerce-bundle-sets__buy \{ display: grid; gap: 16px;/);
    assert.match(css, /\.commerce-bundle-sets \{ margin: 20px 0 28px; \}/);
    assert.doesNotMatch(css, /\.commerce-bundle-sets__add \{/);
    // The product scripts look up the main button by class; a theme that puts the sets inside the product root must
    // not have its set button disabled/enabled by the piece's variant changes.
    const lookups = theme.match(/root\.querySelector\('button\.commerce-add__button[^']*'\)/g);
    assert.ok(lookups.length >= 3);
    lookups.forEach((lookup) => assert.match(lookup, /:not\(\.commerce-bundle-sets__add\)/));
});
