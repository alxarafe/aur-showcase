import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { openFixture, openShowcase } from './navigation.mjs';
import { recordRows, recordRow } from './grid-locators.mjs';

async function verifyScrollHint(body) {
    const region = body.getByRole('region');
    const hint = body.locator('.scroll-hint');
    await expect(region).toBeVisible();
    const overflowing = await region.evaluate(node => node.scrollWidth > node.clientWidth + 1);
    if (overflowing) {
        await expect(hint).toBeVisible();
        await region.focus();
        // Chromium animates native keyboard scrolling even with reduced motion.
        // Observe its completion before resetting the offset for the capture.
        await region.evaluate(node => {
            node.scrollTo({ left: 0, behavior: 'instant' });
            node.dataset.galleryKeyboardScroll = 'pending';
            node.addEventListener('scrollend', function onScrollEnd() {
                // Ignore any event from the initial reset at the origin.
                if (node.scrollLeft <= 0) return;
                node.dataset.galleryKeyboardScroll = 'complete';
                node.removeEventListener('scrollend', onScrollEnd);
            });
        });
        await expect.poll(() => region.evaluate(node => node.scrollLeft)).toBe(0);
        await region.press('ArrowRight');
        await expect.poll(() => region.evaluate(node => node.scrollLeft)).toBeGreaterThan(0);
        await expect(region).toHaveAttribute('data-gallery-keyboard-scroll', 'complete');
        await region.evaluate(node => {
            delete node.dataset.galleryKeyboardScroll;
            node.blur();
            node.scrollTo({ left: 0, behavior: 'instant' });
        });
        await expect.poll(() => region.evaluate(node => node.scrollLeft)).toBe(0);
    } else await expect(hint).toBeHidden();
    return region;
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
        await openShowcase(page, '/');
        await page.getByRole('combobox', { name: 'Idioma', exact: true }).selectOption('es');
        await page.getByRole('combobox', { name: 'Tema visual', exact: true }).selectOption(id);
        const capture = async (name, target, region) => {
            await expect(target).toBeVisible();
            await target.scrollIntoViewIfNeeded();
            // Verify that bringing the capture target into view did not move
            // the Custom grid away from its canonical horizontal origin.
            if (region) await expect.poll(() => region.evaluate(node => node.scrollLeft)).toBe(0);
            expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
            await page.screenshot({ path: `${directory}/${info.project.name}-${id}-${name}.png`, fullPage: true, animations: 'disabled' });
            if (region) expect(await region.evaluate(node => node.scrollLeft)).toBe(0);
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
        const listRegion = id === 'showcase-custom' ? await verifyScrollHint(list.locator('showcase-list-body:visible')) : undefined;
        await capture('orders-list', list, listRegion);
        await recordRow(list, 'PED-001').getByRole('button').click();
        const form = page.getByTestId('order-editor').locator('aur-form');
        await form.getByRole('tab', { name: 'Líneas del pedido', exact: true }).click();
        const detail = form.locator('aur-detail-grid');
        await expect(detail.getByRole('textbox', { name: 'Precio unitario — line-1-a (EUR)', exact: true })).toBeVisible();
        await expect(page.getByTestId('order-total-exact')).toHaveText('38.23');
        await verifySalesGridSizing(detail, info.project.name, detail.getByRole('region', { name: 'Líneas del pedido', exact: true }));
        const detailRegion = id === 'showcase-custom' ? await verifyScrollHint(detail.locator('showcase-detail-body:visible')) : undefined;
        await capture('order-lines', detail, detailRegion);
        await form.getByRole('tab', { name: 'Albaranes', exact: true }).click();
        const related = form.locator('aur-list-grid').getByRole('region', { name: 'Albaranes', exact: true });
        await expect(recordRows(related)).toHaveCount(2);
        await verifySalesGridSizing(related, info.project.name, related);
        const relatedRegion = id === 'showcase-custom' ? await verifyScrollHint(form.locator('showcase-list-body:visible')) : undefined;
        await capture('related-records', related, relatedRegion);
    }
    expect(faults).toEqual([]);
});

test('Custom heading styling is explicit and does not leak into unowned headings', async ({ page }) => {
    await openShowcase(page, '/');
    await page.getByRole('combobox', { name: 'Idioma', exact: true }).selectOption('es');
    await page.getByRole('combobox', { name: 'Tema visual', exact: true }).selectOption('showcase-custom');
    const shell = page.locator('aur-theme-shell.theme-showcase-custom');
    await expect(shell).toBeVisible();
    const assertOwned = async heading => {
        await expect(heading).toBeVisible();
        await expect(heading).toHaveClass(/\bshowcase-owned-heading\b/);
        await expect(heading).toHaveCSS('color', 'rgb(27, 63, 50)');
        await expect(heading).toHaveCSS('font-family', /Iowan Old Style/);
    };
    await assertOwned(shell.locator('.app-heading h1'));
    await openFixture(page);
    const client = shell.locator('section.workspace');
    await assertOwned(client.locator('showcase-form-body h2'));
    await client.getByRole('textbox', { name: 'Nombre', exact: true }).fill('');
    const summary = client.locator('showcase-feedback-summary');
    await assertOwned(summary.locator('h2'));
    await assertOwned(summary.locator('h3').first());

    // Simulate third-party/projected content without opting it into our style.
    // Use the same inherited color/font for each owned/unowned pair.
    const content = shell.locator('.page-content');
    await content.evaluate(parent => {
        const probe = document.createElement('div');
        probe.dataset.testid = 'heading-isolation-probe';
        probe.style.color = 'rgb(12, 34, 56)';
        probe.style.fontFamily = 'monospace';
        for (const tag of ['h1', 'h2', 'h3']) {
            for (const owned of [false, true]) {
                const heading = document.createElement(tag);
                heading.dataset.testid = `${tag}-${owned ? 'owned' : 'unowned'}`;
                if (owned) heading.className = 'showcase-owned-heading';
                heading.textContent = 'Heading isolation probe';
                probe.append(heading);
            }
        }
        parent.append(probe);
    });
    const probe = content.getByTestId('heading-isolation-probe');
    try {
        for (const tag of ['h1', 'h2', 'h3']) {
            const unowned = probe.getByTestId(`${tag}-unowned`);
            await expect(unowned).toHaveCSS('color', 'rgb(12, 34, 56)');
            await expect(unowned).toHaveCSS('font-family', 'monospace');
            await assertOwned(probe.getByTestId(`${tag}-owned`));
        }
    } finally {
        await probe.evaluate(node => node.remove());
    }
});
