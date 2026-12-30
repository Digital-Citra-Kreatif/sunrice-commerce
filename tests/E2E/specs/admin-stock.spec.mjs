import { expect, test } from '@playwright/test';
import { isPhone, setVariant, signInStaff, tap, variant } from '../support/store.mjs';

// Shop → Inventory → Adjust stock: the box keeps what is typed, and what is saved is what it says.
const skuFor = (testInfo) => (isPhone(testInfo) ? 'FS-BED02-NATE' : 'FS-BED02-SMTE');

test('what is typed in Adjust stock is what is saved', async ({ page, request }, testInfo) => {
    const sku = skuFor(testInfo);
    await setVariant(request, sku, { stock: 206 });
    await signInStaff(page, testInfo, 'stock');
    await page.goto(`/admin/commerce/inventory?search=${sku}`);

    const dialog = page.getByRole('dialog');
    const quantity = page.locator('#adjust-quantity');
    const after = dialog.getByText('Stock after:').locator('strong');
    const open = () => tap(page, page.getByRole('row').filter({ hasText: sku }).getByText(sku));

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
