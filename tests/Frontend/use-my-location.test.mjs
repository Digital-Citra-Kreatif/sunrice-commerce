import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// "Use my location" (partials.address-location) says honestly what happened: the address filled in, or only the pin
// saved (no geocoder, the lookup failed or found nothing) — then the first empty address field gets the focus.
// Locating (0.6.88): a quick, coarse fix first (a fix up to 5 minutes old is fine), the precise (GPS) one only as a
// fallback or to refine a rough pin in the background; the button is busy meanwhile; a failure is an inline alert
// with "Try again" that clears once the shopper types or moves the pin.
const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');

function extract(name) {
    const start = theme.indexOf(`    function ${name}(`);
    assert.ok(start > 0, `${name} is in commerce.js`);
    const end = theme.indexOf('\n    }\n', start);
    return new Function(`${theme.slice(start, end + 7)}; return ${name};`)();
}

const MESSAGES = {
    working: 'Finding your location…',
    review: 'Address filled in from your location — please check it.',
    partial: 'Part of your address was filled in from your location — please check it and add the rest.',
    pinned: 'Pin saved. Please type your address below.',
    denied: 'Location is blocked for this site.',
    failed: 'The address lookup failed.',
    ambiguous: 'We couldn’t pinpoint your full address.',
    unavailable: 'Your device couldn’t tell where you are.',
    timeout: 'Couldn’t find you quickly. Try again, or move the pin on the map.',
    rough: 'Your location isn’t precise enough for a pin.',
    preserved: 'Your edits were kept.',
};
const CIAWI = { latitude: -6.66118, longitude: 106.85271 };
const REVIEW = { body: { status: 'review', fields: { country: 'ID', province_code: '32', city_code: '32.01', district_code: '32.01.24', line1: 'Jalan Raya Puncak', postal_code: '16720' }, regions: {} } };

// mode 'auto' answers every position request at once (position or error); 'manual' keeps the requests so the test
// answers them itself: requests[i].ok(coords) / requests[i].fail(code).
function setup({ url = '/checkout/location', answer = REVIEW, position = { ...CIAWI, accuracy: 12 }, error = null, mode = 'auto', permission = null } = {}) {
    const node = (extra = {}) => {
        const el = { hidden: false, disabled: false, value: '', dataset: {}, textContent: '', attrs: {}, setAttribute(n, v) { this.attrs[n] = v; }, ...extra };
        el.addEventListener = (type, fn) => { ((el.listeners ||= {})[type] ||= []).push(fn); };
        el.fire = (type, event = {}) => (el.listeners?.[type] || []).forEach((fn) => fn({ type, target: el, ...event }));
        return el;
    };
    let focused = null;
    const field = (key, extra = {}) => node({ name: `shipping_address[${key}]`, offsetParent: {}, focus() { focused = this; }, ...extra });
    const fields = {
        country: field('country', { value: 'ID' }), province_code: field('province_code'), city_code: field('city_code'),
        district_code: field('district_code'), line1: field('line1'), postal_code: field('postal_code'),
    };
    const label = node({ textContent: 'Use my location', dataset: { busy: MESSAGES.working } });
    const button = node({ querySelector: (s) => (s === '[data-commerce-location-label]' ? label : null), focus() { focused = this; } });
    const text = node();
    const retry = node({ hidden: true });
    const status = node({ dataset: { ...MESSAGES }, querySelector: (s) => (s === '[data-commerce-location-text]' ? text : (s === '[data-commerce-location-retry]' ? retry : null)) });
    const box = node({ dataset: url ? { url } : {}, querySelector: (s) => (s === '[data-commerce-use-location]' ? button : status) });
    const latitude = node({ dataset: { commercePinField: 'latitude' } });
    const editor = node({
        querySelector: (s) => (s === '[data-commerce-location]' ? box : fields[/\[(\w+)\]"\]$/.exec(s)?.[1]] ?? null),
        querySelectorAll: () => Object.values(fields),
    });
    const pins = [];
    const requests = [];
    globalThis.window = { isSecureContext: true };
    globalThis.document = {};
    const permissionStatus = { state: permission };
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: {
        permissions: permission ? { query: () => Promise.resolve(permissionStatus) } : undefined,
        geolocation: {
            getCurrentPosition: (ok, fail, settings) => {
                const request = { settings, ok: (coords) => ok({ coords }), fail: (code) => fail({ code }) };
                requests.push(request);
                if (mode === 'auto') {
                    if (error) request.fail(error.code);
                    else request.ok(position);
                }
            },
        },
    } });
    globalThis.csrf = () => 'token';
    globalThis.fillAddressFields = (address, fill) => fill.forEach((f) => { f.value = address[f.name.slice(17, -1)]; });
    globalThis.fetch = () => (answer instanceof Error ? Promise.reject(answer)
        : Promise.resolve({ ok: answer.ok ?? true, status: answer.status ?? 200, json: () => Promise.resolve(answer.body) }));
    const enhanceLocation = extract('enhanceLocation');
    const pin = { set: (...args) => {
        pins.push(args);
        // commerce-map.js commits the pin into its hidden field and tells the form.
        latitude.value = String(args[0]);
        editor.fire('change', { target: latitude });
    } };
    const location = enhanceLocation(editor, null, { prefix: 'shipping_address', pin });
    location.reset(true);
    return {
        click: () => button.fire('click'), retry, label, button, text, box, fields, pins, requests, permissionStatus,
        focused: () => focused,
        // The shopper taps the map: commerce-map.js commits the new pin and fires change on its field.
        movePin: (lat) => { latitude.value = String(lat); editor.fire('change', { target: latitude }); },
        type: (key, value) => { fields[key].value = value; editor.fire('input', { target: fields[key] }); },
    };
}
const flush = () => new Promise((resolve) => setTimeout(resolve, 5));

