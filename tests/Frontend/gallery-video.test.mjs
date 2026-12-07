import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// 0.6.81: the product video is a gallery slide (partials.product-gallery-video): a poster that becomes the player
// only on a tap (YouTube: the nocookie embed with autoplay; a store's file: <video> with controls), pauses when the
// gallery moves on, and has a copy in the lightbox.
const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../../stubs/theme/commerce.css', import.meta.url), 'utf8');

function element(tagName = 'div', props = {}) {
    const listeners = {};
    const attributes = new Map();
    const classes = new Set();
    const el = {
        tagName: tagName.toUpperCase(),
        dataset: {},
        children: [],
        listeners,
        attributes,
        classes,
        hidden: false,
        style: { setProperty() {}, getPropertyValue: () => '' },
        classList: { add: (...n) => n.forEach((c) => classes.add(c)), remove: (...n) => n.forEach((c) => classes.delete(c)), contains: (c) => classes.has(c), toggle: (c, on) => (on ? classes.add(c) : classes.delete(c)) },
        setAttribute(name, value) {
            attributes.set(name, String(value));
            if (name.startsWith('data-')) el.dataset[name.slice(5).replace(/-(\w)/g, (_, c) => c.toUpperCase())] = String(value);
        },
        getAttribute: (name) => (attributes.has(name) ? attributes.get(name) : null),
        hasAttribute: (name) => attributes.has(name),
        removeAttribute(name) { attributes.delete(name); },
        addEventListener(type, handler) { (listeners[type] ||= []).push(handler); },
        dispatchEvent() { return true; },
        fire(type, event = {}) { let prevented = false; (listeners[type] || []).forEach((h) => h({ type, target: el, preventDefault() { prevented = true; }, ...event })); return prevented; },
        appendChild(child) { el.children.push(child); child.parentNode = el; return child; },
        insertBefore(child, before) { const i = before ? el.children.indexOf(before) : -1; el.children.splice(i === -1 ? el.children.length : i, 0, child); child.parentNode = el; return child; },
        matches: (selector) => selector === tagName,
        closest: () => null,
        contains: () => false,
        focus() { el.focused = true; },
        querySelector(selector) { return el.querySelectorAll(selector)[0] || null; },
        querySelectorAll(selector) {
            const found = [];
            const walk = (node) => node.children.forEach((child) => {
                if (matches(child, selector)) found.push(child);
                walk(child);
            });
            walk(el);
            return found;
        },
        cloneNode() {
            const copy = element(tagName, { ...props });
            attributes.forEach((value, name) => copy.setAttribute(name, value));
            el.children.forEach((child) => copy.appendChild(child.cloneNode(true)));
            return copy;
        },
        ...props,
    };
    return el;
}

function matches(node, selector) {
    return selector.split(',').map((s) => s.trim()).some((one) => {
        if (one === 'img') return node.tagName === 'IMG';
        const attr = /^\[([\w-]+)\]$/.exec(one);
        if (attr) return node.hasAttribute(attr[1]);
        const cls = /^\.([\w-]+)$/.exec(one);
        if (cls) return node.classes.has(cls[1]) || (node.getAttribute('class') || '').split(' ').includes(cls[1]);
        return false;
    });
}

