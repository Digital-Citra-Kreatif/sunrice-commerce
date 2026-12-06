import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');

// Reported: after "Use" on a store voucher (or leaving a field), the first Place order click only said
// "Your order total is up to date": the click came while the total was being updated and was dropped.
// Now it waits for the update and places the order when the total on screen didn't change, or stops and
// names the new total.
function checkout({ summaryTotal = '110000', typedCode = '' } = {}) {
    const listeners = new Map();
    const requests = [];
    const submitted = [];
    const scrolled = [];
    const hash = { value: 'seen' };
    const update = { hidden: false };
    const label = { textContent: 'Place order' };
    const status = {
        textContent: '',
        dataset: {
            updating: 'Updating your order total…',
            updated: 'Your order total is up to date.',
            failed: 'Your total couldn’t be updated.',
            changed: 'Your total is now :total. Check your order, then place it.',
        },
    };
    const button = {
        name: 'action', value: 'place', dataset: { processingLabel: 'Placing your order…' },
        querySelector: () => label,
        setAttribute(_name, value) { this.ariaDisabled = value === 'true'; },
        hasAttribute: () => false,
        getBoundingClientRect: () => ({ top: 900, bottom: 948 }),
        scrollIntoView(options) { scrolled.push(options); },
    };
    // The summary is swapped for the server's HTML; its data-commerce-total is the total shown.
    const summary = {
        dataset: summaryTotal === null ? {} : { commerceTotal: summaryTotal },
        contains: () => false,
        querySelector: () => null,
        get outerHTML() { return 'summary:' + (this.dataset.commerceTotal ?? ''); },
        set outerHTML(html) {
            const total = /data-commerce-total="(\d+)"/.exec(html)?.[1];
            this.dataset = total === undefined ? {} : { commerceTotal: total };
        },
    };
    const elements = {
        '[data-commerce-hash]': hash,
        '[data-commerce-update]': update,
        '[data-commerce-checkout-status]': status,
        '[data-commerce-summary]': summary,
        'button[name=action][value=place]': button,
        // The voucher field. Store voucher "Use" buttons share its name, so namedItem() is a list whose value is ''.
        'input[name=voucher_code]:not([type=submit])': { value: typedCode },
    };
    const form = {
        dataset: { refresh: '/checkout/refresh' },
        elements: { namedItem: () => ({ value: '' }) },
        closest: () => ({ querySelector: () => null }),
        querySelectorAll: () => [],
        querySelector: (selector) => elements[selector] ?? null,
        addEventListener: (name, listener) => listeners.set(name, listener),
        requestSubmit(submitter) {
            submitted.push(submitter);
            // The browser fires submit again; this time it goes through.
            let prevented = false;
            listeners.get('submit')({ submitter, preventDefault() { prevented = true; } });
            submitted.prevented = prevented;
        },
    };
    runInNewContext(theme, {
        document: {
            addEventListener() {},
            querySelector: () => null,
            querySelectorAll: (selector) => selector === '[data-commerce-checkout]' ? [form] : [],
            documentElement: { classList: { add() {} } },
        },
        window: { location: { reload() {} }, addEventListener() {}, innerHeight: 844 },
        setTimeout, clearTimeout, AbortSignal,
        FormData: class {
            constructor() { this.values = new Map(); }
            get(key) { return this.values.get(key) ?? null; }
            set(key, value) { this.values.set(key, value); }
            delete(key) { this.values.delete(key); }
        },
        fetch: (url, { body }) => new Promise((resolve) => requests.push({ url, body, resolve, at: Date.now() })),
    });
    const submit = (submitter) => {
        let prevented = false;
        listeners.get('submit')({ submitter, preventDefault() { prevented = true; } });
        return prevented;
    };
    const reply = (request, amount, newHash, { ok = true, withTotal = true } = {}) => request.resolve({
        ok,
        json: async () => ({
            totals: { total: { amount, formatted: 'Rp' + amount.toLocaleString('id-ID') } },
            hash: newHash,
            summary: withTotal ? `<aside data-commerce-summary data-commerce-total="${amount}">` : '<aside data-commerce-summary>',
        }),
    });
    const waitFor = async (count) => {
        const deadline = Date.now() + 3000;
        while (requests.length < count && Date.now() < deadline) await new Promise((resolve) => setTimeout(resolve, 5));
        assert.equal(requests.length, count);
    };
    const settle = async () => { for (let i = 0; i < 5; i++) await new Promise((resolve) => setImmediate(resolve)); };
    const voucherUse = {
        name: 'voucher_code', value: 'HEMAT', formAction: '/checkout/voucher',
        hasAttribute: (attribute) => attribute === 'data-commerce-voucher-submit',
    };
    const voucherApply = {
        name: 'apply_voucher', value: '1', formAction: '/checkout/voucher',
        hasAttribute: (attribute) => attribute === 'data-commerce-voucher-submit',
    };
    const leaveField = () => listeners.get('change')({ target: { name: 'phone', matches: () => false } });

    return { submit, reply, waitFor, settle, requests, submitted, scrolled, button, label, status, hash, voucherUse, voucherApply, leaveField };
}

