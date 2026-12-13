import { presenceAction } from './presence-helpers.mjs';
import { menu, menuGroup } from './menu-locators.mjs';
import { openFixture, openCustomerRow, openShowcase, openDefaultNavigation } from './navigation.mjs';
import { test, expect } from '@playwright/test';
const themes = ['default', 'alternative', 'cyberpunk', 'vintage', 'high-contrast', 'showcase-custom'];
const theme = (page) => page.getByRole('combobox', { name: 'Tema visual', exact: true });
const form = (page) => page.locator('section.workspace aur-form');
const field = (page) => form(page).locator('aur-form-field[data-aur-field="active"]');
const name = (page) => form(page).getByRole('textbox', { name: 'Nombre', exact: true });
const active = async (page) => JSON.parse(await page.getByTestId('document').textContent()).properties.active.input;
const events = (page) => page.getByTestId('events').textContent();
const action = (page, label) => page.getByRole('navigation').getByRole('button', { name: label, exact: true });
const faults = new WeakMap();
test.beforeEach(async ({ page }) => {
    const errors = []; faults.set(page, errors);
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await openShowcase(page, '/?presence=technical'); await openFixture(page);
    await expect(name(page)).toHaveValue('Taller del Norte');
});
test.afterEach(async ({ page }) => expect(faults.get(page)).toEqual([]));

