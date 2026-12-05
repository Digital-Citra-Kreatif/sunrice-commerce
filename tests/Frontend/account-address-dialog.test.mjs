import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// My Account → Addresses (address-dialog): Add address and Edit open the address popup (the same shell as checkout's,
// partials.address-dialog) with the form filled; saving sends it with fetch, a 422 shows the errors under their fields
// in the popup, a success swaps the list and closes with a toast; the close button (×) does what Cancel does.
const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');

class Option {
    constructor(text, value) { Object.assign(this, { text, value, dataset: {} }); }
}

function element(props = {}) {
    const listeners = {};
    return {
        hidden: false,
        disabled: false,
        dataset: {},
        attributes: new Map(),
        listeners,
        focused: null,
        style: { setProperty() {}, removeProperty() {} },
        classList: { add() {}, remove() {}, contains: () => false, toggle() {} },
        setAttribute(name, value) { this.attributes.set(name, String(value)); },
        getAttribute(name) { return this.attributes.get(name) ?? null; },
        removeAttribute(name) { this.attributes.delete(name); },
        hasAttribute(name) { return this.attributes.has(name); },
        addEventListener(event, handler) { (listeners[event] ||= []).push(handler); },
        dispatchEvent(event) { (listeners[event.type] || []).forEach((handler) => handler(event)); return true; },
        appendChild() {},
        append() {},
        after() {},
        remove() { this.removed = true; },
        matches: () => false,
        querySelector: () => null,
        querySelectorAll: () => [],
        closest: () => null,
        contains: () => false,
        getClientRects: () => [1],
        scrollIntoView() {},
        focus(options) { this.focused = options ?? {}; },
        getBoundingClientRect: () => ({ top: 0, bottom: 0, left: 0, right: 0, height: 0 }),
        ...props,
    };
}

const fire = (target, name, event = {}) => { if (!event.type) event.type = name; (target.listeners[name] || []).forEach((handler) => handler(event)); };
const flush = () => new Promise((resolve) => setTimeout(resolve, 5));
const click = (target, extra = {}) => ({ button: 0, target: { closest: (selector) => (selector === '[data-commerce-address-open]' ? target : null) }, defaultPrevented: false, prevented: false, preventDefault() { this.prevented = true; }, ...extra });

function input(name, props = {}) {
    return element({ name, value: '', type: 'text', ...props });
}

function select(name, level) {
    const field = input(name, { options: [new Option('Choose', '')], tagName: 'SELECT' });
    field.dataset.commerceRegion = level;
    field.attributes.set('data-commerce-region', '');
    Object.defineProperty(field, 'length', { set(length) { this.options.length = length; this.value = ''; }, get() { return this.options.length; } });
    field.add = function (option) { this.options.push(option); };
    return field;
}

