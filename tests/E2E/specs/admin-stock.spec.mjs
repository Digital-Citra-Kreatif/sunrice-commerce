import { expect, test } from '@playwright/test';
import { isPhone, setVariant, signInStaff, tap, variant } from '../support/store.mjs';

// Shop → Inventory → Adjust stock: the box keeps what is typed, and what is saved is what it says.
// They change the same product, so not at the same time.
test.describe.configure({ mode: 'default' });
const skuFor = (testInfo) => (isPhone(testInfo) ? 'FS-BED02-NATE' : 'FS-BED02-SMTE');

test('what is typed in Adjust stock is what is saved', async ({ page, request }, testInfo) => {
    const sku = skuFor(testInfo);
    await setVariant(request, sku, { stock: 206 });
    await signInStaff(page, testInfo, 'stock');
    await page.goto(`/admin/commerce/inventory?search=${sku}`);

    const dialog = page.getByRole('dialog');
    const quantity = page.locator('#adjust-quantity');
    const after = dialog.getByText('Stock after:').locator('strong');
    const open = () => tap(page, page.getByRole('row').filter({ hasText: sku }).getByRole('button', { name: /^Adjust stock of / }));

    await open();
    // Empty: nothing changes yet. A minus on its own isn't a number yet.
    await expect(after).toHaveText('206');
    await quantity.pressSequentially('-');
    await expect(quantity).toHaveValue('-');
    await expect(after).toHaveText('—');
    await quantity.pressSequentially('5');
    await expect(quantity).toHaveValue('-5');
    await expect(after).toHaveText('201');
    await dialog.getByRole('button', { name: 'Save' }).click();
    await expect(dialog).toBeHidden();
    expect((await variant(request, sku)).stock).toBe(201);

    await open();
    await quantity.pressSequentially('5');
    await expect(after).toHaveText('206');
    await dialog.getByRole('button', { name: 'Save' }).click();
    await expect(dialog).toBeHidden();
    expect((await variant(request, sku)).stock).toBe(206);

    // Not a whole number: refused, with the text and the dialog still there.
    await open();
    for (const text of ['', '-', '1.5', '5 pcs']) {
        await quantity.fill(text);
        await dialog.getByRole('button', { name: 'Save' }).click();
        await expect(dialog.getByRole('alert')).toHaveText('Type a whole number.');
        await expect(quantity).toHaveValue(text);
    }
    expect((await variant(request, sku)).stock).toBe(206);

    // Pasted, with a space around it and the long minus of a spreadsheet.
    await quantity.fill('');
    await quantity.evaluate((input) => {
        input.focus();
        document.execCommand('insertText', false, ' −6 ');
    });
    await expect(after).toHaveText('200');
    await dialog.getByRole('button', { name: 'Save' }).click();
    await expect(dialog).toBeHidden();
    expect((await variant(request, sku)).stock).toBe(200);
});

test('stock can be adjusted with the keyboard alone', async ({ page, request }, testInfo) => {
    const sku = skuFor(testInfo);
    await signInStaff(page, testInfo, 'stock');
    await setVariant(request, sku, { stock: 206 });
    await page.goto(`/admin/commerce/inventory?search=${sku}`);
    const row = page.getByRole('row').filter({ hasText: sku });
    const name = (await row.getByRole('link').innerText()).trim();
    await expect(row.getByRole('link')).toHaveAttribute('href', /\/entries\/\d+\/edit$/);

    // Tab goes from the product's name to its stock, which opens the same dialog, and to its menu.
    const menu = page.getByRole('button', { name: `Actions for ${name}` });
    await row.getByRole('link').focus();
    await page.keyboard.press('Tab');
    await expect(row.getByRole('button', { name: `Adjust stock of ${name}: 206` })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(menu).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitem', { name: 'Adjust stock' })).toBeFocused();
    await expect(page.getByRole('menuitem', { name: 'Edit product' })).toBeVisible();
    await page.keyboard.press('Enter');
    await page.getByLabel('Units (+/−)').focus();
    await page.keyboard.type('-6');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(menu).toBeFocused();
    expect((await variant(request, sku)).stock).toBe(200);
});

test('a menu that closes slowly does not take what is typed in Adjust stock', async ({ page, request }, testInfo) => {
    const sku = skuFor(testInfo);
    await signInStaff(page, testInfo, 'stock');
    await setVariant(request, sku, { stock: 206 });
    await page.goto(`/admin/commerce/inventory?search=${sku}`);
    await page.addStyleTag({ content: '[role="menu"][data-state="closed"] { animation-duration: 1500ms !important; }' });
    await tap(page, page.getByRole('row').filter({ hasText: sku }).getByRole('button', { name: /^Actions for / }));
    await page.getByRole('menuitem', { name: 'Adjust stock' }).press('Enter');
    const quantity = page.locator('#adjust-quantity');
    await quantity.focus();
    await page.keyboard.type('-');
    await expect(page.locator('[role="menu"]')).toHaveCount(0);
    await page.keyboard.type('6');
    await expect(quantity).toHaveValue('-6');
});