test('sidebar, official neon rail and contextual navigation keep both actions and the retained form', async ({ page }, info) => {
    await name(page).fill('Borrador de navegación');
    const node = await name(page).elementHandle();
    const nameField = form(page).locator('aur-form-field[data-aur-field="name"]');
    const fieldNode = await nameField.elementHandle();
    for (const id of themes) {
        await theme(page).selectOption(id);
        await openDefaultNavigation(page);
        await expect(nameField.locator('showcase-editor')).toHaveCount(id === 'showcase-custom' ? 1 : 0);
        const currentEditor = await name(page).elementHandle();
        expect(await name(page).evaluate((el, old) => el === old, node)).toBe(id !== 'showcase-custom');
        if (id === 'default') {
            await expect(page.locator('aur-default-shell')).toBeVisible();
            if (info.project.name === 'desktop') {
                const nav = await action(page, 'Clientes').boundingBox();
                const content = await form(page).boundingBox();
                expect(nav.x).toBeLessThan(content.x);
            }
        }
        if (id === 'cyberpunk') {
            await expect(page.locator('aur-cyberpunk-shell')).toBeVisible();
            await expect(page.locator('showcase-menu, showcase-menu-overflow, showcase-form-tabs')).toHaveCount(0);
            const rail = menu(page, 'primary').locator('.aur-cyberpunk-nav-rail');
            await expect(rail).toBeVisible();
            await expect(rail.locator('svg.aur-cyberpunk-tab-shape').first()).toBeVisible();
            await expect(rail).toHaveCSS('flex-direction', info.project.name === 'desktop' ? 'row' : 'column');
            const first = await action(page, 'Clientes').boundingBox();
            const second = await menuGroup(menu(page, 'primary'), 'business').locator('summary').first().boundingBox();
            if (info.project.name === 'desktop') {
                // The official rail rotates the current destination to the front
                // and may wrap; require horizontal layout, not a fixed item order.
                expect(first.width).toBeGreaterThan(0);
                expect(second.width).toBeGreaterThan(0);
            } else {
                // The longer typed hierarchy label may wrap on a narrow command bar.
                for (const box of [first, second]) {
                    expect(box.x).toBeGreaterThanOrEqual(0);
                    expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize().width);
                }
                expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
            }
        }
        if (id === 'showcase-custom') {
            const summary = page.getByText('Secciones de la ficha', { exact: true });
            await summary.focus(); await page.keyboard.press('Enter');
            await expect(action(page, 'Clientes')).not.toBeVisible();
            await page.keyboard.press('Enter');
            await expect(action(page, 'Clientes')).toBeVisible();
        }
        await action(page, 'Diagnóstico de revisión').click();
        await expect(page.getByTestId('state')).toHaveText('dirty');
        await action(page, 'Clientes').click(); await openCustomerRow(page);
        await expect(name(page)).toHaveValue('Borrador de navegación');
        expect(await name(page).evaluate((el, old) => el === old, currentEditor)).toBe(true);
        expect(await nameField.evaluate((el, old) => el === old, fieldNode)).toBe(true);
    }
});
test('standard BOOLEAN edits the real document in six themes, preserves focus and never emits on theme rendering', async ({ page }) => {
    await field(page).getByRole('checkbox', { name: 'Activo', exact: true }).focus();
    await page.keyboard.press('Space');
    await expect.poll(() => active(page)).toEqual({ kind: 'value', value: false });
    await expect(page.getByTestId('dirty')).toHaveText('Cambios pendientes');
    for (const id of themes) {
        const before = await events(page);
        // A theme change while the field owns focus exercises AUR's logical focus restoration.
        await theme(page).evaluate((select, value) => {
            select.value = value; select.dispatchEvent(new Event('change', { bubbles: true }));
        }, id);
        const control = field(page).getByRole('checkbox', { name: 'Activo', exact: true });
        await expect(control).not.toBeChecked();
        await expect(field(page).locator('aur-document-control')).toHaveCount(0);
        if (id === 'cyberpunk') {
            await expect(control).toHaveCSS('color', 'rgb(255, 56, 94)');
            await expect(control).toHaveCSS('border-top-color', 'rgb(255, 56, 94)');
        }
        await expect(control).toBeFocused();
        await expect.poll(() => active(page)).toEqual({ kind: 'value', value: false });
        // Only a theme event is appended, never a field-edit event during rendering.
        expect((await events(page)).match(/field-edit/g)?.length).toBe(before.match(/field-edit/g)?.length);
        await page.keyboard.press('Space');
        await expect.poll(() => active(page)).toEqual({ kind: 'value', value: true });
        await expect(control).toBeChecked();
        await expect(page.getByTestId('dirty')).toHaveText('Sin cambios pendientes');
        if (id === 'cyberpunk') {
            await expect(control).toHaveCSS('color', 'rgb(73, 255, 128)');
            await expect(control).toHaveCSS('border-top-color', 'rgb(73, 255, 128)');
        }
        await page.keyboard.press('Space');
        await expect.poll(() => active(page)).toEqual({ kind: 'value', value: false });
    }
});
test('lossless null, absent and raw states survive six themes and recover through the public AUR adapter', async ({ page }) => {
    test.setTimeout(60000);
    for (const operation of ['Establecer nulo en Activo', 'Omitir Activo', 'Establecer texto vacío en Activo']) {
        await (await presenceAction(field(page), operation)).click();
        const expected = operation.startsWith('Omitir') ? { kind: 'absent' }
            : { kind: 'value', value: operation.startsWith('Establecer nulo') ? null : '' };
        for (const id of themes) {
            await theme(page).selectOption(id);
            await expect.poll(() => active(page)).toEqual(expected);
            if (expected.kind === 'value' && expected.value === '') {
                await expect(field(page).getByRole('textbox', { name: 'Activo', exact: true })).toHaveValue('');
                await expect(field(page).getByRole('checkbox')).toHaveCount(0);
            } else {
                await expect(field(page).getByRole('checkbox', { name: 'Activo', exact: true })).not.toBeChecked();
            }
        }
        // Invalid text needs an explicit presence action to re-enter the boolean surface.
        if (expected.kind === 'value' && expected.value === '')
            await (await presenceAction(field(page), 'Omitir Activo')).click();
        await field(page).getByRole('checkbox', { name: 'Activo', exact: true }).check();
        await expect.poll(() => active(page)).toEqual({ kind: 'value', value: true });
    }
    await (await presenceAction(field(page), 'Establecer texto vacío en Activo')).click();
    await field(page).getByRole('textbox', { name: 'Activo', exact: true }).fill('not-a-boolean');
    for (const id of themes) {
        await theme(page).selectOption(id);
        await expect.poll(() => active(page)).toEqual({ kind: 'raw', text: 'not-a-boolean' });
        await expect(field(page)).toContainText('BOOLEAN requiere una entrada de valor booleano.');
        await expect(field(page).getByRole('textbox', { name: 'Activo', exact: true })).toHaveValue('not-a-boolean');
    }
    await (await presenceAction(field(page), 'Omitir Activo')).click();
    const recovered = field(page).getByRole('checkbox', { name: 'Activo', exact: true });
    await recovered.check();
    await recovered.uncheck();
    await expect.poll(() => active(page)).toEqual({ kind: 'value', value: false });
});
test('drafts, validation, tabs and disabled synthetic events survive presentation changes and save', async ({ page }) => {
    test.setTimeout(60000);
    await name(page).fill('');
    for (const id of ['default', 'cyberpunk', 'showcase-custom']) {
        await theme(page).selectOption(id);
        await form(page).getByRole('tab', { name: 'Contacto', exact: true }).click();
        await theme(page).selectOption(id === 'default' ? 'alternative' : 'default');
        await theme(page).selectOption(id);
        await expect(form(page).getByRole('tab', { name: 'Contacto', exact: true })).toHaveAttribute('aria-selected', 'true');
        await page.getByRole('region', { name: 'Revisión de datos', exact: true }).getByRole('button', { name: /Nombre/ }).click();
        await expect(name(page)).toBeFocused();
        await expect(name(page)).toHaveValue('');
        await name(page).fill('Corregido ' + id);
        const before = await active(page);
        await page.getByRole('button', { name: 'Guardar (simulado)', exact: true }).click();
        const controls = field(page).locator('input');
        await expect(controls.first()).toBeDisabled();
        await controls.first().dispatchEvent('change');
        await expect.poll(() => active(page)).toEqual(before);
        await expect(page.getByTestId('save-message')).toContainText('Simulación aceptada');
        await expect(page.getByTestId('dirty')).toHaveText('Sin cambios pendientes');
        await name(page).fill('');
    }
});
