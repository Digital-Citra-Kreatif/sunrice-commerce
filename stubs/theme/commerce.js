/*
 * Storefront enhancements for the commerce templates (published to
 * public/commerce-theme/commerce.js). Everything works without it; with
 * it, adding to the cart stays on the page and the mini cart updates.
 */
(function () {
    'use strict';

    // Styles that need the script (the filter drawer) key off html.js; layouts set it early in <head>.
    document.documentElement.classList.add('js');

    // 0.6.80: how focus last moved, as html[data-commerce-input] (pointer | keyboard), so a clicked or tapped disclosure
    // shows no focus ring in browsers that mark a clicked <summary> :focus-visible. Keyboard users keep the ring.
    window.addEventListener?.('pointerdown', function () { document.documentElement.setAttribute('data-commerce-input', 'pointer'); }, true);
    // 0.6.88: typing in a field (digits, Enter in a quantity) isn't moving focus by keyboard: only Tab, or keys
    // outside text fields, switch to keyboard, so a quantity clicked and typed into gets no ring after its update.
    // 0.6.102: a key pressed on its own that moves nothing (Shift, Caps Lock, Print Screen: the start of a screenshot
    // shortcut) keeps the pointer, so a stepper clicked with the mouse doesn't get a ring when the screen is captured.
    var modalityIgnored = /^(Shift|Control|Alt|AltGraph|Meta|OS|Super|Hyper|Fn|FnLock|CapsLock|NumLock|ScrollLock|PrintScreen|Unidentified|Dead|Process)$/;
    window.addEventListener?.('keydown', function (event) {
        if (event.metaKey || event.ctrlKey || event.altKey) return;
        if (modalityIgnored.test(event.key || '')) return;
        var field = event.target?.matches?.('input:not([type=checkbox], [type=radio], [type=button], [type=submit]), textarea, select');
        if (field && event.key !== 'Tab') return;
        document.documentElement.setAttribute('data-commerce-input', 'keyboard');
    }, true);

    // Storefront UI patterns can be switched off: in config (commerce.storefront.*, listed on this
    // script tag's data-commerce-disable) or on part of a page (data-commerce-disable="buy-bar add-toast"
    // on <body> or any element around the pattern). A switched-off pattern does no work here.
    var disabledInConfig = (document.currentScript?.getAttribute?.('data-commerce-disable') || '').split(/\s+/);
    // 0.6.23: the live search's minimum query length (commerce.storefront.live_search_min_chars), from the script tag;
    // a form's own data-commerce-search-min wins.
    var searchMinInConfig = parseInt(document.currentScript?.getAttribute?.('data-commerce-search-min') || '', 10);
    // 0.6.58: the search log's beacon (Analytics\SearchLog; data-commerce-search-log on the script tag, only while it's on).
    var searchLogUrl = document.currentScript?.getAttribute?.('data-commerce-search-log') || '';
    function searchLog(fields) {
        if (!searchLogUrl || !navigator.sendBeacon) return;
        var body = new FormData();
        Object.keys(fields).forEach(function (name) { body.append(name, fields[name]); });
        try {
            navigator.sendBeacon(searchLogUrl, body);
        } catch (e) {
            // Counting a search must never break the page.
        }
    }
    // Tracking (docs/tracking.md): shopping events in the GA4 ecommerce schema, pushed to window.dataLayer
    // (Google Tag Manager reads it) and sent as a `commerce:track` DOM event on document (the connectors in
    // partials.tracking-head and any theme script listen). data-commerce-track on the script tag is the
    // tracking API's address, present only while tracking is on: without it nothing here runs or fetches.
    // The server's events (add_to_cart, begin_checkout, purchase, login…) come in a JSON answer's `track`
    // key or, after a page load/redirect, behind the commerce_track cookie; catalog items for view_item /
    // view_item_list come from track/items, so pages carry no tracking data at all.
    var trackUrl = document.currentScript?.getAttribute?.('data-commerce-track') || '';
    var trackItems = {};
    var trackCurrency = '';
    function track(event) {
        if (!trackUrl || !event || !event.event) return;
        if (!event.event_id) event.event_id = event.event + '.' + Math.random().toString(36).slice(2, 14);
        try {
            var layer = window.dataLayer = window.dataLayer || [];
            if (event.ecommerce) layer.push({ ecommerce: null });
            layer.push(event);
            document.dispatchEvent(new CustomEvent('commerce:track', { detail: event }));
        } catch (e) {
            // Tracking must never break the page.
        }
    }
    function trackAll(events) {
        if (Array.isArray(events)) events.forEach(track);
    }
    var nativeFetch = typeof globalThis.fetch === 'function' ? globalThis.fetch.bind(globalThis) : null;
    // Every fetch below goes through this while tracking is on: a JSON answer's `track` events are pushed once it arrives.
    var fetch = !trackUrl || !nativeFetch ? globalThis.fetch : function (url, options) {
        return nativeFetch(url, options).then(function (response) {
            try {
                if (response && response.clone && /json/.test(response.headers?.get?.('Content-Type') || '')) {
                    response.clone().json().then(function (json) { if (json && json.track) trackAll(json.track); }).catch(function () {});
                }
            } catch (e) {
                // A response we can't read simply carries no events.
            }
            return response;
        });
    };
    function trackPending() {
        if (!trackUrl || !/(^|;\s*)commerce_track=1/.test(document.cookie || '')) return;
        document.cookie = 'commerce_track=; Max-Age=0; path=/; SameSite=Lax';
        fetch(trackUrl + '/events', { headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' }, credentials: 'same-origin', cache: 'no-store' });
    }
    // GA4 items by key (p<product id>, v<variant id>, s<page slug>), fetched once per key.
    function trackLookup(keys) {
        var wanted = { p: [], v: [], s: [] };
        keys.forEach(function (key) { if (key && !(key in trackItems) && wanted[key[0]].indexOf(key.slice(1)) === -1) wanted[key[0]].push(key.slice(1)); });
        if (!wanted.p.length && !wanted.v.length && !wanted.s.length) return Promise.resolve();
        var query = Object.keys(wanted).filter(function (k) { return wanted[k].length; })
            .map(function (k) { return k + '=' + encodeURIComponent(wanted[k].slice(0, 48).join(',')); }).join('&');
        return nativeFetch(trackUrl + '/items?' + query, { headers: { Accept: 'application/json' }, credentials: 'same-origin' })
            .then(function (response) { return response.ok ? response.json() : {}; })
            .then(function (json) {
                if (json.currency) trackCurrency = json.currency;
                keys.forEach(function (key) { trackItems[key] = (json.items || {})[key] || null; });
            })
            .catch(function () {});
    }
    function itemValue(items) {
        return items.reduce(function (sum, item) { return sum + (item.price || 0) * (item.quantity || 1); }, 0);
    }
    function cardSlug(card) {
        var link = card.querySelector('a[href]');
        if (!link) return '';
        try {
            var url = new URL(link.href, location.href);
            return url.origin === location.origin ? decodeURIComponent(url.pathname.replace(/\/+$/, '').split('/').pop() || '') : '';
        } catch (e) {
            return '';
        }
    }
    function listOf(card) {
        var holder = card.closest('[data-commerce-list]');
        var name = holder ? holder.getAttribute('data-commerce-list') : '';
        if (!name) {
            var section = card.closest('section, [data-commerce-products-grid], .commerce-grid');
            var heading = section?.closest?.('section')?.querySelector?.('h1, h2') || document.querySelector('h1');
            name = (heading?.textContent || document.title || '').trim().replace(/\s+/g, ' ').slice(0, 100);
        }
        return { item_list_id: name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '_').replace(/^_|_$/g, '').slice(0, 100), item_list_name: name };
    }
    var cardSelector = '.commerce-card, [data-commerce-card], [data-fs-card], [data-commerce-products-grid] > article';
    var listed = typeof WeakSet === 'function' ? new WeakSet() : null;
    function trackCards(cards) {
        cards = cards.filter(function (card) { return listed && !listed.has(card) && cardSlug(card) && !card.closest('[data-commerce-product-search]'); });
        if (!cards.length) return;
        cards.forEach(function (card) { listed.add(card); });
        trackLookup(cards.map(function (card) { return 's' + cardSlug(card); })).then(function () {
            var lists = new Map();
            cards.forEach(function (card) {
                var item = trackItems['s' + cardSlug(card)];
                if (!item) return;
                var list = listOf(card);
                var group = lists.get(list.item_list_id) || { list: list, items: [] };
                var all = Array.prototype.indexOf.call(document.querySelectorAll(cardSelector), card);
                group.items.push(Object.assign({}, item, list, { index: all < 0 ? group.items.length : all }));
                lists.set(list.item_list_id, group);
            });
            lists.forEach(function (group) {
                track({ event: 'view_item_list', ecommerce: Object.assign({}, group.list, { items: group.items }) });
            });
        });
    }
    if (trackUrl) {
        var trackStart = function () {
            trackPending();
            // view_item: the product page's buy form ([data-commerce-product]) and its chosen variant.
            var buy = document.querySelector('[data-commerce-product]');
            var variant = buy?.querySelector?.('[data-commerce-variant]')?.value;
            var productKey = variant ? 'v' + variant : (buy ? 'p' + buy.getAttribute('data-commerce-product') : '');
            if (productKey) {
                trackLookup([productKey]).then(function () {
                    var item = trackItems[productKey];
                    if (item) track({ event: 'view_item', ecommerce: { currency: trackCurrency, value: itemValue([item]), items: [item] } });
                });
            }
            // search: a page showing results for ?q=.
            var query = (new URLSearchParams(location.search).get('q') || '').trim();
            if (query) track({ event: 'search', search_term: query.slice(0, 100) });
            // Promotions: a flash sale shown on the page, or any element a theme marks with data-promotion-name
            // (+ data-promotion-id, data-creative-name, data-creative-slot): view_promotion, then select_promotion on a click.
            var promotions = Array.prototype.slice.call(document.querySelectorAll('[data-promotion-name], .commerce-flash__name'));
            var promotion = function (el) {
                var name = el.getAttribute('data-promotion-name') || (el.textContent || '').trim().replace(/\s+/g, ' ');
                var out = { promotion_name: name.slice(0, 100) };
                out.promotion_id = el.getAttribute('data-promotion-id') || (el.classList.contains('commerce-flash__name') ? 'flash_sale' : '');
                if (el.getAttribute('data-creative-name')) out.creative_name = el.getAttribute('data-creative-name');
                if (el.getAttribute('data-creative-slot')) out.creative_slot = el.getAttribute('data-creative-slot');
                if (!out.promotion_id) delete out.promotion_id;
                return out;
            };
            if (promotions.length) {
                var withItem = function (event, el) {
                    var data = promotion(el);
                    var item = productKey ? trackItems[productKey] : null;
                    data.items = item ? [Object.assign({}, item, { promotion_name: data.promotion_name })] : [];
                    track({ event: event, ecommerce: data });
                };
                var shown = function () { promotions.forEach(function (el) { withItem('view_promotion', el); }); };
                productKey ? trackLookup([productKey]).then(shown) : shown();
                promotions.forEach(function (el) {
                    (el.closest('a[href]') || el).addEventListener('click', function () { withItem('select_promotion', el); });
                });
            }
            // view_item_list for the product cards on the page (and those a listing adds later), select_item on a click.
            trackCards(Array.prototype.slice.call(document.querySelectorAll(cardSelector)));
            document.addEventListener('commerce:cards-added', function () { trackCards(Array.prototype.slice.call(document.querySelectorAll(cardSelector))); });
            document.addEventListener('commerce:deferred', function () { trackCards(Array.prototype.slice.call(document.querySelectorAll(cardSelector))); });
            document.addEventListener('click', function (event) {
                var link = event.target?.closest?.('a[href]');
                var card = link?.closest?.(cardSelector);
                var item = card ? trackItems['s' + cardSlug(card)] : null;
                if (item && !link.closest('form')) {
                    var list = listOf(card);
                    track({ event: 'select_item', ecommerce: Object.assign({}, list, { items: [Object.assign({}, item, list)] }) });
                }
                // generate_lead: a WhatsApp chat about the store or a product.
                if (link && (link.hasAttribute('data-commerce-whatsapp') || /\/go\/whatsapp|wa\.me\/|api\.whatsapp\.com/.test(link.href))) {
                    track({ event: 'generate_lead', lead_source: 'whatsapp' });
                }
            }, true);
            // generate_lead: a form a theme marks data-commerce-lead="contact" (contact, inquiry, newsletter…).
            document.addEventListener('submit', function (event) {
                var form = event.target?.closest?.('[data-commerce-lead]');
                if (form) track({ event: 'generate_lead', lead_source: form.getAttribute('data-commerce-lead') || 'form' });
            }, true);
            // A page shown again from the back/forward cache may have new events waiting.
            window.addEventListener('pageshow', function (event) { if (event.persisted) trackPending(); });
        };
        document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', trackStart) : setTimeout(trackStart, 0);
    }

    // 0.6.43: flash sale countdowns: the server clock's address and the words (data-commerce-flash on the script tag).
    var flashConfig = {};
    try {
        flashConfig = JSON.parse(document.currentScript?.getAttribute?.('data-commerce-flash') || '{}') || {};
    } catch (e) {
        flashConfig = {};
    }
    function patternOff(name, el) {
        if (disabledInConfig.indexOf(name) !== -1) return true;
        var scope = el || document.body;
        return Boolean(scope?.closest?.('[data-commerce-disable~="' + name + '"]'))
            || (document.documentElement?.getAttribute?.('data-commerce-disable') || '').split(/\s+/).indexOf(name) !== -1;
    }

    // Variant picker (partials.variant-picker; before 0.6.67 an inline script the partial pushed onto the page's
    // scripts): picks the variant from the chosen options, updates price, stock, quantity limits and the stock alert,
    // and announces commerce:variant ({initial: true} first). It runs first here, as the inline script ran before
    // this file, so the rest of this file starts from the chosen variant. Moving it here keeps ~1.5 KB of script out
    // of every product page's HTML.
    document.querySelectorAll('[data-commerce-picker]').forEach(function (picker) {
        // Once per picker (a page that still prints the old inline copy runs it first).
        if (picker.hasAttribute('data-commerce-picker-ready')) return;
        picker.setAttribute('data-commerce-picker-ready', '');
        var data = JSON.parse(picker.dataset.commercePicker);
        var root = picker.closest('[data-commerce-product]');
        function chosen() {
            var out = {};
            data.options.forEach(function (o) {
                var checked = picker.querySelector('input[data-commerce-option="' + o.id + '"]:checked');
                out[o.id] = checked ? checked.value : '';
            });
            return out;
        }
        function update(initial) {
            var c = chosen();
            var match = data.variants.find(function (v) { return Object.keys(c).every(function (k) { return v.options[k] === c[k]; }); });
            var input = root.querySelector('[data-commerce-variant]');
            if (input) input.value = match ? match.id : '';
            var none = picker.querySelector('[data-commerce-unavailable]');
            none.hidden = !!match || Object.values(c).some(function (v) { return !v; });
            var amount = root.querySelector('[data-commerce-amount]');
            if (match && amount && match.price_formatted) amount.textContent = match.price_formatted;
            var compare = root.querySelector('[data-commerce-compare]');
            if (compare) compare.hidden = !(match && match.compare_at);
            if (match && compare && match.compare_at) compare.textContent = match.compare_at;
            var sku = root.querySelector('[data-commerce-sku]');
            if (sku && match) sku.textContent = match.sku || '';
            var alert = root.querySelector('[data-commerce-stock-alert]');
            var variantField = alert?.querySelector('[data-commerce-stock-alert-variant]');
            var alertSelect = variantField?.querySelector('select');
            var needsAlert = false;
            if (alertSelect) {
                alertSelect.value = match ? String(match.id) : '';
                needsAlert = alertSelect.value !== '';
                alert.hidden = !needsAlert;
                variantField.hidden = true;
            }
            var status = needsAlert ? 'out_of_stock' : match?.stock;
            var stock = root.querySelector('[data-commerce-stock]');
            if (stock?.dataset.inStock) {
                stock.hidden = !status;
                stock.classList.remove('commerce-stock--in_stock', 'commerce-stock--out_of_stock', 'commerce-stock--backorder', 'commerce-stock--low');
                if (status) stock.classList.add('commerce-stock--' + status);
                // The variant's own line ("Only 2 left"), worked out by the server as catalog.show_stock allows.
                var own = match && status === match.stock && typeof match.stock_message === 'string';
                if (own && match.low_stock) stock.classList.add('commerce-stock--low');
                var text = own ? match.stock_message : ({ in_stock: stock.dataset.inStock, out_of_stock: stock.dataset.outOfStock, backorder: stock.dataset.backorder })[status] || '';
                if (stock.textContent !== text) stock.textContent = text;
            }
            var quantity = root.querySelector('input[name=quantity]');
            if (quantity && match) {
                // max: what one add can take (the per-order maximum, or the stock left without backorders).
                var max = 'max' in match ? match.max : match.max_qty;
                quantity.min = match.min_qty;
                quantity.step = match.qty_step;
                if (max == null) quantity.removeAttribute('max');
                else quantity.max = max;
                if (max != null && Number(quantity.value) > max) quantity.value = Math.max(max, match.min_qty);
                if (!quantity.value || !quantity.validity.valid) quantity.value = match.min_qty;
            }
            var button = root.querySelector('button.commerce-add__button:not(.commerce-bundle-sets__add)');
            if (button) button.disabled = !match || status === 'out_of_stock';
            root.dispatchEvent(new CustomEvent('commerce:variant', { detail: match ? { ...match, initial: Boolean(initial) } : null, bubbles: true }));
        }
        picker.addEventListener('change', function (event) {
            var input = event.target;
            var chosen = input.closest('fieldset') && input.closest('fieldset').querySelector('[data-commerce-chosen]');
            if (chosen && input.dataset.label) chosen.textContent = input.dataset.label;
            update();
        });
        update(true);
    });

    // 0.6.67 (from Furnishop): when a cart line's "updated" note has faded (commerce-line-notice-out), take it out
    // of the layout for good, so the line closes up on every browser, also where the fold-away doesn't animate
    // height or a cached older commerce.css only fades it.
    document.addEventListener('animationend', function (event) {
        if (event.animationName !== 'commerce-line-notice-out') return;
        var el = event.target;
        if (!(el instanceof HTMLElement)) return;
        if (el.matches('.commerce-line-notice')) el.hidden = true;
        else if (el.matches('.commerce-line-notice__message--done')) el.remove();
    });

    function csrf() {
        var meta = document.querySelector('meta[name="csrf-token"]');
        if (meta) return meta.content;
        var input = document.querySelector('input[name="_token"]');
        return input ? input.value : '';
    }

    // Form errors. The server marks each invalid field aria-invalid and describes it by its message
    // (partials.field-error). After a submit that came back with errors, focus goes to the first
    // invalid field that can take it, in an open modal dialog when there is one (the rest is
    // inert), so a screen reader reads the field and its message. Without JavaScript every
    // message still shows under its field.
    function firstInvalidField(scope) {
        return Array.from(scope.querySelectorAll('input[aria-invalid="true"], select[aria-invalid="true"], textarea[aria-invalid="true"]'))
            .find(function (field) {
                return !field.disabled && field.getClientRects().length > 0 && !field.closest('[hidden], [inert], details:not([open])');
            }) || null;
    }

    function focusFirstInvalid(scope) {
        var field = firstInvalidField(scope || document.querySelector('dialog[open]') || document);
        if (!field) return false;
        field.focus({ preventScroll: true });
        field.scrollIntoView({ block: 'center', behavior: 'instant' });
        return true;
    }

    function dismissOnBackdrop(dialog) {
        var pressedOnBackdrop = false;
        function isBackdrop(event) {
            if (event.target !== dialog) return false;
            var bounds = dialog.getBoundingClientRect();
            return event.clientX < bounds.left || event.clientX > bounds.right
                || event.clientY < bounds.top || event.clientY > bounds.bottom;
        }
        dialog.addEventListener('pointerdown', function (event) {
            pressedOnBackdrop = isBackdrop(event);
        });
        dialog.addEventListener('click', function (event) {
            if (pressedOnBackdrop && isBackdrop(event)) dialog.close();
            pressedOnBackdrop = false;
        });
    }

    var storefrontDialogs = new Map();
    // The elements matching `selector` in `root` (a document, or a part a deferred section brought in), itself included.
    function within(root, selector) {
        if (!root || typeof root.querySelectorAll !== 'function') return [];
        var found = Array.from(root.querySelectorAll(selector));
        if (root.matches?.(selector)) found.unshift(root);
        return found;
    }
    // Dialogs, their openers and All reviews in `root`: the page at start, then each deferred part as it arrives.
    function initDialogs(root) {
        within(root, 'dialog[data-commerce-dialog]').forEach(function (dialog) {
            if (typeof dialog.showModal !== 'function') return;

            var opener;
            dialog.querySelector('[data-commerce-dialog-close]').addEventListener('click', function () { dialog.close(); });
            dialog.addEventListener('close', function () {
                if (!dialog.open) opener?.focus({ preventScroll: true });
            });
            dialog.addEventListener('keydown', function (event) {
                if (event.key !== 'Tab' || event.defaultPrevented) return;

                var tabbable = Array.from(dialog.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex], [contenteditable="true"]'))
                    .filter(function (element) {
                        return element.tabIndex >= 0 && !element.matches(':disabled') && !element.closest('[inert]')
                            && element.getClientRects().length && getComputedStyle(element).visibility === 'visible';
                    });
                var first = tabbable[0];
                var last = tabbable[tabbable.length - 1];
                if (event.shiftKey ? document.activeElement === first : document.activeElement === last) {
                    event.preventDefault();
                    (event.shiftKey ? last : first).focus();
                }
            });
            dismissOnBackdrop(dialog);
            storefrontDialogs.set(dialog.id, function (trigger) {
                if (dialog.open) return;
                opener = trigger;
                dialog.showModal();
            });
        });

        within(root, '[data-commerce-dialog-fallback]').forEach(function (fallback) {
            var id = fallback.dataset.commerceDialogFallback;
            if (!storefrontDialogs.has(id)) return;

            var content = fallback.querySelector('[data-commerce-dialog-content]');
            var body = document.getElementById(id).querySelector('[data-commerce-dialog-body]');
            body.append(content);
            fallback.hidden = true;
        });

        within(root, '[data-commerce-dialog-open]').forEach(function (trigger) {
            var id = trigger.dataset.commerceDialogOpen;
            if (!storefrontDialogs.has(id)) return;

            trigger.setAttribute('aria-haspopup', 'dialog');
            trigger.setAttribute('aria-controls', id);
            trigger.hidden = false;
        });


        // All reviews (reviews-dialog, commerce.storefront.reviews_dialog): "See all reviews (23)" under the product
        // page's reviews ([data-commerce-reviews-all], a link to the reviews page) opens its <dialog>
        // ([data-commerce-reviews-dialog], the fragment endpoint) on the shared dialog code above (focus trap, Escape,
        // backdrop tap, focus back to the link) and loads page 1 from the server: GET reviews/{product}/list?page=N
        // answers partials.reviews-page, swapped into [data-commerce-reviews-dialog-content] (aria-busy meanwhile).
        // Previous and Next ([data-commerce-reviews-page]) load their page in place, back at the top of the list with
        // focus on it. A failed request follows the link to that page of the reviews page.
        within(root, '[data-commerce-reviews-all]').forEach(function (link) {
            var dialog = link.dataset.commerceReviewsAll ? document.getElementById(link.dataset.commerceReviewsAll) : null;
            var open = dialog && storefrontDialogs.get(dialog.id);
            var content = dialog?.querySelector('[data-commerce-reviews-dialog-content]');
            if (!open || !content || !dialog.dataset.commerceReviewsDialog || patternOff('reviews-dialog', link)) return;

            var body = dialog.querySelector('[data-commerce-dialog-body]') || content;
            var shown = 0;
            var latest = 0;
            link.setAttribute('aria-haspopup', 'dialog');
            link.setAttribute('aria-controls', dialog.id);

            function pageUrl(base, page) {
                var url = new URL(base, window.location.href);
                if (page > 1) url.searchParams.set('page', String(page)); else url.searchParams.delete('page');
                return url.toString();
            }
            function load(page, focusList) {
                var request = ++latest;
                content.setAttribute('aria-busy', 'true');
                return fetch(pageUrl(dialog.dataset.commerceReviewsDialog, page), { headers: { 'Accept': 'text/html', 'X-Requested-With': 'XMLHttpRequest' }, credentials: 'same-origin' })
                    .then(function (response) {
                        if (!response.ok) throw new Error('HTTP ' + response.status);
                        return response.text();
                    })
                    .then(function (html) {
                        if (request !== latest) return;
                        content.innerHTML = html;
                        content.removeAttribute('aria-busy');
                        shown = page;
                        body.scrollTop = 0;
                        if (focusList) (content.querySelector('[data-commerce-reviews-list]') || body).focus({ preventScroll: true });
                        dialog.dispatchEvent(new CustomEvent('commerce:reviews', { bubbles: true, detail: { page: page } }));
                    })
                    .catch(function () {
                        if (request !== latest) return;
                        window.location.href = pageUrl(link.href, page);
                    });
            }

            link.addEventListener('click', function (event) {
                if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
                event.preventDefault();
                open(link);
                if (shown !== 1) load(1, false);
            });
            dialog.addEventListener('click', function (event) {
                var button = event.target.closest?.('[data-commerce-reviews-page]');
                if (!button || button.disabled || content.getAttribute('aria-busy') === 'true') return;
                event.preventDefault();
                load(Number(button.dataset.commerceReviewsPage) || 1, true);
            });
        });
    }
    initDialogs(document);

    document.addEventListener('click', function (event) {
        var trigger = event.target.closest?.('[data-commerce-dialog-open]');
        var open = trigger && storefrontDialogs.get(trigger.dataset.commerceDialogOpen);
        if (!open || event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

        event.preventDefault();
        open(trigger);
    });

    // Loads the page's deferred parts now (set below when the page has any): a vouchers dialog opened before they came.
    var loadDeferred = function () { return null; };

    // Deferred sections (deferred-sections, commerce.storefront.deferred_sections; <x-commerce::deferred>): parts
    // far below the fold (reviews, related products) arrive as empty [data-commerce-deferred="name"] placeholders.
    // When one comes within ~1000px of the screen, or the address's #hash names one, the page's own address with
    // ?deferred=1 (data-commerce-deferred-url) is fetched once; it answers every deferred part between
    // <!--commerce:deferred:name--> and <!--/commerce:deferred--> marks, and each placeholder is swapped for its
    // part (its scripts run). Then `commerce:deferred` (detail: name, nodes) fires on document, after this
    // script has set up the part's dialogs and All reviews link. A failed request tries again on the next
    // approach; the page works without them meanwhile.
    (function () {
        var holders = Array.from(document.querySelectorAll('[data-commerce-deferred]'));
        if (!holders.length || typeof fetch !== 'function') return;
        var loading = null;

        function partOf(html, name) {
            var start = '<!--commerce:deferred:' + name + '-->';
            var from = html.indexOf(start);
            var to = from === -1 ? -1 : html.indexOf('<!--/commerce:deferred-->', from);
            return from === -1 || to === -1 ? null : html.slice(from + start.length, to);
        }
        function place(holder, html) {
            var range = document.createRange();
            range.selectNode(holder);
            // A contextual fragment's scripts run once inserted (innerHTML's don't).
            var fragment = range.createContextualFragment(html);
            var nodes = Array.from(fragment.children);
            holder.replaceWith(fragment);
            nodes.forEach(initDialogs);
            document.dispatchEvent(new CustomEvent('commerce:deferred', { detail: { name: holder.dataset.commerceDeferred, nodes: nodes } }));
        }
        loadDeferred = function () { return holders.length ? load() : null; };
        function load() {
            if (loading) return loading;
            loading = fetch(holders[0].dataset.commerceDeferredUrl, { headers: { 'Accept': 'text/html', 'X-Requested-With': 'XMLHttpRequest' }, credentials: 'same-origin' })
                .then(function (response) {
                    if (!response.ok) throw new Error('HTTP ' + response.status);
                    return response.text();
                })
                .then(function (html) {
                    var hash = window.location.hash.slice(1);
                    holders.forEach(function (holder) {
                        var part = partOf(html, holder.dataset.commerceDeferred);
                        if (part === null) holder.remove(); else place(holder, part);
                    });
                    holders = [];
                    // The address named something inside a part: go to it now it's there.
                    var target = hash ? document.getElementById(decodeURIComponent(hash)) : null;
                    if (target && target.closest('main, body')) target.scrollIntoView({ block: 'start' });
                })
                .catch(function () { loading = null; });

            return loading;
        }

        var hash = window.location.hash.slice(1);
        if (hash && holders.some(function (holder) { return holder.id === decodeURIComponent(hash); })) {
            load();
        }
        if (typeof IntersectionObserver !== 'function') {
            load();
            return;
        }
        var observer = new IntersectionObserver(function (entries) {
            if (!entries.some(function (entry) { return entry.isIntersecting; })) return;
            var request = load();
            if (request) request.then(function () { if (!holders.length) observer.disconnect(); });
        }, { rootMargin: '1000px 0px' });
        holders.forEach(function (holder) { observer.observe(holder); });
        // Following a link to a placeholder (★ 4.6 → #reviews) loads it too.
        window.addEventListener('hashchange', function () {
            var id = decodeURIComponent(window.location.hash.slice(1));
            if (holders.some(function (holder) { return holder.id === id; })) load();
        });
    })();

    // "Code … applied." under the voucher field (cart.vouchers, partials.checkout-vouchers): a visible
    // role=status line, its text in [data-commerce-voucher-status-text] and a check icon shown with it.
    // Older templates have a visually hidden live region without the parts: its text is set.
    function showVoucherStatus(status, message) {
        var text = status.querySelector?.('[data-commerce-voucher-status-text]');
        var icon = status.querySelector?.('[data-commerce-voucher-status-icon]');
        if (text) text.textContent = message; else status.textContent = message;
        if (icon) icon.hidden = !message;
    }

    function updateMiniCart(cart) {
        document.querySelectorAll('[data-commerce-cart-count]').forEach(function (el) {
            el.textContent = cart.count;
            el.hidden = cart.count === 0;
        });
        document.dispatchEvent(new CustomEvent('commerce:cart', { detail: cart }));
        document.dispatchEvent(new CustomEvent('commerce:cart-updated', { detail: cart }));
    }

    // Live search under a shop search box: the count, the first products (server-rendered
    // partials.product-search-results), "Did you mean" when nothing matches, and a link to all results.
    document.querySelectorAll('[data-commerce-product-search]').forEach(function (form) {
        var input = form.querySelector('[name="q"]');
        var result = form.querySelector('[data-commerce-search-result]');
        var count = form.querySelector('[data-commerce-search-count]');
        var link = form.querySelector('[data-commerce-search-link]');
        var products = form.querySelector('[data-commerce-search-products]');
        var suggestion = form.querySelector('[data-commerce-search-suggestion]');
        var status = form.querySelector('[data-commerce-search-status]');
        if (!input || !result || !count || !link || patternOff('live-search', form)) return;

        var timer;
        var pending;
        var revision = 0;
        // The search log counts a live search once, with the term the shopper stopped on: the shown
        // results' term is sent when they open one of its products, move on to another search, or
        // leave the page; refining it ("rat" → "rattan") replaces it, and submitting the form leaves
        // it to the search page (which counts its own search).
        var shown = null;
        function logShown(clicked) {
            if (!shown) return;
            searchLog({ q: shown, kind: 'live', clicked: clicked ? '1' : '0' });
            shown = null;
        }
        function related(a, b) {
            return a.indexOf(b) === 0 || b.indexOf(a) === 0;
        }
        // Characters (trimmed, counted as characters, not bytes) before anything is fetched: 3 unless set.
        var minChars = parseInt(form.dataset.commerceSearchMin || '', 10);
        if (!(minChars >= 1)) minChars = searchMinInConfig >= 1 ? searchMinInConfig : 3;

        function clearResult() {
            clearTimeout(timer);
            pending?.abort();
            revision++;
            result.hidden = true;
            if (status) status.textContent = '';
        }

        function resultsUrl(query) {
            var destination = new URL(form.action);
            destination.searchParams.set('q', query);
            return destination.href;
        }

        function schedule(event) {
            clearResult();
            var query = input.value.trim();
            if (shown && query && !related(shown.toLowerCase(), query.toLowerCase())) logShown(false);
            // Below the minimum (SKUs and other digits too): the list stays closed and nothing is fetched.
            if (!query || event.isComposing || Array.from(query).length < minChars) return;

            var current = revision;
            timer = setTimeout(function () {
                pending = new AbortController();
                var endpoint = new URL(form.dataset.commerceProductSearch, form.action);
                endpoint.searchParams.set('q', query);
                fetch(endpoint, { headers: { Accept: 'application/json' }, signal: pending.signal })
                    .then(function (response) {
                        if (!response.ok) throw new Error('Product count unavailable');
                        return response.json();
                    })
                    .then(function (data) {
                        if (current !== revision || input.value.trim() !== query) return;
                        count.textContent = data.message;
                        link.href = resultsUrl(query);
                        link.hidden = data.count === 0;
                        if (products) {
                            // Markup from the store's own partial (the server escapes it), never built here.
                            products.innerHTML = data.html || '';
                            products.hidden = !data.html;
                        }
                        if (suggestion) {
                            suggestion.hidden = !data.suggestion;
                            if (data.suggestion) {
                                suggestion.textContent = data.suggestion_message || data.suggestion;
                                suggestion.href = resultsUrl(data.suggestion);
                            }
                        }
                        if (status) status.textContent = [data.message, data.suggestion ? suggestion?.textContent : ''].filter(Boolean).join('. ');
                        result.hidden = false;
                        if (Array.from(query).length >= minChars) shown = query;
                        form.dispatchEvent(new CustomEvent('commerce:search', { bubbles: true, detail: { query: query, count: data.count, suggestion: data.suggestion || null } }));
                    })
                    .catch(function () {});
            }, 350);
        }

        input.addEventListener('input', schedule);
        input.addEventListener('compositionend', schedule);
        form.addEventListener('keydown', function (event) {
            if (event.key === 'Escape') clearResult();
        });
        if (searchLogUrl) {
            form.addEventListener('submit', function () { shown = null; });
            form.addEventListener('click', function (event) {
                var link = event.target?.closest?.('a[href]');
                if (!link || !shown) return;
                // A product of the list: a click; "Did you mean" or "View all": that search page counts it.
                if (products && products.contains(link)) logShown(true);
                else if (result.contains(link)) shown = null;
            });
            window.addEventListener('pagehide', function () { logShown(false); });
            document.addEventListener('visibilitychange', function () {
                if (document.visibilityState === 'hidden') logShown(false);
            });
        }
    });

    // On a search page (?q=; the page counted the search): the first result the shopper opens
    // counts as the search's click. Results are links in product cards and result lists.
    (function () {
        var pageQuery = searchLogUrl ? (new URLSearchParams(location.search).get('q') || '').trim() : '';
        if (!pageQuery) return;
        var clicked = false;
        document.addEventListener('click', function (event) {
            var link = event.target?.closest?.('a[href]');
            if (clicked || !link || link.closest('[data-commerce-product-search], header, nav, footer')) return;
            if (!link.closest('article, [data-commerce-products-grid], [data-commerce-search-results], .commerce-products, .sunrice-search-results')) return;
            var url;
            try {
                url = new URL(link.href, location.href);
            } catch (e) {
                return;
            }
            // Another page of the same search, a suggestion or a filter isn't a result.
            if (url.origin !== location.origin || url.searchParams.has('q') || url.pathname === location.pathname) return;
            clicked = true;
            searchLog({ q: pageQuery, kind: 'click' });
        }, true);
    })();

    var buyBars = new WeakMap();
    var actionToast;
    // A touch screen (a phone): focusing a number input there opens the on-screen keyboard.
    function coarsePointer() {
        return Boolean(window.matchMedia?.('(pointer: coarse)').matches);
    }
    // A status message for screen readers when the toast is off or replaced.
    var announcer;
    function announce(message) {
        if (!announcer) {
            announcer = document.createElement('div');
            announcer.className = 'commerce-visually-hidden';
            announcer.setAttribute('role', 'status');
            document.body.appendChild(announcer);
        }
        announcer.textContent = '';
        setTimeout(function () { announcer.textContent = message; }, 50);
    }
    // The toast's markup comes from partials/toast (<template data-commerce-toast>); older layouts without it get the same markup built here.
    function toastElement() {
        var template = document.querySelector('template[data-commerce-toast]');
        var el = template?.content.firstElementChild?.cloneNode(true);
        if (el) return el;
        el = document.createElement('div');
        el.className = 'commerce-toast';
        return el;
    }
    // 0.6.105: one toast at a time. A new toast (add-to-cart, wishlist, error or the cart's status toast) replaces
    // the one showing, so two never overlap (0.6.5 stacked them). Each is a fixed box placed straight in <body>
    // (in an open modal <dialog> for a form inside one, as the page under it is inert), never inside the form's
    // own blocks, where a transformed or sticky parent would carry it along.
    var liveToasts = [];
    function showToast(el) {
        liveToasts.slice().forEach(function (other) { if (other !== el) dropToast(other); });
        if (!liveToasts.includes(el)) liveToasts.push(el);
    }
    function dropToast(el) {
        el.remove();
        if (actionToast === el) actionToast = null;
        if (statusToast === el) statusToast = null;
        var index = liveToasts.indexOf(el);
        if (index >= 0) liveToasts.splice(index, 1);
    }
    function toastHost(form) {
        var dialog = form?.closest?.('dialog[open]');
        return dialog && dialog.matches?.(':modal') ? dialog : document.body;
    }
    // 0.6.77, 0.6.105: a toast never covers the buy row and its messages on phones. The toast stays where it always
    // is (at the bottom with toast_position 'bottom'); when it would overlap the form's controls, its quantity line,
    // subtotal or inline error (`avoid`: the form the toast is about), the page scrolls just enough to lift them
    // above it, without pushing the form's top under the header. Before 0.6.105 the toast jumped to the top edge
    // instead, so the same Add to cart showed it at the top or the bottom depending on how far the page was scrolled.
    function keepClear(el, avoid) {
        if (!avoid || typeof el.getBoundingClientRect !== 'function' || typeof window.scrollBy !== 'function') return;
        var root = avoid.closest?.('[data-commerce-product]') || avoid;
        var parts = [avoid].concat(Array.from(root.querySelectorAll?.('[data-commerce-buy-controls], [data-commerce-quantity-limit], [data-commerce-subtotal], [data-commerce-add-error]') || []));
        var box = el.getBoundingClientRect();
        if (!box.height || box.top < (window.innerHeight || 0) / 2) return;
        var covered = 0;
        var top = Infinity;
        parts.forEach(function (part) {
            if (!part || part.hidden || typeof part.getBoundingClientRect !== 'function') return;
            var r = part.getBoundingClientRect();
            if (r.height <= 0 || r.bottom <= 0 || r.top >= box.bottom) return;
            top = Math.min(top, r.top);
            if (r.bottom > box.top - 8) covered = Math.max(covered, r.bottom - (box.top - 8));
        });
        if (!covered) return;
        var header = document.querySelector('.commerce-header');
        var headerBottom = Math.max(0, header?.getBoundingClientRect?.().bottom || 0);
        var by = Math.min(Math.ceil(covered), Math.floor(top - headerBottom - 8));
        if (by <= 0) return;
        var still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        window.scrollBy({ top: by, behavior: still ? 'instant' : 'smooth' });
    }
    function toast(message, isError, form, duration, avoid) {
        // A theme replaces the toast by cancelling this event (detail: message, error, form) and showing its own.
        var request = new CustomEvent('commerce:toast', { bubbles: true, cancelable: true, detail: { message: message, error: Boolean(isError), form: form || null } });
        var target = form?.dispatchEvent ? form : document;
        if (target.dispatchEvent && target.dispatchEvent(request) === false) return;
        // Off in config or around the form: add confirmations are announced, not shown; errors still show.
        if (!isError && form && patternOff('add-toast', form)) {
            announce(message);
            return;
        }
        var el = toastElement();
        if (isError) el.classList.add('commerce-toast--error');
        var messageSlot = el.querySelector?.('[data-commerce-toast-message]');
        if (messageSlot) messageSlot.remove();
        if (form) {
            // At the top under .commerce-header (--commerce-toast-top), or with commerce.storefront.toast_position
            // 'bottom' (partials.toast renders commerce-toast--bottom) above the sticky bars, in CSS.
            el.classList.add(form.dataset.commerceCollection ? 'commerce-toast--collection-success' : 'commerce-toast--cart-success');
            var header = document.querySelector('.commerce-header');
            if (header) el.style.setProperty('--commerce-toast-top', Math.max(16, header.getBoundingClientRect().bottom + 12) + 'px');
        }
        var actionSelector = form?.dataset.commerceCollection
            ? '[data-commerce-collection-success-action]' : '[data-commerce-add-success-action]';
        // 0.6.75: a form without its own action link (a set added from a piece's page) takes the page's.
        var action = (form?.querySelector(actionSelector) || (form && !form.dataset.commerceCollection ? document.querySelector?.(actionSelector) : null))?.content.firstElementChild;
        // 0.6.67: a collection's toast link takes the button's icon (its template has none).
        if (action && form?.dataset?.commerceCollection && typeof action.querySelector === 'function' && !action.querySelector('svg')) {
            var icon = form.querySelector('button svg');
            if (icon) { action = action.cloneNode(true); action.appendChild(icon.cloneNode(true)); }
        }
        if (!action) {
            el.setAttribute('role', isError ? 'alert' : 'status');
            el.textContent = message;
            toastHost(form || avoid).appendChild(el);
            showToast(el);
            keepClear(el, avoid || form);
            setTimeout(function () { dropToast(el); }, duration || 4000);
            return;
        }

        actionToast = el;
        el.classList.add('commerce-toast--with-action');
        var text = messageSlot || document.createElement('span');
        text.className = 'commerce-toast__message';
        text.setAttribute('role', 'status');
        text.textContent = message;
        el.append(text, action.cloneNode(true));
        toastHost(form).appendChild(el);
        showToast(el);
        keepClear(el, avoid || form);

        var timer;
        function dismissLater() {
            clearTimeout(timer);
            timer = setTimeout(function () {
                dropToast(el);
                if (actionToast === el) actionToast = null;
            }, 8000);
        }

        el.addEventListener('pointerenter', function () { clearTimeout(timer); });
        el.addEventListener('focusin', function () { clearTimeout(timer); });
        el.addEventListener('pointerleave', function () {
            if (!el.contains(document.activeElement)) dismissLater();
        });
        el.addEventListener('focusout', function (event) {
            if (!el.contains(event.relatedTarget) && !el.matches(':hover')) dismissLater();
        });
        dismissLater();
    }

    // 0.6.102: "Cart updated" / "Item removed" after a change made in place (the cart page's lines, the drawer),
    // from the answer's `toast`. One small status toast with a check, where the add-to-cart toast shows (under the
    // header, or above the bottom bars with toast_position 'bottom'; in the open drawer, above its totals). Only one
    // at a time: another change replaces its text and restarts its 2.5 s. role=status reads it out once, so the
    // line has no hidden "updated" text of its own. Limits and refusals stay under their line, not here.
    // A theme replaces it by cancelling `commerce:toast` (detail.status true).
    var statusToast = null;
    var statusTimer;
    var statusCheck = '<svg class="commerce-icon commerce-icon--check" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>';
    function cartStatusToast(message, within) {
        if (typeof message !== 'string' || !message) return;
        var request = new CustomEvent('commerce:toast', { bubbles: true, cancelable: true, detail: { message: message, error: false, form: null, status: true } });
        if (document.dispatchEvent && document.dispatchEvent(request) === false) return;
        var host = within || document.body;
        var el = statusToast;
        if (!el || el.isConnected === false || el.parentNode !== host) {
            if (el) dropToast(el);
            el = toastElement();
            el.classList.add('commerce-toast--cart-success', 'commerce-toast--status');
            el.setAttribute('role', 'status');
            el.setAttribute('aria-live', 'polite');
            el.innerHTML = statusCheck + '<span class="commerce-toast__message"></span>';
            if (within) {
                // In the drawer (a modal dialog, above the page): placed in the drawer itself (absolute, so its
                // slide-in doesn't matter), centred just above its totals.
                el.classList.add('commerce-toast--in-drawer');
                var foot = within.querySelector?.('[data-commerce-drawer-footer]:not([hidden]), .commerce-drawer__footer:not([hidden])');
                el.style?.setProperty?.('--commerce-toast-drawer-bottom', ((foot?.offsetHeight || 0) + 12) + 'px');
            } else {
                var header = document.querySelector('.commerce-header');
                var headerBottom = header?.getBoundingClientRect?.().bottom || 0;
                el.style?.setProperty?.('--commerce-toast-top', Math.max(16, headerBottom > 0 ? headerBottom + 12 : 16) + 'px');
            }
            host.appendChild(el);
            statusToast = el;
            showToast(el);
        }
        var text = el.querySelector?.('.commerce-toast__message') || el;
        if (!text.textContent) {
            // A new live region is filled a moment after it is in the page, so it is read out (empty, it is see-through).
            setTimeout(function () { text.textContent = message; }, 50);
        } else {
            // Already showing: the same words again get a different ending (a no-break space on and off) so they are
            // read out again, without the toast blinking.
            text.textContent = text.textContent === message ? message + '\u00a0' : message;
        }
        clearTimeout(statusTimer);
        statusTimer = setTimeout(function () {
            dropToast(el);
            if (statusToast === el) statusToast = null;
        }, 2500);
    }

    // Voucher links (voucher-links, commerce.storefront.voucher_links): a page opened with ?voucher=CODE redirects
    // to itself without it and leaves what happened ("Code X applied to your bag.") in the `commerce_notice`
    // cookie (JSON: message, error), also set when a kept code applies after an add. Shown here as a toast (on
    // pages from the full-page cache too, since the cookie is read in the browser) and then deleted.
    function voucherNotice() {
        if (patternOff('voucher-links')) return;
        var match = (typeof document.cookie === 'string' ? document.cookie : '').match(/(?:^|;\s*)commerce_notice=([^;]*)/);
        if (!match) return;
        document.cookie = 'commerce_notice=; Max-Age=0; path=/; SameSite=Lax';
        try {
            var notice = JSON.parse(decodeURIComponent(match[1]));
            if (notice && typeof notice.message === 'string' && notice.message) toast(notice.message, Boolean(notice.error), null, 7000);
        } catch (error) { /* a broken cookie shows nothing */ }
    }
    voucherNotice();
    document.addEventListener('commerce:cart-updated', function () { setTimeout(voucherNotice, 300); });

    // A failed response may arrive after the server already added the item.
    var activeAdds = new WeakSet();
    document.addEventListener('submit', function (event) {
        var form = event.target.closest('[data-commerce-add]');
        if (!form || !form.dataset.commerceCartApi) return;
        if (activeAdds.has(form)) {
            event.preventDefault();
            return;
        }
        if (event.submitter && event.submitter.name === 'buy_now') return;

        event.preventDefault();
        activeAdds.add(form);
        var button = event.submitter || form.querySelector('button[type=submit]');
        if (button) button.setAttribute('aria-disabled', 'true');
        fetch(form.dataset.commerceCartApi, {
            method: 'POST',
            headers: { 'Accept': 'application/json', 'X-CSRF-TOKEN': csrf(), 'X-Requested-With': 'XMLHttpRequest' },
            body: new FormData(form),
            credentials: 'same-origin',
            signal: AbortSignal.timeout(12000),
        })
            .then(function (response) {
                if (response.status >= 500) throw new Error('Cart result is unknown');
                return response.json().then(function (json) {
                    if (!json || typeof json.message !== 'string' || (response.ok && !Number.isInteger(json.cart?.count))) {
                        throw new Error('Unexpected cart response');
                    }
                    return { ok: response.ok, json: json };
                });
            })
            .then(function (result) {
                activeAdds.delete(form);
                if (button) button.removeAttribute('aria-disabled');
                if (Number.isInteger(result.json.cart?.count)) updateMiniCart(result.json.cart);
                // 0.6.77: a refusal shows under the buy row when the form has the place for it (partials.buy-controls:
                // [data-commerce-add-error]), in place of a toast that could cover it; else a toast, with the buy row kept clear of it.
                var inline = form.querySelector('[data-commerce-add-error]');
                if (inline) {
                    inline.textContent = result.ok ? '' : result.json.message;
                    inline.hidden = result.ok;
                }
                // 0.6.105: nothing (an earlier add's toast) covers that inline reason.
                if (!result.ok && inline) { liveToasts.slice().forEach(dropToast); announce(result.json.message); }
                else toast(result.json.message, !result.ok, result.ok ? form : null, undefined, form);
            })
            .catch(function () {
                var recovery = form.querySelector('[data-commerce-add-recovery]');
                if (recovery) {
                    recovery.hidden = false;
                    if (form.contains(document.activeElement) || buyBars.get(form)?.classList.contains('is-visible')) {
                        recovery.querySelector('a')?.focus();
                    }
                } else {
                    // Older published templates still get a safe recovery path.
                    var cart = document.querySelector('[data-commerce-mini-cart]');
                    if (cart && cart.href) window.location.assign(cart.href);
                    else {
                        activeAdds.delete(form);
                        if (button) button.removeAttribute('aria-disabled');
                        toast('Check your cart before trying again.', true);
                    }
                }
            });
    });

    // 0.6.75: "Buy it as a set and save" on a piece's page (product.bundles). Each row is rendered for the piece's
    // variant on show; when the shopper picks another (commerce:variant from the piece's buy block), the sets' offers
    // for every variant are fetched once (data-commerce-sets-offers: {sets: {set id: {piece variant id: [choices,
    // price, saving, finish line, available]}}}) and fill the bundle[] fields, price, saving, finish line and the
    // button. Add set to cart posts through the cart API like Add to cart (mini cart, toast, the answer's tracking
    // events); "change finishes" (data-commerce-set-change) and, without JS, the button open the set's page with
    // the same choices.
    document.querySelectorAll('[data-commerce-sets]').forEach(function (section) {
        var api = section.dataset.commerceSetsApi;
        var forms = Array.from(section.querySelectorAll('form[data-commerce-set]'));
        var offers = null;
        var wanted = section.dataset.piece || '';
        function apply() {
            forms.forEach(function (form) {
                var offer = offers?.[form.dataset.commerceSet]?.[wanted];
                if (!offer) return;
                form.querySelectorAll('input[name^="bundle["]').forEach(function (field, i) {
                    if (offer[0][i] != null) field.value = String(offer[0][i]);
                });
                var row = form.closest('li') || form.parentNode;
                var price = row?.querySelector?.('[data-commerce-set-price]');
                if (price && offer[1]) price.textContent = offer[1];
                var save = row?.querySelector?.('[data-commerce-set-save]');
                if (save) save.textContent = offer[2] || '';
                var finish = form.querySelector('[data-commerce-set-finish]');
                if (finish) finish.textContent = offer[3] || '';
                var button = form.querySelector('button:not([data-commerce-set-change])');
                if (button) button.disabled = !offer[4];
            });
        }
        var loading = null;
        function load() {
            if (!loading) {
                loading = fetch(section.dataset.commerceSetsOffers, { headers: { 'Accept': 'application/json' }, credentials: 'same-origin' })
                    .then(function (response) { return response.ok ? response.json() : null; })
                    .then(function (json) { offers = json?.sets || null; if (!offers) loading = null; })
                    .catch(function () { loading = null; });
            }
            return loading;
        }
        document.addEventListener('commerce:variant', function (event) {
            var id = event.detail && event.detail.id;
            if (id == null || !api) return;
            var root = event.target?.closest?.('[data-commerce-product]');
            if (root && section.dataset.commerceSets && root.getAttribute('data-commerce-product') !== section.dataset.commerceSets) return;
            if (String(id) === wanted) return;
            wanted = String(id);
            if (offers) apply();
            else load()?.then(apply);
        });
        var busy = false;
        section.addEventListener('submit', function (event) {
            var form = event.target.closest?.('form[data-commerce-set]');
            if (!form || !api || event.submitter?.hasAttribute?.('data-commerce-set-change')) return;
            event.preventDefault();
            var button = form.querySelector('button:not([data-commerce-set-change])');
            if (busy || button?.disabled) return;
            busy = true;
            if (button) button.setAttribute('aria-disabled', 'true');
            var body = new FormData(form);
            body.append('variant', form.dataset.variant);
            body.append('quantity', '1');
            function done() {
                busy = false;
                if (button) button.removeAttribute('aria-disabled');
            }
            fetch(api, {
                method: 'POST',
                headers: { 'Accept': 'application/json', 'X-CSRF-TOKEN': csrf(), 'X-Requested-With': 'XMLHttpRequest' },
                body: body,
                credentials: 'same-origin',
                signal: AbortSignal.timeout(12000),
            })
                .then(function (response) {
                    if (response.status >= 500) throw new Error('Cart result is unknown');
                    return response.json().then(function (json) {
                        if (!json || typeof json.message !== 'string' || (response.ok && !Number.isInteger(json.cart?.count))) throw new Error('Unexpected cart response');
                        done();
                        if (Number.isInteger(json.cart?.count)) updateMiniCart(json.cart);
                        toast(json.message, !response.ok, response.ok ? form : null);
                    });
                })
                .catch(function () {
                    // As with Add to cart: the set may be in the bag already, so the bag is the safe place to look.
                    var cart = document.querySelector('[data-commerce-mini-cart]');
                    if (cart && cart.href) window.location.assign(cart.href);
                    else done();
                });
        });
    });

    // 0.6.77: a changed quantity or variant clears the last refusal under the buy row.
    document.addEventListener('input', function (event) {
        var inline = event.target?.closest?.('[data-commerce-add]')?.querySelector('[data-commerce-add-error]');
        if (inline && !inline.hidden) {
            inline.hidden = true;
            inline.textContent = '';
        }
    });

    // Leaving the list pages as regular forms lets the server render removed rows and empty states.
    var updatingCollection = false;
    document.addEventListener('submit', function (event) {
        var form = event.target.closest('[data-commerce-collection]');
        if (!form || form.closest('.commerce-wishlist, .commerce-compare')) return;
        event.preventDefault();
        if (updatingCollection) return;

        var button = form.querySelector('button[type=submit]');
        var method = form.querySelector('[name=_method]');
        var selecting = method.disabled;
        updatingCollection = true;
        button.setAttribute('aria-disabled', 'true');
        fetch(form.action, {
            method: 'POST',
            headers: { 'Accept': 'application/json', 'X-CSRF-TOKEN': csrf(), 'X-Requested-With': 'XMLHttpRequest' },
            body: new FormData(form),
            credentials: 'same-origin',
            signal: AbortSignal.timeout(12000),
        })
            .then(function (response) {
                if (response.status >= 500) throw new Error('Collection result is unknown');
                return response.json().then(function (json) {
                    if (typeof json?.message !== 'string' || (response.ok && !Number.isInteger(json.count))) {
                        throw new Error('Unexpected collection response');
                    }
                    if (response.ok) {
                        document.querySelectorAll('[data-commerce-collection]').forEach(function (peer) {
                            if (peer.dataset.commerceCollection !== form.dataset.commerceCollection || peer.dataset.productId !== form.dataset.productId) return;
                            peer.action = selecting ? peer.dataset.removeUrl : peer.dataset.addUrl;
                            peer.querySelector('[name=_method]').disabled = !selecting;
                            peer.querySelector('button[type=submit]').setAttribute('aria-pressed', String(selecting));
                            peer.querySelector('[data-commerce-collection-label]').textContent = selecting ? peer.dataset.removeLabel : peer.dataset.addLabel;
                        });
                    }
                    toast(json.message, !response.ok, response.ok && form.isConnected ? form : null);
                });
            })
            .catch(function () { toast(form.dataset.unconfirmed, true); })
            .finally(function () {
                updatingCollection = false;
                button.removeAttribute('aria-disabled');
            });
    });

    document.querySelectorAll('[data-commerce-cart]').forEach(function (cart) {
        var dialog = cart.querySelector('[data-commerce-cart-remove-dialog]');
        if (typeof dialog?.showModal !== 'function') return;

        var name = dialog.querySelector('[data-commerce-cart-remove-item]');
        var form;
        var trigger;
        function close() {
            dialog.close();
        }
        // However it closes (Cancel, Escape, a tap on the backdrop), focus goes back to the bin.
        dialog.addEventListener('close', function () {
            trigger?.focus({ preventScroll: true });
            form = null;
            trigger = null;
        });
        dismissOnBackdrop(dialog);

        cart.addEventListener('click', function (event) {
            var opener = event.target.closest('[data-commerce-cart-remove-trigger]');
            if (!opener) return;

            event.preventDefault();
            if (dialog.open) return;
            trigger = opener;
            form = opener.closest('form');
            name.textContent = form.dataset.commerceCartRemove;
            dialog.showModal();
        });
        dialog.addEventListener('submit', function (event) {
            event.preventDefault();
            var remove = form;
            close();
            // requestSubmit(): the submit event lets the cart remove the line in place (cart-in-place).
            if (event.submitter?.value === 'remove') remove?.requestSubmit ? remove.requestSubmit() : remove?.submit();
        });
        dialog.addEventListener('cancel', function (event) {
            event.preventDefault();
            close();
        });
    });

    document.querySelectorAll('[data-commerce-order-cancel]').forEach(function (form) {
        var dialog = form.querySelector('[data-commerce-order-cancel-dialog]');
        var opener = form.querySelector('[data-commerce-open-order-cancel]');
        if (!opener || typeof dialog?.showModal !== 'function') return;
        var fallback = form.querySelector('[data-commerce-order-cancel-fallback]');
        if (fallback) fallback.hidden = true;
        opener.hidden = false;
        opener.addEventListener('click', function () { dialog.showModal(); });
        dialog.querySelector('[data-commerce-keep-order]')?.addEventListener('click', function () { dialog.close(); });
        dialog.addEventListener('close', function () { opener.focus({ preventScroll: true }); });
        dismissOnBackdrop(dialog);
    });

    // Forms that ask before something final (partials.confirm-dialog): the trigger opens the form's own <dialog>, only its
    // confirm button submits. Delegated, so a list swapped in place (My Account's addresses) keeps working. Without
    // JavaScript the trigger submits directly.
    document.addEventListener('click', function (event) {
        var target = typeof event.target?.closest === 'function' ? event.target : null;
        var form = target?.closest('form[data-commerce-confirm]');
        var dialog = form?.querySelector('[data-commerce-confirm-dialog]');
        if (!form || typeof dialog?.showModal !== 'function') return;
        var opener = target.closest('[data-commerce-confirm-open]');
        if (opener && form.contains(opener)) {
            event.preventDefault();
            if (!dialog.open) dialog.showModal();
            if (!dialog.dataset.commerceConfirmBound) {
                dialog.dataset.commerceConfirmBound = '1';
                dialog.addEventListener('close', function () { opener.focus({ preventScroll: true }); });
                dismissOnBackdrop(dialog);
            }
        } else if (target.closest('[data-commerce-confirm-cancel]')) {
            dialog.close();
        }
    });

    // Fills address inputs named prefix[key] (shipping_address[…], address[…]) from an address, region codes with their names.
    function fillAddressFields(address, fields, draftFields = fields) {
        fields.forEach(function (input) {
            var key = input.name.slice(input.name.indexOf('[') + 1, -1);
            var value = String(address[key] ?? '');
            if (input.hasAttribute('data-commerce-region')) {
                input.length = 1;
                input.dataset.value = '';
                if (value) input.add(new Option(address[input.dataset.commerceRegion] || value, value));
            }
            input.value = value;
        });
        // Resync the country and reload its region choices, keeping the selected codes.
        draftFields.find(function (input) { return input.name.endsWith('[country]'); })?.dispatchEvent(new Event('change'));
    }

    // Map pins (partials.address-pin, docs/addresses.md#map-pins). The pin row's behaviour lives in commerce-map.js,
    // loaded only on a page whose address form offers pins (checkout, My Account's addresses); the map itself (Leaflet
    // or Google Maps) loads when the shopper opens it. Calls made before the file arrives (Use my location) wait for it.
    var mapScript = null;
    function loadMapScript(src) {
        if (window.CommerceMap) return Promise.resolve(window.CommerceMap);
        mapScript ||= new Promise(function (resolve, reject) {
            var script = document.createElement('script');
            script.src = src;
            script.async = true;
            script.onload = function () { window.CommerceMap ? resolve(window.CommerceMap) : reject(new Error('Map script')); };
            script.onerror = function () { mapScript = null; reject(new Error('Map script')); };
            document.head.append(script);
        });
        return mapScript;
    }

    function enhancePin(scope, options) {
        var box = scope?.querySelector('[data-commerce-pin]');
        if (!box || patternOff('map-pin', box)) return null;
        var config = {};
        try { config = JSON.parse(box.dataset.map || '{}'); } catch (_) { config = {}; }
        if (!config.script) return null;
        // The inline map's box (height reserved in CSS) shows at once, so nothing moves when the map arrives.
        box.querySelectorAll('[data-commerce-pin-preview], [data-commerce-pin-row]').forEach(function (el) { el.hidden = false; });
        // The map credits OpenStreetMap itself: the address form's own OpenStreetMap line would say it twice.
        var credits = Array.from(scope.querySelectorAll('[data-commerce-location-credit][data-map-credited]'));
        credits.forEach(function (el) { el.hidden = true; });
        var pin = null;
        var waiting = [];
        function later(name) {
            return function () {
                if (pin) pin[name].apply(null, arguments);
                else waiting.push([name, arguments]);
            };
        }
        loadMapScript(config.script).then(function (api) {
            pin = api.pin(scope, box, { dialog: options?.dialog || null, csrf: csrf, config: config,
                reverse: scope.querySelector('[data-commerce-location]')?.dataset.url || null });
            if (!pin) {
                credits.forEach(function (el) { el.hidden = false; });
                return;
            }
            waiting.forEach(function (call) { pin[call[0]].apply(null, call[1]); });
            waiting = [];
        }).catch(function () {
            credits.forEach(function (el) { el.hidden = false; });
        });
        return {
            sync: later('sync'), set: later('set'), thumbnail: later('thumbnail'),
            // Before saving: '' or the message to show (the pin disagrees with the address, or isn't confirmed).
            problem: function () { return pin ? pin.problem() : ''; },
        };
    }

    // "Use my location" ([data-commerce-location], partials.address-location) in an address form: checkout's address
    // and My Account's address popup. options: prefix (the inputs' name), saved (checkout's saved-address select),
    // blocked() (no lookup now), refresh() (after filling an inline form).
    function enhanceLocation(editor, dialog, options) {
        var box = editor?.querySelector('[data-commerce-location]');
        if (!box || !window.isSecureContext) return null;
        var geolocation = navigator.geolocation;
        var policy = document.permissionsPolicy || document.featurePolicy;
        if (typeof geolocation?.getCurrentPosition !== 'function' || policy?.allowsFeature?.('geolocation') === false) return null;

        var button = box.querySelector('[data-commerce-use-location]');
        var feedback = box.querySelector('[data-commerce-location-status]');
        // 0.6.88 markup: the message in its own span next to a "Try again" button (older theme copies: the line itself).
        var feedbackText = feedback.querySelector('[data-commerce-location-text]') || feedback;
        var retry = feedback.querySelector('[data-commerce-location-retry]');
        var label = button.querySelector('[data-commerce-location-label]');
        var idleLabel = label?.textContent || '';
        var saved = options.saved || null;
        var prefix = options.prefix + '[';
        var keys = ['country', 'province_code', 'city_code', 'district_code', 'village_code', 'city', 'state', 'line1', 'line2', 'postal_code'];
        var fields = keys.map(function (key) {
            return editor.querySelector('[name="' + prefix + key + ']"]');
        }).filter(Boolean);
        var edited = new Set();
        var active;
        var refining = null;     // a precise fix still on its way after a rough one (it only moves the pin)
        var pinning = false;     // this script is setting the pin (not the shopper)
        var editable = !dialog;
        // The site's location permission, where the browser tells it (Permissions API): 'granted' | 'denied' | 'prompt'.
        var permission = '';
        try {
            navigator.permissions?.query({ name: 'geolocation' }).then(function (status) {
                permission = status.state;
                status.onchange = function () {
                    permission = status.state;
                    // Allowed again in the browser's settings: the "blocked" message no longer applies.
                    if (permission !== 'denied' && box.dataset.state === 'error' && box.dataset.message === 'denied') show('');
                };
            }).catch(function () {});
        } catch (_) { /* no Permissions API */ }

        function eligible() {
            return !options.blocked?.() && editable && (dialog ? dialog.open : !saved?.value);
        }

        // data-state on the box styles the button and the line under it: working / done / pinned / error.
        // Working shows in the button (spinner + "Finding your location…"), not as a line that pushes the form down.
        var STATES = { working: 'working', review: 'done', partial: 'done', pinned: 'pinned', preserved: '', '': '' };
        var RETRY = ['denied', 'unavailable', 'timeout', 'failed', 'ambiguous'];
        function show(message) {
            var state = message in STATES ? STATES[message] : 'error';
            feedbackText.textContent = message === 'working' ? '' : (feedback.dataset[message] || '');
            box.dataset.state = state;
            box.dataset.message = message;
            if (retry) retry.hidden = !RETRY.includes(message) || message === 'denied' && permission === 'denied';
            if (label) label.textContent = active ? (label.dataset.busy || idleLabel) : idleLabel;
            button.disabled = !!active;
            button.setAttribute('aria-busy', active ? 'true' : 'false');
        }

        // The shopper took over (typed, moved the pin): an error about locating them no longer applies.
        function dismiss() {
            if (!active && box.dataset.state === 'error') show('');
        }

        // Only the pin could be set: say so, and send the shopper to the first address field still empty.
        function pinnedOnly() {
            stop('pinned');
            var empty = Array.from(editor.querySelectorAll('select, input:not([type=hidden]):not([type=checkbox])')).find(function (field) {
                var key = field.name?.startsWith(prefix) ? field.name.slice(prefix.length, -1) : '';
                return ['province_code', 'city_code', 'district_code', 'village_code', 'city', 'state', 'line1', 'postal_code'].includes(key)
                    && !field.disabled && !field.value && field.offsetParent !== null;
            });
            empty?.focus({ preventScroll: false });
        }

        function stop(message) {
            active?.controller.abort();
            active = null;
            // The shopper's own address was kept: a late precise fix mustn't move their pin either.
            if (message === 'preserved') refining = null;
            show(message);
        }

        function cancelRefine() {
            refining = null;
        }

        function sync() {
            box.hidden = !eligible();
            if (box.hidden) {
                stop('');
                cancelRefine();
            }
        }

        function reset(canEdit) {
            stop('');
            cancelRefine();
            edited.clear();
            editable = canEdit;
            sync();
        }

        function values() {
            return Object.fromEntries(fields.map(function (field) {
                return [field.name.slice(prefix.length, -1), field.value || field.dataset.value || ''];
            }));
        }

        function edit(event) {
            // The shopper moved the pin themselves (tap/drag on the map): keep it, forget a late precise fix.
            if (event.target?.dataset?.commercePinField === 'latitude' && event.type === 'change' && !pinning) {
                cancelRefine();
                dismiss();
                return;
            }
            if (!fields.includes(event.target)) return;
            edited.add(event.target.name.slice(prefix.length, -1));
            if (active) stop('preserved');
            else dismiss();
        }

        editor.addEventListener('input', edit);
        editor.addEventListener('change', edit);
        dialog?.addEventListener('close', function () { reset(false); });

        // Returns false when the shopper's own typing was kept (the position isn't their address then).
        function apply(result, before) {
            var suggested = result.fields || {};
            if (!suggested.country) {
                stop(result.status);
                return true;
            }
            var same = function (left, right) {
                return typeof right === 'string' && left.trim().toLowerCase() === right.trim().toLowerCase();
            };
            var hasAddress = keys.slice(1).some(function (key) { return !!before[key]; });
            var mismatch = keys.some(function (key) {
                if (key === 'country' && !hasAddress && !edited.has(key)) return false;
                if (key === 'line2') return false;
                if (edited.has(key) && !before[key] && suggested[key]) return true;
                return before[key] && !same(before[key], suggested[key]);
            });
            if (mismatch || (before.line2 && !before.line1)) {
                stop('preserved');
                return false;
            }

            var fill = fields.filter(function (field) {
                var key = field.name.slice(prefix.length, -1);
                return suggested[key] && !edited.has(key) && (!before[key] || (key === 'country' && !hasAddress && !same(before[key], suggested[key])));
            });
            if (!fill.length) {
                stop(hasAddress || edited.size ? 'preserved' : 'ambiguous');
                return !hasAddress && !edited.size;
            }
            // Set the accepted region chain together. The ordinary country handler loads its options.
            stop(result.status === 'ambiguous' ? 'partial' : result.status);
            fillAddressFields(Object.assign({}, suggested, result.regions), fill, fields);
            if (!dialog) options.refresh?.();
            return 'filled';
        }

        // Where the shopper is: a quick fix first (Wi-Fi/cell, or one the device took in the last 5 minutes), which is
        // what most phones answer within a second or two, and only if that fails the precise (GPS) fix. Asking for
        // GPS alone with a short timeout (0.6.82: 8 s, no cached fixes) timed out on many phones indoors. A quick fix
        // that is too rough for a pin is refined by a precise one in the background; it moves the pin when it arrives,
        // unless the shopper moved it first. With the permission already granted both are asked at once; otherwise
        // one after the other, so the browser asks for permission only once.
        var QUICK = { enableHighAccuracy: false, maximumAge: 300000, timeout: 10000 };
        var PRECISE = { enableHighAccuracy: true, maximumAge: 60000, timeout: 15000 };
        var PIN_ACCURACY = 100;

        function locate(found, failed) {
            var done = false;
            var errors = [];
            var waiting = 0;
            var late = null;
            function ask(settings) {
                waiting++;
                try {
                    geolocation.getCurrentPosition(function (position) {
                        waiting--;
                        if (done) {
                            late?.(position);
                            return;
                        }
                        done = true;
                        found(position, follow);
                    }, function (error) {
                        waiting--;
                        errors.push(error?.code);
                        if (done) return;
                        // Blocked: the other request can't do better.
                        if (error?.code === 1) {
                            done = true;
                            failed(1);
                            return;
                        }
                        if (settings === QUICK && !parallel) {
                            ask(PRECISE);
                            return;
                        }
                        if (waiting === 0) {
                            done = true;
                            failed(errors.includes(3) ? 3 : 2);
                        }
                    }, settings);
                } catch (_) {
                    waiting--;
                    errors.push(2);
                    if (!done && waiting === 0) {
                        done = true;
                        failed(2);
                    }
                }
            }
            // Rough first answer: let a precise one follow (the parallel request, or a new one).
            function follow(callback) {
                late = callback;
                if (!parallel) ask(PRECISE);
            }
            var parallel = permission === 'granted';
            ask(QUICK);
            if (parallel) ask(PRECISE);
        }

        function setPin(coords) {
            pinning = true;
            try {
                options.pin.set(coords.latitude, coords.longitude, 'gps');
            } finally {
                pinning = false;
            }
        }

        function start() {
            if (!eligible() || active) return;
            cancelRefine();

            var before = values();
            var attempt = { controller: new AbortController(), saved: saved?.value };
            active = attempt;
            show('working');

            function current() {
                if (active !== attempt) return false;
                if (!eligible() || saved?.value !== attempt.saved || JSON.stringify(before) !== JSON.stringify(values())) {
                    stop('preserved');
                    return false;
                }
                return true;
            }

            function failed(code) {
                if (!current()) return;
                stop(code === 1 ? 'denied' : (code === 3 ? 'timeout' : 'unavailable'));
            }

            // A precise fix arriving after a rough one: it only moves the pin (the address is already filled in).
            var refine = { attempt: attempt };
            function refined(position) {
                if (refining !== refine || !options.pin || position.coords.accuracy > PIN_ACCURACY) return;
                refining = null;
                if (!eligible()) return;
                setPin(position.coords);
                if (box.dataset.state === 'error' || box.dataset.message === 'rough') show('pinned');
            }

            // Blocked earlier in this browser: say so at once instead of asking again.
            if (permission === 'denied') {
                stop('denied');
                return;
            }

            locate(function (position, follow) {
                if (!current()) return;
                var coords = position.coords;
                // The position also becomes the address's map pin (with pins on), if it is precise enough.
                var pin = options.pin && coords.accuracy <= PIN_ACCURACY ? function () { setPin(coords); } : null;
                if (!pin && options.pin) {
                    refining = refine;
                    follow(refined);
                }
                if (!box.dataset.url) {
                    // No address lookup in this store: the button only sets the pin.
                    pin?.();
                    if (pin) pinnedOnly();
                    else stop(options.pin ? 'rough' : 'unavailable');
                    return;
                }
                var timeout = setTimeout(function () {
                    if (!current()) return;
                    // The lookup is slow: keep the position as the pin and let the shopper type.
                    if (pin) {
                        pin();
                        pinnedOnly();
                    } else {
                        stop('failed');
                    }
                }, 6500);
                fetch(box.dataset.url, {
                    method: 'POST',
                    headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'X-CSRF-TOKEN': csrf(), 'X-Requested-With': 'XMLHttpRequest' },
                    body: JSON.stringify({ latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy }),
                    credentials: 'same-origin',
                    mode: 'same-origin',
                    redirect: 'error',
                    cache: 'no-store',
                    signal: attempt.controller.signal,
                }).then(function (response) {
                    if (response.status === 404) return { status: 'unavailable' };
                    if (!response.ok) throw new Error('Address lookup failed');
                    return response.json();
                }).then(function (result) {
                    if (!current()) return;
                    var applied = apply(result, before);
                    if (!applied) return;
                    pin?.();
                    // Nothing filled in (no match, lookup unavailable): the pin is still saved.
                    if (pin && applied !== 'filled') pinnedOnly();
                }).catch(function () {
                    if (!current()) return;
                    if (pin) {
                        pin();
                        pinnedOnly();
                    } else {
                        stop('failed');
                    }
                }).finally(function () {
                    clearTimeout(timeout);
                });
            }, failed);
        }

        button.addEventListener('click', start);
        retry?.addEventListener('click', function () {
            start();
            button.focus({ preventScroll: true });
        });

        return { sync: sync, reset: reset };
    }

    // Checkout: show/hide toggled parts, and refresh rates, payments and totals on change.
    document.querySelectorAll('[data-commerce-checkout]').forEach(function (form) {
        function syncToggles() {
            var pickup = isPickup();
            form.querySelectorAll('[data-commerce-toggle]').forEach(function (box) {
                var name = box.dataset.commerceToggle;
                // Pickup asks no billing address either.
                var show = name === 'billing' ? !box.checked && !pickup : box.checked;
                form.querySelectorAll('[data-commerce-toggled="' + name + '"]').forEach(function (el) { el.hidden = !show; });
            });
            // Pickup asks no address: delivery-only parts hide, pickup-only parts show. The inputs stay in the
            // form so courier rates stay listed; the server ignores them for pickup.
            form.querySelectorAll('[data-commerce-delivery-only]').forEach(function (el) { el.hidden = pickup; });
            form.querySelectorAll('[data-commerce-pickup-only]').forEach(function (el) { el.hidden = !pickup; });
            var address = form.querySelector('[data-commerce-shipping-address]');
            if (address) address.hidden = pickup;
            locationAutofill?.sync();
            // Older copied templates: the note about the address kept for delivery has nothing to explain any more.
            var pickupNote = form.querySelector('[data-commerce-pickup-note]');
            if (pickupNote) pickupNote.hidden = true;
            var rate = form.querySelector('input[name=shipping_rate]:checked')?.value;
            form.querySelectorAll('[data-commerce-pickup-detail]').forEach(function (el) { el.hidden = el.dataset.commercePickupDetail !== rate; });
            var shippingStep = form.closest('.commerce-checkout-page')?.querySelector('[data-commerce-shipping-step]');
            if (shippingStep) shippingStep.setAttribute('href', pickup ? '#shipping-method' : '#shipping');
            var pickupContact = form.querySelector('[data-commerce-pickup-contact]');
            if (pickupContact) {
                pickupContact.hidden = !pickup;
                if (pickup) {
                    ['name', 'phone'].forEach(function (field) {
                        var input = pickupContact.querySelector('[name="' + field + '"]');
                        var recipient = form.elements.namedItem('shipping_address[' + field + ']');
                        if (input && !input.value && recipient?.value) input.value = recipient.value;
                    });
                }
            }
        }
        var timer;
        var revision = 0;
        var refreshing = false;
        var pending = false;
        var failed = false;
        var submitting = false;
        var update = form.querySelector('[data-commerce-update]');
        var submit = form.querySelector('button[name=action][value=place]');
        var status = form.querySelector('[data-commerce-checkout-status]');
        var submitLabel = submit?.querySelector('[data-commerce-place-label]') || submit;
        var defaultSubmitLabel = submitLabel?.textContent;
        var processingLabel = submit?.dataset.processingLabel || status?.dataset.submitting;
        var voucherRequest = null;
        var addressRequest = null;
        // 0.6.57: Place order pressed while the total is being updated (a voucher just applied, a field just left)
        // isn't dropped: it waits for the update, then places the order if the total is still the one on screen,
        // or stops and says the new total.
        var queued = null;
        var lastTotal = null;
        var hashInput = form.querySelector('[data-commerce-hash]');
        var paymentSection = form.querySelector('[data-commerce-payment-section]');
        var paymentStep = form.closest('.commerce-checkout-page')?.querySelector('[data-commerce-payment-step]');
        var termsLink = form.querySelector('[data-commerce-open-terms]');
        var termsDialog = form.closest('.commerce-checkout-page')?.querySelector('[data-commerce-terms-dialog]');
        if (termsLink && typeof termsDialog?.showModal === 'function') {
            termsLink.addEventListener('click', function (event) {
                if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                termsDialog.showModal();
            });
            dismissOnBackdrop(termsDialog);
            termsDialog.addEventListener('close', function () { termsLink.focus({ preventScroll: true }); });
        }

        function isPickup() {
            return form.querySelector('input[name=shipping_rate]:checked')?.dataset.pickup === '1';
        }

        var fillShippingAddress = fillAddressFields;


        var addressEditor = form.querySelector('[data-commerce-address-editor]');
        var addressDialog = form.closest('.commerce-checkout-page')?.querySelector('[data-commerce-address-dialog]');
        var pinEditor = enhancePin(addressEditor, { dialog: typeof addressDialog?.showModal === 'function' ? addressDialog : null });
        var locationAutofill = enhanceLocation(addressEditor, typeof addressDialog?.showModal === 'function' ? addressDialog : null, {
            pin: pinEditor,
            prefix: 'shipping_address',
            saved: form.querySelector('[data-commerce-saved-address]'),
            blocked: function () { return isPickup() || submitting; },
            refresh: function () { refresh(); },
        });

        function enhanceShippingAddress() {
            var editor = addressEditor;
            var dialog = addressDialog;
            if (!editor || typeof dialog?.showModal !== 'function') return null;

            // "Address and pin are correct" (a checkbox) isn't part of the address itself.
            var fields = Array.from(editor.querySelectorAll('[name^="shipping_address["]:not([type=checkbox])'));
            var pinConfirm = editor.querySelector('[name="shipping_address[pin_confirmed]"]');
            var saved = form.querySelector('[data-commerce-saved-address]');
            var picker = form.querySelector('[data-commerce-saved-address-picker]');
            var newAddressOption = saved?.querySelector('option[value=""]');
            var save = editor.querySelector('[name=save_address]');
            var card = form.querySelector('[data-commerce-address-card]');
            var summary = card.querySelector('[data-commerce-address-summary]');
            var open = card.querySelector('[data-commerce-open-address]');
            var pinThumb = document.createElement('div');
            pinThumb.className = 'commerce-pin-thumb';
            pinThumb.hidden = true;
            if (typeof summary.after === 'function') summary.after(pinThumb);
            var error = dialog.querySelector('[data-commerce-address-dialog-error]');
            var applyButton = dialog.querySelector('[data-commerce-apply-address]');
            var cancel = dialog.querySelector('[data-commerce-cancel-address]');
            // Keep the draft outside the checkout form so a refresh only sees the applied address.
            var committed = document.createElement('div');
            committed.hidden = true;
            editor.before(committed);
            dialog.querySelector('[data-commerce-address-dialog-body]').append(editor);
            var inputs = (save ? [...fields, save] : fields).map(function (field) {
                var input = document.createElement('input');
                input.type = 'hidden';
                input.name = field.name;
                committed.append(input);
                return input;
            });
            var activeAddress;
            var activeId;
            var shouldSave;
            // The saved address the popup is editing ("Edit address"), or '' for a new one.
            var editingId = '';

            function apply() {
                activeAddress = {};
                fields.forEach(function (field, index) {
                    var key = field.name.slice('shipping_address['.length, -1);
                    inputs[index].value = field.disabled ? '' : field.value;
                    // A switched-off field (the overseas city in Indonesia) keeps the region's name read before it.
                    if (!field.disabled || !(key in activeAddress)) activeAddress[key] = inputs[index].value;
                    if (field.dataset.commerceRegion) {
                        activeAddress[field.dataset.commerceRegion] = activeAddress[key] ? field.selectedOptions[0]?.text : '';
                    }
                });
                activeAddress.countryLabel = fields.find(function (field) {
                    return field.name === 'shipping_address[country]';
                })?.selectedOptions[0]?.text;
                activeId = saved?.value || '';
                shouldSave = save?.checked ?? false;
                if (save) inputs[fields.length].value = shouldSave ? '1' : '0';
                var title = activeAddress.label?.trim() || '';
                if (newAddressOption?.dataset.placeholder) {
                    newAddressOption.textContent = (!activeId && title) || newAddressOption.dataset.placeholder;
                }
                var locality = [activeAddress.village, activeAddress.district, activeAddress.city,
                    activeAddress.country === 'ID' ? activeAddress.province : activeAddress.state,
                    activeAddress.postal_code].filter(Boolean).join(', ');
                var recipient = [activeId ? '' : activeAddress.name, activeAddress.phone].filter(Boolean).join(' · ');
                var street = [activeAddress.line1, activeAddress.line2, locality,
                    activeAddress.country === 'ID' ? '' : activeAddress.countryLabel].filter(Boolean).join(', ');
                summary.textContent = [saved && !picker?.hidden ? '' : title, recipient, street].filter(Boolean).join('\n');
                summary.hidden = !activeAddress.line1;
                // The pin as a small static map under the address (commerce-map.js draws it).
                pinThumb.hidden = summary.hidden || !activeAddress.latitude || !pinEditor;
                if (!pinThumb.hidden) pinEditor.thumbnail(pinThumb, parseFloat(activeAddress.latitude), parseFloat(activeAddress.longitude));
                // A chosen address (saved or typed) is edited from the card; a new one comes from the picker's "A new address".
                open.textContent = summary.hidden ? open.dataset.addLabel : open.dataset.changeLabel;
            }

            function showEditor(startNew, forErrors) {
                var draft = startNew && activeId ? {
                    country: activeAddress.country,
                    name: activeAddress.name || form.elements.name?.value,
                    phone: activeAddress.phone || form.elements.phone?.value,
                } : activeAddress;
                editingId = startNew ? '' : activeId;
                fillShippingAddress(draft, fields);
                // Editing a saved address updates it in the address book unless the shopper unticks saving.
                if (save) save.checked = draft !== activeAddress || !activeAddress.line1 || shouldSave || !!editingId;
                error.hidden = true;
                dialog.showModal();
                locationAutofill?.reset(true);
                pinEditor?.sync(!editingId);
                // Reopened for the server's errors: start at the first invalid field, not the heading.
                if (forErrors) focusFirstInvalid(dialog);
            }

            var fallback = form.querySelector('[data-commerce-address-fallback]');
            if (fallback) fallback.hidden = true;
            card.hidden = false;
            apply();
            open.addEventListener('click', function () { showEditor(false); });
            cancel.addEventListener('click', function () { dialog.close(); });
            // The close button (×, partials.address-dialog) does what Cancel does, and is off while Cancel is.
            var closeButton = dialog.querySelector('[data-commerce-close-address]');
            closeButton?.addEventListener('click', function () { cancel.click(); });
            dialog.addEventListener('cancel', function (event) {
                if (applyButton.disabled) event.preventDefault();
            });
            dialog.addEventListener('close', function () { open.focus({ preventScroll: true }); });
            applyButton.addEventListener('click', function () {
                var country = editor.querySelector('[data-commerce-country]').value;
                var missing = null;
                fields.forEach(function (field) {
                    var key = field.name.slice('shipping_address['.length, -1);
                    var required = ['name', 'line1', 'country'].includes(key)
                        || (key === 'phone' && editor.dataset.phoneRequired === '1')
                        || (key === 'postal_code' && editor.dataset.postalRequired === '1')
                        || (country === 'ID' ? field.hasAttribute('data-commerce-region') : key === 'city');
                    if (required && !field.disabled && !field.value.trim()) {
                        field.setAttribute('aria-invalid', 'true');
                        missing ??= field;
                    }
                });
                error.hidden = !missing;
                if (missing) {
                    error.textContent = error.dataset.incomplete || '';
                    missing.focus();
                    return;
                }
                // The pin disagrees with the address, or a new address's pin isn't confirmed yet.
                var pinProblem = pinEditor?.problem();
                if (pinProblem) {
                    error.textContent = pinProblem;
                    error.hidden = false;
                    return;
                }
                locationAutofill?.reset(false);
                if (save?.checked && saved) {
                    applyButton.disabled = cancel.disabled = true;
                    if (closeButton) closeButton.disabled = true;
                    addressRequest = {
                        values: fields.map(function (field) { return [field.name, field.disabled ? '' : field.value]; })
                            .concat(editingId ? [['edit_address_id', editingId]] : [])
                            .concat(pinConfirm?.checked && !pinConfirm.disabled ? [['shipping_address[pin_confirmed]', '1']] : []),
                        finish: function (result, message) {
                            applyButton.disabled = cancel.disabled = false;
                            if (closeButton) closeButton.disabled = false;
                            if (!result) {
                                error.textContent = message || error.dataset.saveFailed || '';
                                error.hidden = false;
                                locationAutofill?.reset(true);
                                pinEditor?.sync(!editingId);
                                return;
                            }
                            var id = String(result.id);
                            var option = Array.from(saved.options).find(function (item) { return item.value === id; });
                            if (!option) {
                                option = new Option(result.title, id);
                                saved.add(option);
                            } else if (result.title) {
                                option.textContent = result.title;
                            }
                            option.dataset.address = JSON.stringify(result.address);
                            if (picker) picker.hidden = false;
                            saved.value = id;
                            fillShippingAddress(result.address, fields);
                            save.checked = false;
                            apply();
                            dialog.close();
                        },
                    };
                    refresh();
                    return;
                }
                if (saved) saved.value = '';
                apply();
                dialog.close();
                refresh();
            });
            if (editor.hasAttribute('data-commerce-address-errors') && !form.querySelector('[data-commerce-shipping-address]').hidden) showEditor(false, true);

            return function (option) {
                if (!option?.dataset.address) {
                    saved.value = activeId;
                    showEditor(true);
                    return false;
                }
                fillShippingAddress(JSON.parse(option.dataset.address), fields);
                if (save) save.checked = false;
                apply();
                return true;
            };
        }

        var chooseSavedAddress = enhanceShippingAddress();

        // 0.6.43: a flash sale on a line ended (its countdown reached zero): recalculate the summary in place, so the
        // shopper sees the regular price and the "sale ended" notice before placing the order.
        document.addEventListener('commerce:flash-sale-changed', function () {
            if (!submitting) refresh();
        });

        // "Use a different billing address": the disclosure's open state sets billing_same; its radios are the no-JS fallback.
        var billing = form.querySelector('[data-commerce-billing]');
        var billingSame = billing?.querySelector('input[name=billing_same][value="1"]');
        var billingOther = billing?.querySelector('input[name=billing_same][value="0"]');
        function syncBillingLabels() {
            billing.querySelectorAll('[data-commerce-billing-label]').forEach(function (label) {
                label.hidden = (label.dataset.commerceBillingLabel === 'same') !== billing.open;
            });
        }
        if (billing && billingSame && billingOther) {
            var billingChoice = billing.querySelector('[data-commerce-billing-choice]');
            if (billingChoice) billingChoice.hidden = true;
            if (billing.open !== billingOther.checked) billing.open = billingOther.checked;
            syncBillingLabels();
            billing.addEventListener('toggle', function () {
                syncBillingLabels();
                if (billing.open === billingOther.checked) return;
                (billing.open ? billingOther : billingSame).checked = true;
                syncToggles();
                // Taxes can follow the billing address.
                if (!submitting) refresh();
            });
        }

        function showStatus(message) {
            if (status) {
                // While updating, the line keeps its height: a shorter line at the end of the page scrolls the Place
                // order button down under the finger pressing it (the press then lands beside it).
                if (status.style) status.style.minHeight = message === 'updating' && status.offsetHeight ? status.offsetHeight + 'px' : '';
                status.textContent = status.dataset[message] || '';
            }
            if (submit) {
                submit.disabled = submitting;
                submit.setAttribute('aria-disabled', String(pending || failed || submitting));
                if (processingLabel) submitLabel.textContent = submitting || queued ? processingLabel : defaultSubmitLabel;
            }
        }

        // The total on screen: the summary's data-commerce-total (core checkout.summary), else the totals hash.
        function shownTotal() {
            var total = form.querySelector('[data-commerce-summary]')?.dataset?.commerceTotal;
            return typeof total === 'string' && total !== '' ? 't:' + total : 'h:' + (hashInput?.value ?? '');
        }

        function isPlacing(submitter) {
            return !!submit && (!submitter || submitter === submit || !!submitter.hasAttribute?.('data-commerce-quote-submit'));
        }

        // The update the queued Place order waited for is done.
        function finishQueued() {
            var q = queued;
            queued = null;
            if (failed) return false;
            if (q.total === shownTotal()) {
                var submitter = q.submitter && q.submitter.isConnected !== false && q.submitter.form !== null ? q.submitter : submit;
                if (typeof form.requestSubmit === 'function') form.requestSubmit(submitter);
                else submitter.click();
                return true;
            }
            showStatus(status?.dataset.changed ? 'changed' : 'updated');
            if (status?.dataset.changed && lastTotal) status.textContent = status.dataset.changed.replace(':total', lastTotal);
            // The phone's floating Place order bar may have sent it: bring the message and the new total into view.
            var box = submit?.getBoundingClientRect?.();
            if (box && (box.top < 0 || box.bottom > window.innerHeight)) submit.scrollIntoView({ block: 'center', behavior: 'smooth' });
            return true;
        }

        function replaceFragment(selector, html) {
            var el = form.querySelector(selector);
            if (!el || typeof html !== 'string' || el.outerHTML === html) return;

            var focused = el.contains(document.activeElement) ? document.activeElement : null;
            var details = el.querySelector('details[open]');
            el.outerHTML = html;
            var replacement = form.querySelector(selector);
            if (!replacement) return;
            // Its popups (the store vouchers list) work again after the swap.
            initDialogs(replacement);

            if (details && replacement.querySelector('details')) replacement.querySelector('details').open = true;
            if (focused && focused.matches('summary')) replacement.querySelector('summary')?.focus({ preventScroll: true });
            if (focused && selector === '[data-commerce-checkout-vouchers]') {
                replacement.querySelector('[name=voucher_code]')?.focus({ preventScroll: true });
            }
            if (focused && focused.matches('[data-commerce-points-input], [data-commerce-points-toggle]')) {
                replacement.querySelector('[name="' + focused.name + '"]')?.focus({ preventScroll: true });
            }
            if (focused && focused.type === 'radio') {
                var radios = Array.from(replacement.querySelectorAll('input[type=radio]'));
                var next = radios.find(function (radio) { return radio.value === focused.value; }) || radios[0];
                if (next) next.focus({ preventScroll: true });
                else submit?.focus({ preventScroll: true });
            }
        }

        function refresh() {
            clearTimeout(timer);
            revision++;
            pending = true;
            failed = false;
            showStatus('updating');
            timer = setTimeout(sendRefresh, 300);
        }

        function sendRefresh() {
            clearTimeout(timer);
            if (refreshing) return;

            refreshing = true;
            var sent = revision;
            var address = addressRequest;
            var addressError;
            addressRequest = null;
            var voucher = address ? null : voucherRequest;
            if (!address) voucherRequest = null;
            var data = new FormData(form);
            data.delete('password');
            var captchaField = form.querySelector('[data-commerce-captcha]')?.dataset.commerceCaptcha;
            if (captchaField) data.delete(captchaField);
            data.set('_form', 'checkout');
            if (address) {
                data.set('action', 'apply_address');
                data.set('save_address', '1');
                data.set('address_id', '');
                address.values.forEach(function (field) { data.set(field[0], field[1]); });
            }
            if (voucher) {
                data.set(voucher.name, voucher.value);
                if (voucher.code !== null) data.set('voucher_code', voucher.code);
            }
            fetch(voucher ? voucher.formAction : form.dataset.refresh, {
                method: 'POST',
                headers: { 'Accept': 'application/json', 'X-CSRF-TOKEN': csrf(), 'X-Requested-With': 'XMLHttpRequest' },
                body: data,
                signal: AbortSignal.timeout(12000),
                credentials: 'same-origin',
            })
                .then(function (response) {
                    if (address && response.status === 422) {
                        return response.json().then(function (json) {
                            addressError = json.message;
                            throw new Error('Address validation failed');
                        });
                    }
                    if (!response.ok) throw new Error('Checkout refresh failed');
                    return response.json();
                })
                .then(function (json) {
                    if (address) {
                        if (!json.saved_address || typeof json.hash !== 'string' || !json.hash) throw new Error('Checkout refresh failed');
                        address.finish(json.saved_address);
                        address = null;
                    }
                    if (voucher) {
                        replaceFragment('[data-commerce-checkout-vouchers]', json.vouchers_html);
                        // Filled after the swap, so screen readers announce "Code … applied.".
                        var voucherStatus = form.querySelector('[data-commerce-checkout-vouchers] [data-commerce-voucher-status]');
                        var announcement = voucherStatus?.textContent.trim();
                        if (announcement) {
                            showVoucherStatus(voucherStatus, '');
                            setTimeout(function () { showVoucherStatus(voucherStatus, announcement); }, 50);
                        }
                    }
                    if (sent !== revision) return;
                    if (typeof json.hash !== 'string' || !json.hash) throw new Error('Checkout total is missing');

                    replaceFragment('[data-commerce-rates]', json.rates_html);
                    replaceFragment('[data-commerce-payments]', json.payments_html);
                    replaceFragment('[data-commerce-summary]', json.summary);
                    // Codes applied automatically follow the address, shipping and payment: swap the voucher block
                    // too, unless the shopper is typing a code there.
                    if (!voucher && typeof json.vouchers_html === 'string') {
                        var voucherBlock = form.querySelector('[data-commerce-checkout-vouchers]');
                        var voucherInput = voucherBlock?.querySelector('input[name=voucher_code]:not([type=submit])');
                        if (voucherBlock && !voucherBlock.contains(document.activeElement) && !(voucherInput && voucherInput.value.trim())) {
                            replaceFragment('[data-commerce-checkout-vouchers]', json.vouchers_html);
                        }
                    }
                    // Loyalty points: what may be used now, and why not (the limits follow the totals).
                    replaceFragment('[data-commerce-points]', json.points_html);
                    if (typeof json.totals?.total?.formatted === 'string') lastTotal = json.totals.total.formatted;
                    if (typeof json.totals?.total?.amount === 'number') {
                        var paymentNeeded = json.totals.total.amount > 0;
                        if (paymentSection) paymentSection.hidden = !paymentNeeded;
                        if (paymentStep) paymentStep.hidden = !paymentNeeded;
                        // The selected method must match the totals returned by the server.
                        var selectedPayment = form.querySelector('[data-commerce-payments] input[name=payment_method]:checked');
                        if (paymentNeeded && selectedPayment && selectedPayment.value !== (json.selected_payment_method ?? data.get('payment_method'))) {
                            revision++;
                            return;
                        }
                    }
                    var hash = form.querySelector('[data-commerce-hash]');
                    if (hash) hash.value = json.hash;
                    syncToggles();
                })
                .catch(function () {
                    if (address) {
                        address.finish(null, addressError);
                        return;
                    }
                    if (sent === revision) failed = true;
                })
                .finally(function () {
                    refreshing = false;
                    if (sent !== revision || voucherRequest || addressRequest) {
                        sendRefresh();
                        return;
                    }

                    pending = false;
                    if (update) update.hidden = !failed;
                    if (queued && finishQueued()) return;
                    showStatus(failed ? 'failed' : 'updated');
                });
        }

        form.addEventListener('submit', function (event) {
            if (event.submitter === update && update) {
                if (pending || submitting) event.preventDefault();
                return;
            }
            if (event.submitter?.hasAttribute?.('data-commerce-voucher-submit')) {
                event.preventDefault();
                if (submitting) return;
                var button = event.submitter;
                voucherRequest = {
                    name: button.name,
                    value: button.value,
                    formAction: button.formAction,
                    // The typed code: the field, not form.elements.namedItem('voucher_code'), which is a list (empty
                    // value) once store voucher "Use" buttons (also named voucher_code) are in the form.
                    code: button.name === 'apply_voucher' ? (form.querySelector('input[name=voucher_code]:not([type=submit])')?.value ?? '') : null,
                };
                refresh();
                return;
            }

            if (pending || (failed && update) || submitting) {
                event.preventDefault();
                if (pending && !submitting && !queued && isPlacing(event.submitter)) {
                    queued = { submitter: event.submitter || submit, total: shownTotal() };
                    showStatus('updating');
                    // No need to wait for the typing pause: update now.
                    if (!refreshing) sendRefresh();
                }
                return;
            }
            // Place order or Request a quote: one submission at a time.
            if (submit && !event.defaultPrevented && (!event.submitter || event.submitter === submit || event.submitter.hasAttribute('data-commerce-quote-submit'))) {
                submitting = true;
                locationAutofill?.sync();
                showStatus('');
            }
        });
        form.addEventListener('formdata', function (event) {
            // A disabled button is omitted from the browser's POST body.
            if (submitting && submit) event.formData.set(submit.name, submit.value);
        });
        form.addEventListener('keydown', function (event) {
            // The typed-code field only: Enter on a store voucher's Use button (also named voucher_code) submits that button.
            if (event.key !== 'Enter' || event.target.name !== 'voucher_code' || event.target.tagName !== 'INPUT') return;
            event.preventDefault();
            var apply = form.querySelector('[name=apply_voucher]');
            if (apply) form.requestSubmit(apply);
        });
        window.addEventListener('pageshow', function (event) {
            if (!event.persisted) return;
            if (submitting) {
                window.location.reload();
                return;
            }
            showStatus(pending ? 'updating' : failed ? 'failed' : '');
        });
        // 0.6.42: paying with points (checkout.points): Enter in the amount updates the total instead of placing
        // the order. 0.6.122: the switch opens the amount with CSS (:has(:checked)); a typed amount is normalised on
        // change to the step and the maximum, as Redemption::choose() does on the server (so the field shows what
        // the refresh will use), "You save" follows typing, and "Use max" fills the maximum.
        form.addEventListener('keydown', function (event) {
            var input = event.target?.closest?.('[data-commerce-points-input]');
            if (!input || event.key !== 'Enter') return;
            event.preventDefault();
            input.dispatchEvent(new Event('change', { bubbles: true }));
        });
        function pointsDigits(points) { return String(points).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
        function pointsChosen(input) {
            var max = Number(input.getAttribute('data-max')) || 0;
            var step = Math.max(1, Number(input.getAttribute('data-step')) || 1);
            var min = Number(input.getAttribute('data-min')) || 0;
            var digits = String(input.value || '').replace(/\D+/g, '');
            var points = digits === '' ? max : Math.max(0, Math.min(Number(digits), max));
            points -= points % step;
            if (points > 0 && points < min) points = min;
            return points;
        }
        function pointsSaving(input, points) {
            var saving = input.closest('[data-commerce-points]')?.querySelector('[data-commerce-points-saving]');
            if (!saving) return;
            var money = {};
            try { money = JSON.parse(saving.closest('[data-money]')?.getAttribute('data-money') || '{}'); } catch (e) { money = {}; }
            saving.textContent = commerceMoney(points, money);
        }
        form.addEventListener('input', function (event) {
            var input = event.target?.closest?.('[data-commerce-points-input]');
            if (input) pointsSaving(input, pointsChosen(input));
        });
        form.addEventListener('change', function (event) {
            var input = event.target?.closest?.('[data-commerce-points-input]');
            if (!input) return;
            var points = pointsChosen(input);
            input.value = pointsDigits(points);
            pointsSaving(input, points);
        });
        // 0.6.128: the x on the points tag in the summary does what switching "Use points" off does: untick the switch
        // (its change event refreshes the totals and the card).
        form.addEventListener('click', function (event) {
            var remove = event.target?.closest?.('[data-commerce-points-remove]');
            var toggle = remove ? form.querySelector('[data-commerce-points-toggle]') : null;
            if (!toggle) return;
            event.preventDefault();
            toggle.checked = false;
            toggle.dispatchEvent(new Event('change', { bubbles: true }));
            toggle.focus({ preventScroll: true });
        });
        form.addEventListener('click', function (event) {
            var button = event.target?.closest?.('[data-commerce-points-max]');
            var input = button?.closest('[data-commerce-points]')?.querySelector('[data-commerce-points-input]');
            if (!input) return;
            input.value = pointsDigits(Number(button.getAttribute('data-points')) || 0);
            input.dispatchEvent(new Event('change', { bubbles: true }));
        });
        form.addEventListener('change', function (event) {
            if (submitting) return;
            var t = event.target;
            if (t.matches('[data-commerce-saved-address]')) {
                var option = t.selectedOptions[0];
                if (chooseSavedAddress) {
                    if (!chooseSavedAddress(option)) return;
                } else if (option?.dataset.address) {
                    fillShippingAddress(JSON.parse(option.dataset.address), Array.from(form.querySelectorAll('[name^="shipping_address["]')));
                }
            }
            syncToggles();
            if (['password', 'notes', 'terms', 'voucher_code'].includes(t.name)) return;
            refresh();
        });
        if (update) update.hidden = true;
        syncToggles();
    });

    // My Account → Addresses (address-dialog, commerce.storefront.account_address_dialog): Add address and Edit
    // ([data-commerce-address-open], commerce_address_dialog_attributes()) open the same popup as checkout's address
    // (partials.address-dialog via account.address-dialog) with the account's address form in it, filled from the
    // link's data-address (the region chain reloads as in checkout). Saving sends the form with fetch: a 422's
    // errors show under their fields (the dialog's <template data-commerce-field-error-template>), a success swaps
    // [data-commerce-address-list] for the server's HTML (account.address-list), closes and toasts the message.
    // Focus goes back to the link (the new copy of it after a swap). Without a modal dialog the links and the
    // form work as plain pages.
    function fillAddressForm(form, address) {
        var fields = Array.from(form.querySelectorAll('[name^="address["]'));
        fields.forEach(function (input) {
            var key = input.name.slice('address['.length, -1);
            var value = address[key];
            if (input.type === 'checkbox') {
                input.checked = value === true || value === 1 || value === '1';
                return;
            }
            value = String(value ?? (key === 'country' ? (input.dataset.default || 'ID') : ''));
            if (input.hasAttribute('data-commerce-region')) {
                input.length = 1;
                input.dataset.value = '';
                if (value) input.add(new Option(address[input.dataset.commerceRegion] || value, value));
            }
            input.value = value;
        });
        // Resync the country and reload its region choices, keeping the selected codes.
        fields.find(function (input) { return input.name === 'address[country]'; })?.dispatchEvent(new Event('change'));
    }

    function clearFieldErrors(form) {
        form.querySelectorAll('[data-commerce-field-error]').forEach(function (message) {
            form.querySelectorAll('[aria-describedby]').forEach(function (field) {
                var ids = field.getAttribute('aria-describedby').split(/\s+/).filter(function (id) { return id && id !== message.id; });
                if (ids.length) field.setAttribute('aria-describedby', ids.join(' '));
                else field.removeAttribute('aria-describedby');
            });
            message.remove();
        });
        form.querySelectorAll('[aria-invalid="true"]').forEach(function (field) { field.removeAttribute('aria-invalid'); });
    }

    // Shows a 422's errors ({"address.name": ["…"]}) under their fields; answers the messages no field took.
    function showFieldErrors(form, errors, template) {
        var unplaced = [];
        Object.keys(errors || {}).forEach(function (key) {
            var message = [].concat(errors[key])[0];
            var parts = key.split('.');
            var name = parts[0] + parts.slice(1).map(function (part) { return '[' + part + ']'; }).join('');
            var field = form.querySelector('[name="' + name + '"]');
            var span = template?.content.firstElementChild?.cloneNode(true);
            if (!field || field.disabled || !span || field.closest('[hidden]')) {
                unplaced.push(message);
                return;
            }
            span.id = 'commerce-error-' + key.replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
            span.textContent = message;
            field.after(span);
            field.setAttribute('aria-invalid', 'true');
            field.setAttribute('aria-describedby', ((field.getAttribute('aria-describedby') || '') + ' ' + span.id).trim());
        });
        return unplaced;
    }

    document.querySelectorAll('[data-commerce-address-book]').forEach(function (book) {
        var dialog = book.querySelector('dialog[data-commerce-account-address-dialog]');
        var form = book.querySelector('form[data-commerce-address-form]');
        if (!dialog || !form || typeof dialog.showModal !== 'function' || patternOff('address-dialog', book)) return;

        var body = dialog.querySelector('[data-commerce-address-dialog-body]');
        var title = dialog.querySelector('[data-commerce-address-dialog-title]');
        var error = dialog.querySelector('[data-commerce-address-dialog-error]');
        var saveButton = dialog.querySelector('[data-commerce-apply-address]');
        var cancel = dialog.querySelector('[data-commerce-cancel-address]');
        var closeButton = dialog.querySelector('[data-commerce-close-address]');
        var template = book.querySelector('template[data-commerce-field-error-template]');
        var method = form.querySelector('[data-commerce-address-method]');
        var list = book.querySelector('[data-commerce-address-list]');
        var section = form.closest('[data-commerce-address-form-section]');
        var opener = null;
        var openerId = '';
        var busy = false;

        // The page's own form (?add=1 / ?edit=N) moves into the popup.
        var openOnLoad = Boolean(section && !section.hidden);
        if (body && !body.contains(form)) body.append(form);
        if (section) section.hidden = true;
        form.noValidate = true;
        form.querySelectorAll('[data-commerce-address-form-actions]').forEach(function (el) { el.hidden = true; });
        // "Use my location", as in checkout's address popup (partials.address-location, when the store offers it).
        var pinEditor = enhancePin(form, { dialog: dialog });
        var locationAutofill = enhanceLocation(form, dialog, { prefix: 'address', pin: pinEditor });

        function markOpeners() {
            book.querySelectorAll('[data-commerce-address-open]').forEach(function (link) {
                link.setAttribute('aria-haspopup', 'dialog');
                link.setAttribute('aria-controls', dialog.id);
            });
        }
        markOpeners();

        function setBusy(value) {
            busy = value;
            saveButton.disabled = cancel.disabled = value;
            if (closeButton) closeButton.disabled = value;
            form.setAttribute('aria-busy', value ? 'true' : 'false');
        }

        function open(link, address) {
            opener = link || null;
            openerId = link?.dataset.addressId || '';
            var editing = Boolean(openerId);
            form.action = link?.dataset.action || dialog.dataset.storeUrl || form.action;
            if (method) method.disabled = !editing;
            title.textContent = link?.dataset.title || (editing ? dialog.dataset.titleEdit : dialog.dataset.titleAdd) || title.textContent;
            clearFieldErrors(form);
            fillAddressForm(form, address || {});
            error.hidden = true;
            body.scrollTop = 0;
            dialog.showModal();
            locationAutofill?.reset(true);
            pinEditor?.sync(!editing);
        }

        book.addEventListener('click', function (event) {
            var link = event.target.closest?.('[data-commerce-address-open]');
            if (!link || event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
            event.preventDefault();
            var address = {};
            try { address = JSON.parse(link.dataset.address || '{}'); } catch (_) { address = {}; }
            open(link, address);
        });

        cancel.addEventListener('click', function () { if (!busy) dialog.close(); });
        closeButton?.addEventListener('click', function () { cancel.click(); });
        dialog.addEventListener('cancel', function (event) { if (busy) event.preventDefault(); });
        dialog.addEventListener('close', function () {
            if (!opener?.isConnected) {
                opener = (openerId && book.querySelector('[data-commerce-address-open][data-address-id="' + openerId + '"]'))
                    || book.querySelector('[data-commerce-address-open]:not([data-address-id])');
            }
            opener?.focus({ preventScroll: true });
        });
        saveButton.addEventListener('click', function () { if (!busy) form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true })); });

        form.addEventListener('submit', function (event) {
            if (!dialog.open) return;
            event.preventDefault();
            if (busy) return;
            clearFieldErrors(form);
            error.hidden = true;
            var pinProblem = pinEditor?.problem();
            if (pinProblem) {
                error.textContent = pinProblem;
                error.hidden = false;
                return;
            }
            setBusy(true);
            fetch(form.action, {
                method: 'POST',
                body: new FormData(form),
                headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest', 'X-CSRF-TOKEN': csrf() },
                credentials: 'same-origin',
            }).then(function (response) {
                return response.json().catch(function () { return {}; }).then(function (json) { return { status: response.status, ok: response.ok, json: json }; });
            }).then(function (result) {
                setBusy(false);
                if (result.status === 422) {
                    var unplaced = showFieldErrors(form, result.json.errors, template);
                    error.textContent = unplaced.length ? unplaced.join(' ') : (error.dataset.invalid || result.json.message || '');
                    error.hidden = false;
                    if (!focusFirstInvalid(dialog)) error.scrollIntoView?.({ block: 'nearest' });
                    return;
                }
                if (!result.ok || typeof result.json.html !== 'string') throw new Error('Address save failed');
                if (list) list.innerHTML = result.json.html;
                markOpeners();
                openerId = String(result.json.id || openerId);
                opener = null;
                if (window.history?.replaceState && /[?&](add|edit)=/.test(location.search)) {
                    history.replaceState(history.state, '', location.pathname);
                }
                dialog.close();
                if (result.json.message) toast(result.json.message);
                book.dispatchEvent(new CustomEvent('commerce:address-saved', { bubbles: true, detail: { id: result.json.id, count: result.json.count } }));
            }).catch(function () {
                setBusy(false);
                error.textContent = error.dataset.saveFailed || '';
                error.hidden = false;
            });
        });

        if (openOnLoad) {
            var editing = method && !method.disabled;
            var link = editing
                ? Array.from(book.querySelectorAll('[data-commerce-address-open][data-address-id]')).find(function (el) { return form.action === el.dataset.action || form.action.endsWith(el.dataset.action); })
                : book.querySelector('[data-commerce-address-open]:not([data-address-id])');
            opener = link || null;
            openerId = link?.dataset.addressId || '';
            title.textContent = editing ? dialog.dataset.titleEdit : dialog.dataset.titleAdd;
            dialog.showModal();
            locationAutofill?.reset(true);
            pinEditor?.sync(!editing);
            // Back with the server's errors: start at the first invalid field, not the heading.
            focusFirstInvalid(dialog);
        }
    });

    // Copies text; resolves true once it is on the clipboard. navigator.clipboard needs a secure
    // context (https or localhost), so on plain http it falls back to execCommand('copy'). When both
    // fail it resolves false with `field` (an input or the element showing the text) selected, so the
    // caller can ask the shopper to press Ctrl+C.
    function selectForCopy(field) {
        if (!field) return;
        if (typeof field.select === 'function') {
            field.focus({ preventScroll: true });
            field.select();
            return;
        }
        var range = document.createRange();
        range.selectNodeContents(field);
        var selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
    }
    function legacyCopy(text, field) {
        var copied = false;
        var helper = null;
        if (field && typeof field.select === 'function' && field.value === text) {
            selectForCopy(field);
        } else {
            // A modal dialog makes the rest of the page inert, so the helper goes inside it.
            helper = document.createElement('textarea');
            helper.value = text;
            helper.setAttribute('readonly', '');
            helper.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;';
            (field?.closest('dialog') || document.body).append(helper);
            selectForCopy(helper);
        }
        try { copied = document.execCommand('copy'); } catch (error) { copied = false; }
        helper?.remove();
        if (!copied) selectForCopy(field);
        return copied;
    }
    function copyText(text, field) {
        if (window.isSecureContext && navigator.clipboard?.writeText) {
            return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text, field); });
        }
        return Promise.resolve(legacyCopy(text, field));
    }
    function manualCopyHint(message) {
        var keys = /Mac|iPhone|iPad|iPod/.test(navigator.userAgentData?.platform || navigator.platform || '') ? '⌘C' : 'Ctrl+C';
        return (message || 'Press :keys to copy.').replace(':keys', keys);
    }

    // Store vouchers: a badge opens the vouchers dialog (above) at its voucher.
    document.addEventListener('click', function (event) {
        var badge = event.target.closest?.('[data-commerce-voucher-open]');
        if (!badge) return;
        var target = document.getElementById(badge.dataset.commerceVoucherOpen);
        if (!target) {
            // The details are a deferred part (0.6.89) not here yet: fetch it, then go to this voucher.
            loadDeferred()?.then(function () { if (document.getElementById(badge.dataset.commerceVoucherOpen)) markVoucher(document.getElementById(badge.dataset.commerceVoucherOpen)); });
            return;
        }
        markVoucher(target);
    });
    // Fetch them as soon as a finger or pointer lands on a badge, so the dialog rarely opens before they're here.
    document.addEventListener('pointerdown', function (event) {
        if (event.target.closest?.('[data-commerce-voucher-open]')) loadDeferred();
    });
    function markVoucher(target) {
        target.closest('[data-commerce-dialog-content]')?.querySelectorAll('[data-current]').forEach(function (el) { el.removeAttribute('data-current'); });
        target.setAttribute('data-current', '');
        requestAnimationFrame(function () { target.scrollIntoView({ block: 'nearest' }); });
    }
    // Copy buttons next to amounts and account numbers.
    document.addEventListener('click', function (event) {
        var button = event.target.closest('[data-commerce-copy-button]');
        if (!button) return;
        var source = button.previousElementSibling && button.previousElementSibling.closest('[data-commerce-copy]') ? button.previousElementSibling : button.parentElement.querySelector('[data-commerce-copy]');
        if (!source) return;
        copyText(source.dataset.commerceCopy, source).then(function (copied) {
            toast(copied ? button.dataset.copied || '✓' : manualCopyHint(button.dataset.copyManual));
        });
    });

    // Wishlist sharing: the header's Share action creates the link (the same form, sent as JSON) and
    // opens the share dialog: copy with "Copied" feedback, the device share sheet where there is one,
    // and Stop sharing behind a confirm step. Without a modal dialog the forms post as normal.
    document.querySelectorAll('[data-commerce-wishlist-share]').forEach(function (root) {
        var dialogId = root.dataset.commerceWishlistShare;
        var openDialog = storefrontDialogs.get(dialogId);
        var dialog = document.getElementById(dialogId);
        var trigger = root.querySelector('[data-commerce-share-trigger]');
        if (!openDialog || !trigger || !dialog) return;

        var status = root.querySelector('[data-commerce-share-status]');
        var link = dialog.querySelector('[data-commerce-share-link]');
        var copy = dialog.querySelector('[data-commerce-share-copy]');
        var copyLabel = copy.querySelector('[data-commerce-share-copy-label]');
        var native = dialog.querySelector('[data-commerce-share-native]');
        var live = dialog.querySelector('[data-commerce-share-live]');
        var stop = dialog.querySelector('[data-commerce-share-stop]');
        var ask = stop.querySelector('[data-commerce-share-stop-ask]');
        var confirmBox = stop.querySelector('[data-commerce-share-stop-confirm]');
        var copyLabelText = copyLabel.textContent;
        var hint = dialog.querySelector('[data-commerce-share-hint]');
        var copiedTimer;

        function open() {
            openDialog(trigger);
            (copy.hidden ? link : copy).focus();
        }

        function setShared(url) {
            root.dataset.commerceShared = url ? 'true' : 'false';
            status.hidden = !url;
            link.value = url || '';
            if (url) {
                trigger.dataset.commerceDialogOpen = dialogId;
                trigger.setAttribute('aria-haspopup', 'dialog');
                trigger.setAttribute('aria-controls', dialogId);
            } else {
                delete trigger.dataset.commerceDialogOpen;
                trigger.removeAttribute('aria-haspopup');
                trigger.removeAttribute('aria-controls');
            }
        }

        function send(form, button) {
            button.disabled = true;
            return fetch(form.action, {
                method: 'POST',
                body: new FormData(form),
                credentials: 'same-origin',
                headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
            }).then(function (response) {
                return response.ok ? response.json() : Promise.reject(response);
            }).finally(function () { button.disabled = false; });
        }

        function resetStop() {
            confirmBox.hidden = true;
            ask.hidden = false;
            hint.hidden = true;
        }

        setShared(root.dataset.commerceShared === 'true' ? link.value : null);

        trigger.form.addEventListener('submit', function (event) {
            event.preventDefault();
            if (trigger.dataset.commerceDialogOpen) { open(); return; }
            send(trigger.form, trigger).then(function (json) {
                setShared(json.url);
                open();
            }).catch(function () { toast(root.dataset.failed, true); });
        });

        link.addEventListener('focus', function () { link.select(); });
        link.addEventListener('click', function () { link.select(); });

        copy.hidden = false;
        copy.addEventListener('click', function () {
            copyText(link.value, link).then(function (copied) {
                clearTimeout(copiedTimer);
                hint.hidden = copied;
                hint.textContent = copied ? '' : manualCopyHint(copy.dataset.copyManual);
                live.textContent = '';
                setTimeout(function () { live.textContent = copied ? copy.dataset.announce : hint.textContent; }, 50);
                if (!copied) return;
                copyLabel.textContent = copy.dataset.copied;
                copy.setAttribute('data-commerce-copied', '');
                copiedTimer = setTimeout(function () {
                    copyLabel.textContent = copyLabelText;
                    copy.removeAttribute('data-commerce-copied');
                }, 2000);
            });
        });

        if (typeof navigator.share === 'function') native.hidden = false;
        native.addEventListener('click', function () {
            navigator.share({ title: document.title, url: link.value }).catch(function () {});
        });

        ask.addEventListener('click', function (event) {
            event.preventDefault();
            ask.hidden = true;
            confirmBox.hidden = false;
            confirmBox.querySelector('[data-commerce-share-stop-cancel]').focus();
        });
        stop.querySelector('[data-commerce-share-stop-cancel]').addEventListener('click', function () {
            resetStop();
            ask.focus();
        });
        stop.addEventListener('submit', function (event) {
            event.preventDefault();
            send(stop, event.submitter || ask).then(function (json) {
                setShared(null);
                dialog.close();
                toast(json.message);
            }).catch(function () { toast(root.dataset.failed, true); });
        });
        dialog.addEventListener('close', resetStop);

        if (root.hasAttribute('data-commerce-share-open')) open();
    });

    // Free-shipping progress (<x-commerce::free-shipping-progress>) on the page: the sentence and the bar follow the
    // cart JSON's free_shipping; hidden when no rule applies. The amount left is bold, as the server renders it.
    // (The drawer's copy comes with the drawer's server-rendered HTML.)
    function freeShippingMessage(el, goal) {
        el.textContent = '';
        var parts = goal.qualified ? [goal.message] : goal.message.split(goal.remaining.formatted);
        parts.forEach(function (part, i) {
            if (i > 0) {
                var strong = document.createElement('strong');
                strong.textContent = goal.remaining.formatted;
                el.appendChild(strong);
            }
            el.appendChild(document.createTextNode(part));
        });
    }

    function renderFreeShipping(el, goal) {
        if (!goal) {
            el.hidden = true;
            return;
        }
        var message = el.querySelector('[data-commerce-free-shipping-message]');
        var bar = el.querySelector('[data-commerce-free-shipping-bar]');
        if (!message || !bar) return;
        el.classList.toggle('commerce-free-shipping--qualified', !!goal.qualified);
        freeShippingMessage(message, goal);
        bar.setAttribute('aria-valuenow', String(goal.percent));
        var fill = bar.querySelector('.commerce-free-shipping__fill');
        if (fill) fill.style.width = goal.percent + '%';
        el.hidden = false;
    }

    document.addEventListener('commerce:cart-updated', function (event) {
        var cart = event.detail;
        if (!cart || !('free_shipping' in cart)) return;
        document.querySelectorAll('[data-commerce-free-shipping]').forEach(function (el) {
            renderFreeShipping(el, cart.free_shipping);
        });
    });

    // The cart's order summary: voucher codes apply and come off in the background, and the summary
    // ([data-commerce-summary]) is swapped for the server's. "Code … applied." is put in the live region
    // after the swap, so screen readers announce it; a refused code shows next to the field.
    document.addEventListener('submit', function (event) {
        var form = event.target.closest?.('[data-commerce-voucher-form]');
        var summary = form?.closest('[data-commerce-summary]');
        if (!summary || event.defaultPrevented || typeof fetch !== 'function') return;
        event.preventDefault();
        if (summary.hasAttribute('aria-busy')) return;
        summary.setAttribute('aria-busy', 'true');
        var removing = form.method.toLowerCase() === 'post' && form.querySelector('[name=_method]')?.value === 'DELETE';
        fetch(form.action, {
            method: 'POST',
            headers: { 'Accept': 'application/json', 'X-CSRF-TOKEN': csrf(), 'X-Requested-With': 'XMLHttpRequest' },
            body: new FormData(form),
            credentials: 'same-origin',
            signal: AbortSignal.timeout(12000),
        })
            .then(function (response) {
                if (response.status >= 500 || response.status === 419) throw new Error('Voucher request failed');
                return response.json();
            })
            .then(function (json) {
                if (typeof json.summary !== 'string') throw new Error('No summary');
                summary.outerHTML = json.summary;
                var fresh = document.querySelector('[data-commerce-summary]');
                if (fresh) initDialogs(fresh);
                var input = fresh?.querySelector('[data-commerce-cart-vouchers] input[name=code]');
                if (json.error || removing) input?.focus({ preventScroll: true });
                if (json.message) {
                    var status = fresh?.querySelector('[data-commerce-voucher-status]');
                    if (status) setTimeout(function () { showVoucherStatus(status, json.message); }, 50);
                    if (!removing) fresh?.querySelector('.commerce-voucher-chip__remove')?.focus({ preventScroll: true });
                }
                if (json.cart && Number.isInteger(json.cart.count)) updateMiniCart(json.cart);
            })
            .catch(function () {
                summary.removeAttribute('aria-busy');
                form.submit();
            });
    });

    // The cart page's lines (cart-in-place, commerce.storefront.cart_in_place): a line's quantity (its
    // stepper's autosubmit, a typed number, the Update button) and Remove are sent in the background, and
    // the server's HTML for the lines ([data-commerce-cart-lines], cart.lines) and the order summary
    // ([data-commerce-summary]) is swapped in. The page doesn't reload, scroll or change its address.
    // One request at a time: changes made meanwhile wait, the latest per line, and go next. Focus: on
    // a touch screen the line's message (focusing the number would open the keyboard), otherwise the
    // line's quantity, and only when focus was on the cart's lines. A failed request (network, 419, 5xx)
    // posts the form as before.
    var cartQueue = new Map();
    var cartSending = false;
    function cartLineForm(form) {
        if (!form || typeof form.closest !== 'function') return null;
        var cart = form.closest('[data-commerce-cart]');
        var region = form.closest('[data-commerce-cart-lines]');
        var line = form.closest('[data-commerce-cart-line]');
        if (!cart || !region || !line || patternOff('cart-in-place', form)) return null;
        var remove = form.hasAttribute('data-commerce-cart-remove');
        if (!remove && !form.hasAttribute('data-commerce-cart-quantity') && !form.querySelector('input[name=quantity]')) return null;
        return { cart: cart, region: region, line: line, id: line.getAttribute('data-commerce-cart-line'), remove: remove };
    }
    document.addEventListener('submit', function (event) {
        var form = event.target;
        var target = cartLineForm(form);
        if (!target || event.defaultPrevented || typeof fetch !== 'function') return;
        event.preventDefault();
        if (cartSending) {
            // The latest change of each line waits for the request in flight.
            cartQueue.delete(target.id);
            cartQueue.set(target.id, { remove: target.remove, quantity: form.querySelector('input[name=quantity]')?.value });
            return;
        }
        cartSend(form, target);
    });
    function cartSend(form, target) {
        cartSending = true;
        target.sent = form.querySelector('input[name=quantity]')?.value;
        var summary = target.cart.querySelector('[data-commerce-summary]');
        target.region.setAttribute('aria-busy', 'true');
        summary?.setAttribute('aria-busy', 'true');
        function failed() {
            cartSending = false;
            cartQueue.clear();
            target.region.removeAttribute('aria-busy');
            summary?.removeAttribute('aria-busy');
            form.submit();
        }
        fetch(form.action, {
            method: 'POST',
            headers: { 'Accept': 'application/json', 'X-CSRF-TOKEN': csrf(), 'X-Requested-With': 'XMLHttpRequest' },
            body: new FormData(form),
            credentials: 'same-origin',
            signal: AbortSignal.timeout(12000),
        })
            .then(function (response) {
                if (response.status >= 500 || response.status === 419) throw new Error('Cart request failed');
                return response.json();
            })
            .then(function (json) {
                if (typeof json.lines !== 'string' && typeof json.empty !== 'string') throw new Error('No cart lines');
                cartSwap(target, json);
                cartSending = false;
                cartNext(target.region);
            })
            .catch(failed);
    }
    function cartSwap(target, json) {
        var active = document.activeElement;
        var focusWasHere = Boolean(active && (target.region.contains?.(active) || active === document.body));
        var lines = Array.from(target.region.querySelectorAll('[data-commerce-cart-line]'));
        var index = lines.indexOf(target.line);
        if (typeof json.empty === 'string') {
            var page = target.cart.closest?.('.commerce-cart-page') || document;
            var count = page.querySelector?.('[data-commerce-cart-items]');
            if (count) count.hidden = true;
            target.cart.outerHTML = json.empty;
            if (json.cart && Number.isInteger(json.cart.count)) updateMiniCart(json.cart);
            if (json.error) toast(json.error, true);
            else if (json.toast) cartStatusToast(json.toast);
            else if (json.message) toast(json.message);
            var emptyCart = document.querySelector('[data-commerce-cart]');
            if (focusWasHere) emptyCart?.querySelector('.commerce-cart__empty a, .commerce-cart__empty')?.focus({ preventScroll: true });
            emptyCart?.dispatchEvent(new CustomEvent('commerce:cart-page', { bubbles: true, detail: json }));
            return;
        }
        // Numbers changed while the request was out, not sent yet (their − / + wait out the 500 ms),
        // carry over to the new lines and are sent from there.
        var unsent = {};
        lines.forEach(function (row) {
            var id = row.getAttribute('data-commerce-cart-line');
            var field = row.querySelector('input[name=quantity]');
            if (!field || cartQueue.has(id)) return;
            if (id === target.id ? field.value !== target.sent : field.value !== field.defaultValue) unsent[id] = field.value;
        });
        var activeLine = active?.closest?.('[data-commerce-cart-line]')?.getAttribute('data-commerce-cart-line');
        var typing = activeLine && activeLine !== target.id && active.name === 'quantity' ? activeLine : null;
        var summary = target.cart.querySelector('[data-commerce-summary]');
        // A code typed into the voucher field but not applied yet stays.
        var typedCode = summary?.querySelector('[data-commerce-cart-vouchers] input[name=code]')?.value;
        // 0.6.88: the values this change alters fade in once (.commerce-value-changed): the line's total and
        // the totals whose text changed. 0.6.102: and a short "Cart updated" toast says it (cartStatusToast).
        var before = cartValues(target.cart, target.id).map(function (node) { return node ? node.textContent.trim() : null; });
        var beforeTotal = target.cart.querySelector('[data-commerce-summary] .commerce-totals__total dd')?.textContent.trim();
        // − or + pressed (by keyboard): focus goes back to the same button of the new line, so it can be pressed again.
        var pressedStep = active?.closest?.('[data-commerce-cart-line="' + target.id + '"]') ? active.getAttribute?.('data-commerce-step') : null;
        target.region.innerHTML = json.lines;
        target.region.removeAttribute('aria-busy');
        if (summary && typeof json.summary === 'string') {
            summary.outerHTML = json.summary;
            var freshSummary = target.cart.querySelector('[data-commerce-summary]');
            if (freshSummary) initDialogs(freshSummary);
            if (typedCode) {
                var field = target.cart.querySelector('[data-commerce-summary] [data-commerce-cart-vouchers] input[name=code]');
                if (field && !field.value) field.value = typedCode;
            }
        }
        target.cart.querySelector('[data-commerce-summary]')?.removeAttribute('aria-busy');
        target.region.querySelectorAll('[data-commerce-stepper]').forEach(setUpStepper);
        Object.keys(unsent).forEach(function (id) {
            var field = target.region.querySelector('[data-commerce-cart-line="' + id + '"] input[name=quantity]');
            if (!field) return;
            field.value = unsent[id];
            field.dispatchEvent(new Event('change', { bubbles: true }));
        });
        var items = (target.cart.closest?.('.commerce-cart-page') || document).querySelector?.('[data-commerce-cart-items]');
        if (items && typeof json.items === 'string') items.textContent = json.items;
        if (json.cart && Number.isInteger(json.cart.count)) updateMiniCart(json.cart);

        var line = target.region.querySelector('[data-commerce-cart-line="' + target.id + '"]');
        var message = line?.querySelector('[data-commerce-line-message]:not([hidden])');
        var input = line?.querySelector('input[name=quantity]');
        var focused = false;
        var after = cartValues(target.cart, target.id);
        var sameRows = after.length === before.length;
        after.forEach(function (node, i) {
            if (node && before[i] != null && (i === 0 || sameRows) && before[i] !== node.textContent.trim()) cartValueChanged(node);
        });
        var grand = target.cart.querySelector('[data-commerce-summary] .commerce-totals__total dd');
        if (!sameRows && grand && beforeTotal != null && beforeTotal !== grand.textContent.trim()) cartValueChanged(grand);
        var stepButton = pressedStep && line ? line.querySelector('[data-commerce-step="' + pressedStep + '"]:not(:disabled):not([hidden])') : null;
        if (typing) {
            // Typing a number in another line: focus stays there.
            target.region.querySelector('[data-commerce-cart-line="' + typing + '"] input[name=quantity]')?.focus({ preventScroll: true });
        } else if (focusWasHere && line && !target.remove) {
            // A touch screen: the message, not the number (no keyboard); otherwise the quantity, read with its message.
            // 0.6.102: a line with nothing to say (the toast says "Cart updated") gives a touch screen its − / + button.
            var touchButton = stepButton || line.querySelector?.('[data-commerce-step]:not(:disabled):not([hidden])');
            var focusTarget = coarsePointer() ? (message || touchButton) : input;
            if (stepButton && !coarsePointer()) {
                // Read out with the live region below (the button has no description of its own).
                stepButton.focus({ preventScroll: true });
            } else if (focusTarget) {
                focusTarget.focus({ preventScroll: true });
                focused = true;
            }
        } else if (focusWasHere && !line) {
            // The line went: the next line's Remove (or the one before).
            var next = target.region.querySelectorAll('[data-commerce-cart-line]');
            next = next[Math.min(Math.max(index, 0), next.length - 1)];
            next?.querySelector('[data-commerce-cart-remove-trigger]')?.focus({ preventScroll: true });
        }
        if (json.error) {
            toast(json.error, true);
        } else if (json.toast) {
            cartStatusToast(json.toast);
        } else if ((target.remove || !line) && json.message) {
            toast(json.message);
        }
        if (!target.remove && line && !focused && message) {
            // A role=status region swapped in with its text isn't read out: fill it again.
            var html = message.innerHTML;
            message.innerHTML = '';
            setTimeout(function () { message.innerHTML = html; }, 50);
        }
        target.cart.dispatchEvent?.(new CustomEvent('commerce:cart-page', { bubbles: true, detail: json }));
    }
    // The values a line change can alter: the line's total, then the summary's amounts (row by row while the
    // summary keeps its rows; otherwise only the grand total is compared).
    function cartValues(cart, id) {
        var rows = Array.from(cart.querySelectorAll('[data-commerce-summary] .commerce-totals dd'));
        return [cart.querySelector('[data-commerce-cart-line="' + id + '"] .commerce-cart__total')].concat(rows);
    }
    function cartValueChanged(node) {
        if (!node) return;
        node.classList.remove('commerce-value-changed');
        void node.offsetWidth;
        node.classList.add('commerce-value-changed');
        node.addEventListener('animationend', function () { node.classList.remove('commerce-value-changed'); }, { once: true });
    }
    function cartNext(region) {
        var first = cartQueue.entries().next();
        if (first.done) return;
        var id = first.value[0];
        var change = first.value[1];
        cartQueue.delete(id);
        // After the last line went the region is gone with the cart (the empty state): nothing to send.
        var line = region.isConnected === false ? null : region.querySelector('[data-commerce-cart-line="' + id + '"]');
        var form = change.remove ? line?.querySelector('form[data-commerce-cart-remove]')
            : (line?.querySelector('form[data-commerce-cart-quantity]') || line?.querySelector('input[name=quantity]')?.form);
        var target = cartLineForm(form);
        if (!target) { cartNext(region); return; }
        var quantity = form.querySelector('input[name=quantity]');
        if (quantity && change.quantity != null) {
            quantity.value = change.quantity;
            quantity.dispatchEvent(new Event('input', { bubbles: true }));
        }
        cartSend(form, target);
    }

    // The mini cart drawer: a <dialog> with the cart's first lines (focus stays inside; Escape closes and focus
    // returns to the link). The lines and totals are server-rendered (partials.mini-cart-line, -lines and -summary):
    // the cart API answers `?drawer=1` with their HTML and the script only swaps it in. A line's quantity and
    // Remove forms are sent through the cart API, and the drawer is swapped again with the answer.
    function drawerApi(link, drawer) {
        var shown = parseInt(drawer.dataset.commerceDrawerLines, 10) || 10;
        return link.dataset.commerceCartApi + (link.dataset.commerceCartApi.indexOf('?') === -1 ? '?' : '&') + 'lines=' + shown + '&drawer=1';
    }

    function renderDrawer(drawer, json) {
        var cart = json.cart || json;
        var html = json.drawer;
        if (!html || typeof html.body !== 'string') throw new Error('Drawer HTML unavailable');
        drawer.querySelector('[data-commerce-drawer-body]').innerHTML = html.body;
        var summary = drawer.querySelector('[data-commerce-drawer-summary]');
        if (summary) summary.innerHTML = html.summary || '';
        var footer = drawer.querySelector('[data-commerce-drawer-footer], .commerce-drawer__footer');
        if (footer) footer.hidden = cart.count === 0;
    }

    function drawerSave(drawer, form, submitter) {
        var line = form.closest('[data-commerce-drawer-line]');
        if (!line || drawer.hasAttribute('aria-busy')) return;
        var id = line.dataset.commerceDrawerLine;
        var quantity = 0;
        if (form.hasAttribute('data-commerce-drawer-quantity')) {
            var input = form.querySelector('[name=quantity]');
            var step = parseFloat(input.step) || 1;
            var direction = submitter && submitter.name === 'step' ? parseInt(submitter.value, 10) : 0;
            quantity = (parseFloat(input.value) || 0) + direction * step;
            // Above the line's max still goes to the server: it sets the most the line can hold and says why.
            quantity = Math.max(parseFloat(input.min) || 1, quantity);
        }
        // Keep the keyboard where it was: the same control of the same line, else the close button.
        var controls = Array.prototype.slice.call(line.querySelectorAll('a, button, input'));
        var focused = controls.indexOf(submitter || document.activeElement);
        var link = document.querySelector('[data-commerce-mini-cart]');
        var url = (drawer.dataset.commerceDrawerItemApi || '').replace(/\/0(?=$|\?)/, '/' + id);
        var shown = parseInt(drawer.dataset.commerceDrawerLines, 10) || 10;
        drawer.setAttribute('aria-busy', 'true');
        fetch(url + (url.indexOf('?') === -1 ? '?' : '&') + 'drawer=1&lines=' + shown, {
            method: quantity > 0 ? 'PATCH' : 'DELETE',
            headers: { 'Accept': 'application/json', 'Content-Type': 'application/json', 'X-CSRF-TOKEN': csrf(), 'X-Requested-With': 'XMLHttpRequest' },
            body: quantity > 0 ? JSON.stringify({ quantity: quantity }) : null,
            credentials: 'same-origin',
            signal: AbortSignal.timeout(12000),
        })
            .then(function (response) {
                if (response.status >= 500 || response.status === 419) throw new Error('Cart update failed');
                return response.json().then(function (json) {
                    if (!json.cart || !Number.isInteger(json.cart.count)) throw new Error('Unexpected cart response');
                    renderDrawer(drawer, json);
                    updateMiniCart(json.cart);
                    drawer.dataset.commerceDrawerChanged = '1';
                    // A message about the line shows under it (server-rendered); announce it here, as a
                    // live region swapped in with its text isn't read out. Other refusals get a toast.
                    var status = drawer.querySelector('[data-commerce-drawer-status]');
                    if (status) status.textContent = json.line ? json.line.message : '';
                    if (!response.ok && json.message && !json.line) toast(json.message, true);
                    // 0.6.102: "Cart updated" / "Item removed", in the drawer (it sits above the page).
                    if (response.ok && json.toast) cartStatusToast(json.toast, drawer.open === false ? null : drawer);
                    var again = drawer.querySelector('[data-commerce-drawer-line="' + id + '"]');
                    var target = again && focused >= 0 ? again.querySelectorAll('a, button, input')[focused] : null;
                    // A disabled + hands focus to the quantity; on a touch screen that would open the keyboard, so to −.
                    if (target && target.disabled) target = coarsePointer() ? again.querySelector('button:not(:disabled)') : again.querySelector('input');
                    (target || drawer.querySelector('[data-commerce-drawer-close]'))?.focus({ preventScroll: true });
                });
            })
            .catch(function () { window.location.href = link ? link.href : form.action; })
            .finally(function () { drawer.removeAttribute('aria-busy'); });
    }

    document.querySelectorAll('[data-commerce-drawer]').forEach(function (drawer) {
        drawer.addEventListener('submit', function (event) {
            var form = event.target.closest('[data-commerce-drawer-quantity], [data-commerce-drawer-remove]');
            if (!form) return;
            event.preventDefault();
            drawerSave(drawer, form, event.submitter);
        });
        drawer.addEventListener('change', function (event) {
            var form = event.target.closest('[data-commerce-drawer-quantity]');
            if (form && event.target.name === 'quantity') drawerSave(drawer, form, null);
        });
    });

    document.addEventListener('click', function (event) {
        var link = event.target.closest('[data-commerce-mini-cart]');
        var drawer = document.querySelector('[data-commerce-drawer]');
        if (!link || !drawer || typeof drawer.showModal !== 'function' || event.metaKey || event.ctrlKey) return;
        // Switched off (or replaced by a theme's own flyout): the link goes to the cart page.
        if (patternOff('mini-cart-drawer', link)) return;
        event.preventDefault();
        fetch(drawerApi(link, drawer), { headers: { 'Accept': 'application/json' }, credentials: 'same-origin' })
            .then(function (r) { return r.json(); })
            .then(function (json) {
                renderDrawer(drawer, json);
                drawer.showModal();
                var close = drawer.querySelector('[data-commerce-drawer-close]');
                if (close) close.focus();
            })
            .catch(function () { window.location.href = link.href; });
        drawer.addEventListener('close', function onClose() {
            drawer.removeEventListener('close', onClose);
            // Lines changed in the drawer while the cart page is open: show the page's new lines and totals.
            if (drawer.dataset.commerceDrawerChanged && document.querySelector('[data-commerce-cart]')) {
                window.location.reload();
                return;
            }
            delete drawer.dataset.commerceDrawerChanged;
            link.focus();
        });
    });
    document.addEventListener('click', function (event) {
        if (event.target.closest('[data-commerce-drawer-close]')) event.target.closest('dialog').close();
        if (event.target.matches('[data-commerce-drawer]')) event.target.close(); // a click on the backdrop
    });
    // The shared drawer for panels that live in the page (a theme's menu, the listing filters): opens with its
    // button, closes with Escape, its close button or a tap on the backdrop, keeps focus inside while open,
    // locks the page scroll and gives focus back after. The backdrop (.commerce-drawer-backdrop, coloured by
    // --commerce-backdrop) goes on <body>, so a header with backdrop-filter or transform can't shrink it to
    // its own box. The cart drawer and dialogs are native <dialog>s with the same backdrop token.
    // The backdrop goes on <body> (a header with backdrop-filter would shrink it to the header), or in
    // backdropParent when the drawer must share its stacking context (the mega menu's drawer).
    function panel(el, opener, backdropClass, backdropParent) {
        var backdrop = null;
        var last = null;
        function focusables() {
            return Array.prototype.filter.call(el.querySelectorAll('a[href], button:not([disabled]), input:not([type=hidden]), select, textarea, summary'), function (n) { return n.offsetParent !== null; });
        }
        function onKey(event) {
            if (event.key === 'Escape' && !event.defaultPrevented) close();
        }
        function open() {
            if (el.classList.contains('is-open')) return;
            last = document.activeElement;
            el.classList.add('is-open');
            document.documentElement.style.overflow = 'hidden';
            if (opener) opener.setAttribute('aria-expanded', 'true');
            backdrop = document.createElement('div');
            backdrop.className = 'commerce-drawer-backdrop' + (backdropClass ? ' ' + backdropClass : '');
            backdrop.addEventListener('click', close);
            (backdropParent || document.body).appendChild(backdrop);
            document.addEventListener('keydown', onKey);
            // The drawer is visible at once (its visibility doesn't wait for the slide), so focus can move in.
            var first = focusables()[0] || el;
            first.focus({ preventScroll: true });
            if (!el.contains(document.activeElement)) window.requestAnimationFrame(function () { (focusables()[0] || el).focus({ preventScroll: true }); });
        }
        function close() {
            if (!el.classList.contains('is-open')) return;
            el.classList.remove('is-open');
            document.documentElement.style.overflow = '';
            document.removeEventListener('keydown', onKey);
            if (opener) opener.setAttribute('aria-expanded', 'false');
            if (backdrop) backdrop.remove();
            backdrop = null;
            if (last && last.focus) last.focus({ preventScroll: true });
        }
        el.addEventListener('keydown', function (event) {
            if (!el.classList.contains('is-open') || event.key !== 'Tab') return;
            var items = focusables();
            if (!items.length) return;
            if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items[items.length - 1].focus(); }
            else if (!event.shiftKey && document.activeElement === items[items.length - 1]) { event.preventDefault(); items[0].focus(); }
        });
        return { open: open, close: close };
    }

    // The header menu: a drawer on small screens; on wide screens Escape closes an open mega panel.
    var nav = document.querySelector('[data-commerce-nav]');
    var navToggle = document.querySelector('[data-commerce-nav-toggle]');
    if (nav && navToggle) {
        var navPanel = panel(nav, navToggle, 'commerce-nav__backdrop');
        navToggle.addEventListener('click', navPanel.open);
        nav.querySelectorAll('[data-commerce-nav-close]').forEach(function (b) { b.addEventListener('click', navPanel.close); });
        nav.addEventListener('keydown', function (event) {
            if (event.key !== 'Escape') return;
            var item = event.target.closest('.commerce-nav__item--parent');
            var mega = item && item.querySelector('.commerce-nav__panel');
            if (!mega || window.getComputedStyle(mega).position !== 'absolute') return;
            mega.classList.add('is-closed');
            item.querySelector('.commerce-nav__link').focus();
        });
        nav.addEventListener('mouseover', function (event) {
            var item = event.target.closest('.commerce-nav__item--parent');
            if (item) item.querySelectorAll('.is-closed').forEach(function (m) { m.classList.remove('is-closed'); });
        });
        nav.addEventListener('focusout', function (event) {
            var item = event.target.closest('.commerce-nav__item--parent');
            if (item && !item.contains(event.relatedTarget)) item.querySelectorAll('.is-closed').forEach(function (m) { m.classList.remove('is-closed'); });
        });
    }

    // The mega menu (<x-commerce::mega-menu>): one panel open at a time, on hover after a short
    // delay, on click and from the keyboard; a drawer below 1024px. data-commerce-mega="off" leaves
    // a menu to CSS (:hover and :focus-within). Sends commerce:mega-menu (detail.open, detail.key).
    function megaMenu(root) {
        var wide = window.matchMedia('(min-width: 1024px)');
        var openItem = null;
        var timer = 0;
        function delay(name, fallback) {
            var value = window.getComputedStyle(root).getPropertyValue('--commerce-mega-' + name + '-delay').trim();
            var ms = parseFloat(value);
            if (isNaN(ms)) return fallback;
            return /[^m]s$/.test(value) ? ms * 1000 : ms;
        }
        function children(el, selector) {
            return Array.prototype.filter.call(el.children, function (child) { return child.matches(selector); });
        }
        function panelOf(item) { return children(item, '[data-commerce-mega-panel]')[0] || null; }
        function triggerOf(item) { return children(item, '[data-commerce-mega-trigger]')[0] || null; }
        function shown(el) { return el.offsetParent !== null || el.getClientRects().length > 0; }
        // The top row's controls in order: each item's link and its panel button.
        function topControls() {
            var controls = [];
            root.querySelectorAll('[data-commerce-mega-item]').forEach(function (item) {
                children(item, 'a[href], button').forEach(function (c) { if (shown(c)) controls.push(c); });
            });
            return controls;
        }
        function panelLinks(panel) {
            return Array.prototype.filter.call(panel.querySelectorAll('a[href], button:not([disabled])'), function (el) {
                return el.getAttribute('tabindex') !== '-1' && shown(el);
            });
        }
        function measure(panel) {
            if (!wide.matches || !root.classList.contains('commerce-mega--full')) return;
            var box = (panel.offsetParent || root).getBoundingClientRect();
            root.style.setProperty('--commerce-mega-left', -box.left + 'px');
            root.style.setProperty('--commerce-mega-span', document.documentElement.clientWidth + 'px');
        }
        function announce(item, isOpen) {
            root.dispatchEvent(new CustomEvent('commerce:mega-menu', { bubbles: true, detail: { open: isOpen, key: item.getAttribute('data-commerce-mega-key') } }));
        }
        function expand(item, isOpen) {
            item.classList.toggle('is-open', isOpen);
            item.querySelectorAll(':scope > [data-commerce-mega-trigger]').forEach(function (b) { b.setAttribute('aria-expanded', String(isOpen)); });
        }
        function open(item) {
            window.clearTimeout(timer);
            if (openItem === item) return;
            var panel = panelOf(item);
            if (!panel) return;
            if (openItem) close(openItem);
            measure(panel);
            expand(item, true);
            openItem = item;
            announce(item, true);
        }
        function close(item, focusBack) {
            item = item || openItem;
            if (!item) return;
            if (item === openItem) { window.clearTimeout(timer); openItem = null; }
            if (!item.classList.contains('is-open')) return;
            expand(item, false);
            announce(item, false);
            if (focusBack) (triggerOf(item) || children(item, 'a[href]')[0]).focus();
        }
        function later(fn, ms) {
            window.clearTimeout(timer);
            timer = window.setTimeout(fn, ms);
        }

        // Hover (a mouse on a wide screen): open after a short pause, switch at once while one is open.
        root.addEventListener('pointerover', function (event) {
            if (event.pointerType !== 'mouse' || !wide.matches) return;
            var item = event.target.closest('[data-commerce-mega-item]');
            if (!item || !root.contains(item)) return;
            if (item === openItem) { window.clearTimeout(timer); return; }
            if (!panelOf(item)) { if (openItem) later(function () { close(); }, delay('close', 250)); return; }
            later(function () { open(item); }, openItem ? 0 : delay('open', 120));
        });
        root.addEventListener('pointerleave', function (event) {
            if (event.pointerType !== 'mouse' || !wide.matches) return;
            later(function () { close(); }, delay('close', 250));
        });
        // Click or Enter / Space on a panel's button toggles it.
        root.addEventListener('click', function (event) {
            var button = event.target.closest('[data-commerce-mega-trigger]');
            if (!button || !root.contains(button)) return;
            var item = button.closest('[data-commerce-mega-item]');
            event.preventDefault();
            if (openItem === item) close(item); else open(item);
        });
        document.addEventListener('click', function (event) {
            if (openItem && wide.matches && !root.contains(event.target)) close();
        });
        // Tabbing out of an item closes its panel.
        root.addEventListener('focusout', function (event) {
            if (openItem && event.relatedTarget && !openItem.contains(event.relatedTarget)) close();
        });
        // Keys (in the capture phase, so Escape closes a panel before the drawer around it).
        root.addEventListener('keydown', function (event) {
            var key = event.key;
            var item = event.target.closest('[data-commerce-mega-item]');
            if (!item || !root.contains(item)) return;
            if (key === 'Escape') {
                if (!openItem) return;
                event.preventDefault();
                event.stopPropagation();
                close(openItem, true);
                return;
            }
            if (!wide.matches) return;
            var panel = event.target.closest('[data-commerce-mega-panel]');
            var target = null;
            if (!panel) {
                var tops = topControls();
                var i = tops.indexOf(event.target);
                if (i < 0) return;
                if (key === 'ArrowRight') target = tops[(i + 1) % tops.length];
                else if (key === 'ArrowLeft') target = tops[(i - 1 + tops.length) % tops.length];
                else if (key === 'Home') target = tops[0];
                else if (key === 'End') target = tops[tops.length - 1];
                else if ((key === 'ArrowDown' || key === 'ArrowUp') && panelOf(item)) {
                    open(item);
                    var links = panelLinks(panelOf(item));
                    target = key === 'ArrowDown' ? links[0] : links[links.length - 1];
                }
            } else {
                var all = panelLinks(panel);
                var at = all.indexOf(event.target);
                if (at < 0) return;
                var columns = Array.prototype.slice.call(panel.querySelectorAll('.commerce-mega__column, .commerce-mega__featured, .commerce-mega__all'));
                var column = columns.filter(function (c) { return c.contains(event.target); })[0];
                var c = columns.indexOf(column);
                function firstIn(el) { return el ? panelLinks(el).concat(el.matches('a[href]') ? [el] : [])[0] : null; }
                if (key === 'ArrowDown') target = all[at + 1];
                else if (key === 'ArrowUp') target = at > 0 ? all[at - 1] : (triggerOf(item) || children(item, 'a[href]')[0]);
                else if (key === 'Home') target = all[0];
                else if (key === 'End') target = all[all.length - 1];
                else if (key === 'ArrowRight' && c >= 0) target = firstIn(columns[c + 1]);
                else if (key === 'ArrowLeft' && c > 0) target = firstIn(columns[c - 1]);
            }
            if (target) {
                event.preventDefault();
                target.focus();
            }
        }, true);
        // The drawer on small screens: the shared slide-in panel (focus kept inside, Escape, backdrop).
        var drawer = root.querySelector('[data-commerce-mega-drawer]');
        var toggle = root.querySelector('[data-commerce-mega-toggle]');
        if (drawer && toggle) {
            var slide = panel(drawer, toggle, 'commerce-mega__backdrop', root);
            toggle.hidden = false;
            toggle.addEventListener('click', slide.open);
            root.querySelectorAll('[data-commerce-mega-close]').forEach(function (b) { b.hidden = false; b.addEventListener('click', slide.close); });
            wide.addEventListener('change', function () { slide.close(); close(); });
        }
        window.addEventListener('resize', function () { if (openItem) measure(panelOf(openItem)); });
        root.classList.add('is-ready');
        return { open: open, close: close };
    }
    // Off on part of a page (data-commerce-disable="mega-menu"): CSS hides it and nothing is wired.
    document.querySelectorAll('[data-commerce-mega]:not([data-commerce-mega="off"])').forEach(function (root) {
        if (!patternOff('mega-menu', root)) megaMenu(root);
    });

    // Listing filters (partials.listing, partials.filters): a drawer on small screens opened by the
    // "Filters" button (its count follows the filters in use), with Clear all and a "Show N products"
    // button that counts before it applies and just closes when nothing changed. On wide screens a
    // change applies at once when the form has data-commerce-filters-instant. The toolbar's sort joins
    // the same form (form="commerce-filters"). Sections (<details data-commerce-filter-section>) stay
    // open or closed as the shopper left them, across updates and pages, for the session.
    var filterSectionsKey = 'commerce-filter-sections';
    function readFilterSections() {
        try { return JSON.parse(window.sessionStorage.getItem(filterSectionsKey) || '{}') || {}; } catch (e) { return {}; }
    }
    function writeFilterSection(name, open) {
        try {
            var sections = readFilterSections();
            sections[name] = open;
            window.sessionStorage.setItem(filterSectionsKey, JSON.stringify(sections));
        } catch (e) { /* No storage: sections keep the server's defaults. */ }
    }
    document.querySelectorAll('[data-commerce-listing]').forEach(function (listing) {
        var aside = listing.querySelector('[data-commerce-filter-panel]');
        var button = listing.querySelector('[data-commerce-filters-open]');
        if (!aside || !button) return;
        // The drawer (filter-drawer) is optional: the listing has .commerce-listing--drawer while it is on in
        // config; off on this part of the page, the class goes and the filters stay above the products.
        var drawer = listing.classList.contains('commerce-listing--drawer') && !patternOff('filter-drawer', listing);
        if (!drawer) listing.classList.remove('commerce-listing--drawer');
        var filters = drawer ? panel(aside, button, 'commerce-filters-backdrop') : { open: function () {}, close: function () {} };
        if (drawer) {
            button.hidden = false;
            button.addEventListener('click', filters.open);
            aside.addEventListener('click', function (event) {
                if (event.target.closest('[data-commerce-filters-close]')) filters.close();
            });
        }

        // Before the sticky sidebar reaches the header, its starting position can be lower on the page.
        var desktop = window.matchMedia('(min-width: 1024px)');
        var frame = 0;
        function fitFilters() {
            frame = 0;
            if (!desktop.matches) return;
            var top = Math.max(0, aside.getBoundingClientRect().top);
            var height = Math.max(0, Math.floor(window.innerHeight - top - 16)) + 'px';
            if (aside.style.getPropertyValue('--commerce-filter-height') !== height) {
                aside.style.setProperty('--commerce-filter-height', height);
            }
        }
        function scheduleFit() {
            if (!frame) frame = window.requestAnimationFrame(fitFilters);
        }
        fitFilters();
        window.addEventListener('load', scheduleFit, { once: true });
        window.addEventListener('resize', scheduleFit);
        window.addEventListener('scroll', scheduleFit, { passive: true });
        document.fonts?.ready.then(scheduleFit);

        function filterForm() {
            return aside.querySelector('[data-commerce-filters]');
        }

        // Open sections: what the shopper chose this session, else the server's default (the first
        // few, and any with a filter in use). A section with a filter in use is never hidden.
        function sectionInUse(section) {
            return section.querySelector('input:checked') !== null
                || Array.prototype.some.call(section.querySelectorAll('input[type=number]'), function (input) { return input.value !== ''; });
        }
        function restoreSections(shown) {
            var stored = readFilterSections();
            aside.querySelectorAll('details[data-commerce-filter-section]').forEach(function (section) {
                var name = section.getAttribute('data-commerce-filter-section');
                var open = shown && name in shown ? shown[name] : stored[name];
                if (typeof open === 'boolean') section.open = open || sectionInUse(section);
            });
        }
        function shownSections() {
            var shown = {};
            aside.querySelectorAll('details[data-commerce-filter-section]').forEach(function (section) {
                shown[section.getAttribute('data-commerce-filter-section')] = section.open;
            });
            return shown;
        }
        aside.addEventListener('toggle', function (event) {
            var section = event.target;
            if (!(section instanceof HTMLDetailsElement) || !section.hasAttribute('data-commerce-filter-section')) return;
            if (section.open && sectionInUse(section)) return; // opened by default, not by choice
            writeFilterSection(section.getAttribute('data-commerce-filter-section'), section.open);
        }, true);
        restoreSections();

        // The "Filters" button shows how many filters are in use, from the panel's badge.
        function syncCount() {
            var count = button.querySelector('[data-commerce-filters-count]');
            if (!count) return;
            var n = aside.querySelector('[data-commerce-filters-badge]')?.textContent.trim() || '';
            count.hidden = n === '';
            count.replaceChildren();
            if (n === '') return;
            var number = document.createElement('span');
            number.setAttribute('aria-hidden', 'true');
            number.textContent = n;
            var label = document.createElement('span');
            label.className = 'commerce-visually-hidden';
            label.textContent = (count.getAttribute('data-label') || ':count').replace(':count', n);
            count.append(number, label);
        }
        syncCount();

        function instant(form) {
            return desktop.matches && form.hasAttribute('data-commerce-filters-instant');
        }
        // The toolbar's sort (form="commerce-filters") and, on wide screens, an instant filter form apply as
        // soon as they change: in place with live updates, else as a normal page load.
        listing.addEventListener('change', function (event) {
            var sort = event.target.closest('[data-commerce-sort]');
            var form = sort ? sort.form : event.target.closest('[data-commerce-filters]');
            if (form && (sort || instant(form))) form.requestSubmit();
        });

        var results = listing.querySelector('[data-commerce-listing-results]');
        var status = listing.querySelector('[data-commerce-listing-status]');
        // Live updates (live-filters) off: filters, sort and pages are normal page loads.
        if (!results || !status || patternOff('live-filters', listing)) return;
        var pending;
        var renderedUrl = window.location.href;
        var appliedFilters;

        // The clean filter address, as Catalog\FilterUrls writes it: each filter once, its values sorted and
        // joined by the separator (?brand=acme,nusa&color=oak), the filters in the form's order
        // (data-commerce-filter-params), then the rest (q, view). The server redirects anything else
        // to it, and navigate() follows.
        function filterParams(form) {
            var order = (form.getAttribute('data-commerce-filter-params') || '').split(' ').filter(Boolean);
            var separator = form.getAttribute('data-commerce-filter-separator') || ',';
            var sortName = order.length ? order[order.length - 1] : 'sort'; // the sort comes last
            var values = {};
            var names = [];
            new FormData(form).forEach(function (value, name) {
                value = String(value).trim();
                if (value === '' || (name === sortName && value === 'featured')) return;
                var key = name.replace(/\[\]$/, '');
                if (!(key in values)) {
                    values[key] = [];
                    names.push(key);
                }
                if (values[key].indexOf(value) === -1) values[key].push(value);
            });
            // Parameters the form doesn't hold (utm_*, an extension's) stay; the page number starts over.
            new URLSearchParams(window.location.search).forEach(function (value, name) {
                var key = name.replace(/\[.*$/, '');
                if (key === 'page' || key === 'attr' || order.indexOf(key) >= 0 || form.elements.namedItem(name) || form.elements.namedItem(key + '[]')) return;
                if (!(name in values)) {
                    values[name] = [];
                    names.push(name);
                }
                values[name].push(value);
            });
            var rank = function (key) { var i = order.indexOf(key); return i < 0 ? order.length : i; };
            names.sort(function (a, b) { return rank(a) - rank(b); });
            return names.map(function (key) {
                var name = encodeURIComponent(key);
                if (rank(key) === order.length) {
                    return values[key].map(function (value) { return name + '=' + encodeURIComponent(value); }).join('&');
                }
                var list = values[key].slice().sort(function (a, b) { return a < b ? -1 : a > b ? 1 : 0; });
                return name + '=' + list.map(encodeURIComponent).join(separator);
            }).join('&');
        }
        function filterUrl(form) {
            var url = new URL(form.action);
            url.search = filterParams(form);
            return url;
        }
        // A listing page's HTML and its address (after the server's redirect to the clean one, on the same page).
        function fetchListing(url, signal) {
            return fetch(url, { headers: { Accept: 'text/html' }, signal: signal }).then(function (response) {
                var landed = new URL(response.url || url.href);
                if (!response.ok || landed.origin !== url.origin || landed.pathname !== url.pathname) throw new Error('Listing unavailable');
                return response.text().then(function (html) { return { html: html, url: landed }; });
            });
        }

        // In the drawer the apply button reads "Show 12 products" (the listing's data-commerce-show-label);
        // elsewhere the CSS keeps "Apply".
        function showLabel(root) {
            return root.querySelector('[data-commerce-show-label]')?.getAttribute('data-commerce-show-label') || '';
        }
        function labelApply(label) {
            var show = filterForm()?.querySelector('[data-commerce-filters-show]');
            if (show && label) show.textContent = label;
        }

        function rememberFilters() {
            var form = filterForm();
            appliedFilters = form && filterParams(form);
            labelApply(showLabel(results));
        }
        rememberFilters();

        // In the drawer, each change fetches the listing it would show to count it; applying then
        // reuses that response.
        var prefetched = null;
        var countTimer = 0;
        var countRequest = null;
        function countProducts() {
            countTimer = 0;
            var form = filterForm();
            if (!form) return;
            countRequest?.abort();
            if (filterParams(form) === appliedFilters) {
                prefetched = null;
                labelApply(showLabel(results));
                return;
            }
            var request = new AbortController();
            countRequest = request;
            var url = filterUrl(form);
            var promise = fetchListing(url, AbortSignal.any([request.signal, AbortSignal.timeout(12000)]));
            prefetched = { href: url.href, promise: promise };
            promise.then(function (page) {
                if (request.signal.aborted) return;
                var label = showLabel(new DOMParser().parseFromString(page.html, 'text/html').querySelector('[data-commerce-listing-results]') || document.createElement('div'));
                labelApply(label);
                if (label && aside.classList.contains('is-open')) status.textContent = label;
            }).catch(function () {
                if (prefetched && prefetched.promise === promise) prefetched = null;
            });
        }

        aside.addEventListener('input', function (event) {
            var option = event.target;
            if (option.matches('input[type=checkbox]:checked') && option.closest('.commerce-filters__parent, .commerce-filters__branch')) {
                for (var branch = option.closest('.commerce-filters__branch'); branch; branch = branch.parentElement.closest('.commerce-filters__branch')) {
                    var parent = branch.parentElement.querySelector(':scope > label [data-commerce-filter-parent]');
                    if (parent) parent.checked = false;
                }
                if (option.hasAttribute('data-commerce-filter-parent')) {
                    var group = option.closest('.commerce-filters__parent').querySelector(':scope > .commerce-filters__branch');
                    group.open = true;
                    group.querySelectorAll('input[type=checkbox]:checked')
                        .forEach(function (child) { child.checked = false; });
                }
            }
        });
        aside.addEventListener('change', function (event) {
            var form = event.target.closest('[data-commerce-filters]');
            if (!form) return;
            if (instant(form)) return; // applied by the listing's change listener above
            window.clearTimeout(countTimer);
            countTimer = window.setTimeout(countProducts, 250);
        });

        function showLoading(loading) {
            results.setAttribute('aria-busy', String(loading));
            status.textContent = loading ? status.dataset.loading : '';
        }

        // After an update, focus goes back to the same control (the checkbox just ticked, the sort).
        function controlKey(element) {
            if (!element || !listing.contains(element)) return null;
            if (element.id) return '#' + CSS.escape(element.id);
            if (!element.name) return null;
            var key = '[name="' + CSS.escape(element.name) + '"]';
            return element.type === 'checkbox' || element.type === 'radio' ? key + '[value="' + CSS.escape(element.value) + '"]' : key;
        }

        async function navigate(url, source) {
            pending?.abort();
            window.clearTimeout(countTimer);
            if (url.href === renderedUrl) {
                showLoading(false);
                return;
            }

            var request = new AbortController();
            pending = request;
            // A next page on its way belongs to the old results: stop it.
            results.querySelectorAll('[data-commerce-pager]').forEach(function (pager) { pager.commercePager?.abort(); });
            showLoading(true);
            try {
                var reuse = prefetched && prefetched.href === url.href ? prefetched.promise : null;
                prefetched = null;
                var page = reuse ? await reuse.catch(function () { return null; }) : null;
                if (page === null) page = await fetchListing(url, AbortSignal.any([request.signal, AbortSignal.timeout(12000)]));
                url = page.url;
                var html = new DOMParser().parseFromString(page.html, 'text/html');
                if (request.signal.aborted) return;
                var nextListing = html.querySelector('[data-commerce-listing]');
                var nextAside = nextListing?.querySelector('[data-commerce-filter-panel]');
                var nextResults = nextListing?.querySelector('[data-commerce-listing-results]');
                var nextButton = nextResults?.querySelector('[data-commerce-filters-open]');
                if (!nextAside || !nextButton) throw new Error('Listing fragment unavailable');

                var focusInListing = listing.contains(document.activeElement);
                var sameControl = controlKey(document.activeElement);
                var drawerOpen = aside.classList.contains('is-open');
                var shown = shownSections();
                filters.close();
                button.replaceChildren(...nextButton.childNodes);
                nextButton.replaceWith(button);
                aside.replaceChildren(...nextAside.childNodes);
                results.replaceChildren(...nextResults.childNodes);
                restoreSections(shown);
                syncCount();
                rememberFilters();
                if (source === 'history') window.history.replaceState(null, '', url);
                else window.history.pushState(null, '', url);
                renderedUrl = url.href;
                if (source === 'page') listing.scrollIntoView({ block: 'start' });
                if (source !== 'history' || focusInListing) {
                    var focus = source === 'view' ? results.querySelector('.commerce-listing__views [aria-current]')
                        : drawerOpen ? button
                        : sameControl ? listing.querySelector(sameControl) : results;
                    (focus || results).focus({ preventScroll: true });
                }
                scheduleFit();
                showLoading(false);
                status.textContent = results.querySelector('.commerce-products__count, .commerce-products .commerce-empty__title')?.textContent.trim() || '';
                // For theme scripts that enhance the products (a custom filter UI, analytics…): the listing changed in place.
                listing.dispatchEvent(new CustomEvent('commerce:listing', { bubbles: true, detail: { url: url.href, source: source } }));
            } catch {
                if (request.signal.aborted) return;
                if (source === 'history') window.location.reload();
                else window.location.assign(url);
            }
        }

        listing.addEventListener('submit', function (event) {
            var form = event.target.closest('[data-commerce-filters]');
            if (!form) return;
            event.preventDefault();
            // Nothing changed: "Show N products" just closes the drawer.
            if (filterParams(form) === appliedFilters) {
                filters.close();
                return;
            }
            navigate(filterUrl(form), 'filter');
        });
        listing.addEventListener('click', function (event) {
            if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            var link = event.target.closest('.commerce-listing__views a, .commerce-pages a, .commerce-chips a, .commerce-filters__foot a, .commerce-products .commerce-empty a');
            if (!link || link.target || link.hasAttribute('download')) return;
            var url = new URL(link.href);
            if (url.origin !== window.location.origin || url.pathname !== window.location.pathname) return;
            event.preventDefault();
            navigate(url, link.closest('.commerce-listing__views') ? 'view' : link.closest('.commerce-pages') ? 'page' : 'filter');
        });
        window.addEventListener('popstate', function () { navigate(new URL(window.location.href), 'history'); });
        // Infinite scroll / Load more moved the address on (?page=N): that's the listing on screen now.
        listing.addEventListener('commerce:listing-page-loaded', function () { renderedUrl = window.location.href; });
    });

    // Listing pagination (docs/listing-pagination.md). The server renders a product grid's numbered page links
    // and, for infinite scroll and Load more, the pager (partials.listing-pager: [data-commerce-pager] with the
    // page data, a "Load more products" link to the next page, loading/error states and a live region). Here
    // the next page (its address + &fragment=products: only the products, Http\Middleware\ListingFragment) is
    // fetched and its cards appended to the grid; infinite scroll does it as the pager nears the screen
    // (600px ahead), for commerce.storefront.infinite_max_auto_pages pages, then waits for the button so the
    // footer stays reachable. The address follows (?page=N, replaceState, filters and sort kept), and the
    // loaded pages and scroll position are kept for this tab: Back or reload loads the earlier pages again and
    // returns to the same product. Off on part of a page: data-commerce-disable="listing-pagination" (the
    // numbered links stay). Events: commerce:listing-page-loaded {page, count, url, mode, direction, trigger},
    // commerce:cards-added {cards, page} (for theme scripts that enhance cards; delegated handlers need nothing).
    var pagerStoreKey = 'commerce-pager:';
    function pagerText(template, values) {
        return String(template || '').replace(/:([a-z]+)/g, function (match, key) { return key in values ? String(values[key]) : match; });
    }
    function pagerListKey(href) {
        var url = new URL(href, window.location.href);
        url.searchParams.delete('page');
        url.searchParams.delete('fragment');
        return pagerStoreKey + url.pathname + (url.searchParams.toString() ? '?' + url.searchParams.toString() : '');
    }
    function pagerCardKey(card) {
        var key = card.getAttribute && card.getAttribute('data-commerce-card-key');
        if (key) return key;
        var link = card.querySelector && card.querySelector('a[href]');
        if (!link) return null;
        try { return new URL(link.getAttribute('href'), window.location.href).pathname; } catch (e) { return null; }
    }
    function pagerNavigationType() {
        try { return window.performance?.getEntriesByType?.('navigation')?.[0]?.type || 'navigate'; } catch (e) { return 'navigate'; }
    }
    function setUpPager(pager) {
        if (pager.commercePager) return pager.commercePager;
        var products = pager.closest('.commerce-products') || pager.parentElement;
        var grid = products && (products.querySelector('[data-commerce-products-grid]') || products.querySelector('.commerce-grid'));
        if (!grid || typeof fetch !== 'function' || typeof DOMParser !== 'function') return null;
        if (patternOff('listing-pagination', pager)) {
            // Switched off here: back to the numbered links (the CSS shows them once the pager is hidden).
            pager.hidden = true;
            products.querySelector('[data-commerce-pager-previous]')?.setAttribute('hidden', '');
            return null;
        }
        var mode = pager.getAttribute('data-commerce-pager') === 'load_more' ? 'load_more' : 'infinite';
        var number = function (name, fallback) { var n = parseInt(pager.getAttribute(name), 10); return isNaN(n) ? fallback : n; };
        var page = number('data-page', 1);
        var state = {
            first: page,
            last: page,
            lastPage: number('data-last-page', page),
            perPage: Math.max(1, number('data-per-page', 12)),
            total: number('data-total', 0),
            maxAuto: Math.max(0, number('data-auto-pages', 3)),
            auto: 0,
            urls: {},
            next: pager.getAttribute('data-next-url') || '',
            previous: pager.getAttribute('data-previous-url') || '',
        };
        state.urls[page] = pager.getAttribute('data-url') || window.location.href;
        var more = pager.querySelector('[data-commerce-pager-more]');
        var loading = pager.querySelector('[data-commerce-pager-loading]');
        var error = pager.querySelector('[data-commerce-pager-error]');
        var retry = pager.querySelector('[data-commerce-pager-retry]');
        var status = pager.querySelector('[data-commerce-pager-status]');
        var progress = pager.querySelector('[data-commerce-pager-progress]');
        var previousBox = products.querySelector('[data-commerce-pager-previous]');
        var previousLink = previousBox?.querySelector('[data-commerce-pager-previous-link]');
        var results = pager.closest('[data-commerce-listing-results]') || products;
        var keys = new Set();
        Array.prototype.forEach.call(grid.children, function (card) { var key = pagerCardKey(card); if (key) keys.add(key); });
        var inflight = {};
        var failed = null;
        var stopped = false;
        var observer = null;

        function autoOn() {
            return mode === 'infinite' && !stopped && (state.maxAuto === 0 || state.auto < state.maxAuto);
        }
        function hasNext() { return state.last < state.lastPage && state.next !== ''; }
        function hasPrevious() { return state.first > 1 && state.previous !== ''; }
        function range() {
            var first = (state.first - 1) * state.perPage + 1;
            var last = Math.min(state.last * state.perPage, state.total || state.last * state.perPage);
            return { first: first, last: last, shown: Math.max(0, last - first + 1) };
        }
        function render() {
            var busy = Object.keys(inflight).length > 0;
            var r = range();
            if (progress) progress.textContent = pagerText(pager.getAttribute('data-label-progress'), { shown: r.shown });
            var showing = pager.getAttribute('data-label-showing');
            if (showing) {
                results.querySelectorAll('[data-commerce-products-count], .commerce-products__count').forEach(function (count) {
                    count.textContent = pagerText(showing, { range: r.first === r.last ? r.first : r.first + '–' + r.last });
                });
            }
            if (loading) loading.hidden = !busy;
            if (error) error.hidden = failed === null || busy;
            if (more) {
                more.hidden = !hasNext() || busy || failed !== null;
                if (hasNext()) more.setAttribute('href', state.next);
            }
            if (autoOn() && hasNext()) pager.setAttribute('data-commerce-pager-auto', '');
            else pager.removeAttribute('data-commerce-pager-auto');
            if (!hasNext()) pager.setAttribute('data-commerce-pager-done', '');
            if (previousBox) {
                previousBox.hidden = !hasPrevious();
                if (previousLink && hasPrevious()) previousLink.setAttribute('href', state.previous);
            }
            grid.setAttribute('aria-busy', String(busy));
            if (!hasNext() && observer) { observer.disconnect(); observer = null; }
        }
        function announce(direction, count) {
            if (!status) return;
            var prefix = direction === 'previous' ? 'data-label-loaded-previous-' : 'data-label-loaded-';
            var label = pagerText(pager.getAttribute(prefix + (count === 1 ? 'one' : 'many')), { count: count });
            status.textContent = (label + ' ' + (progress ? progress.textContent : '')).trim();
        }
        function store() {
            try {
                var anchor = null;
                var cards = grid.children;
                for (var i = 0; i < cards.length; i++) {
                    var rect = cards[i].getBoundingClientRect();
                    if (rect.bottom > 0) { anchor = { index: i, offset: Math.round(rect.top) }; break; }
                }
                window.sessionStorage.setItem(pagerListKey(state.urls[state.last]), JSON.stringify({ first: state.first, last: state.last, anchor: anchor }));
            } catch (e) { /* No storage: Back shows the deepest page with "Show previous products". */ }
        }
        function stored() {
            try { return JSON.parse(window.sessionStorage.getItem(pagerListKey(state.urls[state.last])) || 'null'); } catch (e) { return null; }
        }
        function fragmentUrl(href) {
            var url = new URL(href, window.location.href);
            url.searchParams.set('fragment', 'products');
            return url;
        }
        // One request per page: asking again for a page on its way returns the same promise; a loaded one is skipped.
        function fetchPage(target, href) {
            if (inflight[target]) return inflight[target].promise;
            var controller = new AbortController();
            var signal = typeof AbortSignal.any === 'function' && typeof AbortSignal.timeout === 'function'
                ? AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]) : controller.signal;
            var promise = fetch(fragmentUrl(href), { headers: { Accept: 'text/html', 'X-Requested-With': 'XMLHttpRequest' }, credentials: 'same-origin', signal: signal })
                .then(function (response) {
                    if (!response.ok) throw new Error('Listing page unavailable');
                    return response.text();
                })
                .then(function (html) {
                    var doc = new DOMParser().parseFromString(html, 'text/html');
                    var nextPager = doc.querySelector('[data-commerce-pager]');
                    var nextGrid = doc.querySelector('[data-commerce-products-grid]') || doc.querySelector('.commerce-grid');
                    if (!nextGrid) throw new Error('Listing page without products');
                    return {
                        page: target,
                        cards: Array.prototype.slice.call(nextGrid.children),
                        url: nextPager?.getAttribute('data-url') || href,
                        next: nextPager ? nextPager.getAttribute('data-next-url') || '' : '',
                        previous: nextPager ? nextPager.getAttribute('data-previous-url') || '' : '',
                        lastPage: nextPager ? parseInt(nextPager.getAttribute('data-last-page'), 10) : NaN,
                        total: nextPager ? parseInt(nextPager.getAttribute('data-total'), 10) : NaN,
                    };
                })
                .finally(function () { if (inflight[target]?.controller === controller) delete inflight[target]; });
            inflight[target] = { controller: controller, promise: promise };
            return promise;
        }
        function fresh(cards) {
            return cards.filter(function (card) {
                var key = pagerCardKey(card);
                if (key && keys.has(key)) return false;
                if (key) keys.add(key);
                return true;
            });
        }
        function adopt(result) {
            if (!isNaN(result.lastPage)) state.lastPage = result.lastPage;
            if (!isNaN(result.total)) state.total = result.total;
            state.urls[result.page] = result.url;
        }
        function finish(result, cards, direction, trigger) {
            cards.forEach(function (card) { card.classList?.add('commerce-card--appended'); });
            var detail = { page: result.page, count: cards.length, url: result.url, mode: mode, direction: direction, trigger: trigger };
            products.dispatchEvent(new CustomEvent('commerce:cards-added', { bubbles: true, detail: { cards: cards, page: result.page, direction: direction } }));
            products.dispatchEvent(new CustomEvent('commerce:listing-page-loaded', { bubbles: true, detail: detail }));
        }
        function load(direction, trigger) {
            if (stopped) return Promise.resolve(null);
            var target = direction === 'previous' ? state.first - 1 : state.last + 1;
            var href = direction === 'previous' ? state.previous : state.next;
            if (target < 1 || target > state.lastPage || !href) return Promise.resolve(null);
            if (inflight[target]) return inflight[target].promise.then(function () { return null; }, function () { return null; });
            failed = null;
            var request = fetchPage(target, href);
            render();
            return request.then(function (result) {
                if (stopped || !pager.isConnected) return null;
                // Another request already added this page (a double click): nothing twice.
                if (direction === 'next' ? target !== state.last + 1 : target !== state.first - 1) return null;
                adopt(result);
                var cards = fresh(result.cards);
                if (direction === 'previous') {
                    var anchor = grid.firstElementChild;
                    var before = anchor ? anchor.getBoundingClientRect().top : 0;
                    cards.slice().reverse().forEach(function (card) { grid.insertBefore(card, grid.firstElementChild); });
                    state.first = target;
                    state.previous = result.previous;
                    // Keep what the shopper looks at in place.
                    if (anchor && trigger !== 'restore') window.scrollBy(0, anchor.getBoundingClientRect().top - before);
                } else {
                    cards.forEach(function (card) { grid.append(card); });
                    state.last = target;
                    state.next = result.next;
                    if (trigger === 'auto') state.auto++;
                    if (state.urls[state.last] && window.history?.replaceState) {
                        window.history.replaceState(window.history.state, '', state.urls[state.last]);
                    }
                }
                render();
                if (trigger !== 'restore') {
                    announce(direction, cards.length);
                    if (trigger === 'button' && direction === 'next' && cards[0]) {
                        // The first new product's first reachable link (not a duplicate one taken out of the tab order).
                        var focusTarget = Array.prototype.find.call(cards[0].querySelectorAll('a[href], button'), function (el) {
                            return el.getAttribute('tabindex') !== '-1' && el.getAttribute('aria-hidden') !== 'true';
                        });
                        (focusTarget || cards[0]).focus?.({ preventScroll: true });
                    }
                }
                finish(result, cards, direction, trigger);
                store();
                // Still near the end (short pages, a retry, a button press while pages load by themselves): go on.
                window.requestAnimationFrame?.(check);
                return result;
            }, function (reason) {
                if (stopped || reason?.name === 'AbortError' && !pager.isConnected) return null;
                failed = direction;
                render();
                return null;
            });
        }
        // Infinite scroll: load while the pager is within 600px of the screen.
        function check() {
            if (!autoOn() || !hasNext() || failed !== null || Object.keys(inflight).length) return;
            var rect = pager.getBoundingClientRect();
            if (rect.top < window.innerHeight + 600) load('next', 'auto');
        }
        function abort() {
            stopped = true;
            Object.keys(inflight).forEach(function (key) { inflight[key].controller.abort(); });
            inflight = {};
            if (observer) { observer.disconnect(); observer = null; }
            render();
        }

        more?.addEventListener('click', function (event) {
            if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            load('next', 'button');
        });
        previousLink?.addEventListener('click', function (event) {
            if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            load('previous', 'button');
        });
        retry?.addEventListener('click', function () {
            var direction = failed || 'next';
            failed = null;
            load(direction, 'button');
        });
        window.addEventListener('pagehide', store);
        document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') store(); });

        if (mode === 'infinite' && typeof IntersectionObserver === 'function') {
            observer = new IntersectionObserver(function (entries) {
                if (entries.some(function (entry) { return entry.isIntersecting; })) check();
            }, { rootMargin: '0px 0px 600px 0px' });
            observer.observe(pager);
        } else if (mode === 'infinite') {
            state.maxAuto = -1; // No IntersectionObserver: the button.
        }

        // Back or reload to a deeper page: load the earlier pages again and return to the same product.
        var record = stored();
        var navigation = pagerNavigationType();
        if (record && (navigation === 'back_forward' || navigation === 'reload') && record.last === state.last && record.first < state.first) {
            if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
            (async function () {
                while (state.first > record.first) {
                    if (!await load('previous', 'restore')) break;
                }
                var anchor = record.anchor && grid.children[record.anchor.index];
                if (anchor) window.scrollTo(0, window.scrollY + anchor.getBoundingClientRect().top - record.anchor.offset);
                store();
            })();
        }

        render();
        check();
        var handle = { abort: abort, load: load, state: state };
        pager.commercePager = handle;
        return handle;
    }
    document.querySelectorAll('[data-commerce-pager]').forEach(setUpPager);
    // Live filters swap the listing in place: the new grid gets its own pager.
    document.addEventListener('commerce:listing', function (event) {
        event.target?.querySelectorAll?.('[data-commerce-pager]').forEach(setUpPager);
    });

    // The mobile bottom navigation (<x-commerce::bottom-nav>): one sticky bar at a time. While the
    // product page's buy bar shows, <html data-commerce-sticky="buy-bar"> hides the navigation; the page
    // keeps --commerce-sticky-space (the taller of the two) at the bottom, so nothing jumps.
    var bottomNav = document.querySelector('[data-commerce-bottom-nav]');
    // Off on this page (data-commerce-disable="bottom-nav"): CSS hides it; nothing is measured or swapped.
    if (bottomNav && patternOff('bottom-nav', bottomNav)) bottomNav = null;
    function bottomNavHeight() {
        return bottomNav ? Math.ceil(bottomNav.getBoundingClientRect().height) : 0;
    }
    function setStickyBar(name) {
        var root = document.documentElement;
        if ((root.dataset.commerceSticky || '') === name) return;
        if (name) root.dataset.commerceSticky = name; else delete root.dataset.commerceSticky;
        if (bottomNav) {
            var hide = name !== '';
            if (hide && bottomNav.contains(document.activeElement)) document.activeElement.blur();
            bottomNav.inert = hide;
        }
        document.dispatchEvent(new CustomEvent('commerce:sticky-bar', { detail: { bar: name || 'bottom-nav' } }));
    }
    // Whether a product's inline buy controls count as in view (so the buy bar stays down): nearly all of
    // them between the header (top) and whichever bar covers the bottom (bottom). With the bottom navigation
    // on screen, a form still below the screen counts too: before the shopper reaches it, the navigation stays.
    function controlsInView(rect, top, bottom, viewportHeight, navShown) {
        var limit = viewportHeight - bottom;
        if (navShown && rect.top >= limit) return true;
        if (rect.height <= 0) return false;
        var visible = Math.min(rect.bottom, limit) - Math.max(rect.top, top);
        return visible / rect.height >= 0.95;
    }
    if (bottomNav && typeof ResizeObserver === 'function') {
        // Measured, so a theme can change its height; hidden (display: none on wide screens) it takes no space.
        new ResizeObserver(function () {
            var visible = getComputedStyle(bottomNav).display !== 'none';
            document.documentElement.style.setProperty('--commerce-bottom-nav-space', (visible ? bottomNav.offsetHeight : 0) + 'px');
        }).observe(bottomNav);
    }

    // 0.6.21: the sold-out block (partials.sold-out). While the chosen variant is sold out (out of stock,
    // no backorders: its picker row's stock) the buying block carries commerce-buy--sold-out, which hides
    // the quantity, Add to cart and the "Out of stock" line, and the block shows in their place with the
    // back-in-stock form; another variant brings them back at once. The note names the variant
    // (data-template, ":variant is sold out."). A product without options keeps the server's state.
    document.querySelectorAll('[data-commerce-product]').forEach(function (root) {
        var block = root.querySelector('[data-commerce-sold-out]');
        if (!block) return;
        var note = block.querySelector('[data-commerce-sold-out-note]');
        root.addEventListener('commerce:variant', function (event) {
            var variant = event.detail || null;
            var out = Boolean(variant && variant.stock === 'out_of_stock');
            root.classList.toggle('commerce-buy--sold-out', out);
            if (block.hidden === out) block.hidden = !out;
            var template = note?.getAttribute('data-template');
            if (out && note && template) note.textContent = template.replace(':variant', variant.title || '');
            // A confirmation from an earlier variant doesn't belong to this one.
            var form = block.querySelector('[data-commerce-stock-alert]');
            var done = form?.querySelector('[data-commerce-stock-alert-done]');
            if (form && done && !done.hidden) {
                done.hidden = true;
                form.classList.remove('is-done');
            }
        });
    });

    // 0.6.21: "Email me when it's back" is sent in place (the JSON the endpoint answers with), so the
    // shopper stays where they were and [data-commerce-stock-alert-done] confirms it. Anything else
    // (a mistake in the address, the hourly limit) posts the form as before and the page says why.
    document.addEventListener('submit', function (event) {
        var form = event.target?.closest?.('[data-commerce-stock-alert]');
        var done = form?.querySelector('[data-commerce-stock-alert-done]');
        if (!form || !done || typeof fetch !== 'function') return;
        event.preventDefault();
        var button = form.querySelector('button[type=submit]');
        if (button) button.disabled = true;
        fetch(form.action, {
            method: 'POST',
            headers: { 'Accept': 'application/json', 'X-CSRF-TOKEN': csrf(), 'X-Requested-With': 'XMLHttpRequest' },
            body: new FormData(form),
            credentials: 'same-origin',
        })
            .then(function (response) {
                return response.json().then(function (json) { return { ok: response.ok, json: json }; });
            })
            .then(function (result) {
                if (!result.ok || typeof result.json?.message !== 'string') throw new Error('Not saved');
                if (button) button.disabled = false;
                done.textContent = result.json.message;
                done.hidden = false;
                form.classList.add('is-done');
            })
            .catch(function () {
                if (button) button.disabled = false;
                form.submit();
            });
    });

    // Use the original form to submit from the floating controls on product pages.
    document.querySelectorAll('.commerce-product [data-commerce-buy-controls]').forEach(function (controls) {
        if (typeof IntersectionObserver !== 'function' || typeof ResizeObserver !== 'function') return;
        // Switched off (buy-bar): no bar is built and the bottom navigation stays.
        if (patternOff('buy-bar', controls)) return;

        var form = controls.closest('[data-commerce-add]');
        var page = controls.closest('.commerce-product');
        var sourceButton = controls.querySelector('button[type=submit]');
        var sourceQuantity = controls.querySelector('input[name=quantity]');
        if (!form || !sourceButton || !sourceQuantity) return;

        var bar = document.createElement('div');
        bar.className = 'commerce-buy-bar';
        bar.inert = true;
        var buttons = controls.cloneNode(true);
        buttons.removeAttribute('data-commerce-buy-controls');
        buttons.className = 'commerce-buy-bar__controls';
        var button = buttons.querySelector('button[type=submit]');
        button.type = 'button';
        // The bar's button says it can't add with aria-disabled (kept in step in updateBar()); a copy of a source
        // button that was off when the page loaded (a sold-out variant) must not stay disabled for good.
        button.disabled = false;
        var quantity = buttons.querySelector('input[name=quantity]');
        quantity.removeAttribute('name');
        // The product summary (partials/buy-bar): thumbnail, title, chosen variant and price, shown on wider screens.
        var summaryTemplate = form.querySelector('template[data-commerce-buy-bar-summary]');
        var summary = summaryTemplate?.content.firstElementChild?.cloneNode(true);
        if (summary) {
            bar.appendChild(summary);
            bar.classList.add('commerce-buy-bar--summary');
        }
        bar.appendChild(buttons);
        // Extra content for the bar (the product.buy_bar slot: a cart link, the price…).
        var extra = form.querySelector('template[data-commerce-buy-bar-extra]');
        if (extra && extra.content.childElementCount) {
            var extras = document.createElement('div');
            extras.className = 'commerce-buy-bar__extra';
            extras.appendChild(extra.content.cloneNode(true));
            bar.appendChild(extras);
            bar.classList.add('commerce-buy-bar--extra');
        }
        page.after(bar);
        buyBars.set(form, bar);
        // 0.6.21: while the chosen variant is sold out (partials.sold-out shows) the bar offers "Notify me",
        // which leads to the back-in-stock form, or a greyed-out "Sold out" without one; never Add to cart.
        var buyRoot = controls.closest('[data-commerce-product]');
        var soldOutBlock = buyRoot?.querySelector('[data-commerce-sold-out]') || null;
        var addLabel = button.textContent;
        function soldOut() {
            return Boolean(soldOutBlock && buyRoot.classList.contains('commerce-buy--sold-out'));
        }
        function soldOutForm() {
            return soldOutBlock?.querySelector('[data-commerce-stock-alert]:not([hidden])') || null;
        }

        // A variable product's option groups; one with nothing chosen yet sends the shopper back to it.
        var picker = form.querySelector('[data-commerce-picker]');
        function missingOption() {
            return Array.from(picker?.querySelectorAll('fieldset') || []).find(function (group) {
                return group.querySelector('input[type=radio]') && !group.querySelector('input[type=radio]:checked');
            });
        }

        var images = {};
        try { images = JSON.parse(summaryTemplate?.dataset.commerceBuyBarImages || '{}'); } catch (error) { images = {}; }
        function updateSummary(variant) {
            if (!summary) return;
            var image = summary.querySelector('[data-commerce-buy-bar-image]');
            var src = (variant && images.variants?.[variant.id]) || images.default;
            if (image) {
                if (src && image.getAttribute('src') !== src) image.src = src;
                image.hidden = !src;
            }
            var chosen = summary.querySelector('[data-commerce-buy-bar-variant]');
            if (chosen && picker) {
                var labels = [];
                picker.querySelectorAll('fieldset').forEach(function (group) {
                    var checked = group.querySelector('input[type=radio]:checked');
                    if (group.querySelector('input[type=radio]')) labels.push(checked ? checked.dataset.label || '' : null);
                });
                chosen.textContent = labels.includes(null) ? summaryTemplate.dataset.chooseLabel : labels.join(' · ');
            }
            copyPrice();
        }
        // A copy of the price the picker keeps current, without its hooks (they stay unique to the form).
        // 0.6.37: again when the quantity reaches another bulk price (commerce:tier), so the bar shows that unit price.
        function copyPrice() {
            var price = summary?.querySelector('[data-commerce-buy-bar-price]');
            var source = form.closest('[data-commerce-product]')?.querySelector('[data-commerce-price]');
            if (price && source) {
                var copy = source.cloneNode(true);
                [copy].concat(Array.from(copy.querySelectorAll('*'))).forEach(function (el) {
                    Array.from(el.attributes).forEach(function (attribute) {
                        if (attribute.name.startsWith('data-commerce') || attribute.name === 'id') el.removeAttribute(attribute.name);
                    });
                });
                price.replaceChildren(copy);
            }
        }
        form.closest('[data-commerce-product]')?.addEventListener('commerce:tier', copyPrice);

        var inView = true;
        function updateBar() {
            // While an option is still to be chosen the bar stays, and its button leads back to the picker.
            var choosing = Boolean(missingOption());
            var out = !choosing && soldOut();
            var visible = !inView && (out || !sourceButton.disabled || choosing);
            if (!visible && bar.contains(document.activeElement)) {
                var target = document.activeElement === button && !sourceButton.disabled ? sourceButton : sourceQuantity;
                target.focus({ preventScroll: true });
            }
            bar.inert = !visible;
            bar.classList.toggle('is-visible', visible);
            setStickyBar(visible ? 'buy-bar' : '');
            bar.classList.toggle('commerce-buy-bar--sold-out', out);
            var notify = out && Boolean(soldOutForm());
            var label = out ? (notify ? soldOutBlock.dataset.notifyLabel : soldOutBlock.dataset.soldOutLabel) || addLabel : addLabel;
            if (button.textContent !== label) button.textContent = label;
            button.setAttribute('aria-disabled', out ? String(!notify) : choosing ? 'false' : sourceButton.getAttribute('aria-disabled') || 'false');
        }

        function syncQuantity() {
            quantity.min = sourceQuantity.min;
            quantity.max = sourceQuantity.max;
            quantity.step = sourceQuantity.step;
            quantity.value = sourceQuantity.value;
        }

        ['input', 'change'].forEach(function (event) {
            sourceQuantity.addEventListener(event, syncQuantity);
            quantity.addEventListener(event, function () {
                sourceQuantity.value = quantity.value;
                sourceQuantity.dispatchEvent(new Event(event, { bubbles: true }));
            });
        });
        function addFromBar() {
            var group = missingOption();
            if (!group && soldOut()) {
                var alertForm = soldOutForm();
                if (!alertForm) return;
                var still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
                soldOutBlock.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
                alertForm.querySelector('input[type=email], button[type=submit]')?.focus({ preventScroll: true });
                return;
            }
            if (group) {
                var reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
                group.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
                group.querySelector('input[type=radio]:not(:disabled)')?.focus({ preventScroll: true });
                return;
            }
            if (sourceButton.disabled || sourceButton.getAttribute('aria-disabled') === 'true') return;
            if (!quantity.reportValidity()) return;
            form.requestSubmit(sourceButton);
        }
        button.addEventListener('click', addFromBar);
        quantity.addEventListener('keydown', function (event) {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            addFromBar();
        });
        var wasSoldOut = soldOut();
        controls.closest('[data-commerce-product]')?.addEventListener('commerce:variant', function (event) {
            syncQuantity();
            updateSummary(event.detail);
            // The sold-out block and the controls swap places: where the shopper is counts again.
            if (soldOut() !== wasSoldOut) {
                wasSoldOut = soldOut();
                checkPosition();
            } else updateBar();
        });
        new MutationObserver(updateBar).observe(sourceButton, { attributeFilter: ['disabled', 'aria-disabled'] });
        syncQuantity();
        // The picker announced the first variant before this script ran: read it from the form.
        var variantInput = form.querySelector('[data-commerce-variant]');
        updateSummary(variantInput?.value ? { id: Number(variantInput.value) } : null);

        var header = document.querySelector('.commerce-header');
        var observer;
        var edges = { top: 0, bottom: 0 };
        // Decided from where the controls are now, not only from intersection changes: a jump (Home/End,
        // an anchor, tapping the status bar) can skip from one side of the form to the other without one.
        function checkPosition() {
            if (soldOut()) {
                inView = controlsInView(soldOutBlock.getBoundingClientRect(), edges.top, edges.bottom, window.innerHeight, bottomNavHeight() > 0);
                updateBar();
                return;
            }
            inView = controlsInView(controls.getBoundingClientRect(), edges.top, edges.bottom, window.innerHeight, bottomNavHeight() > 0);
            updateBar();
        }
        var barSpace = '';
        function observeControls() {
            var top = Math.ceil(header?.getBoundingClientRect().height || 0);
            var barHeight = Math.ceil(bar.getBoundingClientRect().height);
            // A custom property on <html> restyles the whole page: write it only when the height changed.
            if (barSpace !== barHeight + 'px') {
                barSpace = barHeight + 'px';
                document.documentElement.style.setProperty('--commerce-buy-bar-space', barSpace);
            }
            // The controls count as in view once clear of whichever bar covers the bottom.
            var bottom = Math.max(barHeight, bottomNavHeight());
            edges = { top: top, bottom: bottom };
            observer?.disconnect();
            observer = new IntersectionObserver(checkPosition, { rootMargin: '-' + top + 'px 0px -' + bottom + 'px', threshold: [0, 0.95] });
            observer.observe(controls);
            if (soldOutBlock) observer.observe(soldOutBlock);
        }
        var scrollFrame = 0;
        function checkSoon() {
            if (scrollFrame) return;
            scrollFrame = requestAnimationFrame(function () {
                scrollFrame = 0;
                checkPosition();
            });
        }
        window.addEventListener('scroll', checkSoon, { passive: true });
        window.addEventListener('resize', checkSoon);
        window.addEventListener('pageshow', checkSoon);
        if ('onscrollend' in window) window.addEventListener('scrollend', checkPosition);
        // The first report arrives on the way to the page's first paint (the bar starts hidden, the controls
        // count as in view): measure right after that paint instead, so it isn't held up by a restyle.
        var measured = false;
        var resizer = new ResizeObserver(function () {
            if (measured) { observeControls(); return; }
            measured = true;
            window.setTimeout(observeControls, 0);
        });
        resizer.observe(bar);
        if (header) resizer.observe(header);
        if (bottomNav) resizer.observe(bottomNav);
    });

    // The stock line and the quantity's max follow the chosen variant (its picker row: stock_message,
    // low_stock and max, worked out by the server as catalog.show_stock allows). The picker script does
    // this too; here it also covers a variant-picker template published before 0.6.1.
    document.querySelectorAll('[data-commerce-product]').forEach(function (root) {
        root.addEventListener('commerce:variant', function (event) {
            var variant = event.detail;
            if (!variant) return;
            var stock = root.querySelector('[data-commerce-stock]');
            // 0.6.21: the count a low line names ("Only 2 left"), for the quantity's limit line (bounds()).
            if (stock && variant.low_stock && variant.low_count != null) stock.setAttribute('data-low-count', String(variant.low_count));
            else stock?.removeAttribute('data-low-count');
            if (stock && typeof variant.stock_message === 'string' && stock.classList.contains('commerce-stock--' + variant.stock)) {
                stock.classList.toggle('commerce-stock--low', Boolean(variant.low_stock));
                if (stock.textContent !== variant.stock_message) stock.textContent = variant.stock_message;
            }
            var quantity = root.querySelector('input[name=quantity]');
            if (!quantity || !('max' in variant)) return;
            if (variant.max == null) quantity.removeAttribute('max');
            else if (quantity.max !== String(variant.max)) quantity.max = variant.max;
        });
    });

    // 0.6.5: what one add can take counts what the cart already holds of the chosen variant, as the
    // add endpoint does (the cart's total against the per-order maximum and the stock), so the page
    // never offers a quantity the server refuses. The quantities in the cart come from data-in-cart
    // on [data-commerce-quantity-limit] (rendered with the page: one kept in the full-page cache is
    // only ever rendered for a visitor without a cart) and then from every commerce:cart event (the
    // add response's cart, the drawer, the cart page), so the max follows each add without a reload.
    // A page restored from the back-forward cache asks data-cart-state (the cart endpoint) again.
    // commerce.js writes data-in-cart-count and data-remaining there; the stepper's bounds() words them.
    document.querySelectorAll('[data-commerce-product]').forEach(function (root) {
        var limit = root.querySelector('[data-commerce-quantity-limit]');
        var quantity = root.querySelector('input[name=quantity]');
        if (!limit || !quantity || !limit.hasAttribute('data-in-cart')) return;
        var chosen = null;
        function inCart() {
            try { return JSON.parse(limit.getAttribute('data-in-cart') || '{}') || {}; } catch (error) { return {}; }
        }
        function current() {
            if (chosen) return chosen;
            var id = root.querySelector('[data-commerce-variant]')?.value || limit.getAttribute('data-variant');
            if (!id) return null;
            try {
                var row = JSON.parse(root.querySelector('[data-commerce-picker]')?.dataset.commercePicker || 'null')?.variants
                    ?.find(function (v) { return String(v.id) === String(id); });
                if (row) return row;
            } catch (error) {}
            if (String(id) !== limit.getAttribute('data-variant')) return null;
            var max = limit.getAttribute('data-order-max');
            return { id: id, max: max === null || max === '' ? null : Number(max), min_qty: Number(limit.getAttribute('data-min')) || 1, qty_step: Number(quantity.step) || 1 };
        }
        function apply() {
            var variant = current();
            var button = root.querySelector('button.commerce-add__button:not(.commerce-bundle-sets__add)');
            if (!variant) {
                limit.removeAttribute('data-in-cart-count');
                limit.removeAttribute('data-remaining');
                return;
            }
            var have = Number(inCart()[variant.id]) || 0;
            var step = Number(variant.qty_step) || 1;
            var min = Math.max(1, Number(variant.min_qty) || 1);
            // Once some are in the cart the next add only has to keep the total on the step.
            var addMin = have > 0 ? Math.max(step, min - have) : min;
            var base = 'max' in variant ? variant.max : variant.max_qty;
            var remaining = base == null ? null : Math.max(0, Number(base) - have);
            limit.setAttribute('data-in-cart-count', String(have));
            if (remaining === null) limit.removeAttribute('data-remaining'); else limit.setAttribute('data-remaining', String(remaining));
            if (quantity.min !== String(addMin)) quantity.min = addMin;
            var max = remaining === null ? null : Math.max(remaining, addMin);
            if (max === null) quantity.removeAttribute('max'); else if (quantity.max !== String(max)) quantity.max = max;
            var value = parseFloat(quantity.value) || 0;
            var next = remaining === 0 ? addMin : Math.min(Math.max(value, addMin), max === null ? Infinity : max);
            if (next !== value) quantity.value = next;
            // Nothing more fits: Add to cart is off and the message under the quantity says why.
            if (button && remaining === 0) {
                button.disabled = true;
                button.setAttribute('data-commerce-cart-full', '');
            } else if (button?.hasAttribute('data-commerce-cart-full')) {
                button.removeAttribute('data-commerce-cart-full');
                button.disabled = variant.stock === 'out_of_stock';
            }
            if (typeof Event === 'function') quantity.dispatchEvent(new Event('input', { bubbles: true }));
        }
        root.addEventListener('commerce:variant', function (event) {
            chosen = event.detail || null;
            apply();
        });
        // The whole cart (a partial line list can't say what is missing): every line of a variant counts.
        document.addEventListener('commerce:cart', function (event) {
            var cart = event.detail;
            if (!cart || !Array.isArray(cart.lines) || (Number.isInteger(cart.line_count) && cart.lines.length < cart.line_count)) return;
            var held = {};
            cart.lines.forEach(function (line) {
                if (line.variant_id != null) held[line.variant_id] = (held[line.variant_id] || 0) + (Number(line.quantity) || 0);
            });
            limit.setAttribute('data-in-cart', JSON.stringify(held));
            apply();
        });
        var state = limit.getAttribute('data-cart-state');
        if (state && typeof window.addEventListener === 'function') {
            window.addEventListener('pageshow', function (event) {
                if (!event.persisted) return;
                fetch(state, { headers: { 'Accept': 'application/json' }, credentials: 'same-origin' })
                    .then(function (response) { return response.ok ? response.json() : null; })
                    .then(function (json) { if (json && Number.isInteger(json.cart?.count)) updateMiniCart(json.cart); })
                    .catch(function () {});
            });
        }
        apply();
    });

    // 0.6.37: bulk prices on the product page (partials.bulk-pricing, the bulk-pricing pattern). The table's
    // data-commerce-tiers holds the chosen variant's quantity ladder (steps: min_qty, max_qty, price, was, label)
    // and how checkout counts it (basis `product`: every variant of the product in the cart, its ids in
    // `variants`; else the variant). The count is the quantity plus what the cart already holds (data-in-cart on
    // [data-commerce-quantity-limit], kept current from commerce:cart), so the row marked, the unit price shown
    // in the price block (the regular price struck through) and the note ("Add 2 more to pay Rp1.755.000 each")
    // are what checkout will charge. Another variant (commerce:variant) brings its own ladder (its picker row's
    // `tiers`), its rows cloned from <template data-commerce-tier-row>; none hides the table. Sends commerce:tier
    // (detail: step, index, counted) after each change; the buy bar copies the price again then.
    document.querySelectorAll('[data-commerce-tiers]').forEach(function (block) {
        var root = block.closest('[data-commerce-product]');
        if (!root || patternOff('bulk-pricing', block)) return;
        var data;
        try { data = JSON.parse(block.getAttribute('data-commerce-tiers') || '{}') || {}; } catch (error) { return; }
        var steps = Array.isArray(data.steps) ? data.steps : [];
        var variantIds = Array.isArray(data.variants) ? data.variants.map(String) : [];
        var basis = data.basis || 'variant';
        var quantity = root.querySelector('[data-commerce-buy-controls] input[name=quantity]') || root.querySelector('input[name=quantity]');
        var variantInput = root.querySelector('[data-commerce-variant]');
        var limit = root.querySelector('[data-commerce-quantity-limit]');
        var rows = block.querySelector('[data-commerce-tier-rows]');
        var template = block.querySelector('template[data-commerce-tier-row]');
        var note = block.querySelector('[data-commerce-tier-next]');
        var amount = root.querySelector('[data-commerce-amount]');
        var compare = root.querySelector('[data-commerce-compare]');
        var own = null;
        var shown = -1;
        var settled = false; // 0.6.45: a quantity change (not the first render or a variant's) keeps the note's room
        // The price block as the variant itself shows it, to put back below the first bulk step.
        function remember() {
            own = amount ? { amount: amount.textContent, compare: compare ? compare.textContent : '', hidden: compare ? compare.hidden : true } : null;
            shown = 0;
        }
        function restore() {
            if (!own || shown === 0) return;
            amount.textContent = own.amount;
            if (compare) { compare.textContent = own.compare; compare.hidden = own.hidden; }
            shown = 0;
        }
        function held() {
            var inCart = {};
            try { inCart = JSON.parse(limit?.getAttribute('data-in-cart') || '{}') || {}; } catch (error) {}
            if (basis === 'product') {
                return variantIds.reduce(function (sum, id) { return sum + (Number(inCart[id]) || 0); }, 0);
            }
            return Number(inCart[variantInput ? String(variantInput.value) : '']) || 0;
        }
        function label(step) {
            if (step.max_qty == null) return (block.getAttribute('data-label-from') || ':min+').replace(':min', step.min_qty);
            if (step.max_qty === step.min_qty) {
                var forms = (block.getAttribute('data-label-one') || ':count').split('|');
                return (forms[step.min_qty === 1 ? 0 : forms.length - 1] || '').replace(':count', step.min_qty);
            }
            return (block.getAttribute('data-label-range') || ':min–:max').replace(':min', step.min_qty).replace(':max', step.max_qty);
        }
        function build() {
            if (!rows || !template?.content?.firstElementChild) return;
            rows.textContent = '';
            steps.forEach(function (step) {
                var row = template.content.firstElementChild.cloneNode(true);
                row.setAttribute('data-min', String(step.min_qty));
                if (step.max_qty != null) row.setAttribute('data-max', String(step.max_qty));
                row.querySelector('[data-commerce-tier-qty]').textContent = label(step);
                row.querySelector('[data-commerce-tier-price]').textContent = step.price || '';
                row.querySelector('[data-commerce-tier-saving]').textContent = step.label || '';
                rows.appendChild(row);
            });
        }
        function message(name, values) {
            var text = block.getAttribute(name) || '';
            Object.keys(values).forEach(function (key) { text = text.split(':' + key).join(values[key]); });
            return text;
        }
        function render() {
            block.hidden = steps.length === 0;
            var typed = Math.max(1, parseInt(quantity?.value, 10) || 1);
            var counted = typed + held();
            var index = -1;
            steps.forEach(function (step, i) { if (counted >= step.min_qty) index = i; });
            Array.prototype.forEach.call(rows ? rows.children : [], function (row, i) {
                row.classList.toggle('is-active', i === index);
                if (i === index) row.setAttribute('aria-current', 'true'); else row.removeAttribute('aria-current');
            });
            var step = index >= 0 ? steps[index] : null;
            if (index > 0 && amount && own) {
                // The bulk unit price, struck through from the regular one, as the cart line will show it.
                if (amount.textContent !== step.price) amount.textContent = step.price;
                if (compare) { compare.textContent = step.was || ''; compare.hidden = !step.was; }
                shown = index;
            } else restore();
            if (note) {
                var upcoming = steps[index + 1];
                var text = '';
                if (upcoming) {
                    text = message(basis === 'product' && variantIds.length > 1 ? 'data-message-next-any' : 'data-message-next',
                        { count: String(upcoming.min_qty - counted), price: upcoming.price, percent: String(upcoming.label || '').replace(/^-/, '') });
                } else if (index > 0 && block.hasAttribute('data-message-best')) {
                    // 0.6.46: at the last step the note says so ("You have the best price"), so the box keeps one
                    // line under the table at every quantity: no blank strip, and the stepper never moves.
                    text = message('data-message-best', { price: step.price || '', percent: String(step.label || '').replace(/^-/, '') });
                }
                note.classList.toggle('is-best', !upcoming && index > 0);
                note.classList.remove('is-reached');
                if (note.textContent !== text) note.textContent = text;
                note.hidden = text === '';
            }
            root.dispatchEvent(new CustomEvent('commerce:tier', { detail: { step: step, index: index, counted: counted }, bubbles: true }));
        }
        root.addEventListener('commerce:variant', function (event) {
            if (!event.detail) return;
            // The picker has just put the variant's own price in the price block.
            steps = Array.isArray(event.detail.tiers) ? event.detail.tiers : [];
            build();
            remember();
            settled = false;
            render();
        });
        function follow() { settled = true; render(); }
        if (quantity) {
            quantity.addEventListener('input', follow);
            quantity.addEventListener('change', follow);
        }
        // After the limit block (above) has written the cart's quantities into data-in-cart.
        document.addEventListener('commerce:cart', follow);
        remember();
        render();
    });

    // 0.6.44: the product page's live subtotal (partials.buy-subtotal): "Subtotal Rp1.950.000", "7 × Rp1.755.000 =
    // Rp12.285.000" and "You save Rp1.365.000", with the cart's tier math (commerceSubtotal()): the unit price is
    // the ladder step reached by the quantity plus what the cart already holds (as the bulk table counts it), or
    // the variant's current price; total = unit × quantity; the saving is against the variant's own price.
    // Follows typing and the stepper (input/change), the variant (commerce:variant: its row's price, base, tiers;
    // none or no price hides it without moving anything) and the cart (commerce:cart: data-in-cart); the result
    // is announced politely once the quantity settles.
    function commerceMoney(amount, f) {
        f = f || {};
        var decimals = Math.max(0, Math.min(4, Number(f.decimals) || 0));
        var factor = Math.pow(10, decimals);
        var minor = Math.abs(Math.round(amount));
        var whole = String(Math.floor(minor / factor)).replace(/\B(?=(\d{3})+(?!\d))/g, f.thousands == null ? '.' : f.thousands);
        if (decimals > 0) whole += (f.decimal == null ? ',' : f.decimal) + String(minor % factor).padStart(decimals, '0');
        var symbol = f.symbol == null ? 'Rp' : f.symbol;
        var gap = f.space ? '\u00a0' : '';
        return (amount < 0 ? '-' : '') + (f.position === 'right' ? whole + gap + symbol : symbol + gap + whole);
    }
    function commerceSubtotal(steps, price, base, quantity, counted) {
        var unit = Number(price);
        var tier = false;
        (steps || []).forEach(function (step, i) {
            if (counted >= step.min_qty && step.amount != null) { unit = Number(step.amount); tier = i > 0; }
        });
        var total = unit * quantity;
        return { unit: unit, total: total, saving: Math.max(0, Number(base != null ? base : price) * quantity - total), tier: tier };
    }
    // 0.6.77: a flash sale's per-customer limit (or cap) caps the units at the sale price, never the purchase: with
    // fewer left than the quantity (allowance: what the visitor's orders and bag leave), the first units are at the
    // sale price and the rest at the regular one (the variant's own price, or a bulk step the quantity reaches),
    // as the cart splits the line. A bulk price as low as the sale's wins the whole line (no split).
    // regularSteps: the variant's bulk steps without the sale (data flash.regular), [{ min_qty, amount }].
    function commerceFlashSplit(result, regularSteps, base, quantity, counted, allowance) {
        var regularUnit = Number(base);
        (regularSteps || []).forEach(function (step) {
            if (counted >= step.min_qty && step.amount != null && Number(step.amount) < regularUnit) regularUnit = Number(step.amount);
        });
        var out = { unit: result.unit, total: result.total, saving: result.saving, tier: result.tier, saleQuantity: quantity, regularQuantity: 0, regularUnit: result.unit, allowance: null };
        if (allowance == null || result.tier || base == null || !(result.unit < regularUnit)) return out;
        out.allowance = allowance;
        out.saleQuantity = Math.min(quantity, allowance);
        out.regularUnit = regularUnit;
        if (out.saleQuantity === 0) {
            out.unit = regularUnit;
            out.saleQuantity = quantity;
        }
        out.regularQuantity = quantity - out.saleQuantity;
        out.total = out.unit * out.saleQuantity + regularUnit * out.regularQuantity;
        out.saving = Math.max(0, Number(base) * quantity - out.total);
        return out;
    }
    document.querySelectorAll('[data-commerce-subtotal]').forEach(function (box) {
        var root = box.closest('[data-commerce-product]');
        if (!root) return;
        var data;
        try { data = JSON.parse(box.getAttribute('data-commerce-subtotal') || '{}') || {}; } catch (error) { return; }
        var steps = Array.isArray(data.steps) ? data.steps : [];
        var price = data.price;
        var base = data.base;
        var variantIds = Array.isArray(data.variants) ? data.variants.map(String) : [];
        var basis = data.basis || 'variant';
        var quantity = root.querySelector('[data-commerce-buy-controls] input[name=quantity]') || root.querySelector('input[name=quantity]');
        var variantInput = root.querySelector('[data-commerce-variant]');
        var limit = root.querySelector('[data-commerce-quantity-limit]');
        var value = box.querySelector('[data-commerce-subtotal-value]');
        var saving = box.querySelector('[data-commerce-subtotal-saving]');
        var flashNote = box.querySelector('[data-commerce-subtotal-flash]');
        var live = box.querySelector('[data-commerce-subtotal-live]');
        // 0.6.77: the flash sale allowance per sale item (before the bag) and the item covering each variant.
        var flash = data.flash && typeof data.flash === 'object' ? data.flash : null;
        var timer = null;
        var spoken = '';
        function bag() {
            try { return JSON.parse(limit?.getAttribute('data-in-cart') || '{}') || {}; } catch (error) { return {}; }
        }
        function held() {
            var inCart = bag();
            if (basis === 'product') return variantIds.reduce(function (sum, id) { return sum + (Number(inCart[id]) || 0); }, 0);
            return Number(inCart[variantInput ? String(variantInput.value) : '']) || 0;
        }
        // Sale units the visitor can still add of the chosen variant: its item's allowance less what the bag holds of
        // that item (any of the variants it covers); null when no limit or cap applies to it.
        function allowance() {
            if (!flash || !flash.item_of || !flash.items) return null;
            var itemId = flash.item_of[variantInput ? String(variantInput.value) : ''];
            if (itemId == null || flash.items[itemId] == null) return null;
            var inCart = bag();
            var inBag = Object.keys(flash.item_of).reduce(function (sum, id) {
                return sum + (String(flash.item_of[id]) === String(itemId) ? Number(inCart[id]) || 0 : 0);
            }, 0);
            return Math.max(0, Number(flash.items[itemId]) - inBag);
        }
        function text(name, values) {
            var out = box.getAttribute(name) || '';
            Object.keys(values).forEach(function (key) { out = out.split(':' + key).join(values[key]); });
            return out;
        }
        function render(announce) {
            var unavailable = price == null || price === '';
            box.classList.toggle('is-unavailable', unavailable);
            if (unavailable) return;
            var qty = Math.max(1, parseInt(quantity?.value, 10) || 1);
            var regularSteps = flash?.regular?.[variantInput ? String(variantInput.value) : ''] || [];
            var result = commerceFlashSplit(commerceSubtotal(steps, price, base, qty, qty + held()), regularSteps, base, qty, qty + held(), allowance());
            var total = commerceMoney(result.total, data.money);
            var shown = result.regularQuantity > 0
                ? text('data-message-split', { sale_count: String(result.saleQuantity), sale_price: commerceMoney(result.unit, data.money),
                    regular_count: String(result.regularQuantity), regular_price: commerceMoney(result.regularUnit, data.money), total: total })
                : qty > 1 ? text('data-message-many', { count: String(qty), price: commerceMoney(result.unit, data.money), total: total }) : total;
            var saved = result.saving > 0 ? text('data-message-saving', { amount: commerceMoney(result.saving, data.money) }) : '';
            var note = result.allowance === 0 ? text('data-message-flash-used', {})
                : result.regularQuantity > 0 ? text('data-message-flash-split', { sale: String(result.saleQuantity), regular: String(result.regularQuantity) }) : '';
            if (value && value.textContent !== shown) value.textContent = shown;
            if (saving && saving.textContent !== saved) saving.textContent = saved;
            if (flashNote && flashNote.textContent !== note) flashNote.textContent = note;
            saved = [note, saved].filter(Boolean).join(' ');
            if (!announce || !live) return;
            clearTimeout(timer);
            timer = setTimeout(function () {
                var sentence = [(box.querySelector('.commerce-subtotal__label')?.textContent || '').trim(), shown, saved].filter(Boolean).join(' ');
                if (sentence !== spoken) { spoken = sentence; live.textContent = sentence; }
            }, 700);
        }
        root.addEventListener('commerce:variant', function (event) {
            var row = event.detail;
            price = row && row.price != null ? row.price : null;
            base = row ? row.base : null;
            steps = row && Array.isArray(row.tiers) ? row.tiers : [];
            // The picker may change the quantity's min/max/value for the variant first.
            render(!(row && row.initial));
        });
        if (quantity) {
            quantity.addEventListener('input', function () { render(true); });
            quantity.addEventListener('change', function () { render(true); });
        }
        document.addEventListener('commerce:cart', function () { render(false); });
        render(false);
    });

    // 0.6.46: a bundle's component choices (partials.bundle-items, the bundle-picker pattern). The page
    // holds every combination's price, saving, stock and each component's worth (data-commerce-bundle,
    // keyed by the chosen variant ids in item order); picking a finish updates the price, the deal line
    // ([data-commerce-bundle-deal]), the component's photo and worth, and the quantity's max, and a
    // combination that is sold out turns Add to cart off with [data-commerce-bundle-unavailable].
    // It tells the rest of the page as a commerce:variant (the bundle's variant, with the combination's
    // stock and max) and a commerce:bundle event ({ key, combination }). Without it the choices post as
    // bundle[position] and the bag prices them.
    document.querySelectorAll('[data-commerce-bundle]').forEach(function (offer) {
        if (patternOff('bundle-picker', offer)) return;
        var combos = null;
        try { combos = JSON.parse(offer.getAttribute('data-commerce-bundle') || 'null')?.combinations || null; } catch (error) { combos = null; }
        var selects = Array.from(offer.querySelectorAll('select[data-commerce-bundle-choice]'));
        if (!combos || selects.length === 0) return;
        var root = offer.closest('[data-commerce-product]') || document;
        function text(el, value) {
            if (el && typeof value === 'string' && el.textContent !== value) el.textContent = value;
        }
        function update() {
            var key = selects.map(function (select) { return select.value; }).join('-');
            var combo = combos[key];
            if (!combo) return;
            text(root.querySelector('[data-commerce-price] [data-commerce-amount]'), combo.price_formatted);
            var deal = root.querySelector('[data-commerce-bundle-deal]');
            if (deal) {
                deal.hidden = !(combo.savings > 0);
                text(deal.querySelector('[data-commerce-bundle-savings]'), combo.savings_formatted);
                text(deal.querySelector('[data-commerce-bundle-percent]'), String(combo.percent));
                text(deal.querySelector('[data-commerce-bundle-worth]'), combo.worth_formatted);
            }
            var titles = [];
            offer.querySelectorAll('[data-commerce-bundle-item]').forEach(function (item, i) {
                text(item.querySelector('[data-commerce-bundle-item-worth]'), Array.isArray(combo.items) ? combo.items[i] : null);
                var select = item.querySelector('select[data-commerce-bundle-choice]');
                var option = select ? select.options[select.selectedIndex] : null;
                if (!option) return;
                titles.push(option.textContent.trim());
                text(item.querySelector('[data-commerce-bundle-item-unit]'), option.getAttribute('data-unit'));
                var image = item.querySelector('[data-commerce-bundle-image]');
                var src = option.getAttribute('data-image');
                if (image && src && image.getAttribute('src') !== src) image.setAttribute('src', src);
            });
            var out = combo.available === 0;
            var note = offer.querySelector('[data-commerce-bundle-unavailable]');
            if (note && note.hidden !== !out) note.hidden = !out;
            var button = root.querySelector('button.commerce-add__button:not(.commerce-bundle-sets__add)');
            if (button && !button.hasAttribute('data-commerce-cart-full')) button.disabled = out;
            var quantity = root.querySelector('input[name=quantity]');
            var limit = root.querySelector('[data-commerce-quantity-limit]');
            var detail = {
                id: Number(root.querySelector('[data-commerce-variant]')?.value) || null,
                title: titles.join(' · '),
                stock: out ? 'out_of_stock' : 'in_stock',
                // Sold out: Add to cart is off above, not a quantity limit (whose line would say "all in your bag").
                max: out ? null : combo.max,
                min_qty: Number(limit?.getAttribute('data-min')) || 1,
                qty_step: Number(quantity?.step) || 1,
                price_formatted: combo.price_formatted,
                // The live subtotal (partials.buy-subtotal) follows the set's price; a set has no bulk ladder.
                price: typeof combo.price === 'number' ? combo.price : null,
                base: typeof combo.price === 'number' ? combo.price : null,
                tiers: [],
            };
            root.dispatchEvent(new CustomEvent('commerce:variant', { detail: detail }));
            offer.dispatchEvent(new CustomEvent('commerce:bundle', { bubbles: true, detail: { key: key, combination: combo } }));
        }
        selects.forEach(function (select) { select.addEventListener('change', update); });
        // A page restored with other choices (back button, form restore) shows their prices; so does one opened with
        // choices in its link (0.6.75: a piece page's "change finishes"), whose subtotal the server prices at the default.
        var linked = /[?&]bundle(%5B|\[)/.test(globalThis.location?.search || '');
        if (linked || selects.some(function (select) { return select.value !== (select.querySelector('option[selected]')?.value ?? select.value); })) update();
    });

    // Quantity steppers: − and + buttons around a number input; in the cart a change saves the line.
    // The buttons come from partials/quantity-stepper (hidden until here); older templates get them built here.
    // setUpStepper() also runs on cart lines swapped in place (cartLines below).
    document.querySelectorAll('[data-commerce-stepper]').forEach(setUpStepper);
    function setUpStepper(stepper) {
        var input = stepper.querySelector('input[type=number]');
        if (!input || stepper.dataset.commerceStepperReady) return;
        stepper.dataset.commerceStepperReady = 'true';
        var label = input.getAttribute('aria-label') || '';
        var stepOff = patternOff('quantity-stepper', stepper);
        [['-', -1], ['+', 1]].forEach(function (pair) {
            var b = stepper.querySelector('[data-commerce-step="' + pair[1] + '"]');
            if (stepOff) return;
            if (!b) {
                b = document.createElement('button');
                b.type = 'button';
                b.className = 'commerce-stepper__button';
                b.textContent = pair[0] === '-' ? '−' : '+';
                b.setAttribute('aria-label', (pair[1] < 0 ? '− ' : '+ ') + label);
                if (pair[1] < 0) stepper.insertBefore(b, input); else stepper.appendChild(b);
            }
            b.hidden = false;
            b.addEventListener('click', function () {
                var step = parseFloat(input.step) || 1;
                var min = input.min === '' ? -Infinity : parseFloat(input.min);
                var max = input.max === '' ? Infinity : parseFloat(input.max);
                var next = Math.min(max, Math.max(min, (parseFloat(input.value) || 0) + pair[1] * step));
                if (String(next) === input.value) return;
                input.value = next;
                input.dispatchEvent(new Event('change', { bubbles: true }));
            });
        });
        // − and + are disabled at the input's min and max (a cart line's max is what it can hold).
        function bounds() {
            var value = parseFloat(input.value) || 0;
            var buttons = stepper.querySelectorAll('.commerce-stepper__button');
            if (buttons.length < 2) return; // the stepper switched off (commerce.storefront.quantity_stepper)
            buttons[0].disabled = input.min !== '' && value <= parseFloat(input.min);
            buttons[buttons.length - 1].disabled = input.max !== '' && value >= parseFloat(input.max);
            // Product page: say why + stopped ("Only 6 available") while the quantity is at its max.
            var controls = stepper.closest('[data-commerce-buy-controls]');
            var limit = controls && controls.parentElement ? controls.parentElement.querySelector('[data-commerce-quantity-limit]') : null;
            if (limit) {
                var max = input.max === '' ? NaN : parseFloat(input.max);
                var atMax = !isNaN(max) && value >= max && !(input.min !== '' && max <= parseFloat(input.min));
                var text = atMax ? String(limit.getAttribute('data-message') || '').replace(':count', String(max)) : '';
                // 0.6.21: the stock line already says "Only 2 left" and + stops at that count: one message,
                // not a second "Only 2 available". The stock line is marked (commerce-stock--at-max) instead.
                var stock = stepper.closest('[data-commerce-product]')?.querySelector('[data-commerce-stock]');
                var lowCount = stock && !stock.hidden && stock.classList?.contains('commerce-stock--low') ? parseFloat(stock.getAttribute('data-low-count')) : NaN;
                var repeats = atMax && lowCount === max;
                if (repeats) {
                    atMax = false;
                    text = '';
                }
                // 0.6.5: with some of the variant in the cart (data-in-cart-count, data-remaining: the
                // cart-aware block above) it always says how many: "You have 2 in your bag · 4 more
                // available", or "You already have all 6 in your bag" when nothing more fits.
                var have = parseFloat(limit.getAttribute('data-in-cart-count')) || 0;
                var remaining = limit.getAttribute('data-remaining');
                if (have > 0 && remaining !== null && remaining !== '') {
                    atMax = true;
                    text = parseFloat(remaining) > 0
                        ? String(limit.getAttribute('data-message-in-cart') || '').replace(':in_cart', String(have)).replace(':count', remaining)
                        : String(limit.getAttribute('data-message-all-in-cart') || '').replace(':count', String(have));
                }
                if (limit.textContent !== text) limit.textContent = text;
                if (limit.hidden === atMax) limit.hidden = !atMax;
                stock?.classList?.toggle('commerce-stock--at-max', repeats && !atMax);
            }
        }
        bounds();
        input.addEventListener('input', bounds);
        input.addEventListener('change', bounds);
        // The picker changes min and max for the chosen variant (max: what one add can take): keep the
        // value inside them and − and + current. The buttons never move focus into the input (on a
        // phone that opens the keyboard); tapping the field still lets the shopper type a number.
        if (typeof MutationObserver === 'function') {
            new MutationObserver(function () {
                var max = input.max === '' ? Infinity : parseFloat(input.max);
                if ((parseFloat(input.value) || 0) > max) {
                    input.value = Math.max(max, input.min === '' ? -Infinity : parseFloat(input.min));
                    input.dispatchEvent(new Event('input', { bubbles: true }));
                }
                bounds();
            }).observe(input, { attributes: true, attributeFilter: ['min', 'max', 'step'] });
        }
        if (stepper.hasAttribute('data-commerce-autosubmit')) {
            var timer = null;
            input.addEventListener('change', function () {
                clearTimeout(timer);
                timer = setTimeout(function () { if (input.form) input.form.requestSubmit ? input.form.requestSubmit() : input.form.submit(); }, 500);
            });
        }
    }

    // Back on the cart after changing a line (#cart-line-12): the message under it (its quantity's
    // aria-describedby) is read out. With a mouse or keyboard the quantity takes focus and is read with
    // it; on a touch screen focusing the number input would open the keyboard after every − or +, so
    // the message itself takes focus (partials.cart-line-messages gives it tabindex="-1").
    (function () {
        var match = /^#cart-line-(\d+)$/.exec(window.location?.hash || '');
        var line = match && document.querySelector('[data-commerce-cart-line="' + match[1] + '"]');
        var input = line && line.querySelector('input[name=quantity]');
        if (!input || !input.hasAttribute('aria-describedby')) return;
        var message = coarsePointer() ? line.querySelector('#' + input.getAttribute('aria-describedby').split(' ')[0]) : null;
        if (message && !message.hasAttribute('tabindex')) message.setAttribute('tabindex', '-1');
        var target = message || input;
        // After the browser's own jump to the fragment, which would take focus back to the page.
        function focusLine() { window.requestAnimationFrame(function () { target.focus({ preventScroll: true }); }); }
        if (document.readyState === 'complete') focusLine(); else window.addEventListener('load', focusLine, { once: true });
    })();

    // Product photos stay in order. Variant selection moves to the matching slide.
    document.querySelectorAll('[data-commerce-gallery]').forEach(function (gallery) {
        var main = gallery.querySelector('.commerce-gallery__main');
        if (!main) return;
        var slides = Array.from(main.querySelectorAll('[data-commerce-gallery-image]'));
        if (!slides.length) return;
        var thumbs = Array.from(gallery.querySelectorAll('[data-commerce-thumb]'));
        var photoMap = JSON.parse(gallery.dataset.commerceGallery || '{}');
        gallery.style.setProperty('--commerce-gallery-count', String(slides.length));
        // 0.6.81: the product video is one of the slides (data-commerce-video, partials.product-gallery-video).
        var video = slides.find(function (slide) { return slide.hasAttribute('data-commerce-video'); }) || null;
        var videoAt = video ? slides.indexOf(video) : -1;
        // The lightbox (gallery-lightbox) is optional: without it a photo links to its full size.
        var lightbox = patternOff('gallery-lightbox', gallery) ? null : gallery.querySelector('[data-commerce-gallery-lightbox]');
        // Since 0.6.3 the lightbox is a native scroll-snap track with one slide per photo, so a swipe is the
        // browser's own scroll (momentum, no image swap). A published partial from before 0.6.3 has a single
        // [data-commerce-gallery-zoom] image instead: its src is swapped by the arrows and keys (no swipe).
        var track = lightbox?.querySelector('[data-commerce-gallery-track]') || null;
        var views = track ? Array.from(track.querySelectorAll('[data-commerce-gallery-lightbox-slide]')) : [];
        // The server renders the photos' lightbox slides only; the video's (a copy of its poster) is added here.
        var players = [];
        var videoCopy = null;
        if (video && track && views.length === slides.length - 1) {
            var videoView = document.createElement('div');
            videoView.className = 'commerce-gallery__lightbox-slide commerce-gallery__lightbox-video';
            videoView.setAttribute('data-commerce-gallery-lightbox-slide', '');
            var copy = videoCopy = video.cloneNode(true);
            copy.removeAttribute('id');
            copy.removeAttribute('data-commerce-gallery-image');
            copy.addEventListener('click', function (event) {
                if (copy.dataset.commerceVideo === 'external') return; // opens the link
                event.preventDefault();
                play(copy);
            });
            videoView.appendChild(copy);
            track.insertBefore(videoView, views[videoAt] || null);
            views.splice(videoAt, 0, videoView);
        }
        if (views.length !== slides.length) { track = null; views = []; }
        var zoom = track ? null : lightbox?.querySelector('[data-commerce-gallery-zoom]');
        var product = gallery.closest('.commerce-product');
        // The "2 / 5" counters (on the stage and in the lightbox) all show the selected photo's number.
        var counters = Array.from(gallery.querySelectorAll('[data-commerce-gallery-current]'));
        var active = 0;
        var announced = -1;
        // The photo a smooth scroll of the track is heading for: the photos it passes don't flash in the counter.
        var pending = -1;

        // initial: the first call, while the page loads. It reads no layout (the thumbnail rail is followed
        // in the next frame, and only when the gallery starts past the first photo), so the script doesn't
        // force a style and layout pass of the whole page before its first paint.
        function mark(index, initial) {
            if (index !== videoAt && players.length) pause();
            // On the video's slide the gallery carries commerce-gallery--video (the counter steps aside while it plays).
            if (videoAt !== -1) gallery.classList.toggle('commerce-gallery--video', index === videoAt);
            active = index;
            counters.forEach(function (current) { if (current.textContent !== String(index + 1)) current.textContent = String(index + 1); });
            if (gallery.style.getPropertyValue('--commerce-gallery-index') !== String(index)) gallery.style.setProperty('--commerce-gallery-index', String(index));
            if (index !== announced) {
                announced = index;
                gallery.dispatchEvent(new CustomEvent('commerce:gallery', { bubbles: true, detail: { index: index, count: slides.length, video: index === videoAt } }));
                if (index === videoAt) sharpen();
            }
            thumbs.forEach(function (thumb, i) {
                if (i === index) thumb.setAttribute('aria-current', 'true');
                else thumb.removeAttribute('aria-current');
            });
            slides.forEach(function (slide, i) {
                if (slide.matches('a') && slide.tabIndex !== (i === index ? 0 : -1)) slide.tabIndex = i === index ? 0 : -1;
            });
            if (initial) {
                if (index > 0) window.requestAnimationFrame(function () { if (active === index) followRail(index); });
                return;
            }
            followRail(index);
        }

        // The video plays where its poster is (on the stage, or in the lightbox's copy), only after a tap:
        // YouTube's player (youtube-nocookie.com) loads then, starting at once; a store's own file streams
        // from the first frame (preload none until then). Its slide stops being a link, so the player's own
        // controls (sound, full screen) work.
        function play(slide) {
            if (slide.querySelector('[data-commerce-video-player]')) return;
            var type = video.dataset.commerceVideo;
            var player;
            if (type === 'youtube') {
                player = document.createElement('iframe');
                player.src = video.dataset.src + '?autoplay=1&playsinline=1&rel=0&enablejsapi=1';
                player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
                player.setAttribute('allowfullscreen', '');
                player.referrerPolicy = 'strict-origin-when-cross-origin';
                player.title = video.dataset.commerceVideoTitle || video.getAttribute('aria-label') || '';
            } else {
                player = document.createElement('video');
                player.src = video.getAttribute('href');
                player.controls = true;
                player.playsInline = true;
                player.preload = 'none';
                var poster = slide.querySelector('img');
                if (poster) player.poster = poster.currentSrc || poster.src;
                player.setAttribute('aria-label', video.dataset.commerceVideoTitle || video.getAttribute('aria-label') || '');
            }
            player.className = 'commerce-gallery__player';
            player.setAttribute('data-commerce-video-player', '');
            slide.removeAttribute('href');
            slide.removeAttribute('aria-label');
            slide.classList.add('is-playing');
            slide.appendChild(player);
            players.push(player);
            if (player.play) player.play()?.catch?.(function () {});
            player.focus?.({ preventScroll: true });
        }

        // Every playing copy of the video stops when the shopper moves to another photo, opens or closes the lightbox.
        function pause() {
            players.forEach(function (player) {
                if (typeof player.pause === 'function') player.pause();
                else player.contentWindow?.postMessage('{"event":"command","func":"pauseVideo","args":""}', '*');
            });
        }

        // YouTube's default poster is its always-there 480px thumbnail; on the way to the video the 1280px one
        // replaces it when the video has one (YouTube answers a missing one with a 120px placeholder).
        var sharpened = false;
        function sharpen() {
            if (sharpened || !video) return;
            sharpened = true;
            var poster = video.querySelector('img');
            var hq = /^(https:\/\/i\.ytimg\.com\/vi\/[\w-]+\/)hqdefault\.jpg$/.exec(poster?.getAttribute('src') || '');
            if (!hq || typeof Image !== 'function') return;
            var hd = new Image();
            hd.onload = function () {
                if (hd.naturalWidth <= 120) return;
                [video, videoCopy].forEach(function (slide) {
                    var image = slide?.querySelector('img');
                    if (image && image.getAttribute('src') === hq[0]) image.src = hd.src;
                });
            };
            hd.src = hq[1] + 'maxresdefault.jpg';
        }

        if (video) {
            video.addEventListener('click', function (event) {
                if (video.dataset.commerceVideo === 'external' || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                play(video);
            });
            // A hint to connect to YouTube while the finger is still down (no request is made before it).
            video.addEventListener('pointerdown', function () {
                if (video.dataset.commerceVideo !== 'youtube' || video.dataset.connected) return;
                video.dataset.connected = '1';
                var hint = document.createElement('link');
                hint.rel = 'preconnect';
                hint.href = 'https://www.youtube-nocookie.com';
                document.head?.appendChild(hint);
            }, { passive: true });
        }

        // Scrolls the thumbnail rail (when there is one) so the selected photo's thumbnail is in view.
        function followRail(index) {
            var selected = thumbs[index];
            var rail = selected?.closest('.commerce-gallery__thumbs');
            if (!rail) return;
            var thumbBox = selected.getBoundingClientRect();
            var railBox = rail.getBoundingClientRect();
            if (thumbBox.left < railBox.left || thumbBox.right > railBox.right) {
                rail.scrollBy({ left: thumbBox.left - railBox.left });
            }
        }

        // The lightbox slide in view: the counters follow, it and its neighbours load now (the rest stay
        // lazy), and its image carries [data-commerce-gallery-zoom] (the hook before 0.6.3).
        function view(index) {
            mark(index);
            [index - 1, index, index + 1].forEach(function (i) {
                var image = views[(i + views.length) % views.length]?.querySelector('img');
                if (image && image.loading !== 'eager') image.loading = 'eager';
            });
            views.forEach(function (slide, i) {
                var image = slide.querySelector('img');
                if (!image) return;
                if (i === index) image.setAttribute('data-commerce-gallery-zoom', '');
                else image.removeAttribute('data-commerce-gallery-zoom');
            });
        }

        function scrollTrack(index, behavior) {
            var left = index * track.clientWidth;
            pending = Math.abs(track.scrollLeft - left) > 1 ? index : -1;
            track.scrollTo({ left: left, behavior: behavior });
            view(index);
        }

        function show(index) {
            index = (index + slides.length) % slides.length;
            if (lightbox?.open && track) {
                scrollTrack(index, window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth');
                return;
            }
            main.scrollTo({ left: index * main.clientWidth, behavior: 'instant' });
            mark(index);
            if (lightbox?.open && zoom && index !== videoAt) {
                zoom.src = slides[index].href;
                zoom.alt = slides[index].querySelector('img').alt;
            }
        }

        thumbs.forEach(function (thumb, index) {
            thumb.addEventListener('click', function (event) {
                event.preventDefault();
                show(index);
            });
        });
        main.addEventListener('scroll', function () {
            if (main.clientWidth && !lightbox?.open) mark(Math.round(main.scrollLeft / main.clientWidth));
        }, { passive: true });
        gallery.querySelectorAll('[data-commerce-gallery-step]').forEach(function (button) {
            button.hidden = false;
            button.addEventListener('click', function () { show(active + Number(button.dataset.commerceGalleryStep)); });
        });
        gallery.addEventListener('keydown', function (event) {
            if (!event.target.closest('.commerce-gallery__stage, .commerce-gallery__thumbs, .commerce-gallery__lightbox')) return;
            // The arrow keys seek a playing video.
            if (event.target.hasAttribute?.('data-commerce-video-player')) return;
            if (slides.length < 2 || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
            event.preventDefault();
            show(active + (event.key === 'ArrowLeft' ? -1 : 1));
            if (!lightbox?.open && main.contains(event.target)) slides[active].focus({ preventScroll: true });
        });
        if (lightbox && (track || zoom) && typeof lightbox.showModal === 'function') {
            lightbox.querySelector('[data-commerce-gallery-close]')?.addEventListener('click', function () { lightbox.close(); });
            lightbox.addEventListener('click', function (event) {
                // The backdrop, or the empty space around a photo, closes the lightbox. (A swipe on the track
                // is a scroll, which sends no click.)
                if (event.target === lightbox || (track && (event.target === track || views.indexOf(event.target) !== -1))) lightbox.close();
            });
            if (track) {
                // Like the stage: the counters follow the track as it scrolls, settled again on scrollend.
                var sync = function () {
                    if (!lightbox.open || !track.clientWidth) return;
                    var index = Math.min(Math.max(Math.round(track.scrollLeft / track.clientWidth), 0), slides.length - 1);
                    if (pending !== -1 && index !== pending) return;
                    pending = -1;
                    if (index !== active) view(index);
                };
                track.addEventListener('scroll', sync, { passive: true });
                track.addEventListener('scrollend', function () { pending = -1; sync(); });
                // A finger takes over from an arrow's smooth scroll.
                track.addEventListener('pointerdown', function () { pending = -1; }, { passive: true });
            }
            lightbox.addEventListener('close', function () {
                pending = -1;
                pause();
                // The page's gallery shows the last photo viewed.
                main.scrollTo({ left: active * main.clientWidth, behavior: 'instant' });
                mark(active);
                slides[active].focus({ preventScroll: true });
            });
            slides.forEach(function (slide, index) {
                // The video plays where it is (see play()); the lightbox shows it as one of the slides.
                if (slide === video) return;
                slide.addEventListener('click', function (event) {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    pause();
                    lightbox.showModal();
                    if (track) scrollTrack(index, 'instant'); // opens on the photo, with no visible scroll
                    else show(index);
                });
            });
        }
        document.addEventListener('commerce:variant', function (event) {
            if (!event.detail || (product && !product.contains(event.target))) return;
            var image = photoMap[event.detail.id];
            if (typeof image === 'string') {
                // A published template from before the carousel still sends image URLs.
                var first = main.querySelector('img');
                if (first) first.src = image;
            } else if (!event.detail.initial) {
                show(Number.isInteger(image) ? image : 0);
            }
        });
        // 0.6.21: a link naming a variant opens on its photo: the server marks it (data-commerce-gallery-start)
        // and starts the track there; here the counters, thumbnails and track agree with it, with no animation.
        var start = Math.min(slides.length - 1, Math.max(0, parseInt(gallery.dataset.commerceGalleryStart || '0', 10) || 0));
        if (start > 0 && main.clientWidth && Math.round(main.scrollLeft / main.clientWidth) !== start) main.scrollTo({ left: start * main.clientWidth, behavior: 'instant' });
        mark(start, true);
    });

    // <x-commerce::whatsapp>: its link (/go/whatsapp/{entry}?variant=…&qty=…) follows the variant the shopper picks
    // and the quantity, so the message names what they're looking at; the server writes it (prices as this visitor
    // may see them). data-commerce-whatsapp is the product id, as on [data-commerce-product]: a floating button sits
    // outside the buy block. The picker announced the first variant before this script ran: read it from the form,
    // else from the address (?variant=, which the picker starts from).
    document.querySelectorAll('[data-commerce-product]').forEach(function (root) {
        var id = root.getAttribute('data-commerce-product');
        function links() {
            return Array.prototype.filter.call(document.querySelectorAll('[data-commerce-whatsapp]'), function (link) {
                return link.getAttribute('data-commerce-whatsapp') === id;
            });
        }
        if (!id || !links().length) return;
        function set(name, value) {
            links().forEach(function (link) {
                var href = link.getAttribute('href') || '';
                try {
                    var url = new URL(href, window.location.href);
                    if (value === null || value === undefined || value === '') url.searchParams.delete(name);
                    else url.searchParams.set(name, String(value));
                    var next = /^https?:/i.test(href) ? url.href : url.pathname + url.search;
                    if (next !== href) link.setAttribute('href', next);
                } catch (error) {}
            });
        }
        root.addEventListener('commerce:variant', function (event) {
            set('variant', event.detail && event.detail.id != null ? event.detail.id : null);
        });
        var chosen = root.querySelector('[data-commerce-variant]')?.value
            || (root.querySelector('[data-commerce-picker]') ? new URLSearchParams(window.location.search).get('variant') : null);
        // 0.6.21: the address may name the variant by its uid (listing swatches, the feed): find its id.
        if (chosen && !/^\d+$/.test(chosen)) {
            try {
                var named = JSON.parse(root.querySelector('[data-commerce-picker]')?.dataset.commercePicker || 'null')?.variants
                    ?.find(function (v) { return v.uid === chosen; });
                chosen = named ? String(named.id) : null;
            } catch (error) { chosen = null; }
        }
        if (chosen && /^\d+$/.test(chosen)) set('variant', chosen);
        var quantity = root.querySelector('input[name=quantity]');
        if (quantity) {
            var sync = function () {
                var count = parseInt(quantity.value, 10);
                set('qty', count > 0 ? count : null);
            };
            quantity.addEventListener('input', sync);
            quantity.addEventListener('change', sync);
            sync();
        }
    });

    // The wishlist's sort (partials.wishlist-sort) is a plain GET form: choosing an order loads it.
    document.addEventListener('change', function (event) {
        var select = event.target?.closest?.('[data-commerce-wishlist-sort] [data-commerce-sort]');
        var form = select ? select.form : null;
        if (!form) return;
        if (typeof form.requestSubmit === 'function') form.requestSubmit();
        else form.submit();
    });

    // 0.6.42: "Earn 1.095 points" on the product page (partials.points-earn, pattern points-earn) follows the
    // chosen variant (data-points: points per unit by variant id) and the quantity, up to data-max.
    document.querySelectorAll('[data-commerce-points-earn]').forEach(function (line) {
        if (patternOff('points-earn', line)) return;
        var root = line.closest('[data-commerce-product]');
        var amount = line.querySelector('[data-commerce-points-earn-amount]');
        var perUnit;
        try { perUnit = JSON.parse(line.getAttribute('data-points') || '{}'); } catch (e) { perUnit = {}; }
        var max = parseInt(line.getAttribute('data-max') || '0', 10) || 0;
        var chosen = root?.querySelector('[data-commerce-variant]')?.value || Object.keys(perUnit)[0];
        // 0.6.67: a set's points follow its chosen finishes (data-combinations: points per set by combination key).
        var combos = null;
        try { combos = JSON.parse(line.getAttribute('data-combinations') || 'null'); } catch (e) { combos = null; }
        var setPoints = null;
        function show() {
            var quantity = parseInt(root?.querySelector('input[name=quantity]')?.value || '1', 10);
            var each = setPoints !== null ? setPoints : (Number(perUnit[chosen]) || 0);
            var points = each * (quantity > 0 ? quantity : 1);
            if (max > 0) points = Math.min(points, max);
            line.hidden = points <= 0;
            if (amount) amount.textContent = String(points).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
        }
        root?.addEventListener('commerce:variant', function (event) {
            if (event.detail && event.detail.id != null) chosen = String(event.detail.id);
            show();
        });
        root?.addEventListener('commerce:bundle', function (event) {
            var key = event.detail?.key;
            if (combos && key != null && Object.prototype.hasOwnProperty.call(combos, key)) {
                setPoints = Number(combos[key]) || 0;
                show();
            }
        });
        root?.addEventListener('input', function (event) {
            if (event.target?.name === 'quantity') show();
        });
        root?.addEventListener('change', function (event) {
            if (event.target?.name === 'quantity') show();
        });
    });

    // 0.6.43: flash sale countdowns ([data-commerce-countdown], partials.countdown). The page carries the moment, not
    // the time left, so a page kept in the full-page cache counts right. The time left is counted against the
    // server's clock: /flash-sale/_clock, asked after the page has loaded (and again after 10 minutes, per tab),
    // corrects a device clock that is a second or more off. Every tick reads the time again (no drift) on the
    // second; a hidden tab stops ticking and catches up when shown. Nothing here is announced: the clock is
    // aria-hidden and the date for screen readers is fixed text. At zero, data-zero says what happens:
    // `reload` reloads the page once (product and sale pages, the cart: the new prices), `refresh` asks the
    // checkout to recalculate in place, `ended` only changes the words ("Sale ended", "On now").
    (function flashCountdowns() {
        var CLOCK_KEY = 'commerce:clock-offset';
        var offset = 0;
        var synced = false;
        var timer = null;
        var reloading = false;
        try {
            var saved = JSON.parse(sessionStorage.getItem(CLOCK_KEY) || 'null');
            if (saved && typeof saved.offset === 'number' && Date.now() - saved.at < 600000) {
                offset = saved.offset;
                synced = true;
            }
        } catch (e) { /* no storage: count with the device clock */ }

        function pad(n) { return (n < 10 ? '0' : '') + n; }
        function days(n) {
            var forms = String(flashConfig.days || ':count d').split('|');
            return (n === 1 || forms.length < 2 ? forms[0] : forms[1]).replace(':count', String(n));
        }
        function clock(left) {
            var d = Math.floor(left / 86400);
            return (d > 0 ? days(d) + ' ' : '') + pad(Math.floor(left % 86400 / 3600)) + ':' + pad(Math.floor(left % 3600 / 60)) + ':' + pad(left % 60);
        }
        function now() { return Date.now() + offset; }

        // Once per page and moment: if the reloaded page still shows the same countdown at zero (a device clock
        // the server couldn't correct), it says "Sale ended" instead of reloading again.
        function mayReload(el) {
            var key = 'commerce:countdown-reloaded:' + location.pathname + location.search + '|' + el.dataset.commerceCountdown;
            try {
                if (sessionStorage.getItem(key)) return false;
                sessionStorage.setItem(key, '1');
                return true;
            } catch (e) {
                return false;
            }
        }
        function reload() {
            if (reloading) return;
            reloading = true;
            // A moment after zero: the server's own second has passed, so it renders the new prices.
            var go = function () { setTimeout(function () { location.reload(); }, 1500); };
            if (!document.hidden) return go();
            document.addEventListener('visibilitychange', function shown() {
                if (document.hidden) return;
                document.removeEventListener('visibilitychange', shown);
                go();
            });
        }
        function finish(el) {
            el.dataset.done = '1';
            el.classList.add('is-done');
            var zero = el.dataset.zero || 'reload';
            var reloads = zero === 'reload' && mayReload(el);
            var word = reloads || zero === 'refresh' ? flashConfig.updating : (el.dataset.mode === 'starts' ? flashConfig.live : flashConfig.ended);
            var label = el.querySelector('.commerce-countdown__label');
            var time = el.querySelector('.commerce-countdown__clock');
            var text = el.querySelector('[data-commerce-countdown-text]');
            if (word) {
                if (label) {
                    label.textContent = word;
                    if (time) time.hidden = true;
                } else if (time) {
                    time.textContent = word;
                }
                if (text) text.textContent = word;
            }
            el.closest('[data-commerce-flash], [data-commerce-flash-card], [data-commerce-flash-sale]')?.classList.add('is-ended');
            if (reloads) reload();
            else if (zero === 'refresh') document.dispatchEvent(new CustomEvent('commerce:flash-sale-changed', { detail: { at: el.dataset.commerceCountdown } }));
        }
        function tick() {
            clearTimeout(timer);
            timer = null;
            var nodes = document.querySelectorAll('[data-commerce-countdown]:not([data-done])');
            if (!nodes.length) return;
            var t = now();
            nodes.forEach(function (el) {
                var end = Date.parse(el.dataset.commerceCountdown);
                if (isNaN(end)) return;
                // Rounded up: "00:00:01" through the last second, zero only once the moment has come.
                var left = Math.ceil((end - t) / 1000);
                if (left <= 0) return finish(el);
                var time = el.querySelector('.commerce-countdown__clock');
                var text = clock(left);
                if (time && time.textContent !== text) time.textContent = text;
            });
            if (document.hidden) return;
            timer = setTimeout(tick, 1000 - (now() % 1000) + 25);
        }
        function sync() {
            if (synced || !flashConfig.clock || typeof fetch !== 'function') return;
            synced = true;
            var sent = Date.now();
            fetch(flashConfig.clock, { headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }, cache: 'no-store', credentials: 'same-origin' })
                .then(function (response) { return response.ok ? response.json() : null; })
                .then(function (json) {
                    var got = Date.now();
                    // A slow answer measures the network, not the clock.
                    if (!json || typeof json.now !== 'number' || got - sent > 3000) return;
                    var measured = json.now - (sent + got) / 2;
                    offset = Math.abs(measured) < 1000 ? 0 : Math.round(measured);
                    try { sessionStorage.setItem(CLOCK_KEY, JSON.stringify({ offset: offset, at: Date.now() })); } catch (e) { /* counted, not kept */ }
                    tick();
                })
                .catch(function () { /* the device clock it is */ });
        }
        function syncLater() {
            if (typeof requestIdleCallback === 'function') requestIdleCallback(sync, { timeout: 4000 });
            else setTimeout(sync, 1500);
        }
        function start() {
            if (!timer) tick();
            if (document.readyState === 'complete') syncLater();
            else window.addEventListener('load', syncLater, { once: true });
        }

        document.addEventListener('visibilitychange', function () {
            if (!document.hidden && !timer) tick();
        });
        if (document.querySelector('[data-commerce-countdown]')) start();
        // Countdowns that arrive later: cart lines and the checkout summary updated in place, more listing pages.
        if (typeof MutationObserver === 'function' && document.body) {
            new MutationObserver(function () {
                if (!timer && document.querySelector('[data-commerce-countdown]:not([data-done])')) start();
            }).observe(document.body, { childList: true, subtree: true });
        }
    })();

    // 0.6.43: "Remind me" (partials.flash-remind) is sent in place; anything else (a mistake in the address, the
    // hourly limit) posts the form as before and the page says why.
    document.addEventListener('submit', function (event) {
        var form = event.target?.closest?.('[data-commerce-flash-remind]');
        var done = form?.querySelector('[data-commerce-flash-remind-done]');
        if (!form || !done || typeof fetch !== 'function') return;
        event.preventDefault();
        var button = form.querySelector('button[type=submit]');
        if (button) button.disabled = true;
        fetch(form.action, {
            method: 'POST',
            headers: { 'Accept': 'application/json', 'X-CSRF-TOKEN': csrf(), 'X-Requested-With': 'XMLHttpRequest' },
            body: new FormData(form),
            credentials: 'same-origin',
        })
            .then(function (response) {
                return response.json().then(function (json) { return { ok: response.ok, json: json }; });
            })
            .then(function (result) {
                if (!result.ok || typeof result.json?.message !== 'string') throw new Error('Not saved');
                if (button) button.disabled = false;
                done.textContent = result.json.message;
                done.hidden = false;
                form.classList.add('is-done');
            })
            .catch(function () {
                if (button) button.disabled = false;
                form.submit();
            });
    });

    // 0.6.43: the sale badge says how much is off the chosen variant ("-20%", partials.badges' data-commerce-percent),
    // after the picker (core's or a theme's) has set the variant.
    document.addEventListener('change', function (event) {
        var picker = event.target?.closest?.('[data-commerce-picker]');
        if (!picker) return;
        setTimeout(function () {
            var root = picker.closest('[data-commerce-product]');
            var badge = root?.querySelector('[data-commerce-percent]');
            var input = root?.querySelector('[data-commerce-variant]');
            if (!badge || !input) return;
            var data;
            try { data = JSON.parse(picker.dataset.commercePicker || '{}'); } catch (e) { return; }
            var row = (data.variants || []).find(function (v) { return String(v.id) === String(input.value); });
            var percent = row && typeof row.price === 'number' && typeof row.regular === 'number' && row.regular > row.price
                ? Math.floor((row.regular - row.price) * 100 / row.regular) : 0;
            badge.textContent = percent >= 1 ? '-' + percent + '%' : (badge.dataset.sale || badge.textContent);
        }, 0);
    });

    // A field the shopper edits drops its error styling (its message stays until the next submit).
    document.addEventListener('input', function (event) {
        if (event.isTrusted && event.target.getAttribute?.('aria-invalid') === 'true') event.target.removeAttribute('aria-invalid');
    });
    if (document.querySelector('[data-commerce-field-error]')) focusFirstInvalid();
})();
