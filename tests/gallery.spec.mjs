import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';

test('publication gallery uses only fixed fictional fixtures across five installed themes', async ({ page }, info) => {
    const faults = [];
    page.on('pageerror', (error) => faults.push(error.message));
    page.on('console', (message) => { if (message.type() === 'error') faults.push(message.text()); });
    await page.goto('/');
    await expect(page.getByRole('textbox', { name: 'Nombre', exact: true })).toHaveValue('Taller del Norte');
    await expect(page.getByTestId('dirty')).toHaveText('Sin cambios pendientes');
    mkdirSync('/artifacts/gallery', { recursive: true });
    for (const id of ['default', 'alternative', 'cyberpunk', 'vintage', 'high-contrast']) {
        await page.getByRole('combobox', { name: 'Tema visual', exact: true }).selectOption(id);
        await expect(page.locator('aur-form')).toHaveClass('theme-' + id);
        await page.getByRole('heading', { name: 'Clientes', exact: true }).scrollIntoViewIfNeeded();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        await page.screenshot({ path: `/artifacts/gallery/${info.project.name}-${id}.png`, fullPage: true });
    }
    expect(faults).toEqual([]);
});
