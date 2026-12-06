import { defineConfig } from '@playwright/test';

// Commerce's real-browser suite: the money flows of a fresh Furnishop demo store, on a phone and on
// a desktop. See docs/testing-e2e.md. Build the store once with tests/E2E/bin/install; every run
// serves it from a fresh copy of its database (tests/E2E/bin/serve).
const port = Number(process.env.E2E_PORT ?? 8790);
const baseURL = process.env.E2E_BASE_URL ?? `http://127.0.0.1:${port}`;

export default defineConfig({
    testDir: './specs',
    outputDir: '../../test-results/e2e',
    timeout: 60_000,
    expect: { timeout: 8_000 },
    fullyParallel: true,
    workers: Number(process.env.E2E_WORKERS ?? 3),
    // A failure is a failure: a retry would hide a flaky money flow.
    retries: 0,
    forbidOnly: !!process.env.CI,
    reporter: process.env.CI
        ? [['list'], ['html', { outputFolder: '../../playwright-report', open: 'never' }], ['github']]
        : [['list'], ['html', { outputFolder: '../../playwright-report', open: 'never' }]],
    use: {
        baseURL,
        locale: 'en-US',
        timezoneId: 'Asia/Jakarta',
        screenshot: 'only-on-failure',
        video: 'retain-on-failure',
        trace: 'retain-on-failure',
        actionTimeout: 10_000,
        navigationTimeout: 20_000,
    },
    projects: [
        {
            name: 'phone',
            use: {
                browserName: 'chromium',
                viewport: { width: 390, height: 844 },
                deviceScaleFactor: 2,
                isMobile: true,
                hasTouch: true,
                userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
            },
        },
        {
            name: 'desktop',
            use: {
                browserName: 'chromium',
                viewport: { width: 1440, height: 900 },
            },
        },
    ],
    webServer: process.env.E2E_BASE_URL ? undefined : {
        command: 'tests/E2E/bin/serve',
        cwd: '../..',
        url: `${baseURL}/_e2e/mail`,
        reuseExistingServer: false,
        timeout: 60_000,
        stdout: 'ignore',
        stderr: 'pipe',
    },
});
