import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// Map pins on delivery addresses (partials.address-pin, docs/addresses.md#map-pins): commerce.js decides when a pin no
// longer belongs to its address (pinMoved, the same rule as Support\MapPin::changedSubstantially) and loads
// commerce-map.js only when the shopper opens a map; commerce-map.js drives Leaflet (or Google Maps) with one marker.
const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
const mapScript = readFileSync(new URL('../../stubs/theme/commerce-map.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../../stubs/theme/commerce.css', import.meta.url), 'utf8');

function extract(source, name) {
    const start = source.indexOf(`    function ${name}(`);
    assert.ok(start > 0, `${name} is in the file`);
    const end = source.indexOf('\n    }\n', start);
    return new Function(`${source.slice(start, end + 7)}; return ${name};`)();
}

test('a pin is dropped when the address moves, kept for corrections and for filling in blanks', () => {
    const pinMoved = extract(mapScript, 'pinMoved');
    const before = { country: 'ID', city_code: '32.73', district_code: '32.73.01', city: '', line1: 'Jl. Sarijadi 1' };
    assert.equal(pinMoved(before, { ...before, line1: 'Jl Sarijadi No. 1' }), false);
    assert.equal(pinMoved(before, { ...before, line1: 'Jl. Sarijadi 12, Blok C' }), false);
    assert.equal(pinMoved(before, { ...before, line1: 'Jl. Ir. H. Juanda 108' }), true);
    assert.equal(pinMoved(before, { ...before, district_code: '32.73.02' }), true);
    assert.equal(pinMoved(before, { ...before, district_code: '' }), true);
    assert.equal(pinMoved(before, { ...before, country: 'SG' }), true);
    // Use my location on an empty form: typing the street afterwards keeps the pin.
    assert.equal(pinMoved({ country: 'ID', city_code: '', district_code: '', city: '', line1: '' }, before), false);
});

