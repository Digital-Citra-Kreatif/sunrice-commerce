import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// The mega menu's behaviour in commerce.js, on a small fake DOM: hover with delays, click, keys, the drawer.
const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../../stubs/theme/commerce.css', import.meta.url), 'utf8');

// ---- A tiny DOM: elements, simple selectors (tag, .class, [attr], [attr="v"], :not(), :scope >, lists), events.
function matchesSimple(el, part) {
    const re = /([a-z]+)|\.([\w-]+)|\[([\w-]+)(?:(~?)="([^"]*)")?\]|:not\(([^)]*)\)/gy;
    let m;
    re.lastIndex = 0;
    while (re.lastIndex < part.length && (m = re.exec(part))) {
        if (m[1] && el.tagName !== m[1]) return false;
        if (m[2] && !el.classList.contains(m[2])) return false;
        if (m[3]) {
            const value = el.attributes.get(m[3]);
            if (value === undefined) return false;
            if (m[5] !== undefined && (m[4] ? !value.split(/\s+/).includes(m[5]) : value !== m[5])) return false;
        }
        if (m[6] && matchesSimple(el, m[6])) return false;
    }
    return re.lastIndex === part.length || part === '';
}
function matches(el, selector, scope) {
    return selector.split(',').map((s) => s.trim()).some((s) => {
        const scoped = s.match(/^:scope > (.*)$/);
        return scoped ? el.parentNode === scope && matchesSimple(el, scoped[1]) : matchesSimple(el, s);
    });
}
class Element {
    constructor(tagName, attrs = {}, kids = []) {
        this.tagName = tagName;
        this.attributes = new Map(Object.entries(attrs).map(([k, v]) => [k, v === true ? '' : String(v)]));
        this.children = [];
        this.parentNode = null;
        this.listeners = [];
        this.style = { props: new Map(), setProperty(k, v) { this.props.set(k, v); }, getPropertyValue(k) { return this.props.get(k) || ''; } };
        const el = this;
        this.classList = {
            set() { return new Set((el.attributes.get('class') || '').split(/\s+/).filter(Boolean)); },
            contains(c) { return this.set().has(c); },
            add(c) { const s = this.set(); s.add(c); el.attributes.set('class', [...s].join(' ')); },
            remove(c) { const s = this.set(); s.delete(c); el.attributes.set('class', [...s].join(' ')); },
            toggle(c, on) { (on ?? !this.contains(c)) ? this.add(c) : this.remove(c); },
        };
        kids.forEach((k) => this.appendChild(k));
    }
    appendChild(k) { k.parentNode = this; this.children.push(k); return k; }
    remove() { if (this.parentNode) this.parentNode.children = this.parentNode.children.filter((c) => c !== this); }
    getAttribute(k) { return this.attributes.has(k) ? this.attributes.get(k) : null; }
    setAttribute(k, v) { this.attributes.set(k, String(v)); }
    hasAttribute(k) { return this.attributes.has(k); }
    get hidden() { return this.attributes.has('hidden'); }
    set hidden(v) { v ? this.attributes.set('hidden', '') : this.attributes.delete('hidden'); }
    get className() { return this.attributes.get('class') || ''; }
    set className(v) { this.attributes.set('class', v); }
    get offsetParent() { return this.parentNode; }
    getClientRects() { return [{}]; }
    getBoundingClientRect() { return { left: 40, top: 0, right: 1000, bottom: 60 }; }
    matches(s) { return matches(this, s, this.parentNode); }
    closest(s) { for (let n = this; n && n.tagName; n = n.parentNode) if (n.matches(s)) return n; return null; }
    contains(n) { for (; n; n = n.parentNode) if (n === this) return true; return false; }
    querySelectorAll(s) {
        const found = [];
        const walk = (n) => n.children.forEach((c) => { if (matches(c, s, this)) found.push(c); walk(c); });
        walk(this);
        return found;
    }
    querySelector(s) { return this.querySelectorAll(s)[0] || null; }
    addEventListener(type, fn, capture) { this.listeners.push({ type, fn, capture: !!capture }); }
    removeEventListener(type, fn) { this.listeners = this.listeners.filter((l) => l.fn !== fn); }
    focus() { doc.activeElement = this; }
}
const el = (tag, attrs, ...kids) => new Element(tag, attrs, kids);

