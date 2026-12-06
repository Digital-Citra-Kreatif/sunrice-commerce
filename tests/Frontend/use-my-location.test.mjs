import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// "Use my location" (partials.address-location) says honestly what happened: the address filled in, or only the pin
// saved (no geocoder, the lookup failed or found nothing) — then the first empty address field gets the focus.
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
    denied: 'Location permission was denied.',
    failed: 'The address lookup failed.',
    ambiguous: 'We couldn’t pinpoint your full address.',
    unavailable: 'Your location is unavailable.',
};

function setup({ url = '/checkout/location', answer, position = { latitude: -6.8925552, longitude: 107.6135454, accuracy: 12 }, error = null } = {}) {
    const listeners = {};
    const node = (extra = {}) => ({ hidden: false, disabled: false, value: '', dataset: {}, textContent: '', setAttribute() {}, addEventListener(type, fn) { (listeners[type] ||= []).push(fn); }, ...extra });
    let focused = null;
    const field = (key, extra = {}) => node({ name: `shipping_address[${key}]`, offsetParent: {}, focus() { focused = this; }, dataset: {}, ...extra });
    const fields = {
        country: field('country', { value: 'ID' }), province_code: field('province_code'), city_code: field('city_code'),
        district_code: field('district_code'), line1: field('line1'), postal_code: field('postal_code'),
    };
    const button = node();
    const status = node({ dataset: { ...MESSAGES } });
    const box = node({ dataset: url ? { url } : {}, querySelector: (s) => (s === '[data-commerce-use-location]' ? button : status) });
    const editor = node({
        querySelector: (s) => (s === '[data-commerce-location]' ? box : fields[/\[(\w+)\]"\]$/.exec(s)?.[1]] ?? null),
        querySelectorAll: () => Object.values(fields),
    });
    const pins = [];
    globalThis.window = { isSecureContext: true };
    globalThis.document = {};
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { geolocation: {
        getCurrentPosition: (ok, fail) => (error ? fail(error) : ok({ coords: position })),
    } } });
    globalThis.csrf = () => 'token';
    globalThis.fillAddressFields = (address, fill) => fill.forEach((f) => { f.value = address[f.name.slice(17, -1)]; });
    globalThis.fetch = () => (answer instanceof Error ? Promise.reject(answer)
        : Promise.resolve({ ok: answer.ok ?? true, status: answer.status ?? 200, json: () => Promise.resolve(answer.body) }));
    const enhanceLocation = extract('enhanceLocation');
    const location = enhanceLocation(editor, null, { prefix: 'shipping_address', pin: { set: (...args) => pins.push(args) } });
    location.reset(true);
    return { click: () => button.addEventListener && listeners.click.forEach((fn) => fn()), status, box, fields, pins, focused: () => focused };
}
const flush = () => new Promise((resolve) => setTimeout(resolve, 5));

test('the address filled in: says so and keeps the pin', async () => {
    const form = setup({ answer: { body: { status: 'review', fields: { country: 'ID', province_code: '32', city_code: '32.73', district_code: '32.73.02', line1: 'Jalan Ir. H. Djuanda', postal_code: '40132' }, regions: {} } } });
    form.click();
    await flush();
    assert.equal(form.status.textContent, MESSAGES.review);
    assert.equal(form.box.dataset.state, 'done');
    assert.equal(form.fields.line1.value, 'Jalan Ir. H. Djuanda');
    assert.equal(form.fields.postal_code.value, '40132');
    assert.deepEqual(form.pins, [[-6.8925552, 107.6135454, 'gps']]);
});

test('no geocoder: only the pin, said plainly, and the first empty address field gets the focus', async () => {
    const form = setup({ url: null });
    form.click();
    await flush();
    assert.equal(form.status.textContent, MESSAGES.pinned);
    assert.equal(form.box.dataset.state, 'pinned');
    assert.equal(form.pins.length, 1);
    assert.equal(form.focused(), form.fields.province_code);
});

test('a failed or empty lookup still saves the pin and says "Pin saved. Please type your address below."', async () => {
    for (const answer of [new Error('offline'), { ok: false, status: 503, body: { status: 'failed' } }, { body: { status: 'ambiguous', fields: {}, regions: {} } }]) {
        const form = setup({ answer });
        form.click();
        await flush();
        assert.equal(form.status.textContent, MESSAGES.pinned, JSON.stringify(answer));
        assert.equal(form.pins.length, 1);
        assert.equal(form.focused(), form.fields.province_code);
    }
});

test('permission denied: the denied message, no pin', async () => {
    const form = setup({ error: { code: 1 }, answer: { body: {} } });
    form.click();
    await flush();
    assert.equal(form.status.textContent, MESSAGES.denied);
    assert.equal(form.box.dataset.state, 'error');
    assert.equal(form.pins.length, 0);
});
