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

test('css: the cart list uses the product page voucher rows, its state on the right of the headline, no button styles (0.6.99)', () => {
    assert.match(css, /\.commerce-voucher:has\(> \.commerce-voucher__state\) \{ grid-template-columns: minmax\(0, 1fr\) auto;/);
    assert.match(css, /\.commerce-voucher__state \{ grid-column: 2; grid-row: 1;/);
    assert.match(css, /\.commerce-voucher:has\(> \.commerce-voucher__state\) > \.commerce-voucher__summary \{ grid-column: 1 \/ -1; \}/);
    assert.doesNotMatch(css, /\.commerce-voucher-offer__apply|\.commerce-voucher-suggestion/);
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


test('product-page vouchers are compact rows without a code or button (0.6.96)', () => {
    assert.doesNotMatch(theme, /data-commerce-voucher-use/);
    assert.match(css, /\.commerce-voucher \{[^}]*padding: 10px 12px;[^}]*border-left: 3px solid/);
    assert.match(css, /\.commerce-voucher__summary \{[^}]*color: var\(--commerce-muted\)/);
    assert.doesNotMatch(css, /commerce-voucher__(code|use|copy|how|conditions|terms)\b/);
});
