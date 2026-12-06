import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// 0.6.38: flash sale countdowns count to the moment the page carries, against the server's clock, quietly, and
// switch the page state at zero (reload once, refresh the checkout, or only change the words).
const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
const partial = readFileSync(new URL('../../resources/views/storefront/partials/countdown.blade.php', import.meta.url), 'utf8');
const block = readFileSync(new URL('../../resources/views/storefront/partials/flash-block.blade.php', import.meta.url), 'utf8');
const css = readFileSync(new URL('../../stubs/theme/commerce.css', import.meta.url), 'utf8');

function node(text = '') {
    return { textContent: text, hidden: false };
}

function countdown(until, { zero = 'reload', mode = 'ends', label = true } = {}) {
    const parts = {
        '.commerce-countdown__label': label ? node(mode === 'starts' ? 'Starts in' : 'Ends in') : null,
        '.commerce-countdown__clock': node('99:99:99'),
        '[data-commerce-countdown-text]': node('Ends 13 Dec, 23:59 WIB'),
    };
    const classes = new Set();
    const container = { classes: new Set(), classList: { add: (n) => container.classes.add(n) } };
    return {
        parts,
        container,
        dataset: { commerceCountdown: new Date(until).toISOString(), zero, mode },
        classList: { add: (n) => classes.add(n) },
        classes,
        querySelector: (selector) => parts[selector] ?? null,
        closest: () => container,
    };
}

// Runs commerce.js on a page holding these countdowns at device time `start`; returns the controls.
function page(elements, { start = Date.UTC(2026, 11, 10, 10), server = null, storage = new Map(), hidden = false } = {}) {
    let clock = start;
    const timers = [];
    const listeners = {};
    const events = [];
    const reloads = [];
    const FakeDate = class extends Date {
        static now() { return clock; }
    };
    const pending = () => elements.filter((el) => !el.dataset.done);
    const document = {
        hidden,
        readyState: 'complete',
        currentScript: { getAttribute: (name) => (name === 'data-commerce-flash'
            ? JSON.stringify({ clock: '/flash-sale/_clock', days: ':count day|:count days', ended: 'Sale ended', live: 'On now', updating: 'Updating prices…' })
            : null) },
        addEventListener: (event, handler) => (listeners[event] ||= []).push(handler),
        removeEventListener() {},
        dispatchEvent: (event) => { events.push(event); return true; },
        querySelector: (selector) => (selector.startsWith('[data-commerce-countdown]') ? pending()[0] ?? null : null),
        querySelectorAll: (selector) => (selector.startsWith('[data-commerce-countdown]') ? pending() : []),
        createElement: () => ({ style: {}, classList: { add() {} }, setAttribute() {}, append() {}, addEventListener() {} }),
        body: { append() {}, appendChild() {}, closest: () => null },
        documentElement: { classList: { add() {} }, getAttribute: () => null },
    };
    const context = {
        window: { matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {} },
        navigator: {},
        document,
        location: { pathname: '/products/mug', search: '', reload: () => reloads.push(clock) },
        sessionStorage: { getItem: (k) => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, String(v)) },
        setTimeout: (fn, ms) => { timers.push({ fn, at: clock + ms }); return timers.length; },
        clearTimeout() {},
        requestIdleCallback: (fn) => timers.push({ fn, at: clock }),
        fetch: server === null ? undefined : async () => ({ ok: true, json: async () => ({ now: clock + server }) }),
        CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
        Map, WeakMap, Promise, Array, Object, JSON, Math, Number, String, Boolean, RegExp, isNaN,
        Date: FakeDate,
    };
    runInNewContext(theme, context);

    return {
        elements, events, reloads, storage, listeners, document,
        // Moves the device clock on, running every timer that falls due.
        async advance(ms) {
            const until = clock + ms;
            for (;;) {
                timers.sort((a, b) => a.at - b.at);
                const next = timers[0];
                if (!next || next.at > until) break;
                timers.shift();
                clock = Math.max(clock, next.at);
                next.fn();
                await new Promise((resolve) => setImmediate(resolve));
            }
            clock = until;
        },
    };
}

const T = Date.UTC(2026, 11, 10, 10);

