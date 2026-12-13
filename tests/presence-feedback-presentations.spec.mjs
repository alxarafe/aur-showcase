import { presenceAction } from './presence-helpers.mjs';
import { test, expect } from '@playwright/test';
import { openFixture, openShowcase } from './navigation.mjs';

const form = page => page.locator('section.workspace aur-form');
const field = page => form(page).locator('aur-form-field[data-aur-field="active"]');
const name = page => form(page).getByRole('textbox', { name: 'Nombre', exact: true });
const picker = page => page.getByRole('combobox', { name: 'Tema visual', exact: true });
const presence = page => field(page).locator('showcase-presence');
const activate = (page, id) => picker(page).evaluate((select, value) => {
    select.value = value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
}, id);
const input = async page => JSON.parse(await page.getByTestId('document').textContent()).properties.active.input;
const action = (page, label) => field(page).getByRole('button', { name: label, exact: true });
const summary = page => page.getByRole('region', { name: 'Revisión de datos', exact: true });
const faults = new WeakMap();
test.beforeEach(async ({ page }) => {
    const errors = []; faults.set(page, errors);
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await openShowcase(page, '/?presence=technical');
    await openFixture(page);
    await expect(name(page)).toHaveValue('Taller del Norte');
});
test.afterEach(async ({ page }) => expect(faults.get(page)).toEqual([]));

test('external presence preserves distinct lossless states and logical action focus without editing on theme change', async ({ page }) => {
    const editor = await name(page).elementHandle();
    const nameField = form(page).locator('aur-form-field[data-aur-field="name"]');
    const fieldNode = await nameField.elementHandle();
    const unset = await presenceAction(field(page), 'Omitir Activo');
    await unset.focus();
    const before = await page.getByTestId('document').textContent();
    await activate(page, 'showcase-custom');
    await expect(presence(page)).toBeVisible();
    await expect(nameField.locator('showcase-editor')).toHaveCount(1);
    expect(await name(page).evaluate((node, old) => node === old, editor)).toBe(false);
    const customEditor = await name(page).elementHandle();
    await expect(unset).toBeFocused();
    await expect(page.getByTestId('document')).toHaveText(before);
    for (const [label, state, expected] of [
        ['Establecer nulo en Activo', 'null', { kind: 'value', value: null }],
        ['Omitir Activo', 'absent', { kind: 'absent' }],
        ['Establecer texto vacío en Activo', 'present', { kind: 'value', value: '' }],
    ]) {
        await action(page, label).click();
        await expect.poll(() => input(page)).toEqual(expected);
        await expect(presence(page).locator('.state')).toHaveAttribute('data-state', state);
        if (expected.kind === 'value' && expected.value === '') {
            await expect(field(page).getByRole('textbox', { name: 'Activo', exact: true })).toHaveValue('');
            await action(page, 'Omitir Activo').click();
        }
        await field(page).getByRole('checkbox', { name: 'Activo', exact: true }).check();
        await expect.poll(() => input(page)).toEqual({ kind: 'value', value: true });
    }
    await action(page, 'Establecer texto vacío en Activo').click();
    await field(page).getByRole('textbox', { name: 'Activo', exact: true }).fill('not-a-boolean');
    await expect.poll(() => input(page)).toEqual({ kind: 'raw', text: 'not-a-boolean' });
    await expect(presence(page).locator('.state')).toHaveAttribute('data-state', 'draft');
    expect(await name(page).evaluate((node, old) => node === old, customEditor)).toBe(true);
    await unset.focus();
    await activate(page, 'default');
    await expect(presence(page)).toHaveCount(0);
    await expect(nameField.locator('showcase-editor')).toHaveCount(0);
    await expect(unset).toBeFocused();
    await expect.poll(() => input(page)).toEqual({ kind: 'raw', text: 'not-a-boolean' });
    expect(await name(page).evaluate((node, old) => node === old, customEditor)).toBe(false);
    expect(await nameField.evaluate((node, old) => node === old, fieldNode)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('external feedback keeps host description anchors, localized messages and error reveal', async ({ page }) => {
    await name(page).fill('');
    await expect(name(page)).toHaveAttribute('aria-invalid', 'true');
    const editor = await name(page).elementHandle();
    const nameField = form(page).locator('aur-form-field[data-aur-field="name"]');
    const fieldNode = await nameField.elementHandle();
    const description = await name(page).getAttribute('aria-describedby');
    expect(description).toBeTruthy();
    const errorIds = description.split(/\s+/).filter(id => id !== 'cliente-name-help');
    expect(errorIds.length).toBeGreaterThan(0);
    const anchors = await Promise.all(errorIds.map(id => form(page).locator(`[id="${id}"]`).elementHandle()));
    const original = await page.getByTestId('document').textContent();
    await activate(page, 'showcase-custom');
    await expect(form(page).locator('showcase-feedback-messages[data-feedback-scope="field"] .message:visible').first()).toBeVisible();
    await expect(summary(page).locator('showcase-feedback-summary')).toBeVisible();
    await expect(nameField.locator('showcase-editor')).toHaveCount(1);
    await expect(name(page)).toBeFocused();
    await expect(name(page)).toHaveAttribute('aria-describedby', description);
    for (let i = 0; i < errorIds.length; i++) {
        expect(await form(page).locator(`[id="${errorIds[i]}"]`).evaluate((node, old) => node === old, anchors[i])).toBe(true);
    }
    expect(await name(page).evaluate((node, old) => node === old, editor)).toBe(false);
    expect(await nameField.evaluate((node, old) => node === old, fieldNode)).toBe(true);
    await form(page).getByRole('tab', { name: 'Contacto', exact: true }).click();
    await summary(page).getByRole('button', { name: /Nombre/ }).first().click();
    await expect(name(page)).toBeFocused();
    await expect(name(page)).toHaveValue('');
    const reveal = summary(page).getByRole('button', { name: /Nombre/ }).first();
    await reveal.focus();
    await activate(page, 'default');
    await expect(summary(page).locator('showcase-feedback-summary')).toHaveCount(0);
    await expect(reveal).toBeFocused();
    await activate(page, 'showcase-custom');
    await expect(summary(page).locator('showcase-feedback-summary')).toBeVisible();
    await expect(reveal).toBeFocused();
    await reveal.click();
    await expect(name(page)).toBeFocused();
    const currentEditor = await name(page).elementHandle();
    await page.getByRole('combobox', { name: 'Idioma', exact: true }).selectOption('fr');
    const translated = form(page).getByRole('textbox', { name: 'Nom', exact: true });
    await expect(translated).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByRole('region', { name: 'Vérification des données', exact: true })).toContainText('Le texte est plus court');
    await expect(translated).toHaveAttribute('aria-describedby', description);
    expect(await translated.evaluate((node, old) => node === old, currentEditor)).toBe(true);
    expect(await nameField.evaluate((node, old) => node === old, fieldNode)).toBe(true);
    await expect(page.getByTestId('document')).toHaveText(original);
    await translated.fill('Client corrigé');
    await expect(translated).not.toHaveAttribute('aria-invalid', 'true');
});