function gallery({ type = 'youtube', at = 1 } = {}) {
    const main = element('div', { clientWidth: 400, scrollLeft: 0, calls: [], scrollTo(options) { this.calls.push(options); this.scrollLeft = options.left; } });
    main.setAttribute('class', 'commerce-gallery__main');
    const slides = [0, 1, 2].map((i) => {
        const a = element('a', { href: `/p${i}.jpg` });
        a.setAttribute('href', `/p${i}.jpg`);
        a.setAttribute('data-commerce-gallery-image', '');
        a.appendChild(element('img', { alt: `Photo ${i}`, src: `/p${i}.jpg` }));
        return a;
    });
    const video = element('a');
    video.setAttribute('href', type === 'youtube' ? 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' : '/clip.mp4');
    video.setAttribute('data-commerce-gallery-image', '');
    video.setAttribute('data-commerce-video', type);
    video.setAttribute('aria-label', 'Play product video');
    video.setAttribute('data-commerce-video-title', 'Product video');
    if (type === 'youtube') video.setAttribute('data-src', 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ');
    const poster = element('img', { src: type === 'youtube' ? 'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg' : '/p0.jpg' });
    poster.setAttribute('src', poster.src);
    video.appendChild(poster);
    slides.splice(at, 0, video);
    slides.forEach((slide) => main.appendChild(slide));

    const track = element('div', { clientWidth: 500, scrollLeft: 0, calls: [], scrollTo(options) { this.calls.push(options); this.scrollLeft = options.left; } });
    track.setAttribute('data-commerce-gallery-track', '');
    [0, 1, 2].forEach(() => {
        const view = element('div');
        view.setAttribute('data-commerce-gallery-lightbox-slide', '');
        view.appendChild(element('img', { loading: 'lazy' }));
        track.appendChild(view);
    });
    const close = element('button');
    close.setAttribute('data-commerce-gallery-close', '');
    const lightbox = element('dialog', { open: false, showModal() { this.open = true; }, close() { this.open = false; this.fire('close'); } });
    lightbox.setAttribute('data-commerce-gallery-lightbox', '');
    lightbox.appendChild(track);
    lightbox.appendChild(close);
    const root = element('div');
    root.setAttribute('data-commerce-gallery', '{"7":3}');
    root.appendChild(main);
    root.appendChild(lightbox);
    root.querySelector = (selector) => (selector === '.commerce-gallery__main' ? main : selector === '[data-commerce-gallery-lightbox]' ? lightbox : null);
    return { root, main, track, lightbox, video, slides, close };
}

function run(g) {
    const documentListeners = {};
    const head = element('head');
    const created = [];
    const document = {
        currentScript: { getAttribute: () => null },
        documentElement: element('html'),
        body: element('body'),
        head,
        readyState: 'complete',
        addEventListener: (event, handler) => { (documentListeners[event] ||= []).push(handler); },
        dispatchEvent: () => true,
        querySelector: () => null,
        querySelectorAll: (selector) => (selector === '[data-commerce-gallery]' ? [g.root] : []),
        createElement(tag) {
            const el = element(tag);
            if (tag === 'video') Object.assign(el, { paused: true, play() { this.paused = false; this.playCalls = (this.playCalls || 0) + 1; return Promise.resolve(); }, pause() { this.paused = true; } });
            if (tag === 'iframe') el.contentWindow = { messages: [], postMessage(message) { this.messages.push(message); } };
            created.push(el);
            return el;
        },
    };
    const window = element('window', {
        matchMedia: () => ({ matches: false }),
        requestAnimationFrame: (callback) => { callback(); return 0; },
        innerHeight: 800,
        location: { href: 'https://shop.test/products/x', hash: '' },
    });
    const images = [];
    runInNewContext(theme, {
        document,
        window,
        Image: class { constructor() { images.push(this); } },
        IntersectionObserver: class { observe() {} disconnect() {} },
        ResizeObserver: class { observe() {} },
        MutationObserver: class { observe() {} },
        CustomEvent: class { constructor(type, init) { this.type = type; Object.assign(this, init); } },
        Event: class { constructor(type, init) { this.type = type; Object.assign(this, init); } },
        URL,
        URLSearchParams,
        FormData: class { forEach() {} },
        AbortSignal,
        setTimeout: () => 0,
        clearTimeout() {},
        getComputedStyle: () => ({ display: 'block' }),
    });
    return { created, head, images, documentListeners };
}

const player = (slide) => slide.children.find((child) => child.hasAttribute('data-commerce-video-player'));

test('a tap swaps the YouTube poster for the nocookie player, autoplaying; nothing from YouTube before', () => {
    const g = gallery();
    const page = run(g);
    assert.equal(page.created.filter((el) => el.tagName === 'IFRAME').length, 0, 'no player before the tap');
    assert.equal(page.head.children.length, 0, 'no connection before the finger is down');

    g.video.fire('pointerdown');
    assert.equal(page.head.children[0].rel, 'preconnect');
    assert.equal(page.head.children[0].href, 'https://www.youtube-nocookie.com');

    const prevented = g.video.fire('click');
    assert.equal(prevented, true, 'the link to YouTube is not followed');
    const iframe = player(g.video);
    assert.equal(iframe.tagName, 'IFRAME');
    assert.equal(iframe.src, 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&playsinline=1&rel=0&enablejsapi=1');
    assert.match(iframe.allow, /autoplay/);
    assert.match(iframe.allow, /fullscreen/);
    assert.equal(iframe.title, 'Product video'); // names the player, not the action
    assert.equal(g.video.hasAttribute('href'), false, 'the slide stops being a link so the player gets the taps');
    assert.equal(g.video.classes.has('is-playing'), true);

    // A second tap doesn't add a second player.
    g.video.fire('click');
    assert.equal(g.video.children.filter((c) => c.hasAttribute('data-commerce-video-player')).length, 1);
});

test('the store\'s own video plays in place with controls, inline, its poster and no preload', () => {
    const g = gallery({ type: 'local' });
    run(g);
    g.video.fire('click');
    const video = player(g.video);
    assert.equal(video.tagName, 'VIDEO');
    assert.equal(video.src, '/clip.mp4');
    assert.equal(video.controls, true);
    assert.equal(video.playsInline, true);
    assert.equal(video.preload, 'none');
    assert.equal(video.poster, '/p0.jpg');
    assert.equal(video.getAttribute('aria-label'), 'Product video');
    assert.equal(video.paused, false, 'it starts on the tap');
    assert.equal(video.focused, true, 'keyboard users land on its controls');
});

test('moving to another photo pauses the video (swipe, arrow, thumbnail or variant)', () => {
    const g = gallery({ type: 'local' });
    const page = run(g);
    g.video.fire('click');
    const video = player(g.video);
    assert.equal(video.paused, false);
    assert.equal(g.root.classes.has('commerce-gallery--video'), false);
    g.main.scrollLeft = 400;
    g.main.fire('scroll');
    assert.equal(g.root.classes.has('commerce-gallery--video'), true, 'the counter steps aside on the video');
    g.main.scrollLeft = 800; // swiped to the third slide
    g.main.fire('scroll');
    assert.equal(video.paused, true);
    assert.equal(g.root.classes.has('commerce-gallery--video'), false);

    video.play();
    // A variant whose photo is the last one (its index already moved past the video by the server).
    page.documentListeners['commerce:variant'][0]({ target: g.root, detail: { id: 7 } });
    assert.equal(video.paused, true);
    assert.deepEqual({ ...g.main.calls.at(-1) }, { left: 1200, behavior: 'instant' });

    const y = gallery();
    run(y);
    y.video.fire('click');
    y.main.scrollLeft = 0;
    y.main.fire('scroll');
    assert.deepEqual(player(y.video).contentWindow.messages, ['{"event":"command","func":"pauseVideo","args":""}']);
});

test('the lightbox has the video as a slide in its place, playing there and pausing on close', () => {
    const g = gallery({ type: 'local' });
    run(g);
    const views = g.track.querySelectorAll('[data-commerce-gallery-lightbox-slide]');
    assert.equal(views.length, 4);
    const copy = g.track.children[1].children[0];
    assert.equal(copy.getAttribute('data-commerce-video'), 'local');
    assert.equal(copy.hasAttribute('id'), false);
    assert.equal(copy.hasAttribute('data-commerce-gallery-image'), false);

    // Tapping a photo opens the lightbox; the video slide is not a photo.
    g.slides[0].fire('click');
    assert.equal(g.lightbox.open, true);
    copy.fire('click');
    const video = player(copy);
    assert.equal(video.paused, false);
    g.close.fire('click');
    assert.equal(video.paused, true);

    // Tapping the video on the stage plays it there, it doesn't open the lightbox.
    const h = gallery({ type: 'local' });
    run(h);
    h.video.fire('click');
    assert.equal(h.lightbox.open, false);
});

test('the YouTube poster sharpens to the HD thumbnail only on the way to the video', () => {
    const g = gallery();
    const page = run(g);
    assert.equal(page.images.length, 0);
    g.main.scrollLeft = 400;
    g.main.fire('scroll');
    assert.equal(page.images[0].src, 'https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg');
    page.images[0].naturalWidth = 1280;
    page.images[0].onload();
    assert.equal(g.video.children[0].src, 'https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg');
});

test('the video slide keeps the photo box and the player fills it (no layout shift)', () => {
    assert.match(css, /\.commerce-gallery__video \{ position: relative;/);
    assert.match(css, /\.commerce-gallery__player \{ position: absolute; inset: 0 0 var\(--commerce-gallery-player-bottom, 0\);/);
    assert.doesNotMatch(css, /\.commerce-product-video/);
});
