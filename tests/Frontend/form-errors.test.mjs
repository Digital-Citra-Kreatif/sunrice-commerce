import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../../stubs/theme/commerce.css', import.meta.url), 'utf8');
const fieldError = readFileSync(new URL('../../resources/views/storefront/partials/field-error.blade.php', import.meta.url), 'utf8');

function input(name, { shown = true, hidden = false, disabled = false } = {}) {
    const attributes = new Map([['aria-invalid', 'true']]);
    return {
        name,
        disabled,
        focused: false,
        getAttribute: (key) => attributes.get(key) ?? null,
        removeAttribute: (key) => attributes.delete(key),
        getClientRects: () => (shown ? [{}] : []),
        closest: () => (hidden ? {} : null),
        focus() { this.focused = true; },
        scrollIntoView() {},
    };
}

// Runs commerce.js on a page with these invalid fields, optionally inside an open dialog.
function page({ fields, dialogFields = null, messages = true }) {
    const listeners = {};
    const scope = (list) => ({
        querySelectorAll: (selector) => (selector.includes('[aria-invalid="true"]') ? list : []),
    });
    const dialog = dialogFields ? scope(dialogFields) : null;
    const document = {
        ...scope(fields),
        addEventListener(type, listener) { listeners[type] = listener; },
        querySelector(selector) {
            if (selector === 'dialog[open]') return dialog;
            if (selector === '[data-commerce-field-error]') return messages ? {} : null;
            return null;
        },
        documentElement: { classList: { add() {}, toggle() {} }, style: { setProperty() {} } },
    };
    runInNewContext(theme, {
        document,
        window: { addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) },
        requestAnimationFrame() {},
        setTimeout() {},
        clearTimeout() {},
    });
    return listeners;
}

test('form errors: after a failed submit focus goes to the first invalid field that is shown', () => {
    const hiddenPickup = input('name', { hidden: true });
    const collapsed = input('dropship[name]', { shown: false });
    const disabled = input('shipping_address[city_code]', { disabled: true });
    const email = input('email');
    const terms = input('terms');
    page({ fields: [hiddenPickup, collapsed, disabled, email, terms] });
    assert.equal(email.focused, true);
    assert.equal(terms.focused, false);
    assert.equal(hiddenPickup.focused || collapsed.focused || disabled.focused, false);
});

test('form errors: an open dialog (the address dialog) gets the focus, not the page behind it', () => {
    const behind = input('terms');
    const province = input('shipping_address[province_code]');
    page({ fields: [behind], dialogFields: [province] });
    assert.equal(province.focused, true);
    assert.equal(behind.focused, false);
});

test('form errors: no message on the page (or removed in a copied partial) leaves focus alone', () => {
    const field = input('email');
    page({ fields: [field], messages: false });
    assert.equal(field.focused, false);
});

test('form errors: editing a field drops its error state, a script change does not', () => {
    const field = input('shipping_address[name]');
    const listeners = page({ fields: [] });
    listeners.input({ isTrusted: false, target: field });
    assert.equal(field.getAttribute('aria-invalid'), 'true');
    listeners.input({ isTrusted: true, target: field });
    assert.equal(field.getAttribute('aria-invalid'), null);
});

test('form errors: the address dialog opens on its first invalid field and marks every missing field', () => {
    assert.match(theme, /if \(forErrors\) focusFirstInvalid\(dialog\);/);
    assert.match(theme, /showEditor\(false, true\)/);
    assert.match(theme, /field\.setAttribute\('aria-invalid', 'true'\);\s*missing \?\?= field;/);
});

test('form errors: the message has a stable id and the focus hook, and no role="alert"', () => {
    assert.match(fieldError, /id="\{\{ \$id \?\? commerce_field_error_id\(\$name\) \}\}"/);
    assert.match(fieldError, /data-commerce-field-error/);
    assert.doesNotMatch(fieldError, /role="alert"/);
});

test('form errors: error tokens, message, banner and invalid-field styles', () => {
    for (const token of ['--commerce-error:', '--commerce-error-bg:', '--commerce-error-ring:', '--commerce-error-icon:', '--commerce-focus-ring:', '--commerce-focus-offset:']) {
        assert.ok(css.includes(token), `missing ${token}`);
    }
    assert.match(css, /\.commerce-field__error \{[^}]*color: var\(--commerce-error\);[^}]*font-weight: 400/);
    assert.match(css, /\.commerce-field__error::before \{[^}]*mask: var\(--commerce-error-icon\)/);
    assert.match(css, /\.commerce-message--error, \.commerce-notice--changed \{ background: var\(--commerce-error-bg\); color: var\(--commerce-error\); \}/);
    assert.match(css, /\[aria-invalid="true"\] \{ border-color: var\(--commerce-error\); box-shadow: 0 0 0 3px var\(--commerce-error-ring\); \}/);
    assert.match(css, /--account-danger: var\(--commerce-error\)/);
});

test('form errors: one focus ring token for inputs, filters and the rest', () => {
    assert.match(css, /:where\(input, select, textarea\):focus-visible \{ outline: var\(--commerce-focus-ring\); outline-offset: var\(--commerce-focus-offset\); \}/);
    assert.match(css, /\.commerce-filters__options input:focus-visible \+ \.commerce-swatch[^{]*\{ outline: var\(--commerce-focus-ring\)/);
    assert.doesNotMatch(css, /outline: 2px solid var\(--commerce-fg\); outline-offset: 2px/);
});

test('form errors: on phones the checkout address and terms popups fill the screen', () => {
    // The phone rule must come after the popup's base rule (same specificity), or the base width wins.
    const base = css.indexOf('.commerce-checkout-address-dialog { box-sizing: border-box; width: min(560px');
    const phone = css.indexOf('    .commerce-checkout-address-dialog, .commerce-checkout-address-dialog.commerce-checkout-terms-dialog { width: 100%; max-width: 100%; height: 100%; height: 100dvh; max-height: none; margin: 0;');
    assert.notEqual(base, -1);
    assert.ok(phone > base, 'the phone rule follows the base rule');
    assert.ok(css.lastIndexOf('@media (max-width: 599px) {', phone) > base, 'inside a phone media block after the base rule');
    assert.doesNotMatch(css, /:not\(\.commerce-checkout-terms-dialog\)/);
});