function dispatch(target, type, props = {}) {
    let stopped = false;
    let prevented = false;
    const event = { type, target, ...props, stopPropagation() { stopped = true; }, preventDefault() { prevented = true; } };
    const path = [];
    for (let n = target; n; n = n.parentNode) path.push(n);
    path.push(doc);
    const run = (node, capture) => node.listeners.filter((l) => l.type === type && (capture === null || l.capture === capture)).forEach((l) => { if (!stopped) l.fn(event); });
    for (const node of [...path].reverse()) { if (!stopped) run(node, true); }
    for (const node of path) { if (!stopped) run(node, false); }
    if (!prevented && type === 'keydown' && (props.key === 'Enter' || props.key === ' ') && target.tagName === 'button') dispatch(target, 'click');
    return prevented;
}

let doc;
function page({ wide = true, off = false, disabledInConfig = '', disabledOnPage = '' } = {}) {
    const link = (label) => el('a', { href: `/${label}`, class: 'commerce-mega__sublink' });
    const column = (label, ...links) => el('div', { class: 'commerce-mega__column' },
        el('a', { href: `/${label}`, class: 'commerce-mega__media', tabindex: '-1' }),
        el('a', { href: `/${label}`, class: 'commerce-mega__heading' }),
        el('ul', { class: 'commerce-mega__links' }, ...links.map((l) => el('li', {}, link(l)))));
    const item = (key, columns) => el('li', { class: 'commerce-mega__item', 'data-commerce-mega-item': true, 'data-commerce-mega-key': key },
        el('a', { href: `/${key}`, class: 'commerce-mega__link' }),
        ...(columns ? [
            el('button', { class: 'commerce-mega__trigger', 'data-commerce-mega-trigger': true, 'aria-expanded': 'false', 'aria-controls': `m-${key}` }),
            el('div', { class: 'commerce-mega__panel', id: `m-${key}`, 'data-commerce-mega-panel': true },
                el('div', { class: 'commerce-mega__columns' }, ...columns),
                el('a', { href: `/${key}`, class: 'commerce-mega__all' })),
        ] : []));
    const living = item('living', [column('sofas', 'sectionals', 'loveseats'), column('chairs', 'armchairs')]);
    const dining = item('dining', [column('tables', 'oak')]);
    const sale = item('sale');
    const toggle = el('button', { 'data-commerce-mega-toggle': true, hidden: true, 'aria-expanded': 'false' });
    const close = el('button', { 'data-commerce-mega-close': true, hidden: true });
    const drawer = el('div', { 'data-commerce-mega-drawer': true }, el('div', {}, close), el('ul', { class: 'commerce-mega__list' }, living, dining, sale));
    const root = el('nav', { class: 'commerce-mega commerce-mega--full', 'data-commerce-mega': off ? 'off' : 'on' }, toggle, drawer);
    const body = el('body', disabledOnPage ? { 'data-commerce-disable': disabledOnPage } : {}, root, el('main', {}, el('a', { href: '/elsewhere' })));
    const timers = [];
    const html = el('html', {}, body);
    doc = {
        activeElement: null,
        currentScript: el('script', { 'data-commerce-disable': disabledInConfig }),
        documentElement: Object.assign(html, { clientWidth: 1280 }),
        body,
        listeners: [],
        addEventListener(type, fn, capture) { this.listeners.push({ type, fn, capture: !!capture }); },
        removeEventListener(type, fn) { this.listeners = this.listeners.filter((l) => l.fn !== fn); },
        querySelector: (s) => html.querySelector(s),
        querySelectorAll: (s) => html.querySelectorAll(s),
        createElement: (tag) => el(tag),
    };
    runInNewContext(theme, {
        document: doc,
        window: {
            matchMedia: () => ({ matches: wide, addEventListener() {} }),
            getComputedStyle: () => ({ getPropertyValue: (name) => ({ '--commerce-mega-open-delay': '120ms', '--commerce-mega-close-delay': '0.25s' })[name] || '' }),
            setTimeout: (fn, ms) => timers.push({ fn, ms }) ,
            clearTimeout: (id) => { if (timers[id - 1]) timers[id - 1].cancelled = true; },
            addEventListener() {},
            location: { href: '/' },
            requestAnimationFrame() {},
        },
        CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init.detail; } },
        setTimeout() {}, clearTimeout() {},
    });
    // Run the timers that are still due, and report their delays.
    const flush = () => {
        const due = timers.filter((t) => !t.cancelled && !t.ran);
        due.forEach((t) => { t.ran = true; t.fn(); });
        return due.map((t) => t.ms);
    };
    root.dispatchEvent = (event) => { events.push(event.detail); };
    const events = [];
    const isOpen = (i) => i.classList.contains('is-open');
    const trigger = (i) => i.children[1];
    return { root, living, dining, sale, toggle, close, drawer, flush, isOpen, trigger, events, focused: () => doc.activeElement };
}

