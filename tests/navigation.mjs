import { expect } from '@playwright/test';
import { menu } from './menu-locators.mjs';

export async function openFixture(page) {
    await page.getByRole('button', { name:'Editar CLI-001', exact:true }).click();
}
export async function openCustomerRow(page) {
    await page.locator('showcase-catalog aur-list-grid [data-row-key="CLI-001"]').getByRole('button').click();
}

export async function openDefaultNavigation(page) {
    await page.locator('.app-heading').waitFor({ state: 'visible' });
    const toggle = page.locator('aur-default-shell .aur-default-navigation-toggle');
    if (await toggle.isVisible() && !(await toggle.locator('..').evaluate(panel => panel.open))) await toggle.click();
    // The official Cyberpunk primary menu owns its mobile disclosure.
    const cyberToggle = page.locator('aur-cyberpunk-menu .aur-cyberpunk-primary-toggle');
    if (await cyberToggle.isVisible() && !(await cyberToggle.locator('..').evaluate(panel => panel.open))) await cyberToggle.click();
}
export async function signIn(page, user = 'admin', password = user) {
    await page.getByRole('textbox', { name: 'Usuario', exact: true }).fill(user);
    await page.getByLabel('Contraseña', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Iniciar sesión', exact: true }).click();
}
export async function openShowcase(page, url = '/') {
    await page.goto(url);
    await signIn(page);
    await page.locator('.app-heading').waitFor({ state: 'visible' });
    const settings = page.locator('.settings-toggle');
    if (await settings.isVisible() && await settings.getAttribute('aria-expanded') === 'false') await settings.click();
    await openDefaultNavigation(page);
}

// Debug changes menu composition and may recreate the compact shell.
export async function enableReviewNavigation(page) {
    await page.getByRole('checkbox', { name: 'Modo de depuración', exact: true }).check();
    await expect(menu(page, 'secondary')).toBeAttached();
    await openDefaultNavigation(page);
    await expect(menu(page, 'secondary')).toBeVisible();
}
