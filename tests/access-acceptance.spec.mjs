import { test, expect } from '@playwright/test';
import { actionThemes } from './action-theme-matrix.mjs';
import { signIn, openFixture, openDefaultNavigation } from './navigation.mjs';
import { menu, menuGroup } from './menu-locators.mjs';
import { recordRow } from './grid-locators.mjs';

const button = (root, name) => root.getByRole('button', { name, exact: true });
const customer = page => page.locator('section.workspace aur-form');
const order = page => page.getByTestId('order-editor').locator('aur-form');
const name = page => customer(page).getByRole('textbox', { name: 'Nombre', exact: true });
const number = page => order(page).getByRole('textbox', { name: 'Número de pedido', exact: true });
const status = page => order(page).getByRole('combobox', { name: 'Estado del pedido', exact: true });
async function settings(page, label = 'Configuración') {
    const toggle = button(page, label);
    if (await toggle.getAttribute('aria-expanded') === 'false') await toggle.click();
    return page.locator('#showcase-settings');
}
async function logout(page, label = 'Salir (simulación)') {
    const account = menu(page, 'account');
    const group = menuGroup(account, 'account-options');
    if (!await group.evaluate(element => element.open)) await group.locator('summary').click();
    await button(account, label).click();
    await expect(page.locator('showcase-business')).toHaveCount(0);
}
async function openOrder(page) {
    await openDefaultNavigation(page);
    const primary = menu(page, 'primary');
    const destination = button(primary, 'Pedidos');
    if (!await destination.isVisible()) await menuGroup(primary, 'sales').locator('summary').click();
    await destination.click();
    await recordRow(page.getByTestId('orders-list').locator('aur-list-grid'), 'PED-001').getByRole('button').click();
}

for (const theme of actionThemes) {
    test(`${theme}: both profiles retain preferences and retire previous drafts`, async ({ page }) => {
        test.setTimeout(60000);
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.goto('/?debug=true');
        await signIn(page);
        const panel = await settings(page);
        await panel.getByRole('combobox', { name: 'Tema visual', exact: true }).selectOption(theme);
        await panel.getByRole('combobox', { name: 'Configuración regional', exact: true }).selectOption('fr-FR');
        await openFixture(page);
        const originalName = await name(page).inputValue();
        await name(page).fill('PREVIOUS ADMIN DRAFT');
        await openOrder(page);
        const originalNumber = await number(page).inputValue();
        await expect(status(page)).toBeEnabled();
        await number(page).fill('PREVIOUS ADMIN ORDER');
        await logout(page);
        await signIn(page, 'user');
        const nextPanel = await settings(page);
        await expect(nextPanel.getByRole('combobox', { name: 'Tema visual', exact: true })).toHaveValue(theme);
        await expect(nextPanel.getByRole('combobox', { name: 'Configuración regional', exact: true })).toHaveValue('fr-FR');
        await openFixture(page);
        await expect(name(page)).toHaveValue(originalName);
        await expect(name(page)).not.toBeEditable();
        await openOrder(page);
        await expect(number(page)).toHaveValue(originalNumber);
        await expect(number(page)).toBeEditable();
        await expect(status(page)).toBeDisabled();
        await expect(button(order(page), 'Consultar crédito del cliente (simulado)')).toBeDisabled();
        await number(page).fill('PREVIOUS USER ORDER');
        await (await settings(page)).getByRole('combobox', { name: 'Idioma', exact: true }).selectOption('en');
        await logout(page, 'Sign out (simulation)');
        await page.getByRole('textbox', { name: 'Username', exact: true }).fill('admin');
        await page.getByLabel('Password', { exact: true }).fill('admin');
        await button(page, 'Sign in').click();
        const finalPanel = await settings(page, 'Settings');
        await expect(finalPanel.getByRole('combobox', { name: 'Language', exact: true })).toHaveValue('en');
        await expect(finalPanel.getByRole('combobox', { name: 'Regional settings', exact: true })).toHaveValue('fr-FR');
        await expect(finalPanel.getByRole('combobox', { name: 'Visual theme', exact: true })).toHaveValue(theme);
        await finalPanel.getByRole('combobox', { name: 'Language', exact: true }).selectOption('es');
        await openOrder(page);
        await expect(number(page)).toHaveValue(originalNumber);
        await expect(status(page)).toBeEnabled();
        expect(errors).toEqual([]);
    });
}

// Hold only the simulated adapter timers, leaving rendering and browser events real.
// Release them after a different workspace has mounted; assert that a timer was
// actually captured, rather than relying on a race against a 500/600 ms delay.
for (const kind of ['customer', 'order']) {
    test(`${kind}: pending save completion cannot affect the next workspace`, async ({ page }) => {
        await page.goto('/?debug=true');
        await signIn(page);
        if (kind === 'customer') await openFixture(page); else await openOrder(page);
        const field = kind === 'customer' ? name : number;
        const original = await field(page).inputValue();
        await field(page).fill('LATE SAVE MUST NOT LEAK');
        await page.evaluate(delay => {
            const original = window.setTimeout;
            const held = [];
            window.setTimeout = function(callback, ms, ...args) {
                if (ms === delay && typeof callback === 'function') {
                    held.push(() => callback(...args));
                    return original.call(window, () => {}, 0);
                }
                return original.call(window, callback, ms, ...args);
            };
            window.__heldSave = { count: () => held.length, release: () => {
                window.setTimeout = original;
                for (const callback of held.splice(0)) callback();
            }};
        }, kind === 'customer' ? 600 : 500);
        await button(kind === 'customer' ? customer(page) : order(page), kind === 'customer' ? 'Guardar (simulado)' : 'Guardar pedido (simulado)').click();
        await expect(page.getByTestId(kind === 'customer' ? 'save-message' : 'order-save-message')).toContainText('Guardado simulado en curso');
        expect(await page.evaluate(() => window.__heldSave.count())).toBe(1);
        await logout(page);
        await signIn(page, 'user');
        if (kind === 'customer') await openFixture(page); else await openOrder(page);
        await page.evaluate(async () => { window.__heldSave.release(); await new Promise(resolve => setTimeout(resolve, 0)); });
        await expect(field(page)).toHaveValue(original);
        await expect(page.getByTestId(kind === 'customer' ? 'save-message' : 'order-save-message')).not.toContainText('Simulación aceptada');
    });
}