test('the address filled in: says so and keeps the pin', async () => {
    const form = setup();
    form.click();
    await flush();
    assert.equal(form.text.textContent, MESSAGES.review);
    assert.equal(form.box.dataset.state, 'done');
    assert.equal(form.fields.line1.value, 'Jalan Raya Puncak');
    assert.equal(form.fields.postal_code.value, '16720');
    assert.deepEqual(form.pins, [[CIAWI.latitude, CIAWI.longitude, 'gps']]);
    assert.equal(form.retry.hidden, true);
});

test('no geocoder: only the pin, said plainly, and the first empty address field gets the focus', async () => {
    const form = setup({ url: null });
    form.click();
    await flush();
    assert.equal(form.text.textContent, MESSAGES.pinned);
    assert.equal(form.box.dataset.state, 'pinned');
    assert.equal(form.pins.length, 1);
    assert.equal(form.focused(), form.fields.province_code);
});

test('a failed or empty lookup still saves the pin and says "Pin saved. Please type your address below."', async () => {
    for (const answer of [new Error('offline'), { ok: false, status: 503, body: { status: 'failed' } }, { body: { status: 'ambiguous', fields: {}, regions: {} } }]) {
        const form = setup({ answer });
        form.click();
        await flush();
        assert.equal(form.text.textContent, MESSAGES.pinned, JSON.stringify(answer));
        assert.equal(form.pins.length, 1);
        assert.equal(form.focused(), form.fields.province_code);
    }
});

test('a quick, coarse fix is asked first (a recent one is fine), not GPS with no cache and an 8 s timeout', () => {
    const form = setup({ mode: 'manual' });
    form.click();
    assert.equal(form.requests.length, 1, 'one request at a time while the permission is unknown (one prompt)');
    const quick = form.requests[0].settings;
    assert.equal(quick.enableHighAccuracy, false);
    assert.ok(quick.maximumAge >= 60000, 'a recent fix is good enough');
    assert.ok(quick.timeout >= 10000 && quick.timeout <= 15000);
    assert.doesNotMatch(theme, /enableHighAccuracy: true, maximumAge: 0, timeout: 8000/);
});

test('busy: the button says "Finding your location…" with a spinner, is disabled and aria-busy, no line appears', async () => {
    const form = setup({ mode: 'manual' });
    form.click();
    assert.equal(form.box.dataset.state, 'working');
    assert.equal(form.label.textContent, MESSAGES.working);
    assert.equal(form.button.disabled, true);
    assert.equal(form.button.attrs['aria-busy'], 'true');
    assert.equal(form.text.textContent, '', 'the working message is in the button, not a new line under it');
    form.click();
    assert.equal(form.requests.length, 1, 'a second tap while busy does nothing');
    form.requests[0].ok({ ...CIAWI, accuracy: 20 });
    await flush();
    assert.equal(form.label.textContent, 'Use my location');
    assert.equal(form.button.disabled, false);
    assert.equal(form.button.attrs['aria-busy'], 'false');
});

