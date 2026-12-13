import { mkdirSync } from 'node:fs';
import { expect } from '@playwright/test';
import { openDefaultNavigation, openShowcase } from './navigation.mjs';

export const actionThemes = ['default', 'alternative', 'cyberpunk', 'vintage', 'high-contrast', 'showcase-custom'];

export async function openActionTheme(page, id) {
    await openShowcase(page, '/');
    await page.getByRole('combobox', { name: 'Idioma', exact: true }).selectOption('es');
    await page.getByRole('combobox', { name: 'Tema visual', exact: true }).selectOption(id);
    await expect(page.locator('aur-theme-shell')).toHaveClass(new RegExp(`\\btheme-${id}\\b`));
    await openDefaultNavigation(page);
}

// Diagnostic captures, never approved visual references. Business assertions are unchanged.
export async function captureAction(page, info, theme, name) {
    const directory = '/artifacts/action-gallery';
    mkdirSync(directory, { recursive: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `${directory}/${info.project.name}-${theme}-${name}.png`, fullPage: true, animations: 'disabled' });
}
