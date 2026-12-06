/*
 * The map-pin picker for address forms (partials.address-pin, docs/addresses.md#map-pins). commerce.js loads this
 * file only when a shopper opens a pin's map, and this file then loads the map itself: Leaflet (leaflet.js/.css,
 * self-hosted next to it) with the store's tiles (OpenStreetMap's by default, credited on the map), or the Google
 * Maps JavaScript API when the store set a browser key. One marker: drag it, tap/click the map to move it there, or
 * focus the map and move it with the arrow keys (Shift: further). Tiles are fetched only for what is on screen.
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

    window.CommerceMap = {
        create: function (element, options) {
            return options.provider === 'google' && options.googleKey ? google(element, options) : leaflet(element, options);
        },
    };
})();
