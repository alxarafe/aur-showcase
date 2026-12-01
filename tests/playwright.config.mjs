import { defineConfig } from '@playwright/test';
export default defineConfig({
    testDir: '.', testMatch: '**/*.spec.mjs', workers: 1, retries: 0, forbidOnly: true,
    outputDir: '/artifacts/browser-results',
    reporter: [['list'], ['json', { outputFile: '/artifacts/browser-results.json' }], ['html', { outputFolder: '/artifacts/browser-report', open: 'never' }]],
    use: { browserName: 'chromium', baseURL: 'http://127.0.0.1:4173', locale: 'es-ES', timezoneId: 'Europe/Madrid',
        reducedMotion: 'reduce', screenshot: 'only-on-failure', trace: 'retain-on-failure' },
    projects: [
        { name: 'desktop', use: { viewport: { width: 1440, height: 1000 } } },
        { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    ],
    webServer: { command: 'node serve.mjs', url: 'http://127.0.0.1:4173', reuseExistingServer: false },
});
