import { expect, test } from '@playwright/test';
import {
    addToBag, agreeToTerms, checkoutForm, checkoutTotal, choosePickup, isPhone, orders, placeOrder, rupiah,
    setVariant, shopper, signIn, tap, variant,
} from '../support/store.mjs';

// Stock and the things shoppers do by accident: what must never cost money or sell what isn't there.

test('a sold-out finish offers "Email me when it\'s back" instead of Add to cart', async ({ page }, testInfo) => {
    const email = shopper(testInfo, 'notify');
    // The demo's Surya Dining Table in Smoked Teak / 240 cm has no stock.
    await page.goto('/products/surya-dining-table');
    const form = page.locator('form[data-commerce-add]').first();
    const pick = async (label) => {
        const input = form.locator(`input[data-label="${label}"]`).first();
        await tap(page, form.locator(`label[for="${await input.getAttribute('id')}"]`));
        await expect(input).toBeChecked();
    };
    await pick('Smoked Teak');
    await pick('240 cm');

    const soldOut = page.locator('[data-commerce-sold-out]').first();
    await expect(soldOut).toBeVisible();
    await expect(soldOut).toContainText('Sold out');
    await expect(form.locator('button[type="submit"]').first()).toBeHidden();
    await expect(form.locator('input[name="quantity"]')).toBeHidden();

    await soldOut.getByRole('textbox', { name: 'Email' }).fill(email);
    await tap(page, soldOut.getByRole('button', { name: 'Email me when it\'s back' }));
    await expect(page.locator('body')).toContainText('we\'ll email you once when it can be ordered again');

    // Another length is in stock: quantity and Add to cart come back.
    await page.goto('/products/surya-dining-table');
    await pick('Smoked Teak');
    await pick('200 cm');
    await expect(page.locator('[data-commerce-sold-out]').first()).toBeHidden();
    await expect(form.locator('button[type="submit"]').first()).toBeVisible();
});

test('placing an order takes the stock; cancelling it puts the stock back', async ({ page }, testInfo) => {
    const email = shopper(testInfo, 'cancel');
    const [finish, sku] = isPhone(testInfo) ? ['Natural Linen', 'FS-LGT01-NALI'] : ['Charcoal Linen', 'FS-LGT01-CHLI'];
    const before = (await variant(page.request, sku)).stock;
    await signIn(page, email);
    await addToBag(page, '/products/cahaya-pendant', { options: [finish], quantity: 2 });
    await page.goto('/checkout');
    await choosePickup(page);
    await placeOrder(page);
    expect((await variant(page.request, sku)).stock).toBe(before - 2);

    // Cancel from the order page, confirmed in the small sheet.
    const main = page.locator('main');
    await tap(page, main.getByRole('button', { name: 'Cancel order' }).first());
    const sheet = page.getByRole('dialog', { name: 'Cancel this order?' });
    await expect(sheet).toBeVisible();
    await tap(page, sheet.getByRole('button', { name: 'Cancel order' }));
    await expect(page.locator('body')).toContainText('Your order was cancelled.');
    await expect(main).toContainText('Cancelled by you');

    const [order] = await orders(page.request, email);
    expect(order.status).toBe('cancelled');
    expect((await variant(page.request, sku)).stock).toBe(before);
});

test('a price changed during checkout shows the new total before the order is placed', async ({ page }, testInfo) => {
    const email = shopper(testInfo, 'price');
    // A piece in no set and no other test's price check: changing its price affects only this test.
    const [finish, sku] = isPhone(testInfo) ? ['Natural Teak', 'FS-STO01-NATE-200CM'] : ['Smoked Teak', 'FS-STO01-SMTE-200CM'];
    await signIn(page, email);
    await addToBag(page, '/products/nusa-fluted-sideboard', { options: [finish, '200 cm'] });
    await page.goto('/checkout');
    await choosePickup(page);
    await agreeToTerms(page);
    const price = (await variant(page.request, sku)).price;
    const shown = await checkoutTotal(page);

    // The store raises the price while the shopper is on the checkout page.
    const raised = price + 500000;
    await setVariant(page.request, sku, { price: raised });

    // Place order is refused once; the page says what changed and shows the new, higher total.
    await tap(page, page.locator('.commerce-checkout__submit'));
    await expect(page.locator('body')).toContainText(`changed from ${rupiah(price)} to ${rupiah(raised)}`);
    await expect(page).toHaveURL(/\/checkout$/);
    const now = await checkoutTotal(page);
    expect(now).toBeGreaterThan(shown);
    await expect(page.locator('body')).toContainText(`Your order changed. The new total is ${rupiah(now)}.`);
    await expect(page.locator('[data-commerce-summary] .commerce-totals__total').first()).toContainText(rupiah(now));
    expect(await orders(page.request, email)).toHaveLength(0);

    // The next tap places it at the price on screen.
    await placeOrder(page);
    const [order] = await orders(page.request, email);
    expect(order.items).toMatchObject([{ sku, quantity: 1, unit_price: raised }]);
});