/** The Addresses page: Add + one Edit link, the list, the dialog with the form; `respond()` answers each fetch. */
function addressesPage({ respond, formOnPage = false, editingOnPage = false, disabled = '', locationUrl = null, position = null } = {}) {
    const calls = { fetches: [], toasts: [], events: [], replaced: [] };
    const fields = {
        label: input('address[label]'),
        name: input('address[name]'),
        phone: input('address[phone]'),
        country: input('address[country]', { value: 'ID' }),
        province_code: select('address[province_code]', 'province'),
        city_code: select('address[city_code]', 'city'),
        district_code: select('address[district_code]', 'district'),
        city: input('address[city]'),
        line1: input('address[line1]'),
        default_shipping: input('address[default_shipping]', { type: 'checkbox', checked: false }),
    };
    const errorSpans = [];
    fields.name.after = (span) => errorSpans.push(span);
    fields.line1.after = (span) => errorSpans.push(span);
    const method = input('_method', { disabled: !editingOnPage });
    const actions = element();
    const section = element({ hidden: !formOnPage });
    const locationButton = element();
    const locationStatus = element({ textContent: '' });
    Object.assign(locationStatus.dataset, { working: 'Finding…', review: 'Check the address.' });
    const locationBox = locationUrl ? element({
        hidden: true,
        querySelector: (selector) => ({ '[data-commerce-use-location]': locationButton, '[data-commerce-location-status]': locationStatus })[selector] ?? null,
    }) : null;
    if (locationBox) locationBox.dataset.url = locationUrl;
    const form = element({
        action: editingOnPage ? 'https://shop.test/account/addresses/5' : 'https://shop.test/account/addresses',
        closest: (selector) => (selector === '[data-commerce-address-form-section]' ? section : null),
        querySelector(selector) {
            if (selector === '[data-commerce-address-method]') return method;
            if (selector === '[data-commerce-location]') return locationBox;
            const match = selector.match(/^\[name="(.+)"\]$/);
            return match ? Object.values(fields).find((field) => field.name === match[1]) ?? null : null;
        },
        querySelectorAll(selector) {
            if (selector === '[name^="address["]') return Object.values(fields);
            if (selector === '[data-commerce-address-form-actions]') return [actions];
            if (selector === '[data-commerce-field-error]') return errorSpans.filter((span) => !span.removed);
            if (selector === '[aria-describedby]') return Object.values(fields).filter((field) => field.hasAttribute('aria-describedby'));
            if (selector === '[aria-invalid="true"]') return Object.values(fields).filter((field) => field.getAttribute('aria-invalid') === 'true');
            return [];
        },
        requestSubmit() { fire(this, 'submit', { preventDefault() { this.prevented = true; } }); },
    });
    const body = element({ scrollTop: 300, contains: () => false, append(node) { this.appended = node; } });
    const title = element({ textContent: 'Add an address' });
    const error = element({ hidden: true, textContent: '' });
    error.dataset.invalid = 'Check the highlighted fields.';
    error.dataset.saveFailed = 'We couldn’t save the address. Try again.';
    const apply = element();
    const cancel = element({ click() { if (!this.disabled) fire(this, 'click'); } });
    const close = element();
    const dialog = element({
        id: 'account-address-dialog',
        open: false,
        showModal() { this.open = true; },
        close() { this.open = false; fire(this, 'close'); },
        querySelector: (selector) => ({
            '[data-commerce-address-dialog-body]': body,
            '[data-commerce-address-dialog-title]': title,
            '[data-commerce-address-dialog-error]': error,
            '[data-commerce-apply-address]': apply,
            '[data-commerce-cancel-address]': cancel,
            '[data-commerce-close-address]': close,
        })[selector] ?? null,
        querySelectorAll: (selector) => (selector.startsWith('input[aria-invalid') ? Object.values(fields).filter((field) => field.getAttribute('aria-invalid') === 'true') : []),
    });
    Object.assign(dialog.dataset, { titleAdd: 'Add an address', titleEdit: 'Edit address', storeUrl: 'https://shop.test/account/addresses' });
    const template = element({ content: { firstElementChild: { cloneNode: () => element({ className: 'commerce-field__error' }) } } });

    const addLink = element({ isConnected: true });
    Object.assign(addLink.dataset, { action: 'https://shop.test/account/addresses', title: 'Add an address' });
    const editLink = element({ isConnected: true });
    Object.assign(editLink.dataset, {
        addressId: '5', action: 'https://shop.test/account/addresses/5', title: 'Edit address',
        address: JSON.stringify({ label: 'Rumah', name: 'Ana', country: 'ID', province_code: '32', province: 'Jawa Barat', city_code: '32.73', city: 'Kota Bandung', district_code: '32.73.01', district: 'Sukasari', line1: 'Jl. Sarijadi 1', default_shipping: true }),
    });
    let links = [addLink, editLink];
    const newEdit = element({ isConnected: true });
    newEdit.dataset.addressId = '5';
    const list = element({ innerHTML: '<div>old</div>' });
    const book = element({
        querySelector(selector) {
            if (selector === 'dialog[data-commerce-account-address-dialog]') return dialog;
            if (selector === 'form[data-commerce-address-form]') return form;
            if (selector === 'template[data-commerce-field-error-template]') return template;
            if (selector === '[data-commerce-address-list]') return list;
            if (selector === '[data-commerce-address-open][data-address-id="5"]') return links.find((link) => link.dataset.addressId === '5') ?? null;
            if (selector === '[data-commerce-address-open]:not([data-address-id])') return addLink;
            return null;
        },
        querySelectorAll(selector) {
            if (selector === '[data-commerce-address-open]') return links;
            if (selector === '[data-commerce-address-open][data-address-id]') return links.filter((link) => link.dataset.addressId);
            return [];
        },
        dispatchEvent: (event) => { calls.events.push(event); return true; },
    });

    const document = {
        currentScript: { getAttribute: (name) => (name === 'data-commerce-disable' && disabled ? disabled : null) },
        documentElement: element(),
        body: element(),
        addEventListener() {},
        dispatchEvent: (event) => { if (event.type === 'commerce:toast') calls.toasts.push(event.detail.message); return true; },
        getElementById: () => null,
        querySelector: () => null,
        querySelectorAll: (selector) => (selector === '[data-commerce-address-book]' ? [book] : []),
        createElement: () => element(),
    };
    const location = { href: 'https://shop.test/account/addresses?edit=5', pathname: '/account/addresses', search: editingOnPage ? '?edit=5' : '' };
    const history = { state: null, replaceState: (state, unused, url) => calls.replaced.push(url) };
    runInNewContext(theme, {
        document,
        location,
        history,
        window: element({ location, history, matchMedia: () => ({ matches: false }), requestAnimationFrame: () => 0, innerHeight: 800, isSecureContext: true }),
        navigator: { geolocation: { getCurrentPosition: (success) => success({ coords: position }) } },
        AbortController,
        fetch: (url, options) => { calls.fetches.push({ url, options }); return respond(url, options); },
        IntersectionObserver: class { observe() {} disconnect() {} },
        ResizeObserver: class { observe() {} },
        MutationObserver: class { observe() {} },
        CustomEvent: class { constructor(type, init) { this.type = type; Object.assign(this, init); } },
        Event: class { constructor(type) { this.type = type; } },
        Option,
        URL,
        URLSearchParams,
        FormData: class { constructor(target) { this.form = target; } },
        AbortSignal,
        // The location lookup's 6.5s give-up timer never fires here.
        setTimeout: (callback, ms) => { if (!(ms > 5000)) callback(); return 0; },
        clearTimeout() {},
        getComputedStyle: () => ({ display: 'block', visibility: 'visible' }),
    });

    return { locationBox, locationButton, locationStatus, book, calls, fields, method, actions, section, form, body, title, error, apply, cancel, close, dialog, addLink, editLink, newEdit, list, errorSpans,
        swapLinks: () => { editLink.isConnected = false; links = [addLink, newEdit]; } };
}

