import { expect, test } from '@playwright/test';
import { signInStaff } from '../support/store.mjs';

// Two staff members in the same voucher: the later save is refused, nothing typed is lost, and the person chooses.
test('two people saving the same voucher', async ({ page: first, browser }, testInfo) => {
    test.setTimeout(120_000);
    const code = `TWO${testInfo.project.name.replace(/\W/g, '').toUpperCase()}${Date.now() % 100000}`;
    const context = await browser.newContext(testInfo.project.use);
    const second = await context.newPage();
    const name = (page) => page.getByLabel('Name', { exact: false }).first();
    const save = (page) => page.getByRole('button', { name: 'Save', exact: true }).first().click();
    const conflict = (page) => page.getByRole('alert').filter({ hasText: 'saved this after you opened it' });
    const saved = async (page, action) => {
        const answer = page.waitForResponse((r) => r.request().method() === 'PUT');
        await action();
        await answer;
        // Until the page has heard the answer, another save is ignored.
        await expect(page.getByRole('button', { name: 'Save', exact: true }).first()).toBeEnabled();
    };

    await signInStaff(first, testInfo, 'two-a');
    await first.goto('/admin/commerce/vouchers/create');
    await name(first).fill('Payday');
    await first.locator('input[id*="code"]').first().fill(code);
    await first.locator('input[id*="percent"]').first().fill('10');
    await save(first);
    await expect(first).toHaveURL(/\/vouchers\/\d+\/edit$/);
    const url = first.url();

    await signInStaff(second, testInfo, 'two-b');
    await second.goto(url);
    await expect(name(second)).toHaveValue('Payday');

    // The first person saves twice in a row: never refused.
    await name(first).fill('Payday 1');
    await saved(first, () => save(first));
    await name(first).fill('Payday 2');
    await saved(first, () => name(first).press('Control+s'));
    await expect(conflict(first)).toHaveCount(0);

    // The second, who opened it before that, is refused and keeps what they typed. Trying again doesn't slip through.
    await name(second).fill('Weekend');
    await saved(second, () => save(second));
    await expect(conflict(second)).toBeInViewport();
    await expect(name(second)).toHaveValue('Weekend');
    await saved(second, () => save(second));
    await expect(conflict(second)).toBeVisible();

    // Load theirs, then save again: accepted.
    await conflict(second).getByRole('button', { name: 'Load theirs' }).click();
    await expect(conflict(second)).toHaveCount(0);
    await expect(name(second)).toHaveValue('Payday 2');
    await name(second).fill('Payday 3');
    await saved(second, () => save(second));
    await expect(conflict(second)).toHaveCount(0);

    // Now the first person is behind: mine anyway, asked first.
    await name(first).fill('Mine');
    await saved(first, () => save(first));
    await conflict(first).getByRole('button', { name: 'Save mine anyway' }).click();
    const question = first.getByRole('alertdialog');
    await expect(question).toContainText('Save your version over theirs?');
    await saved(first, () => question.getByRole('button', { name: 'Save mine anyway' }).click());
    await expect(conflict(first)).toHaveCount(0);
    await second.goto(url);
    await expect(name(second)).toHaveValue('Mine');
    await context.close();
});
