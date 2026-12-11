import { openShowcase } from './navigation.mjs';
import { test, expect } from '@playwright/test';
import { recordRow } from './grid-locators.mjs';

const form = page => page.getByTestId('order-editor').locator('aur-form');
const detail = page => form(page).locator('aur-detail-grid');
const picker = page => page.getByRole('combobox', { name: 'Tema visual', exact: true });
const activate = (page, id) => picker(page).evaluate((select, value) => {
    select.value = value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
}, id);
const snapshot = async page => JSON.parse(await page.getByTestId('order-document').textContent());
const keys = async page => (await snapshot(page)).properties.lines.rows.map(row => row.key);
const action = (page, label) => detail(page).getByRole('button', { name: label, exact: true });
const price = page => detail(page).getByRole('textbox', { name: 'Precio unitario — line-1-a (EUR)', exact: true });
const faults = new WeakMap();

test.beforeEach(async ({ page }) => {
    const errors = []; faults.set(page, errors);
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('request', request => { if (['fetch', 'xhr'].includes(request.resourceType())) errors.push(request.url()); });
    await openShowcase(page, '/');
    await picker(page).selectOption('showcase-custom');
    const primary = page.getByRole('navigation', { name: 'Menú principal', exact: true });
    const destination = primary.getByRole('button', { name: 'Pedidos', exact: true });
    if (!await destination.isVisible()) await primary.getByText('Ventas', { exact: true }).click();
    await destination.click();
    await recordRow(page.getByTestId('orders-list'), 'PED-001').getByRole('button').click();
    await form(page).getByRole('tab', { name: 'Líneas del pedido', exact: true }).click();
});
test.afterEach(async ({ page }) => expect(faults.get(page)).toEqual([]));

test('external detail body places exact editors once and preserves document and logical focus across themes', async ({ page }) => {
    const grid = detail(page);
    const body = grid.locator('showcase-detail-body');
    await expect(body).toHaveCount(1);
    await expect(body.getByRole('table')).toHaveAccessibleName('Líneas del pedido');
    const field = price(page);
    await expect(field).toHaveCount(1);
    await field.fill('9007199254740993,1250');
    await field.evaluate(node => { node.focus(); node.setSelectionRange(2, 8); });
    const before = await snapshot(page);
    const total = await page.getByTestId('order-total-exact').textContent();
    const original = await body.elementHandle();
    const externalEditor = await field.elementHandle();
    await activate(page, 'default');
    await expect(body).toHaveCount(0);
    await expect(field).toBeFocused();
    await expect(field).toHaveValue('9007199254740993,1250');
    expect(await externalEditor.evaluate(node => node.isConnected)).toBe(false);
    expect(await original.evaluate(node => node.isConnected)).toBe(false);
    expect(await snapshot(page)).toEqual(before);

    // Default and Alternative resolve the same editor implementation. Unlike an
    // editor replacement, this transition must preserve the native node and caret.
    const neutralEditor = await field.elementHandle();
    await field.evaluate(node => node.setSelectionRange(2, 8, 'backward'));
    for (const id of ['alternative', 'default']) {
        await activate(page, id);
        await expect(field).toBeFocused();
        await expect(field).toHaveValue('9007199254740993,1250');
        expect(await field.evaluate((node, old) => node === old, neutralEditor)).toBe(true);
        expect(await field.evaluate(node => [node.selectionStart, node.selectionEnd, node.selectionDirection])).toEqual([2, 8, 'backward']);
        expect(await snapshot(page)).toEqual(before);
    }

    await activate(page, 'showcase-custom');
    await expect(body).toHaveCount(1);
    await expect(field).toHaveCount(1);
    await expect(field).toBeFocused();
    await expect(field).toHaveValue('9007199254740993,1250');
    expect(await neutralEditor.evaluate(node => node.isConnected)).toBe(false);
    expect(await snapshot(page)).toEqual(before);
    await expect(page.getByTestId('order-total-exact')).toHaveText(total);
    const amount = grid.getByRole('group', { name: /^Importe — line-1-a:/ });
    await expect(amount).toHaveCount(1);
    await expect(amount).toContainText('€');
    await expect(amount.locator('input, textarea, select, [contenteditable="true"]')).toHaveCount(0);
    await expect(grid.getByRole('textbox', { name: 'Importe — line-1-a', exact: true })).toHaveCount(0);
    const region = grid.getByRole('region', { name: 'Líneas del pedido', exact: true });
    await region.focus();
    await activate(page, 'default');
    await expect(region).toBeFocused();
    await activate(page, 'showcase-custom');
    await expect(region).toBeFocused();
    expect(await snapshot(page)).toEqual(before);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('external collection and row actions retain logical focus and use controlled keyed changes', async ({ page }) => {
    const grid = detail(page);
    const add = action(page, 'Añadir fila a Líneas del pedido');
    const firstUp = action(page, 'Subir line-1-a');
    await expect(grid.locator('showcase-detail-actions')).toHaveCount(3);
    await expect(firstUp).toBeDisabled();
    await expect(action(page, 'Bajar line-1-b')).toBeDisabled();
    expect(await keys(page)).toEqual(['line-1-a', 'line-1-b']);
    const before = await snapshot(page);
    await add.focus();
    await activate(page, 'default');
    await expect(grid.locator('showcase-detail-actions')).toHaveCount(0);
    await expect(add).toBeFocused();
    await activate(page, 'showcase-custom');
    await expect(add).toBeFocused();
    expect(await snapshot(page)).toEqual(before);
    await add.press('Enter');
    await expect.poll(() => keys(page)).toEqual(['line-1-a', 'line-1-b', 'added-1']);
    await expect(grid.locator('showcase-detail-actions')).toHaveCount(4);
    const up = action(page, 'Subir added-1');
    await up.focus();
    const added = await snapshot(page);
    await activate(page, 'default');
    await expect(up).toBeFocused();
    await activate(page, 'showcase-custom');
    await expect(up).toBeFocused();
    expect(await snapshot(page)).toEqual(added);
    await up.press('Enter');
    await expect.poll(() => keys(page)).toEqual(['line-1-a', 'added-1', 'line-1-b']);
    await action(page, 'Eliminar line-1-b').click();
    await expect.poll(() => keys(page)).toEqual(['line-1-a', 'added-1']);
    await expect(grid.locator('showcase-detail-body tbody tr[data-showcase-detail-key]')).toHaveCount(2);
    await action(page, 'Eliminar added-1').click();
    await action(page, 'Eliminar line-1-a').click();
    await expect.poll(() => keys(page)).toEqual([]);
    await expect(grid.locator('showcase-detail-body tbody tr[data-showcase-detail-key]')).toHaveCount(0);
    await expect(grid.locator('showcase-detail-body tbody td.empty')).toBeVisible();
    await expect(add).toBeEnabled();
    await add.click();
    await expect.poll(() => keys(page)).toHaveLength(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
