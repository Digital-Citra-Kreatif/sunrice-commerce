import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// Vouchers campaign: ?voucher= links leave a notice cookie that becomes a toast; the store vouchers list and
// the discount progress can be turned off on part of a page.
const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../../stubs/theme/commerce.css', import.meta.url), 'utf8');

function toastElement() {
    const classes = new Set(['commerce-toast']);
    return {
        classes,
        textContent: '',
        style: { setProperty() {}, removeProperty() {} },
        classList: { add: (...n) => n.forEach((c) => classes.add(c)), contains: (c) => classes.has(c), remove: (c) => classes.delete(c) },
        attributes: new Map(),
        setAttribute(name, value) { this.attributes.set(name, String(value)); },
        getBoundingClientRect: () => ({ height: 48 }),
        remove() { this.removed = true; },
        querySelector: () => null,
    };
}

function run({ cookie = '', disabled = '' } = {}) {
    const shown = [];
    const timers = [];
    const document = {
        cookie,
        addEventListener() {},
        querySelector: () => null,
        querySelectorAll: () => [],
        createElement: () => toastElement(),
        dispatchEvent: () => true,
        body: { appendChild: (el) => shown.push(el), closest: () => null },
        documentElement: { classList: { add() {} }, getAttribute: (name) => (name === 'data-commerce-disable' ? disabled : null) },
    };
    let written = null;
    Object.defineProperty(document, 'cookie', { get: () => cookie, set: (value) => { written = value; } });
    runInNewContext(theme, {
        document,
        window: {},
        fetch: async () => ({}),
        FormData: class {},
        CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
        AbortSignal,
        setTimeout: (fn, ms) => { timers.push(ms); },
        clearTimeout() {},
    });
    return { shown, timers, written: () => written };
}

const notice = (message, error = false) => 'other=1; commerce_notice=' + encodeURIComponent(JSON.stringify({ message, error }));

