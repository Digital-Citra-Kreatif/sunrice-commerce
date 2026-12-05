import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// The shared drawer (commerce.js panel()): a theme's menu and the listing filters, plus the CSS the cart
// drawer and dialogs share with it.
const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../../stubs/theme/commerce.css', import.meta.url), 'utf8');

function element(props = {}) {
    const listeners = {};
    const classes = new Set();
    const node = {
        hidden: false,
        dataset: {},
        attributes: new Map(),
        listeners,
        classes,
        offsetParent: {},
        style: { setProperty() {}, getPropertyValue: () => '' },
        classList: { add: (name) => classes.add(name), remove: (name) => classes.delete(name), contains: (name) => classes.has(name), toggle() {} },
        setAttribute(name, value) { this.attributes.set(name, value); },
        getAttribute(name) { return this.attributes.get(name) ?? null; },
        removeAttribute(name) { this.attributes.delete(name); },
        hasAttribute(name) { return this.attributes.has(name); },
        addEventListener(event, handler) { (listeners[event] ||= []).push(handler); },
        removeEventListener(event, handler) { listeners[event] = (listeners[event] || []).filter((h) => h !== handler); },
        querySelector: () => null,
        querySelectorAll: () => [],
        closest: () => null,
        contains: () => false,
        remove() { this.removed = true; },
        getBoundingClientRect: () => ({ top: 0, bottom: 0, height: 0 }),
        ...props,
    };
    return node;
}

function menuPage() {
    const documentListeners = {};
    const bodyChildren = [];
    const document = {
        activeElement: null,
        documentElement: element(),
        body: element({ appendChild: (node) => bodyChildren.push(node) }),
        addEventListener: (event, handler) => { (documentListeners[event] ||= []).push(handler); },
        removeEventListener: (event, handler) => { documentListeners[event] = (documentListeners[event] || []).filter((h) => h !== handler); },
        dispatchEvent: () => true,
        querySelectorAll: () => [],
        createElement: () => element(),
    };
    const focus = (node) => () => { document.activeElement = node; };
    const toggle = element();
    toggle.focus = focus(toggle);
    const link = element();
    link.focus = focus(link);
    // A menu inside a header: its parentNode would be the header, which a backdrop-filter turns into the
    // containing block of fixed children. The backdrop must not go there.
    const header = element({ appendChild() { throw new Error('the backdrop went into the header'); } });
    const nav = element({
        parentNode: header,
        querySelectorAll: (selector) => (selector.startsWith('a[href]') ? [link] : []),
    });
    nav.contains = (node) => node === link;
    document.querySelector = (selector) => ({ '[data-commerce-nav]': nav, '[data-commerce-nav-toggle]': toggle }[selector] ?? null);
    document.activeElement = toggle;

    runInNewContext(theme, {
        document,
        window: element({ matchMedia: () => ({ matches: false }), requestAnimationFrame: (callback) => callback(), getComputedStyle: () => ({}) }),
        CustomEvent: class {},
        setTimeout() {},
        clearTimeout() {},
    });
    const keydown = (key) => (documentListeners.keydown || []).forEach((handler) => handler({ key, defaultPrevented: false }));
    return { document, documentListeners, bodyChildren, nav, toggle, link, keydown };
}

test('the drawer backdrop goes on <body>, so a header with backdrop-filter cannot shrink it', () => {
    const page = menuPage();
    page.toggle.listeners.click[0]();

    assert.equal(page.bodyChildren.length, 1);
    const [backdrop] = page.bodyChildren;
    assert.match(backdrop.className, /\bcommerce-drawer-backdrop\b/);
    assert.match(backdrop.className, /\bcommerce-nav__backdrop\b/);
    assert.ok(page.nav.classes.has('is-open'));
    assert.equal(page.toggle.getAttribute('aria-expanded'), 'true');

    // A tap on the backdrop closes the menu.
    backdrop.listeners.click[0]();
    assert.equal(page.nav.classes.has('is-open'), false);
    assert.equal(backdrop.removed, true);
});

test('opening moves focus into the drawer, and Escape anywhere closes it and gives focus back', () => {
    const page = menuPage();
    page.toggle.listeners.click[0]();
    assert.equal(page.document.activeElement, page.link);
    assert.equal(page.document.documentElement.style.overflow, 'hidden');

    page.keydown('Escape');
    assert.equal(page.nav.classes.has('is-open'), false);
    assert.equal(page.document.activeElement, page.toggle);
    assert.equal(page.document.documentElement.style.overflow, '');
    assert.equal(page.toggle.getAttribute('aria-expanded'), 'false');
    assert.deepEqual(page.documentListeners.keydown.filter(Boolean).length, 0, 'the Escape listener goes with the drawer');
});

test('a drawer is visible as soon as it opens, so focus can move in; it hides only after sliding out', () => {
    const closed = /\.commerce-listing--drawer \.commerce-listing__filters \{[^}]*visibility: hidden;[^}]*transition: transform var\(--commerce-drawer-duration\) ease, visibility 0s linear var\(--commerce-drawer-duration\)/;
    const open = /\.commerce-listing--drawer \.commerce-listing__filters\.is-open \{[^}]*visibility: visible; transition: transform var\(--commerce-drawer-duration\) ease, visibility 0s; \}/;
    assert.match(css, closed);
    assert.match(css, open);
    assert.doesNotMatch(css, /visibility \.25s/);
});

test('one backdrop token dims the menu, filter and cart drawers and every dialog', () => {
    assert.match(css, /--commerce-backdrop: rgb\(0 0 0 \/ \.4\);/);
    assert.match(css, /\.commerce-drawer::backdrop, \.commerce-drawer-backdrop \{ background: var\(--commerce-backdrop\); \}/);
    assert.match(css, /\.commerce-drawer-backdrop \{ position: fixed; inset: 0; z-index: 65; \}/);
    for (const dialog of ['commerce-dialog', 'commerce-cart__remove-dialog', 'commerce-checkout-address-dialog']) {
        assert.match(css, new RegExp(`\\.${dialog}::backdrop \\{ background: var\\(--commerce-backdrop\\); \\}`));
    }
    // Only the photo lightbox keeps its own darker backdrop (its own token).
    assert.deepEqual(css.match(/::backdrop \{ background: rgba?\([^)]*\)/g), null);
    assert.match(css, /\.commerce-gallery__lightbox::backdrop \{ background: var\(--commerce-lightbox-backdrop, rgb\(0 0 0 \/ \.92\)\); \}/);
});

test('drawers slide from either side and respect reduced motion', () => {
    assert.match(css, /\.commerce-drawer\[data-commerce-drawer-side=left\] \{ margin: 0 auto 0 0; \}/);
    assert.match(css, /\.js \.commerce-listing--drawer\[data-commerce-filters-side="left"\] > \.commerce-listing__filters \{ inset: 0 auto 0 0; transform: translateX\(-100%\); \}/);
    assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{\s+\.commerce-drawer\[open\] \{ animation: none; \}/);
});
