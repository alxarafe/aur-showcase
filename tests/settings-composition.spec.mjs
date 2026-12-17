import { signIn } from './navigation.mjs';
import { test, expect } from '@playwright/test';

const themes = ['default', 'alternative', 'cyberpunk', 'vintage', 'high-contrast', 'showcase-custom'];

test('settings use installed public fields and retain application policy across themes', async ({ page }) => {
    test.setTimeout(60000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('/');
    await signIn(page);
    const toggle = page.getByRole('button', { name: 'Configuración', exact: true });
    const panel = page.locator('#showcase-settings');
    const theme = panel.getByRole('combobox', { name: 'Tema visual', exact: true });
    const context = panel.getByRole('combobox', { name: 'Configuración de temas', exact: true });
    const debug = panel.getByRole('checkbox', { name: 'Modo de depuración', exact: true });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(panel).toBeHidden();
    await toggle.focus();
    await toggle.press('Enter');
    await expect(panel).toBeVisible();
    await expect(panel.locator('aur-field')).toHaveCount(5);
    await expect(theme.locator('option:not(:disabled)')).toHaveCount(6);
    await expect(panel.getByRole('button')).toHaveCount(0);
    await debug.check();
    for (const id of [...themes.slice(1), themes[0]]) {
        await theme.focus();
        await theme.selectOption(id);
        await expect(theme).toHaveValue(id);
        await expect(theme).toBeFocused();
        await expect(debug).toBeChecked();
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
        await expect(panel.locator('aur-field')).toHaveCount(5);
        expect(await panel.locator('aur-field').evaluateAll(fields => fields.every(field => {
            const rect = field.getBoundingClientRect();
            return rect.width > 0 && rect.left >= -1 && rect.right <= innerWidth + 1;
        }))).toBe(true);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    }
    await context.selectOption('restricted');
    await expect(theme).toHaveValue('cyberpunk');
    await expect(theme.locator('option:not(:disabled)')).toHaveCount(3);
    await context.selectOption('white-label');
    await expect(theme).toHaveCount(0);
    await expect(panel.locator('aur-field')).toHaveCount(4);
    await context.selectOption('development');
    await expect(theme).toHaveCount(1);
    await expect(theme.locator('option:not(:disabled)')).toHaveCount(6);
    await panel.getByRole('combobox', { name: 'Configuración regional', exact: true }).selectOption('fr-FR');
    await panel.getByRole('combobox', { name: 'Idioma', exact: true }).selectOption('en');
    await expect(panel.getByRole('combobox', { name: 'Language', exact: true })).toHaveValue('en');
    await expect(panel.getByRole('combobox', { name: 'Regional settings', exact: true })).toHaveValue('fr-FR');
    expect(errors).toEqual([]);
});
