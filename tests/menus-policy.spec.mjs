import { menu, menus, menuGroup } from './menu-locators.mjs';
import { openFixture, openCustomerRow, openShowcase, openDefaultNavigation } from './navigation.mjs';
import { test, expect } from '@playwright/test';
const themes = ['default', 'alternative', 'cyberpunk', 'vintage', 'high-contrast', 'showcase-custom'];
const picker = page => page.getByRole('combobox', { name: 'Tema visual', exact: true });
const context = page => page.getByRole('combobox', { name: 'Configuración de temas', exact: true });
const primary = page => menu(page, 'primary');
const secondary = page => menu(page, 'secondary');
const name = page => page.locator('section.workspace aur-form').getByRole('textbox', { name: 'Nombre', exact: true });
const snapshot = page => page.getByTestId('document').textContent();
// The field host is retained even while its business screen is hidden.
const nameField = page => page.locator('section.workspace aur-form aur-form-field[data-aur-field="name"]');
const nativeName = page => nameField(page).locator('#cliente-name');
const faults = new WeakMap();
test.beforeEach(async ({ page }) => {
    const errors = []; faults.set(page, errors);
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
});
test.afterEach(async ({ page }) => expect(faults.get(page)).toEqual([]));
test('three typed menus retain hierarchical destinations, current selection, overflow keyboard access and form across six shells', async ({ page }) => {
    await openShowcase(page, '/?debug=true&accountPlacement=overflow'); await openFixture(page);
    await expect(picker(page).locator('option[value="vintage"]')).toHaveText('HAL NR/1');
    await name(page).fill('Documento conservado');
    const original = await snapshot(page); const node = await name(page).elementHandle();
    const fieldNode = await nameField(page).elementHandle();
    await menuGroup(primary(page), 'business').locator('summary').first().click();
    await primary(page).getByRole('button', { name: 'Artículos', exact: true }).click();
    for (const id of themes) {
        await picker(page).selectOption(id);
        await openDefaultNavigation(page);
        await expect(page.locator('showcase-catalog aur-list-grid table')).toHaveAccessibleName('Artículos');
        await expect(primary(page).getByRole('button', { name: 'Artículos', exact: true })).toHaveAttribute('aria-current', 'page');
        await expect(menuGroup(primary(page), 'business')).toHaveAttribute('open', '');
        expect(await snapshot(page)).toBe(original);
        await expect(menus(page)).toHaveCount(3);
        await expect(nameField(page).locator('showcase-editor')).toHaveCount(id === 'showcase-custom' ? 1 : 0);
        expect(await nativeName(page).evaluate((element, old) => element === old, node)).toBe(id !== 'showcase-custom');
        await expect(page.locator('aur-default-navigation button,aur-theme-navigation button')).toHaveCount(0);
    }
    await secondary(page).getByRole('button', { name: 'Diagnóstico de revisión', exact: true }).click();
    await expect(page.getByTestId('state')).toHaveText('dirty');
    await secondary(page).getByRole('button', { name: 'Ejemplos regionales', exact: true }).click();
    await expect(page.getByRole('table')).toBeVisible();
    const more = page.getByRole('button', { name: 'Más menús', exact: true });
    await more.click();
    const account = menu(page, 'account');
    await account.locator('summary').click();
    await expect(account.getByRole('button', { name: 'Salir (simulación no disponible)', exact: true })).toBeDisabled();
    await account.getByRole('button', { name: 'Perfil (simulación)', exact: true }).click();
    await expect(page.getByTestId('simulated-screen')).toContainText('Perfil (simulación)');
    await expect(page).toHaveTitle('AUR · Perfil (simulación)');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Perfil (simulación)');
    await account.getByRole('button', { name: 'Perfil (simulación)', exact: true }).focus();
    await page.keyboard.press('Escape');
    await expect(more).toBeFocused(); await expect(more).toHaveAttribute('aria-expanded', 'false');
    const currentEditor = await nativeName(page).elementHandle();
    await primary(page).getByRole('button', { name: 'Clientes', exact: true }).click(); await openCustomerRow(page);
    await expect(name(page)).toHaveValue('Documento conservado');
    expect(await name(page).evaluate((element, old) => element === old, currentEditor)).toBe(true);
    expect(await nameField(page).evaluate((element, old) => element === old, fieldNode)).toBe(true);
});
test('context policies retain document, navigation and draft; forbidden and unknown requests never activate Default', async ({ page }) => {
    await openShowcase(page, '/?debug=true'); await openFixture(page);
    await name(page).fill('Política sin reinicio');
    const node = await name(page).elementHandle(); const original = await snapshot(page);
    const fieldNode = await nameField(page).elementHandle();
    await secondary(page).getByRole('button', { name: 'Diagnóstico de revisión', exact: true }).click();
    await context(page).selectOption('white-label');
    await expect(picker(page)).toHaveCount(0);
    await expect(page.getByTestId('active-theme')).toHaveText('showcase-custom');
    await expect(nameField(page).locator('showcase-editor')).toHaveCount(1);
    expect(await nativeName(page).evaluate((element, old) => element === old, node)).toBe(false);
    await expect(page.getByTestId('state')).toHaveText('dirty');
    expect(await snapshot(page)).toBe(original);
    await context(page).selectOption('restricted');
    // A disabled presence placeholder is not an available theme.
    const availableThemes = picker(page).locator('option:not(:disabled)');
    await expect(availableThemes).toHaveCount(3);
    expect(await availableThemes.evaluateAll(options => options.map(option => option.value))).toEqual(['alternative','cyberpunk','showcase-custom']);
    await expect(picker(page)).toHaveValue('cyberpunk');
    await expect(nameField(page).locator('showcase-editor')).toHaveCount(0);
    const restrictedEditor = await nativeName(page).elementHandle();
    // AUR discards an option outside the supplied page before emitting a field
    // change. The independent consumer guard is covered by theme-policy.test.mjs.
    // Injected DOM is not application state; undo that artificial mutation in
    // finally, rather than expecting a consumer rejection event for it.
    for (const id of ['default','vintage','unknown']) {
        const eventsBefore = await page.getByTestId('events').textContent();
        try {
            await picker(page).evaluate((select, id) => {
                select.add(new Option('Injected test request', id)); select.value = id;
                select.dispatchEvent(new Event('change', { bubbles:true }));
            }, id);
            await expect(page.getByTestId('active-theme')).toHaveText('cyberpunk');
            expect(await nativeName(page).evaluate((element, old) => element === old, restrictedEditor)).toBe(true);
            expect(await snapshot(page)).toBe(original);
            await expect(page.getByTestId('state')).toHaveText('dirty');
            expect(await page.getByTestId('events').textContent()).toBe(eventsBefore);
        } finally {
            await picker(page).evaluate(select => {
                [...select.options].filter(o => o.textContent === 'Injected test request').forEach(o => o.remove());
                select.value = 'cyberpunk';
            });
        }
        await expect(picker(page)).toHaveValue('cyberpunk');
        await expect(availableThemes).toHaveCount(3);
    }
    await picker(page).selectOption('alternative');
    await context(page).selectOption('white-label');
    await context(page).selectOption('restricted');
    await expect(picker(page)).toHaveValue('alternative');
    await context(page).selectOption('development');
    await openDefaultNavigation(page);
    await expect(availableThemes).toHaveCount(6);
    expect(await availableThemes.evaluateAll(options => options.map(option => option.value))).toEqual(themes);
    const currentEditor = await nativeName(page).elementHandle();
    await primary(page).getByRole('button', { name: 'Clientes', exact: true }).click(); await openCustomerRow(page);
    await expect(name(page)).toHaveValue('Política sin reinicio');
    expect(await name(page).evaluate((element, old) => element === old, currentEditor)).toBe(true);
    expect(await nameField(page).evaluate((element, old) => element === old, fieldNode)).toBe(true);
});
test('startup contexts validate optional preference and never persist it', async ({ page }) => {
    for (const [query, expected, visible] of [
        ['themeContext=white-label&theme=default','showcase-custom',false],
        ['themeContext=restricted&theme=unknown','cyberpunk',true],
        ['themeContext=restricted&theme=alternative','alternative',true],
        ['theme=cyberpunk','cyberpunk',true],
    ]) {
        await openShowcase(page, '/?' + query);
        await expect(page.locator('section.workspace aur-form')).toHaveClass('theme-' + expected);
        await expect(picker(page)).toHaveCount(visible ? 1 : 0);
    }
    await openShowcase(page, '/'); await openFixture(page); await expect(picker(page)).toHaveValue('default');
    expect(await page.evaluate(() => ({ local: localStorage.length, session: sessionStorage.length }))).toEqual({ local:0, session:0 });
});