test('Place order pressed while a field change is being saved places the order once the total is confirmed', async () => {
    const c = checkout();
    c.leaveField();
    const pressedAt = Date.now();
    // The click arrives in the typing pause: it's held (not sent with an outdated total), not dropped.
    assert.equal(c.submit(c.button), true);
    assert.equal(c.label.textContent, 'Placing your order…');
    assert.equal(c.status.textContent, 'Updating your order total…');
    // …and the update goes out at once instead of after the pause.
    await c.waitFor(1);
    assert.ok(c.requests[0].at - pressedAt < 200);
    // A second tap meanwhile doesn't queue a second order.
    assert.equal(c.submit(c.button), true);

    c.reply(c.requests[0], 110000, 'same-total');
    await c.settle();
    assert.equal(c.submitted.length, 1);
    assert.equal(c.submitted[0], c.button);
    assert.equal(c.submitted.prevented, false);
    assert.equal(c.hash.value, 'same-total');
    assert.equal(c.button.disabled, true);
    assert.equal(c.label.textContent, 'Placing your order…');
});

test('Place order pressed while a store voucher is applied stops and names the new total', async () => {
    const c = checkout();
    // "Use" on the suggestion, then Place order before the new total came back.
    assert.equal(c.submit(c.voucherUse), true);
    assert.equal(c.submit(c.button), true);
    await c.waitFor(1);
    assert.equal(c.requests[0].url, '/checkout/voucher');
    assert.equal(c.requests[0].body.get('voucher_code'), 'HEMAT');

    c.reply(c.requests[0], 105000, 'with-voucher');
    await c.settle();
    assert.equal(c.submitted.length, 0);
    assert.equal(c.status.textContent, 'Your total is now Rp105.000. Check your order, then place it.');
    assert.equal(c.label.textContent, 'Place order');
    assert.equal(c.button.disabled, false);
    assert.equal(c.button.ariaDisabled, false);
    // Pressed from the phone's floating bar, the real button is off screen: the message comes into view.
    assert.equal(c.scrolled.length, 1);

    // The shopper has now seen it: the next press places the order straight away.
    assert.equal(c.submit(c.button), false);
    assert.equal(c.button.disabled, true);
});

test('a voucher whose total was already shown places the order on the first press', async () => {
    const c = checkout();
    assert.equal(c.submit(c.voucherUse), true);
    await c.waitFor(1);
    c.reply(c.requests[0], 105000, 'with-voucher');
    await c.settle();
    assert.equal(c.status.textContent, 'Your order total is up to date.');

    assert.equal(c.submit(c.button), false);
    assert.equal(c.requests.length, 1);
});

// Reported by the browser suite (tests/E2E): with store vouchers offered ("Use" buttons named voucher_code), a
// typed code + Apply sent an empty code and the shopper saw "The voucher code field is required.".
test('Apply sends the typed code when store voucher Use buttons share the field name', async () => {
    const c = checkout({ typedCode: 'FURNI10' });
    assert.equal(c.submit(c.voucherApply), true);
    await c.waitFor(1);
    assert.equal(c.requests[0].url, '/checkout/voucher');
    assert.equal(c.requests[0].body.get('apply_voucher'), '1');
    assert.equal(c.requests[0].body.get('voucher_code'), 'FURNI10');
});

test('a held Place order is not sent when the update fails', async () => {
    const c = checkout();
    c.leaveField();
    assert.equal(c.submit(c.button), true);
    await c.waitFor(1);
    c.requests[0].resolve({ ok: false });
    await c.settle();
    assert.equal(c.submitted.length, 0);
    assert.equal(c.status.textContent, 'Your total couldn’t be updated.');
    assert.equal(c.label.textContent, 'Place order');
});

test('without the summary total (an older theme summary) the totals hash decides', async () => {
    const same = checkout({ summaryTotal: null });
    same.leaveField();
    same.submit(same.button);
    await same.waitFor(1);
    same.reply(same.requests[0], 110000, 'seen', { withTotal: false });
    await same.settle();
    assert.equal(same.submitted.length, 1);

    const changed = checkout({ summaryTotal: null });
    changed.leaveField();
    changed.submit(changed.button);
    await changed.waitFor(1);
    changed.reply(changed.requests[0], 120000, 'other', { withTotal: false });
    await changed.settle();
    assert.equal(changed.submitted.length, 0);
    assert.equal(changed.status.textContent, 'Your total is now Rp120.000. Check your order, then place it.');
});
