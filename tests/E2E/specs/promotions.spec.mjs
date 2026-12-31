import { expect, test } from '@playwright/test';
import {
    addToBag, money, checkoutForm, checkoutTotal, choosePickup, freezeClock, isPhone, orders, placeOrder, rupiah,
    setPoints, points, shopper, signIn, submitAdd, tap, agreeToTerms,
} from '../support/store.mjs';

// Vouchers, points, bundles and flash sales: every discount must reach the order the shopper places.

test('a removed store voucher typed back is in the order placed with the first tap', async ({ page }, testInfo) => {
    const email = shopper(testInfo, 'voucher-use');
    const [finish, sku] = isPhone(testInfo) ? ['Natural Teak', 'FS-STO01-NATE-160CM'] : ['Smoked Teak', 'FS-STO01-SMTE-160CM'];
    await signIn(page, email);
    await addToBag(page, '/products/nusa-fluted-sideboard', { options: [finish, '160 cm'] });
    await page.goto('/checkout');
    await choosePickup(page);
    await agreeToTerms(page);
    // WELCOME10 (first order, 10% up to Rp1.000.000) is listed: it applies by itself (0.6.83).
    const offer = page.getByRole('region', { name: 'Apply a voucher' });
    const welcome = offer.locator('.commerce-voucher-chip--auto', { hasText: 'WELCOME10' });
    await expect(welcome).toBeVisible();
    await expect(welcome).not.toContainText('Applied automatically');
    // ONGKIR (applied in the bag, from Rp5.000.000) goes: pickup is free anyway.
    await expect(offer.locator('.commerce-voucher-chip', { hasText: 'ONGKIR' })).toHaveCount(0);
    expect(await checkoutTotal(page)).toBe(9200000 - 920000);

    // Removed, it stays out (its ticket in the store vouchers list offers Use again, 0.6.142); typed back, once
    // its total shows, ONE tap on Place order places the order with it (the "needs two taps" bug, 0.6.59).
    await tap(page, offer.getByRole('button', { name: 'Remove voucher WELCOME10' }));
    await expect(offer.locator('.commerce-voucher-chip')).toHaveCount(0);
    expect(await checkoutTotal(page)).toBe(9200000);
    await expect(offer.locator('[data-commerce-voucher-offer="WELCOME10"] .commerce-voucher__action--use')).toBeAttached();
    await offer.getByRole('textbox', { name: 'Voucher code' }).fill('WELCOME10');
    await tap(page, offer.getByRole('button', { name: 'Apply' }));
    await expect(offer).toContainText('Code WELCOME10 applied.');
    await expect(offer.locator('.commerce-voucher-chip--auto')).toHaveCount(0);
    expect(await checkoutTotal(page)).toBe(9200000 - 920000);
    await tap(page, page.locator('.commerce-checkout__submit'));
    await expect(page).toHaveURL(/\/order\/[^/]+$/, { timeout: 15_000 });

    const list = await orders(page.request, email);
    expect(list).toHaveLength(1);
    expect(list[0].items[0].sku).toBe(sku);
    expect(list[0].discount_total).toBe(920000);
    expect(list[0].total - list[0].subtotal + list[0].discount_total).toBeLessThan(1000); // only the unique code on top
    await expect(page.locator('main')).toContainText(rupiah(920000));
});

test('a typed voucher code is in the order placed with the first tap', async ({ page }, testInfo) => {
    const email = shopper(testInfo, 'voucher-typed');
    const [finish, sku] = isPhone(testInfo) ? ['Oatmeal Linen', 'FS-SOF01-OALI-2SEATER'] : ['Sage Linen', 'FS-SOF01-SALI-2SEATER'];
    await signIn(page, email);
    await addToBag(page, '/products/senja-sofa', { options: [finish, '2-Seater'] });
    await page.goto('/checkout');
    await choosePickup(page);
    await agreeToTerms(page);
    // The listed first-order WELCOME10 applies by itself; removed, it's offered with a Use button.
    const offer = page.getByRole('region', { name: 'Apply a voucher' });
    await expect(offer.locator('.commerce-voucher-chip--auto', { hasText: 'WELCOME10' })).toBeVisible();
    await tap(page, offer.getByRole('button', { name: 'Remove voucher WELCOME10' }));
    await expect(offer.locator('.commerce-voucher-chip')).toHaveCount(0);
    // Rp10.950.000 reaches the automatic "Belanja 20jt" tier (5% from Rp10.000.000).
    const before = await checkoutTotal(page);
    expect(before).toBe(10950000 - 547500);

    // FURNI10 (private): 10% up to Rp1.500.000 from Rp3.000.000, typed while the store vouchers list is
    // there (its tickets' "Use" buttons share the field's name; they sent an empty code before 0.6.65).
    // Applied, then one tap on Place order.
    await expect(offer.locator('[data-commerce-voucher-offers] li.commerce-voucher').first()).toBeAttached();
    await offer.getByRole('textbox', { name: 'Voucher code' }).fill('FURNI10');
    await tap(page, offer.getByRole('button', { name: 'Apply' }));
    await expect(offer).toContainText('Code FURNI10 applied.');
    await expect(offer).not.toContainText('field is required');
    const after = await checkoutTotal(page);
    expect(after).toBeLessThan(before);
    await tap(page, page.locator('.commerce-checkout__submit'));
    await expect(page).toHaveURL(/\/order\/[^/]+$/, { timeout: 15_000 });

    const list = await orders(page.request, email);
    expect(list).toHaveLength(1);
    expect(list[0].items[0].sku).toBe(sku);
    expect(list[0].subtotal - list[0].discount_total).toBe(after);
    await expect(page.locator('main .commerce-totals').first()).toContainText(rupiah(list[0].discount_total - 547500));
});