test('common semantic menu placements keep account and debug actions reachable across six themes', async ({ page }) => {
    test.setTimeout(60000);
    for (const id of themes) {
        await openShowcase(page, '/?theme=' + id);
        const account = menu(page, 'account');
        const group = menuGroup(account, 'account-options');
        await expect(menus(page)).toHaveCount(2);
        await expect(account).toHaveAccessibleName('Cuenta');
        await expect(account).toBeVisible();
        await expect(page.getByRole('button', { name: 'Más menús', exact: true })).toHaveCount(0);
        await group.locator('summary').press('Enter');
        await expect(group).toHaveAttribute('open', '');
        await expect(account.getByRole('button', { name: 'Perfil (simulación)', exact: true })).toBeVisible();
        await expect(account.getByRole('button', { name: 'Salir (simulación no disponible)', exact: true })).toBeDisabled();
        await group.locator('summary').press('Enter');
        await expect(group).not.toHaveAttribute('open', '');
        await page.getByRole('checkbox', { name: 'Modo de depuración', exact: true }).check();
        await openDefaultNavigation(page);
        await expect(menus(page)).toHaveCount(3);
        await expect(page.getByRole('button', { name: 'Más menús', exact: true })).toHaveCount(0);
        await expect(secondary(page)).toBeVisible();
        await secondary(page).getByRole('button', { name: 'Diagnóstico de revisión', exact: true }).click();
        await expect(page.getByTestId('active-theme')).toHaveText(id);
        await expect(account).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
});