test('mega menu: hovering opens after the intent delay, switches at once and closes after leaving', () => {
    const p = page();
    assert.ok(p.root.classList.contains('is-ready'));
    dispatch(p.living.children[0], 'pointerover', { pointerType: 'mouse' });
    assert.equal(p.isOpen(p.living), false);
    assert.deepEqual(p.flush(), [120]);
    assert.equal(p.isOpen(p.living), true);
    assert.equal(p.trigger(p.living).getAttribute('aria-expanded'), 'true');
    assert.equal(p.root.style.getPropertyValue('--commerce-mega-left'), '-40px');
    assert.equal(p.root.style.getPropertyValue('--commerce-mega-span'), '1280px');

    dispatch(p.dining.children[0], 'pointerover', { pointerType: 'mouse' });
    assert.deepEqual(p.flush(), [0]);
    assert.equal(p.isOpen(p.living), false);
    assert.equal(p.isOpen(p.dining), true);

    // Leaving and coming back in time keeps it open; leaving for good closes it after the delay.
    p.root.listeners.filter((l) => l.type === 'pointerleave').forEach((l) => l.fn({ pointerType: 'mouse' }));
    dispatch(p.dining.children[2], 'pointerover', { pointerType: 'mouse' });
    assert.deepEqual(p.flush(), []);
    assert.equal(p.isOpen(p.dining), true);
    p.root.listeners.filter((l) => l.type === 'pointerleave').forEach((l) => l.fn({ pointerType: 'mouse' }));
    assert.deepEqual(p.flush(), [250]);
    assert.equal(p.isOpen(p.dining), false);
    assert.deepEqual(p.events.map((e) => [e.key, e.open]), [['living', true], ['living', false], ['dining', true], ['dining', false]]);

    // A touch doesn't open on "hover".
    dispatch(p.living.children[0], 'pointerover', { pointerType: 'touch' });
    assert.deepEqual(p.flush(), []);
});

test('mega menu: a click toggles one panel at a time and a click outside closes it', () => {
    const p = page();
    dispatch(p.trigger(p.living), 'click');
    assert.equal(p.isOpen(p.living), true);
    dispatch(p.trigger(p.dining), 'click');
    assert.equal(p.isOpen(p.living), false);
    assert.equal(p.isOpen(p.dining), true);
    dispatch(p.trigger(p.dining), 'click');
    assert.equal(p.isOpen(p.dining), false);
    dispatch(p.trigger(p.living), 'click');
    dispatch(doc.body.children[1].children[0], 'click');
    assert.equal(p.isOpen(p.living), false);
});

