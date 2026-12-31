import { expect } from '@playwright/test';

// Helpers shared by the specs: the store's test hooks (tests/E2E/support/E2eServiceProvider.php),
// money, sign-in by code and the steps every money flow repeats.

/** "Rp 7.410.000" → 7410000 (Indonesian thousands dots). */
export function money(text) {
    const digits = String(text).replace(/[^\d-]/g, '');
    if (digits === '') {
        throw new Error(`No amount in "${text}"`);
    }
    return Number(digits);
}

/** 7410000 → "Rp 7.410.000", as the store prints it (the space never breaks). */
export function rupiah(amount) {
    return `Rp\u00a0${Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

export function isPhone(testInfo) {
    return testInfo.project.name === 'phone';
}

/** A shopper address unique to this test and device, so first-order vouchers and points start clean. */
export function shopper(testInfo, name) {
    return `qa-${name}-${testInfo.project.name}${testInfo.repeatEachIndex ? `-${testInfo.repeatEachIndex}` : ''}@furnishop.test`;
}

/** A phone number unique to the shopper: vouchers limited "per customer" also count uses by phone. */
export function phoneFor(email) {
    let hash = 7;
    for (const char of email) {
        hash = (hash * 31 + char.charCodeAt(0)) % 100000000;
    }
    return `0812${String(hash).padStart(8, '0')}`;
}

/** Real input for the device: a touch tap on the phone, a mouse click on the desktop. */
export async function tap(page, locator) {
    await locator.scrollIntoViewIfNeeded();
    if (page.viewportSize().width < 800) {
        await locator.tap();
    } else {
        await locator.click();
    }
}

// --- Test hooks ----------------------------------------------------------------------------

export async function variant(request, sku) {
    const response = await request.get(`/_e2e/variants/${sku}`);
    expect(response.ok()).toBeTruthy();
    return response.json();
}

export async function setVariant(request, sku, values) {
    const response = await request.post(`/_e2e/variants/${sku}`, { form: values });
    expect(response.ok(), await response.text()).toBeTruthy();
    return response.json();
}

export async function setPoints(request, email, points) {
    const response = await request.post('/_e2e/points', { form: { email, points } });
    expect(response.ok(), await response.text()).toBeTruthy();
}

export async function points(request, email) {
    const response = await request.get(`/_e2e/points?email=${encodeURIComponent(email)}`);
    expect(response.ok()).toBeTruthy();
    return (await response.json()).points;
}

export async function orders(request, email) {
    const response = await request.get(`/_e2e/orders?email=${encodeURIComponent(email)}`);
    expect(response.ok()).toBeTruthy();
    return response.json();
}

/** Freezes the store's clock (server, by cookie) and the page's clock at the same instant. */
export async function freezeClock(page, at) {
    const url = new URL(page.context()._options.baseURL ?? 'http://127.0.0.1');
    await page.context().addCookies([{ name: 'e2e_now', value: encodeURIComponent(at.toISOString()), domain: url.hostname, path: '/' }]);
    await page.clock.setFixedTime(at);
}

// --- Sign-in ------------------------------------------------------------------------------

async function signInCode(request, email, after) {
    let code = null;
    await expect.poll(async () => {
        const mail = await (await request.get(`/_e2e/mail?to=${encodeURIComponent(email)}`)).json();
        const latest = mail.filter((m) => /sign-in code/i.test(m.subject)).slice(after).pop();
        code = latest?.subject.match(/(\d{6})\s*$/)?.[1] ?? null;
        return code;
    }, { message: `sign-in code for ${email}`, timeout: 10_000 }).not.toBeNull();
    return code;
}

/** The sign-in page is open (a protected page sent us there): sign in with an emailed code. */
export async function signInWithCode(page, email) {
    await expect(page).toHaveURL(/\/account\/login/);
    const before = (await (await page.request.get(`/_e2e/mail?to=${encodeURIComponent(email)}`)).json())
        .filter((m) => /sign-in code/i.test(m.subject)).length;
    const form = page.locator('form[action$="/account/login"]');
    await form.locator('input[name="email"]').fill(email);
    await tap(page, form.getByRole('button', { name: 'Email me a sign-in code' }));
    await expect(page).toHaveURL(/\/account\/login\/code/);
    const code = await signInCode(page.request, email, before);
    await page.getByRole('textbox', { name: 'Code' }).fill(code);
    await tap(page, page.getByRole('button', { name: 'Sign in' }));
    await expect(page).not.toHaveURL(/\/account\/login/);
}

/** Signs in first (a new shopper: the code creates the account), then opens `next`. */
export async function signIn(page, email, next = null) {
    await page.goto('/account/login');
    await signInWithCode(page, email);
    if (next) {
        await page.goto(next);
    }
}

// --- Shopping -----------------------------------------------------------------------------

/** Product page: pick option values by label, set the quantity with the + button, add to the bag. */
export async function addToBag(page, path, { options = [], quantity = 1 } = {}) {
    await page.goto(path);
    const form = page.locator('form[data-commerce-add]').first();
    for (const label of options) {
        await tap(page, form.locator(`label[for="${await form.locator(`input[data-label="${label}"]`).first().getAttribute('id')}"]`));
        await expect(form.locator(`input[data-label="${label}"]`).first()).toBeChecked();
    }
    const qty = form.locator('input[name="quantity"]');
    for (let n = 2; n <= quantity; n++) {
        await tap(page, form.locator('[data-commerce-step="1"]'));
        await expect(qty).toHaveValue(String(n));
    }
    await submitAdd(page, form);
    return form;
}

export async function submitAdd(page, form) {
    const added = page.waitForResponse((r) => new URL(r.url()).pathname.endsWith('/cart/items') && r.request().method() === 'POST');
    await tap(page, form.locator('button[type="submit"]').first());
    expect((await added).status()).toBeLessThan(400);
}

export function summaryTotal(page) {
    return page.locator('[data-commerce-summary] .commerce-totals__total').first();
}

/** Waits until checkout's summary has settled (no refresh in flight) and returns its total. */
export async function checkoutTotal(page) {
    const summary = page.locator('[data-commerce-summary]').first();
    await expect(summary).not.toHaveAttribute('aria-busy', 'true');
    // No update queued or in flight (commerce.js marks Place order aria-disabled meanwhile).
    await expect(page.locator('.commerce-checkout__submit')).not.toHaveAttribute('aria-disabled', 'true');
    return Number(await summary.getAttribute('data-commerce-total'));
}

export function checkoutForm(page) {
    return page.locator('form.commerce-checkout').first();
}

export async function choosePickup(page) {
    const form = checkoutForm(page);
    await tap(page, form.getByText('Collect from the Dago showroom').first());
    await expect(form.getByRole('radio', { name: /Collect from the Dago showroom/ })).toBeChecked();
    const name = form.getByRole('textbox', { name: /Full name/ });
    if ((await name.count()) && (await name.inputValue()) === '') {
        await name.fill('QA Shopper');
    }
    const phone = form.getByRole('textbox', { name: /Phone/ }).first();
    if ((await phone.count()) && (await phone.inputValue()) === '') {
        await phone.fill(phoneFor(await form.locator('input[name="email"]').first().inputValue().catch(() => '') || page.url()));
    }
}

export async function agreeToTerms(page) {
    const terms = page.getByRole('checkbox', { name: /I agree to the terms/ });
    if ((await terms.count()) && !(await terms.isChecked())) {
        await tap(page, terms);
        await expect(terms).toBeChecked();
    }
}

/** Taps the form's own Place order button once and waits for the order page. */
export async function placeOrder(page) {
    await agreeToTerms(page);
    await tap(page, page.locator('.commerce-checkout__submit'));
    await expect(page).toHaveURL(/\/order\/[^/]+$/, { timeout: 15_000 });
}

/** Signs in to the admin as a member of staff who may do everything, in the panel language `locale` names. */
export async function signInStaff(page, testInfo, name, locale = 'en') {
    const response = await page.request.post('/_e2e/staff', { form: { email: shopper(testInfo, name), locale } });
    expect(response.ok(), await response.text()).toBeTruthy();
    const { email, password } = await response.json();
    await page.goto('/admin/login');
    await page.locator('input[type="email"], input[name="email"]').fill(email);
    await page.locator('input[type="password"]').fill(password);
    await page.locator('button[type="submit"]').click();
    await expect(page).not.toHaveURL(/login/);
}