test('quick fix times out: falls back to GPS; both time out: the timeout alert with Try again, which starts over', async () => {
    const form = setup({ mode: 'manual' });
    form.click();
    form.requests[0].fail(3);
    assert.equal(form.requests.length, 2);
    assert.equal(form.requests[1].settings.enableHighAccuracy, true);
    assert.equal(form.box.dataset.state, 'working', 'still looking');
    form.requests[1].fail(3);
    assert.equal(form.text.textContent, MESSAGES.timeout);
    assert.equal(form.box.dataset.state, 'error');
    assert.equal(form.retry.hidden, false);
    assert.equal(form.button.disabled, false);

    form.retry.fire('click');
    assert.equal(form.box.dataset.state, 'working');
    assert.equal(form.requests.length, 3);
    form.requests[2].ok({ ...CIAWI, accuracy: 30 });
    await flush();
    assert.equal(form.text.textContent, MESSAGES.review);
    assert.equal(form.retry.hidden, true, 'success clears the alert');
});

test('no position at all (code 2 on both): the unavailable alert', () => {
    const form = setup({ mode: 'manual' });
    form.click();
    form.requests[0].fail(2);
    form.requests[1].fail(2);
    assert.equal(form.text.textContent, MESSAGES.unavailable);
    assert.equal(form.retry.hidden, false);
});

test('permission denied: the denied message, no pin, no GPS request behind it', async () => {
    const form = setup({ error: { code: 1 } });
    form.click();
    await flush();
    assert.equal(form.text.textContent, MESSAGES.denied);
    assert.equal(form.box.dataset.state, 'error');
    assert.equal(form.pins.length, 0);
    assert.equal(form.requests.length, 1);
});

test('blocked in the browser (Permissions API): says so at once without asking, and clears once allowed again', async () => {
    const form = setup({ permission: 'denied' });
    await flush();
    form.click();
    assert.equal(form.requests.length, 0);
    assert.equal(form.text.textContent, MESSAGES.denied);
    assert.equal(form.retry.hidden, true, 'trying again cannot help until the browser allows it');
    form.permissionStatus.state = 'granted';
    form.permissionStatus.onchange();
    assert.equal(form.text.textContent, '');
    assert.notEqual(form.box.dataset.state, 'error');
});

test('permission already granted: quick and precise are asked together; the first answer wins', async () => {
    const form = setup({ mode: 'manual', permission: 'granted' });
    await flush();
    form.click();
    assert.equal(form.requests.length, 2);
    assert.deepEqual(form.requests.map((r) => r.settings.enableHighAccuracy), [false, true]);
    form.requests[0].fail(3);
    assert.equal(form.box.dataset.state, 'working', 'GPS may still answer');
    form.requests[1].ok({ ...CIAWI, accuracy: 8 });
    await flush();
    assert.equal(form.text.textContent, MESSAGES.review);
    assert.equal(form.pins.length, 1);
});

test('a rough quick fix fills the address; the precise fix arriving later sets the pin', async () => {
    const form = setup({ mode: 'manual' });
    form.click();
    form.requests[0].ok({ ...CIAWI, accuracy: 900 });
    await flush();
    assert.equal(form.text.textContent, MESSAGES.review);
    assert.equal(form.pins.length, 0, 'too rough for a pin');
    assert.equal(form.requests.length, 2, 'a precise fix is asked in the background');
    assert.equal(form.button.disabled, false, 'the shopper is not kept waiting');
    form.requests[1].ok({ ...CIAWI, accuracy: 15 });
    assert.deepEqual(form.pins, [[CIAWI.latitude, CIAWI.longitude, 'gps']]);
});

test('the shopper moves the pin first: a late precise fix does not move it back', async () => {
    const form = setup({ mode: 'manual' });
    form.click();
    form.requests[0].ok({ ...CIAWI, accuracy: 900 });
    await flush();
    form.movePin(-6.7);
    form.requests[1].ok({ ...CIAWI, accuracy: 15 });
    assert.equal(form.pins.length, 0);
});

test('the alert clears when the shopper types or moves the pin', () => {
    for (const act of [(form) => form.type('line1', 'Jl. Raya Puncak 10'), (form) => form.movePin(-6.7)]) {
        const form = setup({ mode: 'manual' });
        form.click();
        form.requests[0].fail(3);
        form.requests[1].fail(3);
        assert.equal(form.box.dataset.state, 'error');
        act(form);
        assert.equal(form.text.textContent, '');
        assert.notEqual(form.box.dataset.state, 'error');
        assert.equal(form.retry.hidden, true);
    }
});

test('no secure page or no geolocation API: no button', () => {
    const box = { hidden: true, querySelector: () => null };
    const editor = { querySelector: () => box };
    const enhanceLocation = extract('enhanceLocation');
    globalThis.window = { isSecureContext: false };
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { geolocation: { getCurrentPosition() {} } } });
    assert.equal(enhanceLocation(editor, null, { prefix: 'address' }), null);
    globalThis.window = { isSecureContext: true };
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: {} });
    assert.equal(enhanceLocation(editor, null, { prefix: 'address' }), null);
    assert.equal(box.hidden, true);
});
