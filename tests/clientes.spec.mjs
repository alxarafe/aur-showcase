import { openFixture, openCustomerRow, openShowcase, enableReviewNavigation, signIn } from './navigation.mjs';
import { test, expect } from '@playwright/test';
const form = (page) => page.locator('section.workspace aur-form');
const field = (page, name) => form(page).getByRole('textbox', { name, exact: true });
const tab = (page, name) => form(page).getByRole('tab', { name, exact: true });
const theme = (page) => page.getByRole('combobox', { name: 'Tema visual', exact: true });
const save = (page) => page.getByRole('button', { name: 'Guardar (simulado)', exact: true });
const navigate = (page, name) => page.locator('aur-theme-shell').getByRole('button', { name, exact: true });
const errors = new WeakMap();
test.beforeEach(async ({ page }) => {
    const faults = []; errors.set(page, faults);
    page.on('pageerror', (e) => faults.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') faults.push(m.text()); });
    page.on('request', (req) => { if (['fetch', 'xhr'].includes(req.resourceType())) faults.push('Unexpected transport: ' + req.url()); });
    await openShowcase(page, '/'); await openFixture(page);
    await expect(field(page, 'Nombre')).toHaveValue('Taller del Norte');
});
test.afterEach(async ({ page }) => expect(errors.get(page)).toEqual([]));
test('installed APF form supports edits, tabs, stable address rows and simulated acceptance', async ({ page }) => {
    await expect(page.getByTestId('dirty')).toHaveText('Sin cambios pendientes');
    await field(page, 'Nombre').fill('Cliente editado');
    await form(page).getByLabel('Fecha de alta', { exact: true }).fill('2026-04-20');
    await field(page, 'Límite de crédito (EUR)').fill('900719925,10');
    await form(page).getByRole('checkbox', { name: 'Activo', exact: true }).uncheck();
    await expect(page.getByTestId('dirty')).toHaveText('Cambios pendientes');
    await tab(page, 'Contacto').click();
    await field(page, 'Correo electrónico').fill('nuevo@example.com');
    await field(page, 'Teléfono').fill('+34 600 12 34 56');
    await field(page, 'Observaciones').fill('Notas de revisión\nSegunda línea');
    await tab(page, 'Direcciones').click();
    const table = form(page).getByRole('table', { name: 'Direcciones del cliente', exact: true });
    await expect(table.locator('tbody tr')).toHaveCount(1);
    await form(page).getByRole('button', { name: 'Añadir fila a Direcciones del cliente', exact: true }).click();
    await expect(table.locator('tbody tr')).toHaveCount(2);
    const row = table.locator('tbody tr').last();
    await row.getByRole('textbox').nth(0).fill('Avenida del Parque, 8');
    await row.getByRole('textbox').nth(1).fill('Valencia');
    await row.getByRole('textbox').nth(2).fill('46001');
    const node = await row.getByRole('textbox').first().elementHandle();
    await table.locator('tbody tr').first().getByRole('button', { name: /^Eliminar / }).click();
    await expect(table.locator('tbody tr')).toHaveCount(1);
    expect(await table.getByRole('textbox').first().evaluate((el, old) => el === old, node)).toBe(true);
    await save(page).click();
    await expect(table.getByRole('textbox').first()).toBeDisabled();
    await expect(page.getByTestId('save-message')).toContainText('Simulación aceptada');
    await expect(page.getByTestId('dirty')).toHaveText('Sin cambios pendientes');
    await tab(page, 'Datos generales').click();
    await expect(field(page, 'Nombre')).toHaveValue('Cliente editado');
    await expect(form(page).getByLabel('Fecha de alta', { exact: true })).toHaveValue('2026-04-20');
    await expect(field(page, 'Límite de crédito (EUR)')).toHaveValue('900719925,10');
    // Accepted state is only an in-memory baseline, never persistent storage.
    await page.reload(); await expect(page.getByRole('heading', { name: 'Iniciar sesión', exact: true })).toBeVisible(); await signIn(page); await openFixture(page);
    await expect(field(page, 'Nombre')).toHaveValue('Taller del Norte');
});
test('visible validation and public error navigation survive all six themes with draft and focus', async ({ page }, info) => {
    await field(page, 'Nombre').fill('');
    await field(page, 'Límite de crédito (EUR)').fill('-1');
    await save(page).click();
    await expect(page.getByTestId('save-message')).toContainText('revise los errores');
    const summary = page.getByRole('region', { name: 'Revisión de datos', exact: true });
    await expect(summary.getByRole('button', { name: /Nombre/ }).first()).toBeVisible();
    for (const id of ['default', 'alternative', 'cyberpunk', 'vintage', 'high-contrast', 'showcase-custom']) {
        await theme(page).selectOption(id);
        await expect(page.locator('section.workspace aur-form')).toHaveClass('theme-' + id);
        if (id === 'showcase-custom') {
            await expect(page.locator('aur-showcase-custom-panel').first()).toBeVisible();
            await expect(page.locator('section.workspace aur-showcase-custom-form')).toBeVisible();
            await expect(page.locator('showcase-context-shell')).toBeVisible();
        } else {
            await expect(page.locator('aur-showcase-custom-panel')).toHaveCount(0);
            await expect(page.locator('section.workspace aur-showcase-custom-form')).toHaveCount(0);
        }
        await expect(field(page, 'Nombre')).toHaveValue('');
        await expect(field(page, 'Límite de crédito (EUR)')).toHaveValue('-1');
        await expect(page.getByTestId('dirty')).toHaveText('Cambios pendientes');
        await tab(page, 'Contacto').click();
        await summary.getByRole('button', { name: /Nombre/ }).first().click();
        await expect(tab(page, 'Datos generales')).toHaveAttribute('aria-selected', 'true');
        await expect(field(page, 'Nombre')).toBeFocused();
        await expect(field(page, 'Nombre')).toHaveAttribute('aria-invalid', 'true');
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        await page.screenshot({ path: `/artifacts/${info.project.name}-${id}.png`, fullPage: true });
    }
    await field(page, 'Nombre').fill('Corregido');
    await field(page, 'Límite de crédito (EUR)').fill('100,00');
    await save(page).click();
    await expect(page.getByTestId('save-message')).toContainText('Simulación aceptada');
});
test('discard confirmation and simulated rejection preserve consumer-owned state and diagnostics', async ({ page }) => {
    await field(page, 'Nombre').fill('Borrador conservado');
    page.once('dialog', (dialog) => dialog.dismiss());
    await page.getByRole('button', { name: 'Descartar cambios', exact: true }).click();
    await expect(page.getByTestId('save-message')).toContainText('Descarte cancelado');
    await expect(field(page, 'Nombre')).toHaveValue('Borrador conservado');
    await enableReviewNavigation(page);
    await navigate(page, 'Diagnóstico de revisión').click();
    await expect(page.getByTestId('state')).toHaveText('dirty');
    await expect(page.getByTestId('validation')).toHaveText('valid');
    await expect(page.locator('.package-list li')).toHaveCount(7);
    await page.getByRole('combobox', { name: 'Respuesta simulada' }).selectOption('reject');
    await navigate(page, 'Clientes').click(); await openCustomerRow(page);
    await save(page).click();
    await expect(page.getByTestId('save-message')).toContainText('Guardado rechazado');
    await expect(field(page, 'Nombre')).toHaveValue('Borrador conservado');
    await expect(page.getByRole('region', { name: 'Revisión de datos' })).toContainText('Rechazo simulado');
    page.once('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: 'Descartar cambios', exact: true }).click();
    await expect(field(page, 'Nombre')).toHaveValue('Taller del Norte');
    await expect(page.getByTestId('dirty')).toHaveText('Sin cambios pendientes');
    await enableReviewNavigation(page);
    await navigate(page, 'Diagnóstico de revisión').click();
    await expect(page.getByTestId('events')).toContainText('discard');
    await expect(page.getByTestId('events')).toContainText('allowed');
    await expect(page.getByTestId('state')).toHaveText('clean');
});

test('email syntax participates in the existing feedback, save guard and first-error navigation', async ({ page }) => {
    await tab(page, 'Contacto').click();
    const email = field(page, 'Correo electrónico');
    const summary = page.getByRole('region', { name: 'Revisión de datos', exact: true });
    for (const value of ['pepe', 'pepe@', 'pepe@dominio', 'pepe dominio@empresa.es', 'pepe@dominio.es!', 'pepe@dominio.es.']) {
        await email.fill(value);
        await expect(email).toBeFocused(); // Editing does not navigate or steal focus.
        await expect(email).toHaveAttribute('aria-invalid', 'true');
        await expect(summary).toContainText('Introduzca un correo');
        await tab(page, 'Datos generales').click();
        await save(page).click();
        await expect(email).toBeFocused();
        await expect(tab(page, 'Contacto')).toHaveAttribute('aria-selected', 'true');
        await expect(page.getByTestId('save-message')).toContainText('revise los errores');
        await expect(page.getByTestId('dirty')).toHaveText('Cambios pendientes');
    }
    for (const value of ['pepe@dominio.es', 'pepe.apellido@dominio.com', 'pepe+ventas@empresa.es']) {
        await email.fill(value);
        await expect(email).not.toHaveAttribute('aria-invalid', 'true');
        await save(page).click();
        await expect(page.getByTestId('save-message')).toContainText('Simulación aceptada');
    }
    await enableReviewNavigation(page);
    await navigate(page, 'Diagnóstico de revisión').click();
    await expect(page.getByTestId('validation')).toHaveText('valid');
    await expect(page.getByTestId('events')).toContainText('submit-attempt');
    await expect(page.getByTestId('events')).toContainText('blocked');
});
test('phone syntax accepts international examples and blocks obvious invalid values without normalizing drafts', async ({ page }) => {
    await tab(page, 'Contacto').click();
    const phone = field(page, 'Teléfono');
    for (const value of ['abcdefgh', '12345', '+34 910 000 000 !!!', '910-000-000']) {
        await phone.fill(value);
        await expect(phone).toBeFocused();
        await expect(phone).toHaveAttribute('aria-invalid', 'true');
        await tab(page, 'Direcciones').click();
        await save(page).click();
        await expect(phone).toBeFocused();
        await expect(phone).toHaveValue(value);
        await expect(page.getByTestId('save-message')).toContainText('revise los errores');
    }
    for (const value of ['910000000', '910 000 000', '+34 910 000 000', '+351 912 345 678', '']) {
        await phone.fill(value);
        await expect(phone).not.toHaveAttribute('aria-invalid', 'true');
        await save(page).click();
        await expect(page.getByTestId('save-message')).toContainText('Simulación aceptada');
        await expect(phone).toHaveValue(value);
    }
});
test('explicit invalid saves focus the first field in layout order across tabs and six themes', async ({ page }) => {
    test.setTimeout(60000);
    for (const id of ['default', 'alternative', 'cyberpunk', 'vintage', 'high-contrast', 'showcase-custom']) {
        await theme(page).selectOption(id);
        if (id === 'showcase-custom') {
            await expect(page.locator('aur-showcase-custom-panel').first()).toBeVisible();
            await expect(page.locator('section.workspace aur-showcase-custom-form')).toBeVisible();
        }
        await tab(page, 'Contacto').click();
        await field(page, 'Correo electrónico').fill('pepe');
        await field(page, 'Teléfono').fill('12345');
        await tab(page, 'Datos generales').click();
        await field(page, 'Nombre').fill('');
        await field(page, 'Límite de crédito (EUR)').fill('-1');
        await tab(page, 'Direcciones').click();
        await save(page).click();
        // AUR's validation traversal is not layout order; the consumer orders feedback.
        await expect(field(page, 'Nombre')).toBeFocused();
        await expect(tab(page, 'Datos generales')).toHaveAttribute('aria-selected', 'true');
        const summary = page.getByRole('region', { name: 'Revisión de datos', exact: true });
        await summary.getByRole('button', { name: /Correo electrónico/ }).click();
        await expect(field(page, 'Correo electrónico')).toBeFocused();
        await expect(tab(page, 'Contacto')).toHaveAttribute('aria-selected', 'true');
        await tab(page, 'Datos generales').click();
        await field(page, 'Nombre').fill('Corregido');
        await field(page, 'Límite de crédito (EUR)').fill('100,00');
        await save(page).click();
        await expect(field(page, 'Correo electrónico')).toBeFocused();
        await field(page, 'Correo electrónico').fill('pepe+ventas@empresa.es');
        await save(page).click();
        await expect(field(page, 'Teléfono')).toBeFocused();
        await field(page, 'Teléfono').fill('+351 912 345 678');
        await save(page).click();
        await expect(page.getByTestId('save-message')).toContainText('Simulación aceptada');
        await expect(page.getByTestId('dirty')).toHaveText('Sin cambios pendientes');
    }
});
