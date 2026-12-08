import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { openFixture } from './navigation.mjs';
import { recordRows, recordRow } from './grid-locators.mjs';

async function verifyScrollHint(body) {
    const region = body.getByRole('region');
    const hint = body.locator('.scroll-hint');
    await expect(region).toBeVisible();
    const overflowing = await region.evaluate(node => node.scrollWidth > node.clientWidth + 1);
    if (overflowing) {
        await expect(hint).toBeVisible();
        await region.focus();
        await region.evaluate(node => { node.scrollLeft = 0; });
        await region.press('ArrowRight');
        await expect.poll(() => region.evaluate(node => node.scrollLeft)).toBeGreaterThan(0);
        await region.evaluate(node => { node.scrollLeft = 0; node.blur(); });
    } else await expect(hint).toBeHidden();
}

async function verifySalesGridSizing(grid, project, region) {
    const table = grid.getByRole('table');
    await expect(table).toHaveCSS('min-width', '960px');
    await expect(table.getByRole('columnheader').first()).toHaveCSS('white-space', 'nowrap');
    if (project === 'mobile') {
        expect(await region.evaluate(node => node.scrollWidth > node.clientWidth + 1)).toBe(true);
    }
}

// Comparison evidence: identical fictional fixtures, language and viewport.
// This supplements the six-theme publication gallery; it is not a visual baseline approval.
test('capture comparable default and independent theme business surfaces', async ({ page }, info) => {
    const faults = [];
    page.on('pageerror', error => faults.push(error.message));
    page.on('console', message => { if (message.type() === 'error') faults.push(message.text()); });
    page.on('request', request => { if (['fetch', 'xhr'].includes(request.resourceType())) faults.push(request.url()); });
    const directory = '/artifacts/conformance-gallery';
    mkdirSync(directory, { recursive: true });
    for (const id of ['default', 'showcase-custom']) {
        await page.goto('/');
        await page.getByRole('combobox', { name: 'Idioma', exact: true }).selectOption('es');
        await page.getByRole('combobox', { name: 'Tema visual', exact: true }).selectOption(id);
        const capture = async (name, target) => {
            await expect(target).toBeVisible();
            await target.scrollIntoViewIfNeeded();
            expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
            await page.screenshot({ path: `${directory}/${info.project.name}-${id}-${name}.png`, fullPage: true, animations: 'disabled' });
        };
        await openFixture(page);
        const client = page.locator('section.workspace aur-form');
        const name = client.getByRole('textbox', { name: 'Nombre', exact: true });
        await expect(name).toHaveValue('Taller del Norte');
        if (id === 'showcase-custom') {
            const bars = client.locator('showcase-form-actions .showcase-action-bar:visible');
            await expect(bars).toHaveCount(1);
            await expect(bars.getByRole('button', { name: 'Guardar (simulado)', exact: true })).toBeVisible();
            if (info.project.name === 'desktop') {
                const primary = page.getByRole('navigation', { name: 'Menú principal', exact: true });
                const root = primary.locator('.showcase-menu-root');
                await expect(root).toHaveCSS('display', 'flex');
            }
        }
        await capture('client', client);
        await name.fill('');
        await expect(name).toHaveAttribute('aria-invalid', 'true');
        await capture('client-feedback', client);
        await name.fill('Taller del Norte');

        const primary = page.getByRole('navigation', { name: 'Menú principal', exact: true });
        const destination = primary.getByRole('button', { name: 'Pedidos', exact: true });
        if (!await destination.isVisible()) await primary.getByText('Ventas', { exact: true }).click();
        await destination.click();
        const list = page.getByTestId('orders-list').locator('aur-list-grid');
        await expect(recordRows(list)).toHaveCount(5);
        await verifySalesGridSizing(list, info.project.name, list.getByRole('region', { name: 'Pedidos', exact: true }));
        await recordRow(list, 'PED-001').getByRole('checkbox').click();
        await expect(recordRow(list, 'PED-001').getByRole('checkbox')).toBeChecked();
        if (id === 'showcase-custom') await verifyScrollHint(list.locator('showcase-list-body:visible'));
        await capture('orders-list', list);
        await recordRow(list, 'PED-001').getByRole('button').click();
        const form = page.getByTestId('order-editor').locator('aur-form');
        await form.getByRole('tab', { name: 'Líneas del pedido', exact: true }).click();
        const detail = form.locator('aur-detail-grid');
        await expect(detail.getByRole('textbox', { name: 'Precio unitario — line-1-a', exact: true })).toBeVisible();
        await expect(page.getByTestId('order-total-exact')).toHaveText('38.23');
        await verifySalesGridSizing(detail, info.project.name, detail.getByRole('region', { name: 'Líneas del pedido', exact: true }));
        if (id === 'showcase-custom') await verifyScrollHint(detail.locator('showcase-detail-body:visible'));
        await capture('order-lines', detail);
        await form.getByRole('tab', { name: 'Albaranes', exact: true }).click();
        const related = form.locator('aur-list-grid').getByRole('region', { name: 'Albaranes', exact: true });
        await expect(recordRows(related)).toHaveCount(2);
        await verifySalesGridSizing(related, info.project.name, related);
        if (id === 'showcase-custom') await verifyScrollHint(form.locator('showcase-list-body:visible'));
        await capture('related-records', related);
    }
    expect(faults).toEqual([]);
});