const json = (status, body) => Promise.resolve({ ok: status >= 200 && status < 300, status, json: () => Promise.resolve(body) });

test('the form moves into the popup and its own buttons hide; the links announce the dialog', () => {
    const page = addressesPage({ respond: () => json(200, {}) });
    assert.equal(page.body.appended, page.form);
    assert.equal(page.actions.hidden, true);
    assert.equal(page.form.noValidate, true);
    assert.equal(page.addLink.getAttribute('aria-haspopup'), 'dialog');
    assert.equal(page.editLink.getAttribute('aria-controls'), 'account-address-dialog');
    assert.equal(page.dialog.open, false);
});

test('Edit opens the popup filled with the address and PUTs to its url; Add resets it to an empty POST', () => {
    const page = addressesPage({ respond: () => json(200, {}) });
    const event = click(page.editLink);
    fire(page.book, 'click', event);
    assert.equal(event.prevented, true);
    assert.equal(page.dialog.open, true);
    assert.equal(page.title.textContent, 'Edit address');
    assert.equal(page.form.action, 'https://shop.test/account/addresses/5');
    assert.equal(page.method.disabled, false);
    assert.equal(page.fields.label.value, 'Rumah');
    assert.equal(page.fields.line1.value, 'Jl. Sarijadi 1');
    assert.equal(page.fields.default_shipping.checked, true);
    // The region chain gets its saved choice (name + code) before the country reloads the options.
    assert.equal(page.fields.city_code.value, '32.73');
    assert.equal(page.fields.city_code.options.at(-1).text, 'Kota Bandung');
    assert.equal(page.fields.district_code.value, '32.73.01');

    page.cancel.click();
    assert.equal(page.dialog.open, false);
    assert.ok(page.editLink.focused, 'focus goes back to Edit');

    fire(page.book, 'click', click(page.addLink));
    assert.equal(page.dialog.open, true);
    assert.equal(page.title.textContent, 'Add an address');
    assert.equal(page.form.action, 'https://shop.test/account/addresses');
    assert.equal(page.method.disabled, true);
    assert.equal(page.fields.label.value, '');
    assert.equal(page.fields.line1.value, '');
    assert.equal(page.fields.country.value, 'ID');
    assert.equal(page.fields.city_code.value, '');
    assert.equal(page.fields.default_shipping.checked, false);
});

