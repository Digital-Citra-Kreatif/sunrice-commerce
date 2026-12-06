/*
 * The map-pin picker for address forms (partials.address-pin, docs/addresses.md#map-pins). commerce.js loads this
 * file only when a shopper opens a pin's map, and this file then loads the map itself: Leaflet (leaflet.js/.css,
 * self-hosted next to it) with the store's tiles (OpenStreetMap's by default, credited on the map), or the Google
 * Maps JavaScript API when the store set a browser key. One marker: drag it, tap/click the map to move it there, or
 * focus the map and move it with the arrow keys (Shift: further). Tiles are fetched only for what is on screen.
 *
 * It also runs an address form's pin row (window.CommerceMap.pin(scope, box, {dialog, csrf, config}), called by
 * commerce.js on pages that have one): the status line, Set pin on map / Adjust pin / Remove pin, the map panel, and
 * dropping the pin when the address is rewritten (pinMoved, Support\MapPin::changedSubstantially() on the server).
 *
 * window.CommerceMap.create(element, options) → Promise<{ point(): [lat, lng], moved(): bool, destroy() }>
 * options: provider ('leaflet' | 'google'), leaflet {js, css}, tiles, attribution, googleKey, centre [lat, lng],
 * zoom, markerLabel, onMove().
 */