test('product pages get no pin code: commerce.js loads commerce-map.js only for a pin row, the map loads when the popup opens', () => {
    assert.match(theme, /patternOff\('map-pin', box\)/);
    assert.doesNotMatch(theme, /leaflet\.(js|css)/);
    assert.doesNotMatch(theme, /maps\.googleapis\.com/);
    assert.doesNotMatch(theme, /function pinMoved/);
    // commerce.js only loads commerce-map.js from inside enhancePin, which needs a [data-commerce-pin] row.
    const enhance = theme.indexOf('    function enhancePin(');
    assert.ok(enhance > 0 && theme.indexOf('loadMapScript(config.script)') > enhance);
    assert.equal(theme.split('loadMapScript(').length - 1, 2);
    // commerce-map.js creates the map only in open(), which sync() calls once the popup is open.
    assert.equal(mapScript.split('create(canvas').length - 1, 1);
    assert.match(mapScript, /function open\(\) \{[\s\S]*?return create\(canvas/);
    assert.match(mapScript, /if \(!options\.dialog \|\| options\.dialog\.open\) open\(\);/);
    // The preview's height is reserved in CSS and shown before the popup opens: nothing moves when tiles arrive.
    assert.match(css, /\.commerce-pin__map \{[^}]*height: var\(--commerce-pin-map-height, 160px\)/);
    assert.match(theme, /\[data-commerce-pin-preview\], \[data-commerce-pin-row\]'\)\.forEach\(function \(el\) \{ el\.hidden = false; \}\)/);
});

test('Use my location: a full-width button with an icon and helper text, styled for each state', () => {
    assert.match(css, /\.commerce-location__button \{[^}]*width: 100%;[^}]*min-height: 44px;/);
    assert.match(css, /\.commerce-location\[data-state="working"\] \.commerce-location__spinner/);
    assert.match(css, /\.commerce-location\[data-state="done"\] \.commerce-location__status/);
    assert.match(css, /\.commerce-location\[data-state="error"\] \.commerce-location__status/);
    // :hover only where hovering exists (no sticky grey after a tap).
    assert.match(css, /@media \(hover: hover\) \{ \.commerce-location__button:hover/);
});

function fakeLeaflet() {
    const calls = { tiles: null, removed: false, prefix: null };
    let clickHandler = null;
    const markerListeners = {};
    const point = (x, y) => ({ x, y, add: ([dx, dy]) => point(x + dx, y + dy) });
    const marker = {
        at: { lat: 0, lng: 0 },
        addTo() { return this; },
        getElement: () => ({ setAttribute() {} }),
        on(event, handler) { markerListeners[event] = handler; },
        setLatLng(at) { this.at = at; },
        getLatLng() { return this.at; },
    };
    const containerListeners = {};
    const container = {
        attrs: {},
        setAttribute(name, value) { this.attrs[name] = value; },
        addEventListener(event, handler) { containerListeners[event] = handler; },
        removeEventListener(event) { delete containerListeners[event]; },
    };
    const map = {
        attributionControl: { setPrefix(prefix) { calls.prefix = prefix; } },
        on(event, handler) { if (event === 'click') clickHandler = handler; },
        getContainer: () => container,
        // 1 px = 0.001° for the test.
        latLngToContainerPoint: (at) => point(at.lng * 1000, -at.lat * 1000),
        containerPointToLatLng: (p) => ({ lat: -p.y / 1000, lng: p.x / 1000 }),
        panInside() {},
        invalidateSize() {},
        remove() { calls.removed = true; },
    };
    const L = {
        map: (element, options) => { calls.map = options; return map; },
        tileLayer: (url, options) => { calls.tiles = { url, options }; return { addTo() {} }; },
        divIcon: (options) => options,
        marker: (centre, options) => { marker.at = Array.isArray(centre) ? { lat: centre[0], lng: centre[1] } : centre; calls.marker = options; return marker; },
    };
    return { L, calls, marker, click: (latlng) => clickHandler({ latlng }), drag: () => markerListeners.dragend(), key: (event) => containerListeners.keydown(event) };
}

function loadMap(L) {
    const appended = [];
    const document = {
        head: { append: (node) => { appended.push(node); setTimeout(() => node.onload?.(), 0); } },
        createElement: (tag) => ({ tag, remove() {} }),
    };
    const window = { L };
    runInNewContext(mapScript, { window, document, setTimeout, Promise, encodeURIComponent, Event: class { constructor(type, init) { this.type = type; Object.assign(this, init); } }, JSON, Math, fetch: () => Promise.resolve(null) });
    return { CommerceMap: window.CommerceMap, appended };
}

test('commerce-map.js: Leaflet with credited tiles, no prefetch, a draggable pin moved by tap and arrow keys', async () => {
    const fake = fakeLeaflet();
    const { CommerceMap, appended } = loadMap(fake.L);
    let moves = 0;
    const picker = await CommerceMap.create({}, {
        provider: 'leaflet', leaflet: { js: '/vendor/commerce/theme/leaflet.js?v=1', css: '/vendor/commerce/theme/leaflet.css?v=1' },
        tiles: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', attribution: '&copy; OpenStreetMap contributors',
        centre: [-6.89, 107.61], zoom: 17, markerLabel: 'Delivery pin', onMove: () => moves++,
    });
    assert.deepEqual(appended.map((node) => node.src || node.href), ['/vendor/commerce/theme/leaflet.css?v=1', '/vendor/commerce/theme/leaflet.js?v=1']);
    assert.equal(fake.calls.tiles.options.attribution, '&copy; OpenStreetMap contributors');
    assert.equal(fake.calls.tiles.options.keepBuffer, 1);
    assert.equal(fake.calls.tiles.options.referrerPolicy, 'strict-origin-when-cross-origin');
    assert.equal(fake.calls.marker.draggable, true);
    assert.deepEqual([...picker.point()], [-6.89, 107.61]);
    assert.equal(picker.moved(), false);

    fake.click({ lat: -6.9, lng: 107.62 });
    assert.deepEqual([...picker.point()], [-6.9, 107.62]);
    assert.equal(picker.moved(), true);

    let prevented = false;
    fake.key({ key: 'ArrowRight', shiftKey: false, preventDefault() { prevented = true; }, stopPropagation() {} });
    assert.equal(prevented, true);
    assert.ok(Math.abs(picker.point()[1] - 107.632) < 1e-9, 'moved 12 px east');
    fake.key({ key: 'ArrowUp', shiftKey: true, preventDefault() {}, stopPropagation() {} });
    assert.ok(Math.abs(picker.point()[0] - -6.84) < 1e-9, 'Shift moves 60 px');
    fake.drag();
    assert.equal(moves, 4);

    picker.destroy();
    assert.equal(fake.calls.removed, true);

    // A second map reuses the loaded files.
    await CommerceMap.create({}, { provider: 'leaflet', leaflet: { js: '/vendor/commerce/theme/leaflet.js?v=1', css: '/vendor/commerce/theme/leaflet.css?v=1' }, centre: [0, 1], zoom: 5 });
    assert.equal(appended.length, 2);
});

function node(props = {}) {
    const listeners = {};
    return {
        hidden: false, disabled: false, value: '', textContent: '', dataset: {}, attributes: {},
        setAttribute(name, value) { this.attributes[name] = String(value); },
        addEventListener(event, handler) { (listeners[event] ||= []).push(handler); },
        dispatchEvent(event) { (listeners[event.type] || []).forEach((handler) => handler(event)); return true; },
        fire(type, target) { (listeners[type] || []).forEach((handler) => handler({ type, target })); },
        focus() {},
        ...props,
    };
}

function loadPinMap(L, fetch) {
    const document = {
        head: { append: (node) => { setTimeout(() => node.onload?.(), 0); } },
        createElement: (tag) => ({ tag, remove() {} }),
    };
    const window = { L };
    runInNewContext(mapScript, {
        window, document, Promise, encodeURIComponent, JSON, Math, fetch,
        setTimeout: (fn) => setTimeout(fn, 0), clearTimeout,
        Event: class { constructor(type, init) { this.type = type; Object.assign(this, init); } },
    });
    return window.CommerceMap;
}
const flush = () => new Promise((resolve) => setTimeout(resolve, 5));

test('the inline map: shown at once, the pin moved in place, checked against the address, confirmed before saving', async () => {
    const fake = fakeLeaflet();
    const map = fake.L.map;
    fake.L.map = (element, options) => Object.assign(map(element, options), { setView() {}, getCenter: () => ({ lat: 0, lng: 0 }), panTo() {}, getZoom: () => 17 });
    fake.marker.remove = () => {};
    const sent = [];
    const answers = {
        '/rev': () => ({ status: 'review', fields: { country: 'ID', city_code: '32.73', district_code: '32.73.02' }, regions: { city: 'Kota Bandung', district: 'Coblong' } }),
        '/loc': () => ({ status: 'address', latitude: -6.86, longitude: 107.59 }),
    };
    const fetch = (url, init) => {
        sent.push(url);
        return Promise.resolve({ ok: true, json: () => Promise.resolve(answers[url](JSON.parse(init.body))) });
    };
    const CommerceMap = loadPinMap(fake.L, fetch);

    const fields = { latitude: node(), longitude: node(), pin_source: node() };
    const note = node({ dataset: { check: 'Check the pin is at your door.', tap: 'Tap the map at your door to set the pin.', loading: 'Loading…', moved: 'Pin moved to the address.' } });
    const parts = {
        preview: node({ hidden: true, classList: { toggle: () => true, remove() {} } }), map: node({ dataset: {} }), expand: node({ dataset: { expand: 'Expand map' } }),
        row: node({ hidden: true }), note, remove: node(), offer: node({ hidden: true }), move: node(),
        warning: node({ hidden: true, dataset: { required: 'Fix the pin or the address first.' } }),
        'warning-text': node({ dataset: { template: 'The pin is in :pin, but your address says :address.' } }), fix: node(), keep: node(),
    };
    const box = node({
        dataset: { prefix: 'address' },
        contains: (el) => Object.values(fields).includes(el) || Object.values(parts).includes(el),
        querySelector: (selector) => parts[/data-commerce-pin-([\w-]+)\]$/.exec(selector)?.[1]] ?? fields[/pin-field="(\w+)"/.exec(selector)?.[1]] ?? null,
    });
    const confirmBox = node({ checked: false, disabled: true, dataset: { required: 'Tick “Address and pin are correct”.' } });
    const confirm = node({ hidden: true, contains: (el) => el === confirmBox, querySelector: () => confirmBox });
    const text = {
        country: node({ value: 'ID' }), province_code: node({ value: '32' }), state: node(), city: node(),
        city_code: node({ value: '32.73', selectedOptions: [{ text: 'Kota Bandung' }] }),
        district_code: node({ value: '32.73.09', selectedOptions: [{ text: 'Sukajadi' }] }),
        line1: node({ value: 'Jl. Ir. H. Juanda 108' }),
    };
    const scope = node({ querySelector: (selector) => selector === '[data-commerce-pin-confirm]' ? confirm : (text[/\[(\w+)\]"\]$/.exec(selector)?.[1]] ?? null) });
    const dialog = node({ open: true });

    const pin = CommerceMap.pin(scope, box, { csrf: () => 'token', dialog, reverse: '/rev',
        config: { provider: 'leaflet', leaflet: { js: 'l.js', css: 'l.css' }, tiles: 'https://tile/{z}/{x}/{y}.png', locate: '/loc' } });
    assert.equal(parts.preview.hidden, false, 'the reserved box shows before the map loads');

    // A new address, no pin yet: the map opens on the typed address, the guess is shown but not saved.
    pin.sync(true);
    await flush(); await flush();
    assert.equal(fields.latitude.value, '');
    assert.deepEqual([fake.marker.at.lat, fake.marker.at.lng], [-6.86, 107.59]);
    assert.equal(note.textContent, 'Check the pin is at your door.');
    assert.equal(confirm.hidden, false, 'confirming the guess saves it');

    // Use my location: the pin is saved; its kecamatan (Coblong) isn't the address's (Sukajadi): a warning that must be answered.
    pin.set(-6.8925552, 107.6135454, 'gps');
    await flush();
    assert.deepEqual([fields.latitude.value, fields.pin_source.value], ['-6.8925552', 'gps']);
    assert.equal(parts.warning.hidden, false);
    assert.equal(parts['warning-text'].textContent, 'The pin is in Coblong, but your address says Sukajadi.');
    assert.equal(pin.problem(), 'Fix the pin or the address first.');
    parts.keep.fire('click', parts.keep);
    assert.equal(parts.warning.hidden, true);
    assert.equal(confirmBox.checked, true, '"The pin is right" confirms it');
    assert.equal(pin.problem(), '');
    confirmBox.checked = false;
    assert.equal(pin.problem(), 'Tick “Address and pin are correct”.');

    // A tap on the map moves the pin itself (no separate step).
    fake.click({ lat: -6.8930, lng: 107.6140 });
    assert.deepEqual([fields.latitude.value, fields.pin_source.value], ['-6.893', 'map']);

    // Rewriting the street: offer to move the pin to the new address.
    text.line1.value = 'Jl. Setiabudi 200';
    scope.fire('input', text.line1);
    await flush(); await flush();
    assert.equal(parts.offer.hidden, false);
    parts.move.fire('click', parts.move);
    assert.deepEqual([fields.latitude.value, fields.longitude.value, fields.pin_source.value], ['-6.86', '107.59', 'geocoded']);
    assert.equal(note.textContent, 'Pin moved to the address.');
    assert.equal(parts.offer.hidden, true);

    parts.remove.fire('click', parts.remove);
    assert.deepEqual([fields.latitude.value, fields.pin_source.value, parts.remove.hidden], ['', '', true]);
    assert.equal(note.textContent, 'Tap the map at your door to set the pin.');
});

test('a pin thumbnail is 3×2 lazy tiles with the point in the middle, as on the server', () => {
    const CommerceMap = loadPinMap({}, () => Promise.resolve(null));
    const appended = [];
    const created = [];
    const doc = { createElement: (tag) => { const el = { tag, style: {}, append(...nodes) { (this.children ||= []).push(...nodes); }, setAttribute() {} }; created.push(el); return el; } };
    const element = { replaceChildren() {}, append: (...nodes) => appended.push(...nodes) };
    const ctx = { window: {}, document: doc, Promise, Math, JSON, setTimeout, clearTimeout, encodeURIComponent, isFinite, String };
    runInNewContext(mapScript, ctx);
    assert.equal(ctx.window.CommerceMap.thumbnail(element, -6.8925552, 107.6135454, { tiles: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', attribution: '&copy; OpenStreetMap contributors' }), true);
    const images = created.filter((el) => el.tag === 'img');
    assert.equal(images.length, 6);
    assert.ok(images.every((img) => img.loading === 'lazy' && img.src.startsWith('https://tile.openstreetmap.org/16/')));
    assert.equal(images[0].src, 'https://tile.openstreetmap.org/16/52357/34025.png');
    assert.equal(appended.at(-1).textContent, '© OpenStreetMap contributors');
    assert.equal(CommerceMap.thumbnail(element, -6.9, 107.6, {}), false, 'no tiles, no picture');
});

// Henry: "the confirmation checkbox pin is gone after clicked". Editing a saved address without a pin, the pin
// guessed from the address asks "Address and pin are correct"; ticking it saved the guess, after which nothing seemed
// to need confirming, so the box hid itself, got disabled and its tick was never sent.
function pinForm({ confirmed = false } = {}) {
    const fake = fakeLeaflet();
    const map = fake.L.map;
    fake.L.map = (element, options) => Object.assign(map(element, options), { setView() {}, getCenter: () => ({ lat: 0, lng: 0 }), panTo() {}, getZoom: () => 17 });
    fake.marker.remove = () => {};
    const answers = {
        '/rev': () => ({ status: 'review', fields: { country: 'ID', city_code: '32.01', district_code: '32.01.24' }, regions: { city: 'Kabupaten Bogor', district: 'Ciawi' } }),
        '/loc': () => ({ status: 'address', latitude: -6.6977, longitude: 106.8603 }),
    };
    const fetch = (url, init) => Promise.resolve({ ok: true, json: () => Promise.resolve(answers[url](JSON.parse(init.body))) });
    const CommerceMap = loadPinMap(fake.L, fetch);
    const fields = { latitude: node(), longitude: node(), pin_source: node() };
    const note = node({ dataset: { check: 'Check the pin is at your door.', tap: 'Tap the map.', loading: 'Loading…', moved: 'Pin moved.' } });
    const parts = {
        preview: node({ hidden: true, classList: { toggle: () => true, remove() {} } }), map: node({ dataset: {} }), expand: node({ dataset: { expand: 'Expand map' } }),
        row: node({ hidden: true }), note, remove: node(), offer: node({ hidden: true }), move: node(),
        warning: node({ hidden: true, dataset: { required: 'Fix the pin.' } }),
        'warning-text': node({ dataset: { template: 'The pin is in :pin, but your address says :address.' } }), fix: node(), keep: node(),
    };
    const box = node({
        dataset: { prefix: 'address' },
        contains: (el) => Object.values(fields).includes(el) || Object.values(parts).includes(el),
        querySelector: (selector) => parts[/data-commerce-pin-([\w-]+)\]$/.exec(selector)?.[1]] ?? fields[/pin-field="(\w+)"/.exec(selector)?.[1]] ?? null,
    });
    const confirmBox = node({ checked: confirmed, disabled: true, dataset: { required: 'Tick “Address and pin are correct”.' } });
    const confirm = node({ hidden: true, contains: (el) => el === confirmBox, querySelector: () => confirmBox });
    const text = {
        country: node({ value: 'ID' }), province_code: node({ value: '32' }), state: node(), city: node(),
        city_code: node({ value: '32.01', selectedOptions: [{ text: 'Kabupaten Bogor' }] }),
        district_code: node({ value: '32.01.24', selectedOptions: [{ text: 'Ciawi' }] }),
        line1: node({ value: 'Jl. Raya Puncak No. 10' }),
    };
    const scope = node({
        querySelector: (selector) => selector === '[data-commerce-pin-confirm]' ? confirm : (text[/\[(\w+)\]"\]$/.exec(selector)?.[1]] ?? null),
        querySelectorAll: () => [],
    });
    const dialog = node({ open: true });
    const pin = CommerceMap.pin(scope, box, { csrf: () => 'token', dialog, reverse: '/rev',
        config: { provider: 'leaflet', leaflet: { js: 'l.js', css: 'l.css' }, tiles: 'https://tile/{z}/{x}/{y}.png', locate: '/loc' } });
    const tick = (checked) => { confirmBox.checked = checked; confirmBox.fire('change', confirmBox); };
    const state = () => ({ shown: !confirm.hidden, checked: confirmBox.checked, enabled: !confirmBox.disabled });
    return { pin, fake, fields, text, scope, tick, state, dialog };
}

test('regression: "Address and pin are correct" stays visible and ticked after ticking, and can be unticked', async () => {
    const form = pinForm();
    // Edit a saved address that has no pin: the map shows a pin guessed from the address.
    form.pin.sync(false);
    await flush(); await flush();
    assert.equal(form.fields.latitude.value, '');
    assert.deepEqual(form.state(), { shown: true, checked: false, enabled: true });
    assert.equal(form.pin.problem(), '', 'a guessed pin is not saved unless confirmed, so saving is allowed');

    form.tick(true);
    assert.deepEqual([form.fields.latitude.value, form.fields.pin_source.value], ['-6.6977', 'geocoded'], 'confirming saves the guessed pin');
    assert.deepEqual(form.state(), { shown: true, checked: true, enabled: true }, 'still there, still ticked, still sent');

    form.tick(false);
    assert.deepEqual(form.state(), { shown: true, checked: false, enabled: true }, 'can be unticked');
    form.tick(true);
    assert.deepEqual(form.state(), { shown: true, checked: true, enabled: true });
});

test('regression: moving the pin after confirming unticks the box but keeps it visible', async () => {
    const form = pinForm();
    form.pin.sync(false);
    await flush(); await flush();
    form.tick(true);
    form.fake.click({ lat: -6.698, lng: 106.861 });
    assert.equal(form.fields.pin_source.value, 'map');
    assert.deepEqual(form.state(), { shown: true, checked: false, enabled: true });
    assert.equal(form.pin.problem(), '', 'an existing address: the moved pin may be saved without the tick');
    // Use my location moving it: the same.
    form.tick(true);
    form.pin.set(-6.6612, 106.8527, 'gps');
    assert.deepEqual(form.state(), { shown: true, checked: false, enabled: true });
});

test('regression: the tick survives closing and reopening the popup, a failed save and a checkout refresh', async () => {
    const form = pinForm();
    form.pin.sync(true);   // a new address
    form.pin.set(-6.6612, 106.8527, 'gps');
    await flush(); await flush();
    assert.deepEqual(form.state(), { shown: true, checked: false, enabled: true });
    assert.equal(form.pin.problem(), 'Tick “Address and pin are correct”.');
    form.tick(true);
    assert.equal(form.pin.problem(), '');

    // Cancel and open the same address again, or the save failed and the popup is filled again (sync).
    form.dialog.fire('close', form.dialog);
    form.pin.sync(true);
    await flush(); await flush();
    assert.deepEqual(form.state(), { shown: true, checked: true, enabled: true });
    assert.equal(form.pin.problem(), '');

    // A small correction of the street keeps it; rewriting the address asks again.
    form.text.line1.value = 'Jl. Raya Puncak No. 10, Blok C';
    form.scope.fire('input', form.text.line1);
    await new Promise((resolve) => setTimeout(resolve, 20));
    assert.deepEqual(form.state(), { shown: true, checked: true, enabled: true });
    form.text.line1.value = 'Jl. Veteran 3';
    form.scope.fire('input', form.text.line1);
    await new Promise((resolve) => setTimeout(resolve, 20));
    assert.deepEqual(form.state(), { shown: true, checked: false, enabled: true });

    // Another address in the same popup: its own confirmation.
    form.pin.set(-6.6612, 106.8527, 'gps');
    form.tick(true);
    form.text.line1.value = 'Jl. Sudirman 1';
    form.pin.sync(true);
    await flush(); await flush();
    assert.equal(form.state().checked, false);
});

test('regression: ticked before a server validation error, ticked when the popup reopens with the errors', async () => {
    const form = pinForm({ confirmed: true });
    form.fields.latitude.value = '-6.6612';
    form.fields.longitude.value = '106.8527';
    form.fields.pin_source.value = 'gps';
    form.pin.sync(true);
    await flush(); await flush();
    assert.deepEqual(form.state(), { shown: true, checked: true, enabled: true });
});