test('loyalty points pay part of the order', async ({ page }, testInfo) => {
    const email = shopper(testInfo, 'points');
    const [finish, sku] = isPhone(testInfo) ? ['Ivory Bouclé', 'FS-SOF02-IVBO'] : ['Charcoal Bouclé', 'FS-SOF02-CHBO'];
    await signIn(page, email);
    await setPoints(page.request, email, 250000);
    await addToBag(page, '/products/dago-corner-sofa', { options: [finish] });
    await page.goto('/checkout');
    await choosePickup(page);
    const before = await checkoutTotal(page);

    const box = page.getByRole('group', { name: 'Loyalty points' });
    await expect(box).toContainText('250.000 points');
    // The switch's label (0.6.122's points card also has "Points to use" and "Use max").
    await tap(page, box.getByText('Use points', { exact: true }));
    await expect.poll(() => checkoutTotal(page)).toBe(before - 250000);
    await placeOrder(page);

    const [order] = await orders(page.request, email);
    expect(order.items[0].sku).toBe(sku);
    expect(order.total - (before - 250000)).toBeGreaterThan(0); // + unique code
    expect(order.total - (before - 250000)).toBeLessThan(1000);
    // The points are spent: the balance is 0 and the history shows the 250.000 used for this order.
    expect(await points(page.request, email)).toBe(0);
    await page.goto('/account/points');
    await expect(page.locator('main')).toContainText(order.number);
    await expect(page.locator('main')).toContainText('250.000');
});

test('a set with chosen finishes is priced and bagged with those pieces', async ({ page }) => {
    await page.goto('/products/surya-dining-set');
    const form = page.locator('form[data-commerce-add]').first();
    const table = form.getByRole('combobox', { name: /Surya Dining Table/ });
    const chairs = form.getByRole('combobox', { name: /Aruna Dining Chair/ });
    const subtotal = page.locator('[data-commerce-subtotal-value]').first();
    const pdpBefore = await subtotal.innerText();

    // A sold-out combination is marked; choose the 200 cm smoked table (+Rp1.500.000).
    await expect(table.locator('option', { hasText: 'Smoked Teak / 240 cm' })).toContainText('sold out');
    await table.selectOption({ label: `Smoked Teak / 200 cm (+${rupiah(1500000)})` });
    await chairs.selectOption({ label: 'Natural Teak' });
    await expect(subtotal).not.toHaveText(pdpBefore);
    const setPrice = await subtotal.innerText();
    // 12% off the pieces: (Rp10.400.000 + 6 × Rp1.950.000) × 0.88.
    expect(setPrice).toBe(rupiah((10400000 + 6 * 1950000) * 0.88));
    await submitAdd(page, form);

    await page.goto('/cart');
    const line = page.locator('[data-commerce-cart-lines]').first();
    await expect(line).toContainText('Surya Dining Set');
    await expect(line).toContainText('Smoked Teak / 200 cm');
    await expect(line).toContainText('Natural Teak');
    await expect(line.locator('.commerce-cart__total').first()).toContainText(setPrice);
    // Rp19.448.000 also reaches the automatic "Belanja 20jt" tier (5% from Rp10.000.000).
    await expect(page.locator('[data-commerce-summary] .commerce-totals__total')).toContainText(rupiah(money(setPrice) * 0.95));
});

