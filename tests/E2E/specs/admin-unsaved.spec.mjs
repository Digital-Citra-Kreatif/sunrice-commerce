import { expect, test } from '@playwright/test';
import { orders, setVariant, shopper, signInStaff } from '../support/store.mjs';

const SKU = 'FS-CHR01-IVBO';

// Shop → Orders: leaving asks when something isn't saved, Ctrl+S saves but never sends, and an email to a customer is asked first.
test('an order, its note and its emails: nothing lost, nothing sent by accident', async ({ page, request }, testInfo) => {
    test.setTimeout(120_000);
    const email = shopper(testInfo, 'unsaved');
    const mails = async () => (await (await request.get('/_e2e/mail', { params: { to: email } })).json());
    const sent = async () => { const all = await mails(); return (all.data ?? all).length; };
    const leaving = page.getByRole('alertdialog');
    const leave = () => page.locator('a[href$="/admin/commerce/orders"]:visible').first().click();
    await setVariant(request, SKU, { stock: 50 });
    await signInStaff(page, testInfo, 'unsaved');

    // A new order: opened and left untouched, nobody is asked.
    await page.goto('/admin/commerce/orders/create');
    await page.locator('#m-email').waitFor();
    await leave();
    await expect(page).toHaveURL(/\/admin\/commerce\/orders$/);

    await page.goto('/admin/commerce/orders/create');
    await page.locator('#m-email').fill(email);
    await page.locator('#m-name').fill('Rina Wulandari');
    await page.getByLabel('Search products').fill(SKU);
    await page.getByRole('button', { name: new RegExp(SKU) }).click();
    await leave();
    await expect(leaving).toContainText('Leave without saving?');
    await leaving.getByRole('button', { name: 'Stay' }).click();
    await expect(page.locator('#m-name')).toHaveValue('Rina Wulandari');
    // Ctrl+S doesn't place it.
    await page.locator('#m-name').press('Control+s');
    await page.waitForTimeout(500);
    expect(await orders(request, email)).toHaveLength(0);
    await page.getByRole('button', { name: 'Create order' }).click();
    await expect(page).toHaveURL(/\/admin\/commerce\/orders\/\d+$/);
    expect(await orders(request, email)).toHaveLength(1);
    const orderUrl = page.url();

    // Its note: Ctrl+S adds an internal one, never one for the customer.
    const note = page.locator('#o-note');
    const timeline = page.getByRole('listitem');
    await note.fill('Call before delivery');
    await note.press('Control+s');
    await expect(timeline.filter({ hasText: 'Call before delivery' })).toBeVisible();
    await expect(note).toHaveValue('');
    const before = await sent();
    await note.fill('Your order is packed');
    await page.getByRole('checkbox', { name: 'Send to the customer' }).click();
    await expect(page.getByRole('button', { name: 'Send note' })).toBeVisible();
    await note.press('Control+s');
    await page.waitForTimeout(500);
    await expect(note).toHaveValue('Your order is packed');
    await expect(timeline.filter({ hasText: 'Your order is packed' })).toHaveCount(0);
    await leave();
    await leaving.getByRole('button', { name: 'Stay' }).click();
    await expect(note).toHaveValue('Your order is packed');
    await note.fill('');

    // The payment link: asked first, with the customer's name.
    const menu = page.getByRole('button', { name: 'More' }).first();
    await menu.click();
    await page.getByRole('menuitem', { name: 'Send payment link' }).click();
    await expect(leaving).toContainText(`Rina Wulandari (${email})`);
    await leaving.getByRole('button', { name: 'Cancel' }).click();
    await expect(leaving).toBeHidden();
    expect(await sent()).toBe(before);
    await menu.click();
    await page.getByRole('menuitem', { name: 'Send payment link' }).click();
    await leaving.getByRole('button', { name: 'Send payment link' }).click();
    await expect.poll(sent).toBe(before + 1);

    // Editing its products: Ctrl+S saves, once, and leaving afterwards doesn't ask.
    await page.goto(`${orderUrl}/edit`);
    const quantity = page.getByLabel('Quantity', { exact: true });
    await quantity.fill('2');
    await quantity.press('Control+s');
    await expect(page).toHaveURL(orderUrl);
    expect((await orders(request, email))[0].items[0].quantity).toBe(2);
});