test('a voucher link notice shows as a toast for 7 seconds and its cookie is deleted', () => {
    const { shown, timers, written } = run({ cookie: notice('Code FURNI10 applied to your bag.') });
    assert.equal(shown.length, 1);
    assert.equal(shown[0].textContent, 'Code FURNI10 applied to your bag.');
    assert.equal(shown[0].attributes.get('role'), 'status');
    assert.ok(timers.includes(7000));
    assert.match(written(), /^commerce_notice=; Max-Age=0; path=\//);
});

test('a refused link code shows as an error toast', () => {
    const { shown } = run({ cookie: notice('Code NOPE from your link can’t be used.', true) });
    assert.ok(shown[0].classes.has('commerce-toast--error'));
    assert.equal(shown[0].attributes.get('role'), 'alert');
});

test('no cookie, a broken cookie or the pattern off show nothing', () => {
    assert.equal(run().shown.length, 0);
    assert.equal(run({ cookie: 'commerce_notice=%7Bnot-json' }).shown.length, 0);
    assert.equal(run({ cookie: notice('Hi'), disabled: 'voucher-links' }).shown.length, 0);
});

test('css: the store vouchers list and the discount progress hide where data-commerce-disable names them', () => {
    assert.match(css, /\[data-commerce-disable~="voucher-offers"\] \[data-commerce-voucher-offers\][^{]*\{ display: none/);
    assert.match(css, /\[data-commerce-disable~="discount-progress"\] \[data-commerce-discount-progress\][^{]*\{ display: none/);
});

test('css: store vouchers are calm tickets restyled by --commerce-voucher-* tokens (0.6.142)', () => {
    for (const token of ['bg', 'border', 'radius', 'value', 'muted', 'blocked', 'stub-width', 'notch', 'notch-bg', 'action-bg', 'action-fg', 'action-radius', 'disabled-bg', 'badge', 'badge-shipping']) {
        assert.match(css, new RegExp(`--commerce-voucher-${token}: `), token);
    }
    assert.match(css, /\.commerce-voucher--ticket \{ grid-template-columns: minmax\(0, 1fr\) var\(--commerce-voucher-stub-width\); \}/);
    assert.match(css, /\.commerce-voucher__stub \{[^}]*border-inline-start: 1px dashed var\(--commerce-voucher-border\)/);
    assert.match(css, /\.commerce-voucher__action \{[^}]*background: var\(--commerce-voucher-action-bg\); color: var\(--commerce-voucher-action-fg\)/);
    assert.match(css, /\.commerce-voucher__action:disabled \{[^}]*cursor: not-allowed/);
    // One headline colour for every type (no coloured left edge per type), calm: no gradients or shadows.
    assert.match(css, /\.commerce-voucher__offer \{[^}]*color: var\(--commerce-voucher-value\)/);
    assert.doesNotMatch(css, /\.commerce-voucher--free_shipping|border-left: 3px solid var\(--commerce-voucher\)/);
    const rules = css.match(/[^}]*\.commerce-voucher[^{]*\{[^}]*\}/g).join('\n');
    assert.doesNotMatch(rules, /gradient|box-shadow/);
});

test('a ticket\'s Use in the cart is a voucher form: sent in the background with its code and use=1, the summary swapped', async () => {
    const handlers = {};
    let posted = null;
    const summary = { attributes: new Map(), hasAttribute(n) { return this.attributes.has(n); }, setAttribute(n, v) { this.attributes.set(n, v); }, removeAttribute(n) { this.attributes.delete(n); } };
    const fields = { code: 'HEMAT10', use: '1' };
    const form = {
        action: '/cart/vouchers', method: 'post',
        closest: (selector) => (selector === '[data-commerce-voucher-form]' ? form : selector === '[data-commerce-summary]' ? summary : null),
        querySelector: (selector) => (selector === '[name=_method]' ? null : null),
        entries: fields,
    };
    const document = {
        addEventListener: (name, handler) => { (handlers[name] ??= []).push(handler); },
        querySelector: () => null,
        querySelectorAll: () => [],
        documentElement: { classList: { add() {} } },
    };
    runInNewContext(theme, {
        document, window: {},
        fetch: async (url, options) => { posted = { url, options }; return { status: 200, json: async () => ({ summary: '<div data-commerce-summary></div>', message: 'Code HEMAT10 applied.' }) }; },
        FormData: class { constructor(f) { this.fields = f.entries; } },
        CustomEvent: class {}, AbortSignal, setTimeout: (fn) => fn(), clearTimeout() {},
    });
    let prevented = false;
    (handlers.submit || []).forEach((handler) => handler({ target: form, defaultPrevented: prevented, preventDefault() { prevented = true; } }));
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(prevented, true);
    assert.equal(posted.url, '/cart/vouchers');
    assert.deepEqual(posted.options.body.fields, { code: 'HEMAT10', use: '1' });
    assert.equal(summary.outerHTML, '<div data-commerce-summary></div>');
});

test('a ticket\'s Use at checkout sends its own code: only Apply reads the typed field', () => {
    assert.match(theme, /code: button\.name === 'apply_voucher' \? \(form\.querySelector\('input\[name=voucher_code\]:not\(\[type=submit\]\)'\)\?\.value \?\? ''\) : null,/);
    assert.match(theme, /data\.set\(voucher\.name, voucher\.value\);/);
    assert.match(theme, /fetch\(voucher \? voucher\.formAction : form\.dataset\.refresh/);
    // Enter on a Use button submits that button, not Apply with the typed field.
    assert.match(theme, /event\.target\.name !== 'voucher_code' \|\| event\.target\.tagName !== 'INPUT'\) return;/);
});

test('swapped summaries set up their popups again (the store vouchers list)', () => {
    assert.match(theme, /var fresh = document\.querySelector\('\[data-commerce-summary\]'\);\n\s+if \(fresh\) initDialogs\(fresh\);/);
    assert.match(theme, /if \(freshSummary\) initDialogs\(freshSummary\);/);
    assert.match(theme, /initDialogs\(replacement\);/);
});

test('checkout refreshes swap the voucher block (codes applied automatically) unless a code is being typed', () => {
    const swap = theme.slice(theme.indexOf("replaceFragment('[data-commerce-summary]', json.summary);"));
    const block = swap.slice(0, swap.indexOf("replaceFragment('[data-commerce-points]'"));
    assert.match(block, /!voucher && typeof json\.vouchers_html === 'string'/);
    assert.match(block, /!voucherBlock\.contains\(document\.activeElement\)/);
    assert.match(block, /!\(voucherInput && voucherInput\.value\.trim\(\)\)/);
    // 0.6.93: the chip is one line again, without an "Applied automatically" note.
    assert.doesNotMatch(css, /commerce-voucher-chip__auto/);
});

test('product-page voucher details are a deferred part, fetched when a badge is touched or opened', () => {
    assert.match(theme, /pointerdown[\s\S]{0,120}data-commerce-voucher-open[\s\S]{0,40}loadDeferred\(\)/);
    assert.match(theme, /loadDeferred\(\)\?\.then\(/);
    assert.match(css, /\.commerce-voucher-chip__code \{[^}]*white-space: nowrap/);
});

test('without scripting the empty, deferred voucher details disclosure is hidden (0.6.90)', () => {
    assert.match(css, /@media \(scripting: none\) \{ \.commerce-vouchers__fallback:has\(\.commerce-deferred\) \{ display: none; \} \}/);
});


test('product-page vouchers are tickets without a stub, code or button (0.6.142)', () => {
    assert.match(css, /\.commerce-voucher:not\(\.commerce-voucher--ticket\)::before \{ left: /);
    assert.match(css, /\.commerce-voucher__summary \{[^}]*color: var\(--commerce-voucher-muted\)/);
    assert.match(css, /\.commerce-voucher-badge \{[^}]*border: 1px dashed/);
    assert.doesNotMatch(css, /commerce-voucher__(code|copy|how|conditions|terms)\b/);
});
