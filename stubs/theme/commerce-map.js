/*
 * The map pin for address forms (partials.address-pin, docs/addresses.md#map-pins). commerce.js loads this file on
 * pages with an address form that offers pins (checkout, My Account's addresses); the map itself (Leaflet, self-hosted
 * next to this file, with the store's tiles, or the Google Maps JavaScript API with a browser key) loads only once the
 * address popup opens. One marker: tap/click the map or drag the marker to move it, or focus the map and move it with
 * the arrow keys (Shift: further). Tiles are fetched only for what is on screen.
 *
 * window.CommerceMap.pin(scope, box, {dialog, csrf, config, reverse}) runs an address form's inline map preview: the
 * pin shown and moved in place (no separate "set pin" step), a guess from the typed address while there is no pin,
 * "Move pin to this address?" after the address is rewritten, the pin-vs-address warning (reverse lookup of the pin
 * via `reverse`, the form's Use-my-location URL) and "Address and pin are correct" before saving.
 *
 * window.CommerceMap.create(element, options) → Promise<{ point(): [lat, lng]|null, moved(): bool, place(lat, lng,
 * zoom?), clear(), resize(), destroy() }>; options: provider ('leaflet' | 'google'), leaflet {js, css}, tiles,
 * attribution, googleKey, centre [lat, lng], zoom, marker (false: none until the first tap), markerLabel,
 * onMove([lat, lng]).
 * window.CommerceMap.thumbnail(element, lat, lng, config): a static, lazily loaded tile picture with the pin (no
 * script map), for address cards.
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
            var marker = null;
            function changed() {
                moved = true;
                var at = marker.getLatLng();
                options.onMove?.([at.lat, at.lng]);
            }
            function show(at) {
                if (marker) {
                    marker.setLatLng(at);
                    return;
                }
                marker = L.marker(at, { draggable: true, autoPan: true, keyboard: false, icon: icon, title: options.markerLabel }).addTo(map);
                marker.getElement()?.setAttribute('aria-hidden', 'true');
                marker.on('dragend', changed);
            }
            if (options.marker !== false) show(options.centre);
            map.on('click', function (event) {
                show(event.latlng);
                changed();
            });
            map.getContainer().setAttribute('tabindex', '0');
            var release = keyboard(map.getContainer(), function (dx, dy) {
                if (!marker) show(map.getCenter());
                var point = map.latLngToContainerPoint(marker.getLatLng()).add([dx, dy]);
                marker.setLatLng(map.containerPointToLatLng(point));
                map.panInside(marker.getLatLng(), { padding: [40, 40] });
                changed();
            });
            // The box may have just been shown: measure again once it is on screen.
            setTimeout(function () { map.invalidateSize(); }, 0);
            return {
                point: function () { if (!marker) return null; var at = marker.getLatLng(); return [at.lat, at.lng]; },
                moved: function () { return moved; },
                place: function (lat, lng, zoom) {
                    show({ lat: lat, lng: lng });
                    map.setView([lat, lng], zoom || map.getZoom(), { animate: false });
                },
                clear: function () { marker?.remove(); marker = null; },
                resize: function () { map.invalidateSize(); if (marker) map.panTo(marker.getLatLng(), { animate: false }); },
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
            var marker = null;
            function changed() {
                moved = true;
                var at = marker.getPosition();
                options.onMove?.([at.lat(), at.lng()]);
            }
            function show(at) {
                if (marker) {
                    marker.setPosition(at);
                    return;
                }
                marker = new maps.Marker({ map: map, position: at, draggable: true, title: options.markerLabel });
                marker.addListener('dragend', changed);
            }
            if (options.marker !== false) show(map.getCenter());
            map.addListener('click', function (event) {
                show(event.latLng);
                changed();
            });
            element.setAttribute('tabindex', '0');
            var release = keyboard(element, function (dx, dy) {
                var projection = map.getProjection();
                if (!projection) return;
                if (!marker) show(map.getCenter());
                var scale = Math.pow(2, map.getZoom());
                var world = projection.fromLatLngToPoint(marker.getPosition());
                var next = projection.fromPointToLatLng(new maps.Point(world.x + dx / scale, world.y + dy / scale));
                marker.setPosition(next);
                if (!map.getBounds()?.contains(next)) map.panTo(next);
                changed();
            });
            return {
                point: function () { if (!marker) return null; var at = marker.getPosition(); return [at.lat(), at.lng()]; },
                moved: function () { return moved; },
                place: function (lat, lng, zoom) {
                    show({ lat: lat, lng: lng });
                    map.setCenter({ lat: lat, lng: lng });
                    if (zoom) map.setZoom(zoom);
                },
                clear: function () { marker?.setMap(null); marker = null; },
                resize: function () { if (marker) map.setCenter(marker.getPosition()); },
                destroy: function () {
                    release();
                    marker?.setMap(null);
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

    // A static picture of the pin (address cards): 3×2 tiles around the point at street zoom, lazily loaded, the point
    // in the middle under a marker. Same maths as MapPins::thumbnail() (order pages, admin).
    function thumbnail(element, lat, lng, config) {
        element.replaceChildren();
        var tiles = config?.tiles;
        if (!tiles || !isFinite(lat) || !isFinite(lng)) return false;
        var zoom = 16;
        var scale = 256 * Math.pow(2, zoom);
        var rad = lat * Math.PI / 180;
        var x = (lng + 180) / 360 * scale;
        var y = (1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2 * scale;
        var tx = Math.floor(x / 256);
        var ty = Math.floor(y / 256);
        var top = y - ty * 256 < 128 ? ty - 1 : ty;
        var layer = document.createElement('div');
        layer.className = 'commerce-pin-thumb__tiles';
        layer.style.left = 'calc(50% - ' + Math.round(x - (tx - 1) * 256) + 'px)';
        layer.style.top = 'calc(50% - ' + Math.round(y - top * 256) + 'px)';
        for (var row = 0; row < 2; row++) {
            for (var col = 0; col < 3; col++) {
                var img = document.createElement('img');
                img.alt = '';
                img.width = img.height = 256;
                img.loading = 'lazy';
                img.decoding = 'async';
                img.referrerPolicy = 'strict-origin-when-cross-origin';
                img.style.left = col * 256 + 'px';
                img.style.top = row * 256 + 'px';
                img.src = tiles.replace('{s}', 'a').replace('{z}', zoom).replace('{x}', tx - 1 + col).replace('{y}', top + row);
                layer.append(img);
            }
        }
        var marker = document.createElement('span');
        marker.className = 'commerce-pin-thumb__marker';
        marker.setAttribute('aria-hidden', 'true');
        element.append(layer, marker);
        if (config.attribution) {
            var credit = document.createElement('small');
            credit.className = 'commerce-pin-thumb__credit';
            credit.textContent = String(config.attribution).replace(/<[^>]*>/g, '').replace(/&copy;/g, '©').trim();
            element.append(credit);
        }
        return true;
    }

    function pin(scope, box, options) {
        var csrf = options.csrf;
        var config = options.config || {};
        var prefix = box.dataset.prefix + '[';
        var part = function (name) { return box.querySelector('[data-commerce-pin-' + name + ']'); };
        var input = function (key) { return box.querySelector('[data-commerce-pin-field="' + key + '"]'); };
        var lat = input('latitude');
        var lng = input('longitude');
        var source = input('pin_source');
        var preview = part('preview');
        var canvas = part('map');
        var expand = part('expand');
        var row = part('row');
        var note = part('note');
        var removeButton = part('remove');
        var offer = part('offer');
        var warning = part('warning');
        var warningText = part('warning-text');
        var confirmLabel = scope.querySelector('[data-commerce-pin-confirm]');
        var confirmBox = confirmLabel?.querySelector('input');
        if (!lat || !lng || !preview || !canvas) return null;
        // Shown (and its height reserved) before the popup opens: nothing moves when the map arrives.
        preview.hidden = false;
        row.hidden = false;

        var map = null;
        var opening = 0;
        var guess = null;        // [lat, lng] shown from the typed address, not saved until confirmed or moved
        var offered = null;      // [lat, lng] for "Move pin to this address?"
        var baseline = null;     // the address the saved pin was set for
        var isNew = false;
        var mismatch = null;     // 'open' (must be answered before saving) | 'kept'
        var checked = {};        // reverse lookups per pin position
        // "Address and pin are correct": once shown in a popup it stays (ticked or not) until the popup is filled for
        // another address; moving the pin unticks it. confirmedFor remembers what was confirmed (pin + address), so
        // closing and reopening the popup, a failed save or a checkout refresh keep the tick for the same pin.
        var asked = false;
        var confirmedFor = confirmBox?.checked ? '' : null;   // '' : ticked by the server (old input), not keyed yet
        var timer = 0;
        var sequence = 0;        // address lookups (guess, offer)
        var checking = 0;        // reverse lookups (warning)

        function text(key) {
            var field = scope.querySelector('[name="' + prefix + key + ']"]');
            return field && !field.disabled ? (field.value || field.dataset.value || '') : '';
        }
        function label(key) {
            var field = scope.querySelector('[name="' + prefix + key + ']"]');
            return field?.value && field.selectedOptions ? (field.selectedOptions[0]?.text || '') : '';
        }
        function snapshot() {
            return { country: text('country'), city_code: text('city_code'), district_code: text('district_code'), city: text('city'), line1: text('line1') };
        }
        function has() { return lat.value !== '' && lng.value !== ''; }
        function point() { return [parseFloat(lat.value), parseFloat(lng.value)]; }
        function rewritten() { return !!baseline && pinMoved(baseline, snapshot()); }
        function needsConfirm() { return (has() && (isNew || rewritten())) || (!!guess && !has()); }
        function confirmKey() { return has() ? lat.value + ',' + lng.value + '|' + JSON.stringify(snapshot()) : null; }
        function remember() { confirmedFor = confirmBox?.checked ? confirmKey() : null; }

        function render(message) {
            note.textContent = note.dataset[message || (has() || guess ? 'check' : 'tap')] || '';
            removeButton.hidden = !has();
            if (confirmLabel) {
                // Before 0.6.88 the box hid itself again once a guessed pin was confirmed (the pin was then
                // "saved" and nothing seemed to need confirming any more), and the tick was lost with it.
                var show = needsConfirm() || (asked && (has() || !!guess));
                if (show) asked = true;
                confirmLabel.hidden = !show;
                confirmBox.disabled = !show;
                if (!show) confirmBox.checked = false;
            }
        }
        function post(url, body) {
            return fetch(url, {
                method: 'POST',
                headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'X-CSRF-TOKEN': csrf(), 'X-Requested-With': 'XMLHttpRequest' },
                body: JSON.stringify(body),
                credentials: 'same-origin',
                cache: 'no-store',
            }).then(function (response) { return response.ok ? response.json() : null; }).catch(function () { return null; });
        }
        // keep: the tick stays (confirming a guessed pin saves it where it is shown); any other move unticks it.
        function commit(latitude, longitude, from, message, keep) {
            if (confirmBox && !keep) {
                confirmBox.checked = false;
                confirmedFor = null;
            }
            lat.value = (Math.round(latitude * 1e7) / 1e7).toString();
            lng.value = (Math.round(longitude * 1e7) / 1e7).toString();
            source.value = from;
            guess = null;
            offered = null;
            offer.hidden = true;
            baseline = snapshot();
            // From the location or the address: zoom in to the door; a tap on the map keeps the view.
            map?.place(latitude, longitude, from === 'map' ? 0 : 17);
            render(message);
            lat.dispatchEvent(new Event('change', { bubbles: true }));
            check();
        }
        function clear() {
            confirmedFor = null;
            lat.value = lng.value = source.value = '';
            baseline = null;
            guess = null;
            offered = null;
            offer.hidden = true;
            showWarning(null);
            map?.clear();
            render();
            lat.dispatchEvent(new Event('change', { bubbles: true }));
        }

        // Where the typed address is (the store's geocoder): {status: address|city|none, latitude, longitude}.
        function locate() {
            if (!config.locate) return Promise.resolve(null);
            var body = snapshot();
            body.province_code = text('province_code');
            body.state = text('state');
            if (!body.city_code && !body.city) return Promise.resolve(null);
            return post(config.locate, body).then(function (found) {
                return found && (found.status === 'address' || found.status === 'city') ? found : null;
            });
        }
        function distance(a, b) {
            var rad = Math.PI / 180;
            var h = Math.pow(Math.sin((b[0] - a[0]) * rad / 2), 2) + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.pow(Math.sin((b[1] - a[1]) * rad / 2), 2);
            return 12742000 * Math.asin(Math.sqrt(h));
        }
        function guessFromAddress() {
            var attempt = sequence;
            return locate().then(function (found) {
                if (attempt !== sequence || has() || !map) return;
                if (!found) {
                    render('tap');
                    return;
                }
                guess = [found.latitude, found.longitude];
                map.place(guess[0], guess[1], found.status === 'address' ? 17 : 14);
                render('check');
            });
        }

        // The pin's own area (reverse lookup) against the address's kecamatan / city.
        function showWarning(text) {
            warning.hidden = !text;
            warningText.textContent = text || '';
            if (!text && mismatch === 'open') mismatch = null;
        }
        function check() {
            var url = options.reverse;
            if (!url || !has() || (text('country') || 'ID') !== 'ID' || mismatch === 'kept') {
                showWarning(null);
                return Promise.resolve();
            }
            var key = lat.value + ',' + lng.value;
            var attempt = ++checking;
            checked[key] ||= post(url, { latitude: point()[0], longitude: point()[1], accuracy: 10 });
            return checked[key].then(function (result) {
                if (attempt !== checking || mismatch === 'kept') return;
                var fields = result?.fields || {};
                var regions = result?.regions || {};
                var city = text('city_code');
                var district = text('district_code');
                var level = fields.city_code && city && fields.city_code !== city ? 'city'
                    : (fields.district_code && district && fields.district_code !== district ? 'district' : null);
                if (!level) {
                    showWarning(null);
                    return;
                }
                mismatch = 'open';
                showWarning(warningText.dataset.template
                    .replace(':pin', regions[level] || regions.city || '')
                    .replace(':address', label(level + '_code') || (level === 'city' ? city : district)));
            });
        }

        function addressChanged() {
            // The address was rewritten after it was confirmed: confirm again (the box stays visible).
            if (confirmBox?.checked && confirmedFor !== null) {
                if (rewritten()) {
                    confirmBox.checked = false;
                    confirmedFor = null;
                } else {
                    confirmedFor = confirmKey();
                }
            }
            if (!map) return;
            if (!has()) {
                sequence++;
                guessFromAddress();
                return;
            }
            check();
            if (!rewritten()) {
                offer.hidden = true;
                return;
            }
            var attempt = sequence;
            locate().then(function (found) {
                if (attempt !== sequence || !found || found.status !== 'address' || !has()) return;
                if (distance(point(), [found.latitude, found.longitude]) < 100) return;
                offered = [found.latitude, found.longitude];
                offer.hidden = false;
            });
            render();
        }
        function watch(event) {
            if (box.contains(event.target) || confirmLabel?.contains(event.target)) return;
            clearTimeout(timer);
            timer = setTimeout(addressChanged, 700);
        }
        scope.addEventListener('input', watch);
        scope.addEventListener('change', watch);

        function open() {
            var attempt = ++opening;
            note.textContent = note.dataset.loading || '';
            var centre = has() ? point() : (config.centre || [-2.5, 118]);
            return Promise.resolve().then(function () { return create(canvas, {
                provider: config.provider,
                leaflet: config.leaflet,
                tiles: config.tiles,
                attribution: config.attribution,
                googleKey: config.google_key,
                centre: centre,
                zoom: has() ? 17 : (config.centre ? 12 : 5),
                marker: has(),
                markerLabel: canvas.dataset.markerLabel || '',
                onMove: function (at) {
                    mismatch = mismatch === 'kept' ? null : mismatch;
                    commit(at[0], at[1], 'map');
                },
            }); }).then(function (created) {
                if (attempt !== opening) {
                    created.destroy();
                    return;
                }
                map = created;
                render();
                // A pin set while the map loaded (Use my location).
                if (has()) map.place(point()[0], point()[1], 17);
                if (has()) check();
                else guessFromAddress();
            }).catch(function () {
                if (attempt !== opening) return;
                note.textContent = note.dataset.failed || '';
                // No map, so no OpenStreetMap credit on it: show the address form's own credit again.
                scope.querySelectorAll('[data-commerce-location-credit][data-map-credited]').forEach(function (el) { el.hidden = false; });
            });
        }
        function close() {
            opening++;
            sequence++;
            checking++;
            clearTimeout(timer);
            map?.destroy();
            map = null;
            preview.classList.remove('commerce-pin__preview--expanded');
            expand.setAttribute('aria-expanded', 'false');
            expand.textContent = expand.dataset.expand;
        }
        // The form was filled for another address (a popup opened): its pin, if any, belongs to that text.
        function sync(fresh) {
            close();
            isNew = !!fresh;
            guess = null;
            offered = null;
            mismatch = null;
            offer.hidden = true;
            showWarning(null);
            baseline = has() ? snapshot() : null;
            if (confirmBox) {
                // Ticked by the server (validation errors): it belongs to the pin and address the page came back with.
                if (confirmedFor === '') confirmedFor = confirmKey();
                confirmBox.checked = !!confirmedFor && confirmedFor === confirmKey();
                asked = confirmBox.checked;
            }
            render();
            if (!options.dialog || options.dialog.open) open();
        }
        options.dialog?.addEventListener('close', close);

        expand.addEventListener('click', function () {
            var big = preview.classList.toggle('commerce-pin__preview--expanded');
            expand.setAttribute('aria-expanded', big ? 'true' : 'false');
            expand.textContent = big ? expand.dataset.collapse : expand.dataset.expand;
            setTimeout(function () { map?.resize(); }, 0);
        });
        removeButton.addEventListener('click', function () {
            clear();
            canvas.focus?.({ preventScroll: true });
        });
        part('move').addEventListener('click', function () {
            if (offered) commit(offered[0], offered[1], 'geocoded', 'moved');
        });
        part('fix').addEventListener('click', function () {
            locate().then(function (found) {
                if (!found) {
                    render('not_found');
                    return;
                }
                mismatch = null;
                commit(found.latitude, found.longitude, 'geocoded', 'moved');
            });
        });
        part('keep').addEventListener('click', function () {
            mismatch = 'kept';
            showWarning(null);
            if (confirmBox && needsConfirm()) {
                confirmBox.checked = true;
                remember();
                render();
            }
            canvas.focus?.({ preventScroll: true });
        });
        confirmBox?.addEventListener('change', function () {
            // Confirming a guessed pin saves it where it is shown.
            if (confirmBox.checked && guess && !has()) {
                var at = map?.point() || guess;
                commit(at[0], at[1], 'geocoded', undefined, true);
            }
            remember();
        });

        // Before saving: '' when the pin may be saved, else the message to show (and the control is focused).
        function problem() {
            if (mismatch === 'open' && !warning.hidden) {
                warning.focus({ preventScroll: false });
                return warning.dataset.required || '';
            }
            if (confirmLabel && !confirmLabel.hidden && has() && needsConfirm() && !confirmBox.checked) {
                confirmBox.focus();
                return confirmBox.dataset.required || '';
            }
            return '';
        }

        render();
        return {
            sync: sync,
            set: function (latitude, longitude, from) { commit(latitude, longitude, from); },
            clear: clear,
            has: has,
            close: close,
            problem: problem,
            thumbnail: function (element, latitude, longitude) { return thumbnail(element, latitude, longitude, config); },
        };
    }

    window.CommerceMap = { create: create, pin: pin, pinMoved: pinMoved, thumbnail: thumbnail };
})();
