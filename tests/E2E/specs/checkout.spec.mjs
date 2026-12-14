import { expect, test } from '@playwright/test';
import {
    addToBag, checkoutForm, checkoutTotal, choosePickup, isPhone, orders, phoneFor, placeOrder, rupiah, shopper,
    signIn, signInWithCode, summaryTotal, tap, variant,
} from '../support/store.mjs';

// The main money flows, as a new shopper does them on a phone and on a desktop.

test('guest browses, buys a bulk quantity, signs in with a code and pays by bank transfer for pickup', async ({ page }, testInfo) => {
    const email = shopper(testInfo, 'main');
    const [finish, sku] = isPhone(testInfo) ? ['Smoked Teak', 'FS-DIN02-SMTE'] : ['Natural Teak', 'FS-DIN02-NATE'];
    const stockBefore = (await variant(page.request, sku)).stock;

    // Browse as a guest: home → catalog → product card.
    await page.goto('/');
    await expect(page.locator('#fs-home-title')).toBeVisible();
    await page.goto('/products');
    await tap(page, page.locator('a[href$="/products/aruna-dining-chair"]').first());
    await expect(page).toHaveURL(/\/products\/aruna-dining-chair/);
    await expect(page.locator('h1')).toContainText('Aruna Dining Chair');

    // A finish and 4 pieces: the -5% bulk row lights up and the live subtotal under the buy
    // controls shows the total and the saving.
    const form = page.locator('form[data-commerce-add]').first();
    const option = form.locator(`input[data-label="${finish}"]`);
    await tap(page, form.locator(`label[for="${await option.getAttribute('id')}"]`));
    await expect(option).toBeChecked();
    const qty = form.locator('input[name="quantity"]');
    for (let n = 2; n <= 4; n++) {
        await tap(page, form.locator('[data-commerce-step="1"]'));
        await expect(qty).toHaveValue(String(n));
    }
    const subtotal = page.locator('[data-commerce-subtotal]').first();
    await expect(subtotal.locator('[data-commerce-subtotal-value]')).toHaveText(rupiah(4 * 1852500));
    await expect(subtotal.locator('[data-commerce-subtotal-saving]')).toContainText(rupiah(4 * 97500));
    await expect(page.locator('.commerce-tiers__row.is-active')).toHaveAttribute('data-min', '4');

    const added = page.waitForResponse((r) => new URL(r.url()).pathname.endsWith('/cart/items') && r.request().method() === 'POST');
    await tap(page, form.locator('button[type="submit"]'));
    expect((await added).ok()).toBeTruthy();
    await expect(page.locator('[data-commerce-cart-count]').first()).toHaveText('4');

    // The bag: the chosen finish, 4 pieces at the bulk price.
    await page.goto('/cart');
    const line = page.locator('[data-commerce-cart-lines] tr', { hasText: 'Aruna Dining Chair' }).first();
    await expect(line).toContainText(finish);
    await expect(line.locator('input[name="quantity"]')).toHaveValue('4');
    await expect(line.locator('.commerce-cart__total')).toContainText(rupiah(4 * 1852500));

    // Checkout needs an account: sign in with the emailed code (it creates the account) and land back on checkout.
    await tap(page, page.locator('[data-commerce-summary] a[href$="/checkout"]').first());
    await signInWithCode(page, email);
    await expect(page).toHaveURL(/\/checkout$/);

    // Pickup asks for no address; bank transfer.
    await choosePickup(page);
    await expect(checkoutForm(page).getByRole('group', { name: /Shipping address/ })).toHaveCount(0);
    await tap(page, checkoutForm(page).getByText('Bank transfer (BCA or Mandiri)').first());
    // Signed in for a first order: the listed WELCOME10 (10%) applies by itself (0.6.83).
    // ONGKIR (free delivery, applied in the bag) goes: pickup is free anyway.
    const vouchers = page.getByRole('region', { name: 'Apply a voucher' });
    await expect(vouchers.locator('.commerce-voucher-chip--auto', { hasText: 'WELCOME10' })).toBeVisible();
    await expect(vouchers.locator('.commerce-voucher-chip', { hasText: 'ONGKIR' })).toHaveCount(0);
    expect(await checkoutTotal(page)).toBe(4 * 1852500 - 741000);
    await placeOrder(page);

    // One order: pickup, bank transfer, a unique code (under Rp1.000) added to the goods.
    const list = await orders(page.request, email);
    expect(list).toHaveLength(1);
    const [order] = list;
    expect(order.items).toEqual([{ sku, quantity: 4, unit_price: 1852500, total: 4 * 1852500 - 741000 }]);
    expect(order.payment_method).toBe('bank_transfer');
    expect(order.shipping_total).toBe(0);
    expect(order.discount_total).toBe(741000);
    const uniqueCode = order.total - order.subtotal + order.discount_total;
    expect(uniqueCode).toBeGreaterThan(0);
    expect(uniqueCode).toBeLessThan(1000);
    expect((await variant(page.request, sku)).stock).toBe(stockBefore - 4);

    // The order page: number, the exact amount to transfer with its unique code, the bank account,
    // and the order time in the store's zone (Jakarta, "WIB"), like the payment deadline: since 0.6.141 in the
    // summary's facts (Placed · "10 December 2026, 15:08 WIB"), under a short "Thank you for your order" header.
    const main = page.locator('main');
    await expect(main).toContainText(order.number);
    await expect(main).toContainText('Pending payment');
    await expect(main.getByRole('region', { name: 'How to pay' })).toContainText(`Transfer exactly ${rupiah(order.total)}`);
    await expect(main).toContainText('7770 889 120');
    await expect(main.locator('.commerce-totals')).toContainText(`Unique code${rupiah(uniqueCode)}`);
    const jakarta = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
    await expect(main.locator('.commerce-order__hero h1')).toContainText('Thank you for your order');
    await expect(main.locator('.commerce-order-facts__number dd')).toContainText(order.number);
    await expect(main.locator('.commerce-order-facts__placed dd')).toContainText(new RegExp(`${jakarta}, \\d{2}:\\d{2} WIB`));

    // The invoice is offered before payment (Commerce ≥ 0.6.35) and is a real PDF.
    const invoice = main.locator('a[href*="/invoice"]').first();
    await expect(invoice).toBeVisible();
    const pdf = await page.request.get(await invoice.getAttribute('href'));
    expect(pdf.status()).toBe(200);
    expect(pdf.headers()['content-type']).toContain('pdf');
    expect((await pdf.body()).subarray(0, 4).toString()).toBe('%PDF');
});

