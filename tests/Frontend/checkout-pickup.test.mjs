import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const theme = readFileSync(new URL('../../stubs/theme/commerce.js', import.meta.url), 'utf8');

// A checkout with a courier rate and a pickup rate, the address, the pickup contact and the billing disclosure.
function checkout({ pickup = false, billingOpen = false, oldNote = false } = {}) {
    const listeners = new Map();
    const timers = [];
    const el = (extra = {}) => ({ hidden: false, dataset: {}, attributes: {}, setAttribute(name, value) { this.attributes[name] = value; }, ...extra });
    const courier = el({ value: 'flat:1:default', checked: !pickup, dataset: { pickup: '0' } });
    const pickupRate = el({ value: 'pickup:2:loc0', checked: pickup, dataset: { pickup: '1' } });
    const rates = [courier, pickupRate];
    const detail = el({ hidden: !pickup, dataset: { commercePickupDetail: 'pickup:2:loc0' } });
    const shippingSection = el({ hidden: pickup });
    const address = el({ hidden: pickup });
    const note = oldNote ? el({ hidden: !pickup }) : null;
    const contactName = el({ value: '' });
    const contactPhone = el({ value: '' });
    const pickupContact = el({
        hidden: !pickup,
        querySelector: (selector) => ({ '[name="name"]': contactName, '[name="phone"]': contactPhone })[selector] ?? null,
    });
    const recipient = { 'shipping_address[name]': { value: 'Rina' }, 'shipping_address[phone]': { value: '0812' } };
    const step = el({ attributes: { href: pickup ? '#shipping-method' : '#shipping' } });

    // One radio group: checking one unchecks the other.
    const group = { value: billingOpen ? '0' : '1' };
    const radio = (value, extra = {}) => Object.defineProperty(el({ name: 'billing_same', value, ...extra }), 'checked', {
        get: () => group.value === value,
        set: (checked) => { if (checked) group.value = value; },
    });
    const same = radio('1', { dataset: { commerceToggle: 'billing' } });
    const other = radio('0');
    const billingFields = el();
    const choice = el();
    const labels = [el({ dataset: { commerceBillingLabel: 'different' } }), el({ hidden: true, dataset: { commerceBillingLabel: 'same' } })];
    const billingWrap = el({ hidden: pickup });
    const details = el({
        open: billingOpen,
        events: new Map(),
        addEventListener(name, listener) { this.events.set(name, listener); },
        toggle(open) { this.open = open; this.events.get('toggle')?.({}); },
        querySelector: (selector) => ({
            'input[name=billing_same][value="1"]': same,
            'input[name=billing_same][value="0"]': other,
            '[data-commerce-billing-choice]': choice,
        })[selector] ?? null,
        querySelectorAll: (selector) => selector === '[data-commerce-billing-label]' ? labels : [],
    });

    const lists = {
        '[data-commerce-toggle]': [same],
        '[data-commerce-toggled="billing"]': [billingFields],
        '[data-commerce-delivery-only]': [shippingSection, billingWrap],
        '[data-commerce-pickup-only]': [],
        '[data-commerce-pickup-detail]': [detail],
    };
    const single = {
        '[data-commerce-shipping-address]': address,
        '[data-commerce-pickup-note]': note,
        '[data-commerce-pickup-contact]': pickupContact,
        '[data-commerce-billing]': details,
    };
    const form = {
        dataset: { refresh: '/checkout/refresh' },
        elements: { namedItem: (name) => recipient[name] ?? null },
        closest: () => ({ querySelector: (selector) => selector === '[data-commerce-shipping-step]' ? step : null }),
        querySelectorAll: (selector) => lists[selector] ?? [],
        querySelector: (selector) => {
            if (selector === 'input[name=shipping_rate]:checked') return rates.find((rate) => rate.checked) ?? null;
            return single[selector] ?? null;
        },
        addEventListener: (name, listener) => listeners.set(name, listener),
    };
    runInNewContext(theme, {
        document: {
            addEventListener() {},
            querySelector: () => null,
            querySelectorAll: (selector) => selector === '[data-commerce-checkout]' ? [form] : [],
            documentElement: { classList: { add() {} } },
        },
        window: { addEventListener() {}, location: {} },
        setTimeout: (callback, delay) => { timers.push(delay); return timers.length; },
        clearTimeout() {},
        AbortSignal,
        fetch: () => new Promise(() => {}),
    });
    const choose = (rate) => {
        rates.forEach((input) => { input.checked = input === rate; });
        listeners.get('change')({ target: { name: 'shipping_rate', matches: () => false } });
    };

    return { courier, pickupRate, detail, shippingSection, address, note, pickupContact, contactName, contactPhone, step,
        same, other, billingFields, choice, labels, billingWrap, details, choose, timers };
}

