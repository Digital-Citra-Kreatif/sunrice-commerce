import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// 0.6.5: every bottom toast (errors included) clears the bottom bars. 0.6.105: one toast at a time, in <body>, at one spot.
const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../../stubs/theme/commerce.css', import.meta.url), 'utf8');

function toastElement() {
    const classes = new Set(['commerce-toast']);
    const style = new Map();
    return {
        classes,
        style: { get: (name) => style.get(name), setProperty: (name, value) => style.set(name, value), removeProperty: (name) => style.delete(name) },
        classList: { add: (...n) => n.forEach((c) => classes.add(c)), contains: (c) => classes.has(c), remove: (c) => classes.delete(c) },
        attributes: new Map(),
        setAttribute(name, value) { this.attributes.set(name, String(value)); },
        getBoundingClientRect: () => ({ height: 48 }),
        remove() { this.removed = true; },
        querySelector: () => null,
    };
}

test('one toast at a time: a new toast replaces the one showing, both placed in <body>', async () => {
    const shown = [];
    const appended = [];
    const timers = [];
    const handlers = {};
    const form = { dataset: { commerceCartApi: '/api/cart/items' }, querySelector: () => null, dispatchEvent: () => true };
    form.closest = (selector) => (selector === '[data-commerce-add]' ? form : null);
    runInNewContext(theme, {
        document: {
            addEventListener: (name, handler) => { (handlers[name] ??= []).push(handler); },
            querySelector: (selector) => (selector === 'meta[name="csrf-token"]' ? { content: 't' } : null),
            querySelectorAll: () => [],
            createElement: () => { const el = toastElement(); shown.push(el); return el; },
            dispatchEvent: () => true,
            body: { appendChild(node) { appended.push(node); } },
            documentElement: { classList: { add() {} } },
        },
        window: {},
        fetch: async () => ({ ok: false, status: 422, json: async () => ({ message: 'Only 6 of Kala Lounge Chair (Ivory Bouclé) left.', reason: 'out_of_stock' }) }),
        FormData: class {},
        CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
        AbortSignal,
        setTimeout: (fn) => { timers.push(fn); },
        clearTimeout() {},
    });
    const submit = () => (handlers.submit || []).forEach((h) => h({ target: form, submitter: null, preventDefault() {} }));
    const settle = () => new Promise((resolve) => setImmediate(resolve));
    submit(); await settle(); await settle();
    submit(); await settle(); await settle();
    const toasts = shown.filter((el) => el.classes.has('commerce-toast--error'));
    assert.equal(toasts.length, 2);
    assert.deepEqual(appended, toasts, 'straight into <body>');
    assert.equal(toasts[0].removed, true, 'the older one is gone as the newer one shows');
    assert.equal(toasts[1].removed, undefined);
    assert.equal(toasts[1].style.get('--commerce-toast-stack'), undefined, 'nothing to stack');
    // The newer one goes after its 4 seconds.
    timers.filter(Boolean).forEach((fn) => fn());
    assert.ok(toasts.every((el) => el.removed));
});

test('css: an error toast (and every other bottom toast) takes the bottom bars’ offset', () => {
    const base = css.match(/\n\.commerce-toast \{[^}]*\}/)?.[0] ?? '';
    assert.match(base, /bottom: calc\(16px \+ max\(var\(--commerce-sticky-space, 0px\), var\(--commerce-toast-bottom-offset, 0px\), env\(safe-area-inset-bottom, 0px\)\) \+ var\(--commerce-toast-stack, 0px\)\);/);
    // No later rule puts .commerce-toast--error (or any bottom toast) back at the plain bottom.
    assert.doesNotMatch(css, /\.commerce-toast--error[^{]*\{[^}]*bottom:/);
    assert.doesNotMatch(css, /\.commerce-toast:not\([^)]*\)[^{]*\{ bottom:/);
    assert.doesNotMatch(css, /\.commerce-toast \{[^}]*bottom: 16px;/);
});

test('css: no rule moves a toast to the top edge on its own (0.6.105: one spot per store)', () => {
    assert.doesNotMatch(css, /commerce-toast--clear-top/);
    assert.doesNotMatch(theme, /commerce-toast--clear-top/);
    // The status toast takes the add toast's classes, so it sits at the same spot.
    assert.match(theme, /el\.classList\.add\('commerce-toast--cart-success', 'commerce-toast--status'\)/);
    // Never placed next to the form (a transformed or sticky parent would carry a fixed box along).
    assert.doesNotMatch(theme, /origin\.after\(el\)/);
});