test('a double tap on Place order makes one order', async ({ page }, testInfo) => {
    const email = shopper(testInfo, 'double');
    const [finish, sku] = isPhone(testInfo) ? ['Natural Teak', 'FS-DEC01-NATE'] : ['Smoked Teak', 'FS-DEC01-SMTE'];
    const before = (await variant(page.request, sku)).stock;
    await signIn(page, email);
    await addToBag(page, '/products/lengkung-floor-mirror', { options: [finish] });
    await page.goto('/checkout');
    await choosePickup(page);
    await agreeToTerms(page);
    await checkoutTotal(page);

    // Two real presses 60 ms apart on the button (no waiting in between, as a nervous thumb does).
    const button = page.locator('.commerce-checkout__submit');
    await button.scrollIntoViewIfNeeded();
    const box = await button.boundingBox();
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    if (isPhone(testInfo)) {
        await page.touchscreen.tap(x, y);
        await page.waitForTimeout(60);
        await page.touchscreen.tap(x, y).catch(() => {});
    } else {
        await page.mouse.dblclick(x, y, { delay: 60 });
    }
    await expect(page).toHaveURL(/\/order\/[^/]+$/, { timeout: 15_000 });

    expect(await orders(page.request, email)).toHaveLength(1);
    expect((await variant(page.request, sku)).stock).toBe(before - 1);
});

test('the same checkout sent twice at once by the browser makes one order', async ({ page }, testInfo) => {
    const email = shopper(testInfo, 'twice');
    const sku = isPhone(testInfo) ? 'FS-BED01-NATE-QUEEN' : 'FS-BED01-SMTE-QUEEN';
    const options = [isPhone(testInfo) ? 'Natural Teak' : 'Smoked Teak', 'Queen'];
    const before = (await variant(page.request, sku)).stock;
    await signIn(page, email);
    await addToBag(page, '/products/teduh-bed', { options });
    await page.goto('/checkout');
    await choosePickup(page);
    await agreeToTerms(page);
    await checkoutTotal(page);

    // Past every button guard: two identical POSTs leave at the same moment (a resent request).
    const statuses = await checkoutForm(page).evaluate(async (form) => {
        const data = new FormData(form);
        data.set('action', 'place');
        // getAttribute: form.action is the form's "action" button (named elements shadow form properties).
        const send = () => fetch(form.getAttribute('action'), { method: 'POST', body: data, credentials: 'same-origin' }).then((r) => r.status);
        return Promise.all([send(), send()]);
    });
    expect(statuses).toEqual([200, 200]); // both end on a page: the order, or checkout saying it's placed

    expect(await orders(page.request, email)).toHaveLength(1);
    expect((await variant(page.request, sku)).stock).toBe(before - 1);
});

test('Back after placing an order does not place it again', async ({ page }, testInfo) => {
    const email = shopper(testInfo, 'back');
    await signIn(page, email);
    await addToBag(page, '/products/sora-table-lamp');
    await page.goto('/checkout');
    await choosePickup(page);
    await placeOrder(page);
    const orderUrl = page.url();
    const [order] = await orders(page.request, email);

    // Back lands on an empty bag (checkout has nothing left to pay for), never a second order.
    await page.goBack();
    await expect(page).not.toHaveURL(orderUrl);
    await expect(page.locator('.commerce-checkout__submit')).toHaveCount(0);
    await expect(page.locator('main')).toContainText(/empty/i);
    expect(await orders(page.request, email)).toHaveLength(1);

    // Forward again shows the same order.
    await page.goForward();
    await expect(page.locator('main')).toContainText(order.number);
    expect(await orders(page.request, email)).toHaveLength(1);
});