test('the clock reads the time left to the moment, in the server\'s format', async () => {
    const short = countdown(T + (2 * 3600 + 14 * 60 + 9) * 1000);
    const long = countdown(T + (2 * 86400 + 4 * 3600 + 13 * 60 + 9) * 1000);
    const one = countdown(T + 86400 * 1000 + 5000);
    page([short, long, one]);
    assert.equal(short.parts['.commerce-countdown__clock'].textContent, '02:14:09');
    assert.equal(long.parts['.commerce-countdown__clock'].textContent, '2 days 04:13:09');
    assert.equal(one.parts['.commerce-countdown__clock'].textContent, '1 day 00:00:05');
});

test('it ticks on the second without drifting', async () => {
    const el = countdown(T + 10_000);
    const p = page([el], { start: T + 300 });
    assert.equal(el.parts['.commerce-countdown__clock'].textContent, '00:00:10');
    await p.advance(5_000);
    assert.equal(el.parts['.commerce-countdown__clock'].textContent, '00:00:05');
    await p.advance(4_600);
    assert.equal(el.parts['.commerce-countdown__clock'].textContent, '00:00:01', 'one second shows until the moment itself');
});

test('at zero a card only changes its words, and its block is marked ended', async () => {
    const el = countdown(T + 2_000, { zero: 'ended' });
    const p = page([el]);
    await p.advance(2_100);
    assert.equal(el.parts['.commerce-countdown__label'].textContent, 'Sale ended');
    assert.equal(el.parts['.commerce-countdown__clock'].hidden, true);
    assert.equal(el.parts['[data-commerce-countdown-text]'].textContent, 'Sale ended');
    assert.ok(el.container.classes.has('is-ended'));
    assert.deepEqual(p.reloads, []);

    const upcoming = countdown(T + 1_000, { zero: 'ended', mode: 'starts' });
    const q = page([upcoming]);
    await q.advance(1_100);
    assert.equal(upcoming.parts['.commerce-countdown__label'].textContent, 'On now');
});

test('at zero a product page reloads once, a moment after the server\'s second', async () => {
    const storage = new Map();
    const el = countdown(T + 3_000);
    const p = page([el], { storage });
    await p.advance(3_100);
    assert.equal(el.parts['.commerce-countdown__label'].textContent, 'Updating prices…');
    assert.deepEqual(p.reloads, []);
    await p.advance(1_600);
    assert.equal(p.reloads.length, 1);

    // The reloaded page still shows the moment as past (a clock the server couldn't correct): no loop.
    const again = countdown(T + 3_000);
    const q = page([again], { start: T + 5_000, storage });
    await q.advance(5_000);
    assert.deepEqual(q.reloads, []);
    assert.equal(again.parts['.commerce-countdown__label'].textContent, 'Sale ended');
});

test('a hidden tab reloads only when it is shown again', async () => {
    const el = countdown(T);
    const p = page([el], { start: T + 10, hidden: true });
    await p.advance(5_000);
    assert.deepEqual(p.reloads, []);
    p.document.hidden = false;
    p.listeners.visibilitychange.forEach((handler) => handler());
    await p.advance(1_600);
    assert.equal(p.reloads.length, 1);
});

test('the checkout is asked to recalculate in place', async () => {
    const el = countdown(T + 1_000, { zero: 'refresh' });
    const p = page([el]);
    await p.advance(1_100);
    assert.deepEqual(p.events.map((e) => e.type), ['commerce:flash-sale-changed']);
    assert.deepEqual(p.reloads, []);
});

test('a device clock that is off is corrected by the server\'s', async () => {
    const el = countdown(T + 60_000);
    const storage = new Map();
    const p = page([el], { server: 5_000, storage });   // the server is 5 s ahead of the device
    assert.equal(el.parts['.commerce-countdown__clock'].textContent, '00:01:00');
    await p.advance(1);
    await p.advance(1_100);
    assert.equal(el.parts['.commerce-countdown__clock'].textContent, '00:00:54');
    assert.equal(JSON.parse(storage.get('commerce:clock-offset')).offset, 5_000);
});

test('screen readers get the date once, never a ticking number or a live region', () => {
    assert.match(partial, /<time class="commerce-countdown__clock" datetime="[^"]*" aria-hidden="true">/);
    assert.match(partial, /<span class="commerce-countdown__label" aria-hidden="true">/);
    assert.match(partial, /commerce-visually-hidden" data-commerce-countdown-text>/);
    assert.doesNotMatch(partial + block, /aria-live|role="timer"|role="status"/);
    // The clock keeps its width while it ticks.
    assert.match(css, /\.commerce-countdown \{ white-space: nowrap; font-variant-numeric: tabular-nums; \}/);
});
