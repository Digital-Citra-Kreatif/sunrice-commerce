import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');

// Runs commerce.js against a stub page with one copy button next to an account number, then clicks it.
async function clickCopy({ secure, clipboard, execCommand, platform = 'Linux x86_64' }) {
    const clicks = [];
    const toasts = [];
    const appended = [];
    const selected = [];
    const source = { dataset: { commerceCopy: '1234567890' }, closest: (selector) => (selector === '[data-commerce-copy]' ? source : null) };
    const button = {
        dataset: { copied: 'Copied', copyManual: 'Press :keys to copy.' },
        previousElementSibling: source,
        closest: (selector) => (selector === '[data-commerce-copy-button]' ? button : null),
    };
    const element = (tag) => ({
        tag,
        style: {},
        classList: { add() {} },
        setAttribute(name, value) { this[name] = value; },
        append() {},
        addEventListener() {},
        focus() {},
        select() { selected.push(this); },
        remove() { this.removed = true; },
        set textContent(value) { if (tag === 'div') toasts.push(value); this._text = value; },
        get textContent() { return this._text; },
    });
    const window = {
        isSecureContext: secure,
        getSelection: () => ({ removeAllRanges() {}, addRange(range) { selected.push(range.node); } }),
    };
    runInNewContext(theme, {
        window,
        navigator: { platform, clipboard },
        document: {
            addEventListener: (event, handler) => { if (event === 'click') clicks.push(handler); },
            querySelector: () => null,
            querySelectorAll: () => [],
            createElement: element,
            createRange: () => ({ selectNodeContents(node) { this.node = node; } }),
            execCommand: (command) => { assert.equal(command, 'copy'); return execCommand(); },
            body: { append: (node) => appended.push(node), appendChild() {} },
            documentElement: { classList: { add() {} } },
        },
        setTimeout: () => 0,
        clearTimeout() {},
        CustomEvent: class {},
        Map, WeakMap, Promise, Array, Object, JSON, Math, Number, String, Boolean, Date, RegExp,
    });
    const target = { matches: () => false, closest: (selector) => (selector === '[data-commerce-copy-button]' ? button : null) };
    // Other click handlers need more of the page than this stub has; only the copy handler matters here.
    for (const handler of clicks) {
        try { handler({ target, button: 0, preventDefault() {} }); } catch (error) { if (!(error instanceof TypeError)) throw error; }
    }
    await new Promise((resolve) => setImmediate(resolve));
    return { toasts, appended, selected, source };
}

test('copy buttons use the clipboard API in a secure context', async () => {
    const written = [];
    const { toasts, appended } = await clickCopy({
        secure: true,
        clipboard: { writeText: async (text) => { written.push(text); } },
        execCommand: () => assert.fail('no fallback needed'),
    });
    assert.deepEqual(written, ['1234567890']);
    assert.deepEqual(toasts, ['Copied']);
    assert.equal(appended.length, 0);
});

test('copy buttons fall back to execCommand on plain http', async () => {
    const { toasts, appended } = await clickCopy({
        secure: false,
        clipboard: undefined,
        execCommand: () => true,
    });
    assert.deepEqual(toasts, ['Copied']);
    const helper = appended.find((node) => node.tag === 'textarea');
    assert.equal(helper.value, '1234567890');
    assert.equal(helper.removed, true);
});

test('copy buttons fall back to execCommand when the clipboard API refuses', async () => {
    const { toasts } = await clickCopy({
        secure: true,
        clipboard: { writeText: async () => { throw new Error('denied'); } },
        execCommand: () => true,
    });
    assert.deepEqual(toasts, ['Copied']);
});

test('when nothing can copy, the text is selected and the shopper is asked to press Ctrl+C', async () => {
    const { toasts, selected, source } = await clickCopy({ secure: false, clipboard: undefined, execCommand: () => false });
    assert.deepEqual(toasts, ['Press Ctrl+C to copy.']);
    assert.equal(selected.at(-1), source);

    const mac = await clickCopy({ secure: false, clipboard: undefined, execCommand: () => { throw new Error('unsupported'); }, platform: 'MacIntel' });
    assert.deepEqual(mac.toasts, ['Press ⌘C to copy.']);
});

test('the wishlist share dialog uses the same copy helper and shows the manual hint', () => {
    assert.match(theme, /copyText\(link\.value, link\)\.then\(function \(copied\)/);
    assert.match(theme, /hint\.textContent = copied \? '' : manualCopyHint\(copy\.dataset\.copyManual\)/);
});

test('voucher copy buttons use the same helper and show the Ctrl+C hint when copying fails', () => {
    assert.match(theme, /copyText\(button\.dataset\.commerceVoucherCopy, code\)\.then\(function \(copied\)/);
    assert.match(theme, /status\.textContent = copied \? button\.dataset\.copied : manualCopyHint\(button\.dataset\.copyManual\)/);
    assert.match(theme, /status\?\.classList\.toggle\('commerce-visually-hidden', copied\)/);
});