test('delivery to an address adds the shipping cost to the total', async ({ page }, testInfo) => {
    const email = shopper(testInfo, 'delivery');
    const [finish, sku] = isPhone(testInfo) ? ['Natural Teak', 'FS-STO02-NATE'] : ['Smoked Teak', 'FS-STO02-SMTE'];
    await signIn(page, email);
    await addToBag(page, '/products/jura-bookshelf', { options: [finish] });
    await page.goto('/checkout');

    const form = checkoutForm(page);
    await tap(page, form.getByText('Delivery to an address').first());
    await tap(page, form.getByText('Add address').first());
    const dialog = page.getByRole('dialog', { name: 'Shipping address' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('textbox', { name: /Recipient name/ }).fill('QA Delivery');
    await dialog.getByRole('textbox', { name: /^Phone/ }).fill(phoneFor(email)); // its own: WELCOME10's per-customer limit counts phone numbers
    await dialog.getByRole('combobox', { name: /Province/ }).selectOption({ label: 'Jawa Barat' });
    const city = dialog.getByRole('combobox', { name: /City/ });
    await expect(city).toBeEnabled();
    await city.selectOption({ label: 'Kota Bandung' });
    const district = dialog.getByRole('combobox', { name: /District/ });
    await expect(district).toBeEnabled();
    await district.selectOption({ index: 1 });
    await dialog.getByRole('textbox', { name: /Street address/ }).fill('Jl. QA No. 1');
    await dialog.getByRole('textbox', { name: /Postal code/ }).fill('40135');
    await tap(page, dialog.getByRole('button', { name: 'Use this address' }));
    await expect(dialog).toBeHidden();

    // The weight-based rate (Rp8.000 a kg) is offered and chosen; the summary adds it.
    const rate = form.getByRole('radio', { name: /Two-person delivery and placement/ });
    await expect(rate).toBeVisible();
    if (!(await rate.isChecked())) {
        await tap(page, form.getByText('Two-person delivery and placement').first());
    }
    await expect(rate).toBeChecked();
    // The listed ONGKIR (free delivery from Rp5.000.000) applied by itself; removed, the rate is paid.
    const vouchers = page.getByRole('region', { name: 'Apply a voucher' });
    await expect(vouchers.locator('.commerce-voucher-chip--auto', { hasText: 'ONGKIR' })).toBeVisible();
    await tap(page, vouchers.getByRole('button', { name: 'Remove voucher ONGKIR' }));
    await expect(vouchers.locator('.commerce-voucher-chip', { hasText: 'ONGKIR' })).toHaveCount(0);
    const shippingRow = page.locator('[data-commerce-summary] .commerce-totals dt', { hasText: 'Shipping' }).first().locator('xpath=..');
    await expect(shippingRow).not.toContainText('Free');
    const total = await checkoutTotal(page);
    // WELCOME10 (10%, first order) still applies.
    expect(total).toBeGreaterThan(6900000 - 690000);

    await tap(page, form.getByText('Bank transfer (BCA or Mandiri)').first());
    await placeOrder(page);

    const [order] = await orders(page.request, email);
    expect(order.items).toEqual([{ sku, quantity: 1, unit_price: 6900000, total: 6900000 - 690000 }]);
    expect(order.shipping_total).toBe(total - 6900000 + 690000);
    expect(order.shipping_total).toBe(38 * 8000);
    expect(order.total - total).toBeGreaterThan(0); // the bank-transfer unique code
    expect(order.total - total).toBeLessThan(1000);
    await expect(page.locator('main')).toContainText(rupiah(order.shipping_total));
    await expect(page.locator('main')).toContainText(rupiah(order.total));
});