test('choosing pickup hides the address, saved addresses and billing, and shows the contact and location; delivery brings them back', () => {
    const page = checkout({ oldNote: true });
    assert.equal(page.address.hidden, false);
    assert.equal(page.pickupContact.hidden, true);
    assert.equal(page.detail.hidden, true);
    assert.equal(page.note.hidden, true, 'an older template\'s "used if you select delivery" note stays hidden');

    page.choose(page.pickupRate);
    assert.equal(page.address.hidden, true);
    assert.equal(page.shippingSection.hidden, true);
    assert.equal(page.billingWrap.hidden, true);
    assert.equal(page.billingFields.hidden, true);
    assert.equal(page.pickupContact.hidden, false);
    assert.equal(page.detail.hidden, false);
    assert.equal(page.note.hidden, true);
    assert.equal(page.step.attributes.href, '#shipping-method');
    // The contact starts from the delivery recipient.
    assert.equal(page.contactName.value, 'Rina');
    assert.equal(page.contactPhone.value, '0812');
    assert.ok(page.timers.includes(300), 'the rate change refreshes the totals');

    page.choose(page.courier);
    assert.equal(page.address.hidden, false);
    assert.equal(page.shippingSection.hidden, false);
    assert.equal(page.billingWrap.hidden, false);
    assert.equal(page.pickupContact.hidden, true);
    assert.equal(page.detail.hidden, true);
    assert.equal(page.step.attributes.href, '#shipping');
});

test('a different billing address opens behind a link and closes back to "same as shipping"', () => {
    const page = checkout();
    // JavaScript hides the no-JS radios; the summary reads "Use a different billing address".
    assert.equal(page.choice.hidden, true);
    assert.equal(page.details.open, false);
    assert.deepEqual(page.labels.map((label) => label.hidden), [false, true]);
    assert.equal(page.billingFields.hidden, true);

    page.details.toggle(true);
    assert.equal(page.other.checked, true);
    assert.equal(page.billingFields.hidden, false);
    assert.deepEqual(page.labels.map((label) => label.hidden), [true, false], 'the summary now offers "Same as shipping address"');
    assert.equal(page.timers.filter((delay) => delay === 300).length, 1, 'taxes can follow billing: totals refresh');

    page.details.toggle(false);
    assert.equal(page.same.checked, true);
    assert.equal(page.billingFields.hidden, true);
    assert.deepEqual(page.labels.map((label) => label.hidden), [false, true]);
    assert.equal(page.timers.filter((delay) => delay === 300).length, 2);
});

test('a server-rendered different billing address stays open without a refresh, and pickup hides it', () => {
    const page = checkout({ billingOpen: true });
    assert.equal(page.details.open, true);
    assert.equal(page.billingFields.hidden, false);
    page.details.toggle(true); // the toggle event a parsed open <details> fires
    assert.equal(page.timers.length, 0);
    assert.equal(page.other.checked, true);

    page.choose(page.pickupRate);
    assert.equal(page.billingWrap.hidden, true);
    assert.equal(page.billingFields.hidden, true);
});