(function () {
    'use strict';

    var loading = {};

    function once(url, create) {
        loading[url] ||= new Promise(function (resolve, reject) {
            var node = create();
            node.onload = function () { resolve(); };
            node.onerror = function () { delete loading[url]; node.remove(); reject(new Error('Could not load ' + url)); };
            document.head.append(node);
        });
        return loading[url];
    }

    function script(url) {
        return once(url, function () {
            var node = document.createElement('script');
            node.src = url;
            node.async = true;
            return node;
        });
    }

    function stylesheet(url) {
        return once(url, function () {
            var node = document.createElement('link');
            node.rel = 'stylesheet';
            node.href = url;
            return node;
        });
    }

    var ARROWS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };

    // Arrow keys move the pin (not the map) while the map has focus; the map follows when the pin nears an edge.
    function keyboard(element, move) {
        function onKey(event) {
            var step = ARROWS[event.key];
            if (!step || event.altKey || event.ctrlKey || event.metaKey) return;
            event.preventDefault();
            event.stopPropagation();
            var distance = event.shiftKey ? 60 : 12;
            move(step[0] * distance, step[1] * distance);
        }
        element.addEventListener('keydown', onKey, true);
        return function () { element.removeEventListener('keydown', onKey, true); };
    }

    function leaflet(element, options) {
        return Promise.all([stylesheet(options.leaflet.css), script(options.leaflet.js)]).then(function () {
            var L = window.L;
            var moved = false;
            var map = L.map(element, { center: options.centre, zoom: options.zoom, keyboard: true, zoomControl: true, attributionControl: true });
            map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
            // keepBuffer 1: no tiles fetched beyond the view (OpenStreetMap's tile policy forbids prefetching).
            L.tileLayer(options.tiles, {
                maxZoom: 19,
                keepBuffer: 1,
                attribution: options.attribution,
                referrerPolicy: 'strict-origin-when-cross-origin',
            }).addTo(map);
            var icon = L.divIcon({ className: 'commerce-pin__marker', html: '<span></span>', iconSize: [30, 40], iconAnchor: [15, 40] });
            var marker = L.marker(options.centre, { draggable: true, autoPan: true, keyboard: false, icon: icon, title: options.markerLabel }).addTo(map);
            marker.getElement()?.setAttribute('aria-hidden', 'true');
            function changed() {
                moved = true;
                options.onMove?.();
            }
            marker.on('dragend', changed);
            map.on('click', function (event) {
                marker.setLatLng(event.latlng);
                changed();
            });
            map.getContainer().setAttribute('tabindex', '0');
            var release = keyboard(map.getContainer(), function (dx, dy) {
                var point = map.latLngToContainerPoint(marker.getLatLng()).add([dx, dy]);
                marker.setLatLng(map.containerPointToLatLng(point));
                map.panInside(marker.getLatLng(), { padding: [40, 40] });
                changed();
            });
            // The panel was hidden until now: measure again once it is on screen.
            setTimeout(function () { map.invalidateSize(); }, 0);
            return {
                point: function () { var at = marker.getLatLng(); return [at.lat, at.lng]; },
                moved: function () { return moved; },
                destroy: function () { release(); map.remove(); },
            };
        });
    }

    var googleReady = null;
    function googleMaps(key) {
        if (window.google?.maps?.Map) return Promise.resolve(window.google.maps);
        googleReady ||= new Promise(function (resolve, reject) {
            window.__commerceGoogleMapsReady = function () { resolve(window.google.maps); };
            script('https://maps.googleapis.com/maps/api/js?key=' + encodeURIComponent(key) + '&callback=__commerceGoogleMapsReady&v=weekly')
                .catch(function (error) { googleReady = null; reject(error); });
        });
        return googleReady;
    }

    function google(element, options) {
        return googleMaps(options.googleKey).then(function (maps) {
            var moved = false;
            var map = new maps.Map(element, {
                center: { lat: options.centre[0], lng: options.centre[1] },
                zoom: options.zoom,
                gestureHandling: 'greedy',
                streetViewControl: false,
                mapTypeControl: false,
                fullscreenControl: false,
                clickableIcons: false,
                keyboardShortcuts: true,
            });
            var marker = new maps.Marker({ map: map, position: map.getCenter(), draggable: true, title: options.markerLabel });
            function changed() {
                moved = true;
                options.onMove?.();
            }
            marker.addListener('dragend', changed);
            map.addListener('click', function (event) {
                marker.setPosition(event.latLng);
                changed();
            });
            element.setAttribute('tabindex', '0');
            var release = keyboard(element, function (dx, dy) {
                var projection = map.getProjection();
                if (!projection) return;
                var scale = Math.pow(2, map.getZoom());
                var world = projection.fromLatLngToPoint(marker.getPosition());
                var next = projection.fromPointToLatLng(new maps.Point(world.x + dx / scale, world.y + dy / scale));
                marker.setPosition(next);
                if (!map.getBounds()?.contains(next)) map.panTo(next);
                changed();
            });
            return {
                point: function () { var at = marker.getPosition(); return [at.lat(), at.lng()]; },
                moved: function () { return moved; },
                destroy: function () {
                    release();
                    marker.setMap(null);
                    maps.event.clearInstanceListeners(map);
                    element.replaceChildren();
                },
            };
        });
    }

    function create(element, options) {
        return options.provider === 'google' && options.googleKey ? google(element, options) : leaflet(element, options);
    }

    function pinMoved(before, after) {
        var lower = function (value) { return String(value || '').trim().toLowerCase(); };
        if ((lower(before.country) || 'id') !== (lower(after.country) || 'id')) return true;
        if (['city_code', 'district_code', 'city'].some(function (key) { return lower(before[key]) && lower(before[key]) !== lower(after[key]); })) return true;
        var clean = function (value) { return lower(value).replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); };
        var a = clean(before.line1);
        var b = clean(after.line1);
        if (!a || a === b || b.includes(a)) return false;
        var row = Array.from({ length: b.length + 1 }, function (_, i) { return i; });
        for (var i = 1; i <= a.length; i++) {
            var previous = row[0];
            row[0] = i;
            for (var j = 1; j <= b.length; j++) {
                var saved = row[j];
                row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
                previous = saved;
            }
        }
        return row[b.length] > Math.max(3, Math.floor(Math.max(a.length, b.length) / 3));
    }

    function pin(scope, box, options) {
        var csrf = options.csrf;
        var prefix = box.dataset.prefix + '[';
        var input = function (key) { return box.querySelector('[data-commerce-pin-field="' + key + '"]'); };
        var lat = input('latitude');
        var lng = input('longitude');
        var source = input('pin_source');
        var status = box.querySelector('[data-commerce-pin-status]');
        var openButton = box.querySelector('[data-commerce-pin-open]');
        var removeButton = box.querySelector('[data-commerce-pin-remove]');
        var panel = box.querySelector('[data-commerce-pin-panel]');
        var help = box.querySelector('[data-commerce-pin-help]');
        var canvas = box.querySelector('[data-commerce-pin-map]');
        var useButton = box.querySelector('[data-commerce-pin-use]');
        var cancelButton = box.querySelector('[data-commerce-pin-cancel]');
        var config = options.config || {};
        var baseline = null;
        var mark = '';
        var map = null;
        var suggested = '';
        var opening = 0;
        if (!lat || !lng || !openButton || !panel || !canvas) return null;
        openButton.hidden = false;

        function text(key) {
            var field = scope.querySelector('[name="' + prefix + key + ']"]');
            return field && !field.disabled ? (field.value || field.dataset.value || '') : '';
        }
        function snapshot() {
            return { country: text('country'), city_code: text('city_code'), district_code: text('district_code'), city: text('city'), line1: text('line1') };
        }
        function has() { return lat.value !== '' && lng.value !== ''; }
        function key() { return lat.value + ',' + lng.value; }
        function render(message) {
            status.textContent = status.dataset[message || (has() ? 'saved' : 'none')] || '';
            openButton.textContent = has() ? openButton.dataset.adjust : openButton.dataset.add;
            removeButton.hidden = !has();
        }
        function changed() {
            lat.dispatchEvent(new Event('change', { bubbles: true }));
        }
        function set(latitude, longitude, from) {
            lat.value = (Math.round(latitude * 1e7) / 1e7).toString();
            lng.value = (Math.round(longitude * 1e7) / 1e7).toString();
            source.value = from;
            baseline = snapshot();
            mark = key();
            render();
            changed();
        }
        function clear(message) {
            lat.value = lng.value = source.value = '';
            baseline = null;
            mark = '';
            render(message);
            changed();
        }
        function close(focus) {
            opening++;
            map?.destroy();
            map = null;
            panel.hidden = true;
            openButton.setAttribute('aria-expanded', 'false');
            if (focus) openButton.focus({ preventScroll: true });
        }
        // The form was filled with another address (a saved one, a fresh popup): its pin, if any, belongs to that text.
        function sync() {
            close(false);
            baseline = has() ? snapshot() : null;
            mark = has() ? key() : '';
            render();
        }

        function watch(event) {
            if (box.contains(event.target) || !has()) return;
            if (key() !== mark) {
                // Filled by a script (a saved address, Use my location): start comparing from here.
                baseline = snapshot();
                mark = key();
                return;
            }
            if (baseline && pinMoved(baseline, snapshot())) clear('cleared');
        }
        scope.addEventListener('input', watch);
        scope.addEventListener('change', watch);
        options.dialog?.addEventListener('close', function () { close(false); });

        removeButton.addEventListener('click', function () {
            close(false);
            clear('none');
            openButton.focus({ preventScroll: true });
        });
        cancelButton.addEventListener('click', function () { close(true); });

        function locate() {
            if (!config.locate) return Promise.resolve(null);
            var body = snapshot();
            body.province_code = text('province_code');
            body.state = text('state');
            if (!body.city_code && !body.city) return Promise.resolve(null);
            return fetch(config.locate, {
                method: 'POST',
                headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'X-CSRF-TOKEN': csrf(), 'X-Requested-With': 'XMLHttpRequest' },
                body: JSON.stringify(body),
                credentials: 'same-origin',
                cache: 'no-store',
            }).then(function (response) { return response.ok ? response.json() : null; }).catch(function () { return null; });
        }

        openButton.addEventListener('click', function () {
            if (!panel.hidden) {
                close(true);
                return;
            }
            var attempt = ++opening;
            panel.hidden = false;
            openButton.setAttribute('aria-expanded', 'true');
            help.textContent = help.dataset.loading || '';
            useButton.disabled = true;
            Promise.all([has() ? null : locate()]).then(function (results) {
                if (attempt !== opening) return null;
                var found = results[0];
                var centre = config.centre || null;
                var zoom = centre ? 13 : 5;
                suggested = '';
                if (has()) {
                    centre = [parseFloat(lat.value), parseFloat(lng.value)];
                    zoom = 17;
                } else if (found && (found.status === 'address' || found.status === 'city')) {
                    centre = [found.latitude, found.longitude];
                    zoom = found.status === 'address' ? 17 : 13;
                    suggested = found.status;
                }
                return create(canvas, {
                    provider: config.provider,
                    leaflet: config.leaflet,
                    tiles: config.tiles,
                    attribution: config.attribution,
                    googleKey: config.google_key,
                    centre: centre || [-2.5, 118],
                    zoom: zoom,
                    markerLabel: canvas.dataset.markerLabel || '',
                    onMove: function () { useButton.disabled = false; },
                }).then(function (created) {
                    if (attempt !== opening) {
                        created.destroy();
                        return;
                    }
                    map = created;
                    help.textContent = (suggested && help.dataset[suggested]) ? help.dataset[suggested] + ' ' + help.dataset.help : help.dataset.help;
                    // The store's spot or a country view is no guess at the shopper's door: only a moved pin can be used.
                    useButton.disabled = !has() && !suggested;
                    canvas.focus?.({ preventScroll: true });
                });
            }).catch(function () {
                if (attempt !== opening) return;
                help.textContent = help.dataset.failed || '';
            });
        });

        useButton.addEventListener('click', function () {
            if (!map) return;
            var point = map.point();
            var from = map.moved() ? 'map' : (suggested ? 'geocoded' : (source.value || 'map'));
            set(point[0], point[1], from);
            close(true);
        });

        sync();
        return { sync: sync, set: set, clear: clear, has: has, close: close };
    }

    window.CommerceMap = { create: create, pin: pin, pinMoved: pinMoved };
})();
