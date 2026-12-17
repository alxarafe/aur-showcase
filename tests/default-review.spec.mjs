import { signIn } from './navigation.mjs';
import { expectActionHint } from './action-hints.mjs';
import { test, expect } from '@playwright/test';
import { menu } from './menu-locators.mjs';
import { openFixture, openShowcase } from './navigation.mjs';

test('Default chrome exposes content before configuration and compact navigation', async ({ page }, info) => {
    await page.goto('/');
    await signIn(page);
    const settings = page.getByRole('button', { name: 'Configuración', exact: true });
    const language = page.getByRole('combobox', { name: 'Idioma', exact: true });
    const toggle = page.locator('aur-default-shell .aur-default-navigation-toggle');
    const primary = menu(page, 'primary');
    await expect(settings).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#showcase-settings')).toBeHidden();
    await expect(page.getByTestId('home')).toBeVisible();
    if (info.project.name === 'mobile') {
        await expect(toggle).toBeVisible();
        await expect(primary).toBeHidden();
        await toggle.press('Enter');
    } else await expect(toggle).toBeHidden();
    await expect(primary).toBeVisible();
    const orders = primary.getByRole('button', { name: 'Pedidos', exact: true });
    if (!await orders.isVisible()) await primary.getByText('Ventas', { exact: true }).click();
    await orders.click();
    await expect(page.getByTestId('orders-list')).toBeVisible();
    if (info.project.name === 'mobile') {
        await orders.press('Escape');
        await expect(toggle).toBeFocused();
        await expect(primary).toBeHidden();
    }
    await settings.click();
    await expect(settings).toHaveAttribute('aria-expanded', 'true');
    await expect(language).toBeVisible();
    await settings.click();
    await expect(page.locator('#showcase-settings')).toBeHidden();
    await expect(page.getByTestId('orders-list')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('compact customer fields and semantic action hints follow the active language', async ({ page, isMobile }) => {
    await openShowcase(page, '/');
    await openFixture(page);
    const form = page.locator('section.workspace aur-form');
    const active = form.locator('aur-form-field[data-aur-field="active"]');
    const credit = form.locator('aur-form-field[data-aur-field="credit"]');
    await expect(active.getByRole('checkbox', { name: 'Activo', exact: true })).toBeChecked();
    await expect(active.getByRole('textbox')).toHaveCount(0);
    await expect(credit.getByRole('textbox', { name: 'Límite de crédito (EUR)', exact: true })).toHaveValue('2500,00');
    await expect(credit.getByText('€', { exact: true })).toBeVisible();
    const save = form.locator('[data-aur-form-action="save"]');
    const clear = form.locator('aur-form-field[data-aur-field="name"] [data-aur-presence-action]');
    await expectActionHint(page, save, 'Guardar (simulado)', isMobile);
    await expect(clear).toHaveAccessibleName('Borrar Nombre');
    await expectActionHint(page, clear, 'Borrar Nombre', isMobile);
    await active.getByRole('checkbox').uncheck();
    await expect(active.getByRole('textbox')).toHaveCount(0);
    await expect.poll(async () => JSON.parse(await page.getByTestId('document').textContent()).properties.active.input).toEqual({ kind: 'value', value: false });
    await page.getByRole('tab', { name: 'Direcciones', exact: true }).click();
    const remove = form.locator('[data-aur-detail-action="remove"]').first();
    await expect(remove).toHaveAccessibleName(/^Eliminar /);
    await expectActionHint(page, remove, 'Eliminar', isMobile);
    await page.getByRole('combobox', { name: 'Idioma', exact: true }).selectOption('fr');
    await expectActionHint(page, save, 'Enregistrer (simulation)', isMobile);
    await expect(remove).toHaveAccessibleName(/^Supprimer /);
    await expectActionHint(page, remove, 'Supprimer', isMobile);
    await page.getByRole('combobox', { name: 'Langue', exact: true }).selectOption('en');
    await expect(remove).toHaveAccessibleName(/^Remove /);
    await expectActionHint(page, remove, 'Remove', isMobile);
});

test('application settings are compact and usable independently of the active theme', async ({ page }) => {
    for (const id of ['default', 'alternative', 'cyberpunk', 'vintage', 'high-contrast', 'showcase-custom']) {
        await page.goto('/?theme=' + id);
        await signIn(page);
        const settings = page.getByRole('button', { name: 'Configuración', exact: true });
        const controls = page.locator('#showcase-settings');
        const language = page.getByRole('combobox', { name: 'Idioma', exact: true });
        const picker = page.getByRole('combobox', { name: 'Tema visual', exact: true });
        await expect(page.getByTestId('home')).toBeVisible();
        await expect(settings).toHaveAttribute('aria-expanded', 'false');
        await expect(controls).toBeHidden();
        await settings.focus();
        await settings.press('Enter');
        await expect(settings).toHaveAttribute('aria-expanded', 'true');
        await expect(language).toBeVisible();
        await expect(picker).toHaveValue(id);
        await page.getByRole('combobox', { name: 'Configuración regional', exact: true }).selectOption('hi-IN');
        await expect(page.getByRole('combobox', { name: 'Configuración regional', exact: true })).toHaveValue('hi-IN');
        await settings.click();
        await expect(controls).toBeHidden();
        await expect(page.getByTestId('home')).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
});