test('mega menu: arrow keys move across the top row and into a panel; Escape closes it and returns focus', () => {
    const p = page();
    const living = p.living.children[0];
    living.focus();
    dispatch(living, 'keydown', { key: 'ArrowRight' });
    assert.equal(p.focused(), p.trigger(p.living));
    dispatch(p.focused(), 'keydown', { key: 'ArrowRight' });
    assert.equal(p.focused(), p.dining.children[0]);
    dispatch(p.focused(), 'keydown', { key: 'End' });
    assert.equal(p.focused(), p.sale.children[0]);
    dispatch(p.focused(), 'keydown', { key: 'ArrowRight' });
    assert.equal(p.focused(), living);
    dispatch(p.focused(), 'keydown', { key: 'ArrowLeft' });
    assert.equal(p.focused(), p.sale.children[0]);

    // Down opens the panel at its first link (the column image is skipped: tabindex -1).
    living.focus();
    dispatch(living, 'keydown', { key: 'ArrowDown' });
    assert.equal(p.isOpen(p.living), true);
    const panel = p.living.children[2];
    const heading = (i) => panel.children[0].children[i].children[1];
    assert.equal(p.focused(), heading(0));
    dispatch(p.focused(), 'keydown', { key: 'ArrowDown' });
    assert.equal(p.focused().getAttribute('href'), '/sectionals');
    dispatch(p.focused(), 'keydown', { key: 'ArrowRight' });
    assert.equal(p.focused(), heading(1));
    dispatch(p.focused(), 'keydown', { key: 'ArrowLeft' });
    assert.equal(p.focused(), heading(0));
    dispatch(p.focused(), 'keydown', { key: 'End' });
    assert.equal(p.focused().getAttribute('class'), 'commerce-mega__all');
    dispatch(p.focused(), 'keydown', { key: 'Home' });
    dispatch(p.focused(), 'keydown', { key: 'ArrowUp' });
    assert.equal(p.focused(), p.trigger(p.living));

    dispatch(heading(0), 'keydown', { key: 'Escape' });
    assert.equal(p.isOpen(p.living), false);
    assert.equal(p.focused(), p.trigger(p.living));
    assert.equal(p.trigger(p.living).getAttribute('aria-expanded'), 'false');

    // Up opens at the last link; Enter on the button toggles it.
    dispatch(p.trigger(p.dining), 'keydown', { key: 'ArrowUp' });
    assert.equal(p.focused().getAttribute('class'), 'commerce-mega__all');
    dispatch(p.trigger(p.dining), 'keydown', { key: 'Enter' });
    assert.equal(p.isOpen(p.dining), false);
});

test('mega menu: tabbing out of an item closes its panel', () => {
    const p = page();
    dispatch(p.trigger(p.living), 'click');
    dispatch(p.living.children[2], 'focusout', { relatedTarget: p.living.children[0] });
    assert.equal(p.isOpen(p.living), true);
    dispatch(p.living.children[2], 'focusout', { relatedTarget: p.dining.children[0] });
    assert.equal(p.isOpen(p.living), false);
});

test('mega menu: a drawer on phones, whose Escape closes an open section first', () => {
    const p = page({ wide: false });
    assert.equal(p.toggle.hidden, false);
    assert.equal(p.close.hidden, false);
    p.toggle.focus();
    dispatch(p.toggle, 'click');
    assert.ok(p.drawer.classList.contains('is-open'));
    assert.equal(p.toggle.getAttribute('aria-expanded'), 'true');
    dispatch(p.trigger(p.living), 'click');
    assert.equal(p.isOpen(p.living), true);
    // No hover and no arrow keys on phones.
    dispatch(p.dining.children[0], 'pointerover', { pointerType: 'mouse' });
    assert.deepEqual(p.flush(), []);
    dispatch(p.trigger(p.living), 'keydown', { key: 'Escape' });
    assert.equal(p.isOpen(p.living), false);
    assert.ok(p.drawer.classList.contains('is-open'));
    dispatch(p.trigger(p.living), 'keydown', { key: 'Escape' });
    assert.equal(p.drawer.classList.contains('is-open'), false);
    assert.equal(p.focused(), p.toggle);
});