test('a modified click follows the link (new tab) instead of opening the popup', () => {
    const page = addressesPage({ respond: () => json(200, {}) });
    const event = click(page.editLink, { ctrlKey: true });
    fire(page.book, 'click', event);
    assert.equal(event.prevented, false);
    assert.equal(page.dialog.open, false);
});

test('the close button (×) does what Cancel does, and both are off while saving', async () => {
    let answer;
    const page = addressesPage({ respond: () => new Promise((resolve) => { answer = resolve; }) });
    fire(page.book, 'click', click(page.editLink));
    fire(page.close, 'click');
    assert.equal(page.dialog.open, false);
    assert.ok(page.editLink.focused);

    fire(page.book, 'click', click(page.editLink));
    fire(page.apply, 'click');
    assert.equal(page.calls.fetches.length, 1);
    assert.equal(page.cancel.disabled, true);
    assert.equal(page.close.disabled, true);
    fire(page.close, 'click');
    const escape = { prevented: false, preventDefault() { this.prevented = true; } };
    fire(page.dialog, 'cancel', escape);
    assert.equal(escape.prevented, true, 'Escape waits for the save');
    assert.equal(page.dialog.open, true);
    answer({ ok: false, status: 500, json: () => Promise.resolve({}) });
    await flush();
    assert.equal(page.close.disabled, false);
});

test('a 422 shows each error under its field inside the popup and focuses the first', async () => {
    const page = addressesPage({ respond: () => json(422, { message: 'The name field is required.', errors: { 'address.name': ['Isi nama penerima.'], 'address.line1': ['Isi alamat.'] } }) });
    fire(page.book, 'click', click(page.addLink));
    fire(page.apply, 'click');
    const sent = page.calls.fetches[0];
    assert.equal(sent.url, 'https://shop.test/account/addresses');
    assert.equal(sent.options.method, 'POST');
    assert.equal(sent.options.headers.Accept, 'application/json');
    assert.equal(sent.options.body.form, page.form);
    await flush();

    assert.equal(page.dialog.open, true);
    assert.equal(page.errorSpans.length, 2);
    assert.equal(page.errorSpans[0].textContent, 'Isi nama penerima.');
    assert.equal(page.errorSpans[0].id, 'commerce-error-address-name');
    assert.equal(page.fields.name.getAttribute('aria-invalid'), 'true');
    assert.equal(page.fields.name.getAttribute('aria-describedby'), 'commerce-error-address-name');
    assert.equal(page.error.hidden, false);
    assert.equal(page.error.textContent, 'Check the highlighted fields.');
    assert.ok(page.fields.name.focused, 'the first invalid field takes focus');
    assert.equal(page.list.innerHTML, '<div>old</div>');

    // Opening again clears the old messages.
    page.cancel.click();
    fire(page.book, 'click', click(page.addLink));
    assert.equal(page.errorSpans.every((span) => span.removed), true);
    assert.equal(page.fields.name.hasAttribute('aria-invalid'), false);
    assert.equal(page.fields.name.hasAttribute('aria-describedby'), false);
});