test('a flash sale shows its price and a countdown that follows the clock', async ({ page }, testInfo) => {
    const [finish, sku] = isPhone(testInfo) ? ['Ivory Bouclé', 'FS-CHR01-IVBO'] : ['Charcoal Bouclé', 'FS-CHR01-CHBO'];
    // The demo's Year-End sale runs a week from install; freeze both clocks 1 day 2:03:04 before its end.
    await page.goto('/products/kala-lounge-chair');
    const ends = new Date(await page.locator('.commerce-flash [data-commerce-countdown]').first().getAttribute('data-commerce-countdown'));
    const at = new Date(ends.getTime() - ((26 * 60 + 3) * 60 + 4) * 1000);
    await freezeClock(page, at);

    await page.goto('/products/kala-lounge-chair');
    const flash = page.locator('.commerce-flash').first();
    await expect(flash).toContainText('Year-End Flash Sale');
    await expect(flash.locator('.commerce-countdown__clock')).toHaveText('1 day 02:03:04');
    const price = page.locator('[data-commerce-price]').first();
    await expect(price).toContainText(rupiah(4650000 * 0.85));

    await page.clock.setFixedTime(new Date(at.getTime() + 61_000));
    await expect(flash.locator('.commerce-countdown__clock')).toHaveText('1 day 02:02:03');

    await addToBag(page, '/products/kala-lounge-chair', { options: [finish] });
    await page.goto('/cart');
    const line = page.locator('[data-commerce-cart-lines] tr', { hasText: 'Kala Lounge Chair' }).first();
    await expect(line.locator('.commerce-cart__total')).toContainText(rupiah(4650000 * 0.85));

    // After the end the regular price is back, in the bag too.
    await freezeClock(page, new Date(ends.getTime() + 1000));
    await page.goto('/products/kala-lounge-chair');
    await expect(page.locator('.commerce-flash')).toHaveCount(0);
    await page.goto('/cart');
    await expect(page.locator('[data-commerce-cart-lines] tr', { hasText: 'Kala Lounge Chair' }).first().locator('.commerce-cart__total')).toContainText(rupiah(4650000));
    expect(sku).toMatch(/^FS-CHR01-/);
});

test('product-page vouchers are tickets, and a listed code applies by itself on a one-line chip, removed and used again (0.6.142)', async ({ page }) => {
    await page.goto('/products/senja-sofa');
    await tap(page, page.locator('[data-commerce-voucher-open]', { hasText: 'Free shipping' }).first());
    const ongkir = page.locator('dialog[open] .commerce-voucher', { hasText: 'Free shipping' });
    await expect(ongkir.locator('.commerce-voucher__summary')).toHaveText(`Min. spend ${rupiah(5000000)}`);
    await expect(page.locator('dialog[open]')).not.toContainText('ONGKIR');
    await expect(page.locator('dialog[open] button[type=submit]')).toHaveCount(0);

    // The sofa takes the bag past Rp5.000.000: ONGKIR applies by itself, once, on a one-line chip.
    await addToBag(page, '/products/senja-sofa');
    await page.goto('/cart');
    const chips = page.locator('.commerce-voucher-chip');
    await expect(chips).toHaveCount(1);
    await expect(chips.first()).toContainText('ONGKIR');
    await expect(chips.first()).not.toContainText('Applied automatically');
    expect((await chips.first().boundingBox()).height).toBeLessThan(48);

    // 0.6.142: the cart's "See store vouchers" list shows the same tickets: ONGKIR marked Applied with Remove, no code.
    await tap(page, page.getByRole('button', { name: /See store vouchers/ }));
    const sheet = page.locator('dialog[open]');
    const applied = sheet.locator('.commerce-voucher--applied', { hasText: 'Free shipping' });
    await expect(applied.locator('.commerce-voucher__note')).toHaveText('Applied');
    await expect(applied.getByRole('button', { name: 'Remove voucher: Free shipping' })).toBeVisible();
    await expect(applied.locator('.commerce-voucher__summary')).toHaveText(`Min. spend ${rupiah(5000000)}`);
    await expect(sheet.locator('.commerce-voucher').first()).toBeVisible();
    await expect(sheet.locator('.commerce-dialog__body')).not.toContainText('ONGKIR');
    // Removed from the ticket, it offers Use; Use applies it again.
    await tap(page, applied.getByRole('button', { name: 'Remove voucher: Free shipping' }));
    await expect(page.locator('.commerce-voucher-chip')).toHaveCount(0);
    await tap(page, page.getByRole('button', { name: /See store vouchers/ }));
    await tap(page, page.locator('dialog[open]').getByRole('button', { name: 'Use voucher: Free shipping' }));
    await expect(page.locator('.commerce-voucher-chip', { hasText: 'ONGKIR' })).toHaveCount(1);
});
