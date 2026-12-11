import { menu } from './menu-locators.mjs';
import { openFixture, openCustomerRow, openShowcase } from './navigation.mjs';
import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';

test('publication gallery uses only fixed fictional fixtures across six installed themes', async ({ page }, info) => {
    const faults = [];
    page.on('pageerror', (error) => faults.push(error.message));
    page.on('console', (message) => { if (message.type() === 'error') faults.push(message.text()); });
    await openShowcase(page, '/'); await openFixture(page);
    await expect(page.getByRole('textbox', { name: 'Nombre', exact: true })).toHaveValue('Taller del Norte');
    await expect(page.getByTestId('dirty')).toHaveText('Sin cambios pendientes');
    mkdirSync('/artifacts/gallery', { recursive: true });
    let languageLabel = 'Idioma';
    let themeLabel = 'Tema visual';
    for (const id of ['default', 'alternative', 'cyberpunk', 'vintage', 'high-contrast', 'showcase-custom']) {
        const language = id === 'alternative' ? 'en' : id === 'showcase-custom' ? 'fr' : 'es';
        await page.getByRole('combobox', { name: languageLabel, exact: true }).selectOption(language);
        languageLabel = { es: 'Idioma', en: 'Language', fr: 'Langue' }[language];
        themeLabel = { es: 'Tema visual', en: 'Visual theme', fr: 'Thème visuel' }[language];
        await page.getByRole('combobox', { name: themeLabel, exact: true }).selectOption(id);
        await expect(page.locator('section.workspace aur-form')).toHaveClass('theme-' + id);
        if (id === 'showcase-custom') {
            await expect(page.locator('aur-showcase-custom-panel').first()).toBeVisible();
            await expect(page.locator('section.workspace aur-showcase-custom-form')).toBeVisible();
            await expect(page.locator('showcase-context-shell')).toBeVisible();
            await expect(menu(page, 'primary')).toBeVisible();
        } else {
            await expect(page.locator('aur-showcase-custom-panel')).toHaveCount(0);
            await expect(page.locator('section.workspace aur-showcase-custom-form')).toHaveCount(0);
        }
        const title = { es: 'Edición del cliente', en: 'Customer editing', fr: 'Modification du client' }[language];
        await page.getByRole('heading', { level: 1, name: title, exact: true }).scrollIntoViewIfNeeded();
        await expect(page).toHaveTitle('AUR · ' + title);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        await page.screenshot({ path: `/artifacts/gallery/${info.project.name}-${id}.png`, fullPage: true });
    }
    expect(faults).toEqual([]);
});