test('a success swaps the list, closes, toasts, and focus goes to the new Edit link', async () => {
    const page = addressesPage({ respond: () => json(200, { message: 'Alamat disimpan.', id: 5, count: 1, html: '<div>new list</div>' }) });
    fire(page.book, 'click', click(page.editLink));
    page.swapLinks();
    fire(page.form, 'submit', { preventDefault() {} });
    await flush();

    assert.equal(page.list.innerHTML, '<div>new list</div>');
    assert.equal(page.dialog.open, false);
    assert.deepEqual(page.calls.toasts, ['Alamat disimpan.']);
    assert.ok(page.newEdit.focused, 'focus on the swapped-in Edit link');
    assert.equal(page.newEdit.getAttribute('aria-haspopup'), 'dialog');
    assert.equal(page.calls.events.find((event) => event.type === 'commerce:address-saved').detail.id, 5);
});

test('a failed request keeps the popup open with the save-failed message', async () => {
    const page = addressesPage({ respond: () => Promise.reject(new Error('offline')) });
    fire(page.book, 'click', click(page.addLink));
    fire(page.apply, 'click');
    await flush();
    assert.equal(page.dialog.open, true);
    assert.equal(page.error.hidden, false);
    assert.equal(page.error.textContent, 'We couldn’t save the address. Try again.');
});

test('the page form for ?edit=N (no-JS link, server errors) opens in the popup on load', async () => {
    const page = addressesPage({ formOnPage: true, editingOnPage: true, respond: () => json(200, { message: 'Saved', id: 5, html: '<p>x</p>' }) });
    assert.equal(page.section.hidden, true);
    assert.equal(page.dialog.open, true);
    assert.equal(page.title.textContent, 'Edit address');
    fire(page.apply, 'click');
    await flush();
    assert.deepEqual(page.calls.replaced, ['/account/addresses'], 'the ?edit= address leaves the URL');
});

test('switched off (address-dialog), the links and the form stay plain', () => {
    const page = addressesPage({ disabled: 'address-dialog', respond: () => json(200, {}) });
    assert.equal(page.body.appended, undefined);
    const event = click(page.editLink);
    fire(page.book, 'click', event);
    assert.equal(event.prevented, false);
    assert.equal(page.dialog.open, false);
});

test('checkout\'s address dialog wires its close button to Cancel', () => {
    assert.match(theme, /closeButton\?\.addEventListener\('click', function \(\) \{ cancel\.click\(\); \}\);/);
    assert.match(theme, /applyButton\.disabled = cancel\.disabled = true;\s+if \(closeButton\) closeButton\.disabled = true;/);
});

test('the popup offers "Use my location" like checkout: it fills the empty fields from the account lookup', async () => {
    const page = addressesPage({
        locationUrl: '/account/addresses/location',
        position: { latitude: -6.87, longitude: 107.58, accuracy: 20 },
        respond: (url) => json(200, url === '/account/addresses/location' ? {
            status: 'review',
            fields: { country: 'ID', province_code: '32', city_code: '32.73', district_code: '32.73.01', line1: 'Jl. Sarijadi 1' },
            regions: { province: 'Jawa Barat', city: 'Kota Bandung', district: 'Sukasari' },
        } : {}),
    });
    assert.equal(page.locationBox.hidden, true);

    fire(page.book, 'click', click(page.addLink));
    assert.equal(page.dialog.open, true);
    assert.equal(page.locationBox.hidden, false);

    fire(page.locationButton, 'click');
    await flush();
    const lookup = page.calls.fetches.find((call) => call.url === '/account/addresses/location');
    assert.ok(lookup);
    assert.deepEqual(JSON.parse(lookup.options.body), { latitude: -6.87, longitude: 107.58, accuracy: 20 });
    assert.equal(page.fields.line1.value, 'Jl. Sarijadi 1');
    assert.equal(page.fields.district_code.value, '32.73.01');
    assert.equal(page.fields.city_code.options.at(-1).text, 'Kota Bandung');
    assert.equal(page.locationStatus.textContent, 'Check the address.');

    // Closed: hidden until the popup opens again.
    page.dialog.close();
    assert.equal(page.locationBox.hidden, true);
});

test('without a lookup URL the account popup shows no location button', () => {
    const page = addressesPage({ respond: () => json(200, {}) });
    fire(page.book, 'click', click(page.addLink));
    assert.equal(page.locationBox, null);
    assert.equal(page.dialog.open, true);
});
