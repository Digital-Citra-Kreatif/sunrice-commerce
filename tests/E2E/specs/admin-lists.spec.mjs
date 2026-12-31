import { expect, test } from '@playwright/test';
import { isPhone, shopper, signInStaff } from '../support/store.mjs';

// Shop → Orders in Indonesian, whose words are longer: the amount stays in view beside the longest
// statuses, a long name and a quote's number.
test('the orders list shows every amount in full in Indonesian', async ({ page, request }, testInfo) => {
    test.skip(isPhone(testInfo), 'On a phone every order is a stacked row.');
    const email = shopper(testInfo, 'wide-orders');
    const order = { email, customer_name: 'Maximiliana Anastasia Kusumaningrum Wijayakusuma', total: 132850000 };
    for (const more of [
        { number: 'ORD-202612-9001', payment_status: 'awaiting_confirmation' },
        { number: 'ORD-202612-9002', payment_status: 'partially_refunded' },
        { type: 'quote', quote_number: 'Q-202612-9003', status: 'quoted' },
    ]) {
        expect((await request.post('/_e2e/orders', { form: { ...order, ...more } })).ok()).toBeTruthy();
    }
    await signInStaff(page, testInfo, 'lists', 'id');

    for (const width of [1400, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`/admin/commerce/orders?search=${encodeURIComponent(email)}`);
        const table = page.getByRole('table');
        await expect(table.getByText('Menunggu konfirmasi')).toBeVisible();
        await expect(table.getByText('Penawaran harga')).toBeVisible();
        // Nothing to scroll to: the last column ends inside the card.
        const { needs, has } = await table.evaluate((el) => ({ needs: el.scrollWidth, has: el.parentElement.clientWidth }));
        expect(needs, `at ${width}px`).toBeLessThanOrEqual(has);
        for (const amount of await table.getByText(/^Rp\s132\.850\.000$/).all()) await expect(amount).toBeInViewport({ ratio: 1 });
        await expect(table.getByText(/^Rp\s132\.850\.000$/)).toHaveCount(3);
    }
});