test('mega menu: the drawer backdrop sits next to the drawer, where --commerce-mega-z is defined', () => {
    const p = page({ wide: false });
    dispatch(p.toggle, 'click');
    const backdrop = p.root.children.find((c) => /\bcommerce-mega__backdrop\b/.test(c.className));
    assert.ok(backdrop, 'the backdrop is inside .commerce-mega, in the drawer\'s stacking context');
    assert.match(backdrop.className, /\bcommerce-drawer-backdrop\b/);
    assert.equal(p.root.parentNode.children.some((c) => /backdrop/.test(c.className)), false, 'not on <body>');
    dispatch(backdrop, 'click');
    assert.equal(p.drawer.classList.contains('is-open'), false);
    assert.equal(p.root.children.includes(backdrop), false);
    // Valid even where the token isn't set, and between the panels and the drawer.
    assert.match(css, /\.commerce-mega__backdrop \{ z-index: calc\(var\(--commerce-mega-z, 60\) \+ 5\); \}/);
    assert.match(css, /\.commerce-mega\.is-ready \.commerce-mega__drawer \{[^}]*z-index: calc\(var\(--commerce-mega-z\) \+ 10\)/);
});

test('mega menu: data-commerce-mega="off" leaves the menu to CSS', () => {
    const p = page({ off: true });
    assert.equal(p.root.classList.contains('is-ready'), false);
    assert.equal(p.toggle.hidden, true);
    dispatch(p.trigger(p.living), 'click');
    assert.equal(p.isOpen(p.living), false);
});

test('mega menu: tokens, the no-JavaScript fallback and the phone drawer are in the stylesheet', () => {
    for (const token of ['--commerce-mega-bg', '--commerce-mega-shadow', '--commerce-mega-radius', '--commerce-mega-max-width', '--commerce-mega-gap',
        '--commerce-mega-image-ratio', '--commerce-mega-open-delay', '--commerce-mega-close-delay', '--commerce-mega-dropdown-width']) {
        assert.match(css, new RegExp(`${token}: [^;]+;`));
    }
    assert.match(css, /\.commerce-mega:not\(\.is-ready\) \.commerce-mega__item:is\(:hover, :focus-within\) > \.commerce-mega__panel/);
    assert.match(css, /grid-template-columns: repeat\(var\(--commerce-mega-columns, 4\), minmax\(0, 1fr\)\)/);
    assert.match(css, /\.commerce-mega\.is-ready \.commerce-mega__drawer\.is-open \{ transform: none; visibility: visible; transition: transform var\(--commerce-drawer-duration\) ease, visibility 0s; \}/);
});

test('mega menu: switched off in config or on part of the page, the script leaves it alone and CSS hides it', () => {
    for (const options of [{ disabledInConfig: 'buy-bar mega-menu' }, { disabledOnPage: 'add-toast mega-menu' }]) {
        const p = page(options);
        assert.equal(p.root.classList.contains('is-ready'), false);
        assert.equal(p.root.listeners.length, 0);
        assert.equal(p.toggle.hidden, true);
        dispatch(p.trigger(p.living), 'click');
        assert.equal(p.isOpen(p.living), false);
    }
    assert.ok(page({ disabledOnPage: 'buy-bar' }).root.classList.contains('is-ready'));
    assert.match(css, /\[data-commerce-disable~="mega-menu"\] \.commerce-mega \{ display: none; \}/);
});
