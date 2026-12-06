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

test('product pages get no pin code: commerce.js loads commerce-map.js only for a pin row, Leaflet loads when the map opens', () => {
    assert.match(theme, /patternOff\('map-pin', box\)/);
    assert.doesNotMatch(theme, /leaflet\.(js|css)/);
    assert.doesNotMatch(theme, /maps\.googleapis\.com/);
    assert.doesNotMatch(theme, /function pinMoved/);
    // commerce.js only loads commerce-map.js from inside enhancePin, which needs a [data-commerce-pin] row.
    const enhance = theme.indexOf('    function enhancePin(');
    assert.ok(enhance > 0 && theme.indexOf('loadMapScript(config.script)') > enhance);
    assert.equal(theme.split('loadMapScript(').length - 1, 2);
    // commerce-map.js creates the map only inside the \"Set pin on map\" click handler.
    const handler = mapScript.indexOf("openButton.addEventListener('click'");
    assert.ok(handler > 0 && mapScript.indexOf('return create(canvas') > handler);
    assert.equal(mapScript.split('create(canvas').length - 1, 1);
    // The map's height is reserved in CSS: nothing below it moves when tiles arrive.
    assert.match(css, /\.commerce-pin__map \{[^}]*height: var\(--commerce-pin-map-height/);
});

test('Use my location keeps a precise position as the pin, and only sets the pin without a geocoder', () => {
    assert.match(theme, /options\.pin && coords\.accuracy <= 100/);
    assert.match(theme, /if \(!box\.dataset\.url\) \{[\s\S]*?pin\?\.\(\);[\s\S]*?'pinned'/);
    assert.match(theme, /if \(current\(\) && apply\(result, before\)\) pin\?\.\(\);/);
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
        marker: (centre, options) => { marker.at = { lat: centre[0], lng: centre[1] }; calls.marker = options; return marker; },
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

test('the pin row: Use my location sets it with the note, rewriting the street clears it, Remove pin empties it', () => {
    const { CommerceMap } = loadMap({});
    const fields = { latitude: node(), longitude: node(), pin_source: node() };
    const status = node({ dataset: { none: 'No map pin yet.', saved: 'Your pin is saved so couriers can find you.', cleared: 'Pin removed: the address changed.' } });
    const open = node({ hidden: true, dataset: { add: 'Set pin on map', adjust: 'Adjust pin' } });
    const remove = node();
    const parts = {
        '[data-commerce-pin-status]': status, '[data-commerce-pin-open]': open, '[data-commerce-pin-remove]': remove,
        '[data-commerce-pin-panel]': node({ hidden: true }), '[data-commerce-pin-help]': node({ dataset: {} }),
        '[data-commerce-pin-map]': node({ dataset: {} }), '[data-commerce-pin-use]': node(), '[data-commerce-pin-cancel]': node(),
    };
    const box = node({
        dataset: { prefix: 'address' },
        contains: (el) => Object.values(fields).includes(el),
        querySelector: (selector) => parts[selector] ?? fields[/pin-field="(\w+)"/.exec(selector)?.[1]] ?? null,
    });
    const text = { country: node({ value: 'ID' }), city_code: node({ value: '' }), district_code: node({ value: '' }), city: node({ value: '' }), line1: node({ value: '' }) };
    const scope = node({ querySelector: (selector) => text[/\[(\w+)\]"\]$/.exec(selector)?.[1]] ?? null });

    const pin = CommerceMap.pin(scope, box, { csrf: () => 'token', config: {} });
    assert.equal(open.hidden, false);
    assert.equal(status.textContent, 'No map pin yet.');
    assert.equal(remove.hidden, true);

    pin.set(-6.884123456, 107.61325, 'gps');
    assert.deepEqual([fields.latitude.value, fields.longitude.value, fields.pin_source.value], ['-6.8841235', '107.61325', 'gps']);
    assert.equal(status.textContent, 'Your pin is saved so couriers can find you.');
    assert.equal(open.textContent, 'Adjust pin');

    // Typing the street into a blank form keeps the pin; rewriting it afterwards drops it.
    text.line1.value = 'Jl. Ir. H. Juanda 120';
    scope.fire('input', text.line1);
    assert.equal(fields.latitude.value, '-6.8841235');
    pin.sync();
    text.line1.value = 'Jl. Setiabudi 200';
    scope.fire('input', text.line1);
    assert.equal(fields.latitude.value, '');
    assert.equal(status.textContent, 'Pin removed: the address changed.');

    pin.set(-6.9, 107.6, 'map');
    remove.fire('click', remove);
    assert.deepEqual([fields.latitude.value, fields.pin_source.value, remove.hidden], ['', '', true]);
});
