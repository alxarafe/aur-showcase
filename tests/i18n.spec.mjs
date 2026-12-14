import { menu, menuGroup } from './menu-locators.mjs';
import { openFixture, openCustomerRow, openShowcase, openDefaultNavigation, enableReviewNavigation } from './navigation.mjs';
import { test, expect } from '@playwright/test';
const themes = ['default', 'alternative', 'cyberpunk', 'vintage', 'high-contrast', 'showcase-custom'];
const languages = {
    es: { language: 'Idioma', locale: 'Configuración regional', theme: 'Tema visual', name: 'Nombre', credit: 'Límite de crédito (EUR)', contact: 'Contacto', general: 'Datos generales', email: 'Correo electrónico', summary: 'Revisión de datos', save: 'Guardar (simulado)', diagnostics: 'Diagnóstico de revisión', regional: 'Ejemplos regionales' },
    en: { language: 'Language', locale: 'Regional settings', theme: 'Visual theme', name: 'Name', credit: 'Credit limit (EUR)', contact: 'Contact', general: 'General details', email: 'Email', summary: 'Data review', save: 'Save (simulated)', diagnostics: 'Review diagnostics', regional: 'Regional examples' },
    fr: { language: 'Langue', locale: 'Paramètres régionaux', theme: 'Thème visuel', name: 'Nom', credit: 'Plafond de crédit (EUR)', contact: 'Contact', general: 'Données générales', email: 'Courriel', summary: 'Vérification des données', save: 'Enregistrer (simulation)', diagnostics: 'Diagnostic de révision', regional: 'Exemples régionaux' },
};
const textbox = (page, label) => page.locator('section.workspace aur-form').getByRole('textbox', { name: label, exact: true });
const select = (page, label) => page.getByRole('combobox', { name: label, exact: true });
async function present(page, label, value) {
    // Use the real accessible control, dispatching without moving focus from the editor.
    await select(page, label).evaluate((element, value) => {
        element.value = value; element.dispatchEvent(new Event('change', { bubbles: true }));
    }, value);
}
const snapshot = page => page.evaluate(() => Object.fromEntries(['document', 'revision', 'events', 'binding-reads', 'state', 'validation'].map(id => [id, document.querySelector(`[data-testid="${id}"]`).textContent])));
const navigate = async (page, label) => {
    if ([languages.es.diagnostics, languages.es.regional].includes(label)) await enableReviewNavigation(page);
    else await openDefaultNavigation(page);
    await page.getByRole('navigation').getByRole('button', { name: label, exact: true }).click();
    if (['Clientes','Customers','Clients'].includes(label)) await openCustomerRow(page);
};
const faults = new WeakMap();
test.beforeEach(async ({ page }) => {
    const errors = []; faults.set(page, errors);
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('request', request => { if (['fetch', 'xhr'].includes(request.resourceType())) errors.push(request.url()); });
    await openShowcase(page, '/'); await openFixture(page);
});
test.afterEach(async ({ page }) => expect(faults.get(page)).toEqual([]));

test('six themes retain exact drafts, focus, caret, binding snapshot and document through independent presentation changes', async ({ page }) => {
    test.setTimeout(60000);
    for (const theme of themes) {
        await select(page, languages.es.theme).selectOption(theme);
        const field = textbox(page, languages.es.credit);
        await field.fill(theme === 'default' ? '1234,' : '1234.'); // deliberately incomplete exact draft
        await field.evaluate(input => input.setSelectionRange(2, 4, 'backward'));
        const node = await field.elementHandle();
        const before = await snapshot(page);
        let current = languages.es;
        for (const [language, locale] of [['fr', 'hi-IN'], ['en', 'ar-EG'], ['es', 'en-US']]) {
            await present(page, current.language, language); current = languages[language];
            // Changing language must retain the previous locale.
            await expect(select(page, current.locale)).toHaveValue(language === 'fr' ? (theme === 'default' ? 'es-ES' : 'en-US') : language === 'en' ? 'hi-IN' : 'ar-EG');
            await present(page, current.locale, locale);
            await expect(select(page, current.language)).toHaveValue(language);
            const translated = textbox(page, current.credit);
            const separator = new Intl.NumberFormat(locale).formatToParts(1.1).find(part => part.type === 'decimal').value;
            await expect(translated).toHaveValue('1234' + separator); await expect(translated).toBeFocused();
            expect(await translated.evaluate((element, old) => element === old, node)).toBe(true);
            expect(await translated.evaluate(input => [input.selectionStart, input.selectionEnd, input.selectionDirection]),
                `Selection lost: theme=${theme}, language=${language}, locale=${locale}`).toEqual([2, 4, 'backward']);
            expect(await snapshot(page)).toEqual(before);
            await expect(page.locator('body')).not.toContainText(/\[(?:showcase|aur)\./);
            expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        }
        await field.fill('1234.50');
    }
});

test('previous AUR/contact errors, aggregate navigation, generated rows and custom controls translate in place', async ({ page }, info) => {
    await textbox(page, 'Nombre').fill('');
    await page.getByRole('tab', { name: 'Contacto', exact: true }).click();
    await textbox(page, 'Correo electrónico').fill('pepe');
    await page.getByRole('button', { name: languages.es.save, exact: true }).click();
    await expect(textbox(page, 'Nombre')).toBeFocused();
    await expect(page.getByTestId('events')).toContainText('reveal');
    const before = await snapshot(page);
    await present(page, 'Idioma', 'fr');
    const summary = page.getByRole('region', { name: languages.fr.summary, exact: true });
    await expect(summary).toContainText('Le texte est plus court');
    await expect(summary).toContainText('Saisissez un courriel');
    expect(await snapshot(page)).toEqual(before);
    await page.screenshot({ path: `/artifacts/gallery/${info.project.name}-feedback-fr.png`, fullPage: true });
    await summary.getByRole('button', { name: /Courriel/ }).click();
    await expect(textbox(page, 'Courriel')).toBeFocused();
    await expect(page.getByRole('tab', { name: 'Contact', exact: true })).toHaveAttribute('aria-selected', 'true');
    await page.getByRole('tab', { name: 'Adresses', exact: true }).click();
    const table = page.getByRole('table', { name: 'Adresses du client', exact: true });
    await expect(table.getByRole('textbox').first()).toHaveAccessibleName(/Adresse.*Ligne/);
    await page.getByRole('button', { name: 'Ajouter une ligne à Adresses du client', exact: true }).click();
    await expect(table.locator('tbody tr')).toHaveCount(2);
    const rowNode = await table.locator('tbody tr').last().elementHandle();
    const rowSnapshot = await snapshot(page);
    await present(page, 'Langue', 'en');
    expect(await snapshot(page)).toEqual(rowSnapshot);
    expect(await page.getByRole('table', { name: 'Customer addresses', exact: true }).locator('tbody tr').last().evaluate((element, old) => element === old, rowNode)).toBe(true);
    await select(page, 'Visual theme').selectOption('showcase-custom');
    await page.getByRole('tab', { name: 'General details', exact: true }).click();
    const active = page.getByRole('checkbox', { name: 'Active', exact: true });
    await expect(active).toBeChecked();
    const activeNode = await active.elementHandle();
    await present(page, 'Language', 'fr');
    const translatedActive = page.getByRole('checkbox', { name: 'Actif', exact: true });
    await expect(translatedActive).toBeChecked();
    expect(await translatedActive.evaluate((element, old) => element === old, activeNode)).toBe(true);
    const menu = page.locator('details.showcase-context-nav');
    const node = await menu.elementHandle();
    await expect(menu).toHaveAttribute('open', '');
    await page.getByText('Sections de la fiche', { exact: true }).click();
    await expect(menu).not.toHaveAttribute('open', '');
    await present(page, 'Langue', 'es');
    await expect(menu).not.toHaveAttribute('open', '');
    expect(await menu.evaluate((element, old) => element === old, node)).toBe(true);
    await page.getByText('Secciones de la ficha', { exact: true }).click();
    await present(page, 'Idioma', 'fr');
    await expect(menu).toHaveAttribute('open', '');
});

test('pending save and semantic rejection preserve the document; literal external messages stay literal', async ({ page }) => {
    await navigate(page, languages.es.diagnostics);
    await select(page, 'Respuesta simulada').selectOption('reject');
    await navigate(page, 'Clientes');
    await textbox(page, 'Nombre').fill('Fictional customer');
    await page.getByRole('button', { name: languages.es.save, exact: true }).click();
    await expect(textbox(page, 'Nombre')).toBeDisabled();
    const pending = await snapshot(page);
    await present(page, 'Idioma', 'fr'); await present(page, 'Paramètres régionaux', 'de-DE');
    await expect(page.getByTestId('save-message')).toContainText('Enregistrement simulé en cours');
    // No new submit, edit or request originates from either presentation control.
    expect(await snapshot(page)).toEqual(pending);
    await expect(page.getByTestId('save-message')).toContainText('Enregistrement rejeté');
    const rejected = await snapshot(page);
    await expect(page.getByRole('region', { name: languages.fr.summary })).toContainText('Rejet simulé');
    await expect(page.getByRole('region', { name: languages.fr.summary })).toContainText('EXTERNAL DEMO / literal message');
    await present(page, 'Langue', 'en');
    expect(await snapshot(page)).toEqual(rejected);
    await expect(page.getByRole('region', { name: languages.en.summary })).toContainText('Simulated rejection');
});

test('regional examples expose exact and canonical values independently of presentation and language', async ({ page }, info) => {
    await navigate(page, languages.es.regional);
    await expect(page.getByRole('heading', { level: 2, name: languages.es.regional, exact: true })).toBeVisible();
    await expect(page).toHaveTitle('AUR · ' + languages.es.regional);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(languages.es.regional);
    const before = await snapshot(page);
    for (const locale of ['es-ES', 'en-GB', 'en-US', 'fr-FR', 'de-DE', 'hi-IN', 'ar-EG']) {
        await present(page, 'Configuración regional', locale);
        const row = page.getByRole('row', { name: /^INTEGER / });
        await expect(row.getByRole('cell').nth(0)).toHaveText('18446744073709551615');
        await expect(row.getByRole('cell').nth(1)).toHaveText('18446744073709551615');
        await expect(row.getByRole('cell').nth(2)).not.toHaveText('18446744073709551615');
        expect(await snapshot(page)).toEqual(before);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    await present(page, 'Idioma', 'fr'); await present(page, 'Paramètres régionaux', 'hi-IN');
    await expect(page.getByRole('row', { name: /^DECIMAL / })).toContainText('12,34,567.5000');
    await page.screenshot({ path: `/artifacts/gallery/${info.project.name}-regional-fr.png`, fullPage: true });
});

test('document title and language follow presentation without changing the document', async ({ page }) => {
    await textbox(page, 'Nombre').fill('Fictional title review');
    const before = await snapshot(page);
    let label = 'Idioma';
    for (const [language, name] of [['en', 'Customer editing'], ['fr', 'Modification du client'], ['es', 'Edición del cliente']]) {
        await present(page, label, language);
        label = languages[language].language;
        await expect(page).toHaveTitle('AUR · ' + name);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
        await expect(page.locator('html')).toHaveAttribute('lang', language);
        expect(await snapshot(page)).toEqual(before);
    }
    const document = await page.getByTestId('document').textContent();
    const checkTitle = async (name) => {
        await expect(page).toHaveTitle('AUR · ' + name);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
        expect(await page.getByTestId('document').textContent()).toBe(document);
    };
    const primary = menu(page, 'primary');
    await navigate(page, 'Inicio');
    await checkTitle('Inicio');
    await primary.getByRole('button', { name: 'Clientes', exact: true }).click();
    await checkTitle('Clientes');
    const business = menuGroup(primary, 'business');
    if (!await business.evaluate(element => element.open)) await business.locator('summary').click();
    await primary.getByRole('button', { name: 'Artículos', exact: true }).click();
    await checkTitle('Artículos');
    const sales = menuGroup(primary, 'sales');
    if (!await sales.evaluate(element => element.open)) await sales.locator('summary').click();
    await primary.getByRole('button', { name: 'Pedidos', exact: true }).click();
    await checkTitle('Pedidos');
    await navigate(page, languages.es.diagnostics);
    await checkTitle(languages.es.diagnostics);
    await navigate(page, languages.es.regional);
    await checkTitle(languages.es.regional);
    await present(page, 'Idioma', 'fr');
    await checkTitle(languages.fr.regional);
    await present(page, 'Langue', 'es');
    await navigate(page, 'Clientes');
    await checkTitle('Edición del cliente');
    await expect(textbox(page, 'Nombre')).toHaveValue('Fictional title review');
});

test('Spanish header and official Cyberpunk menu retain localized application labels', async ({ page }) => {
    await expect(page.locator('.app-heading .eyebrow')).toHaveText('AUR / ESPACIO VISUAL');
    await select(page, 'Tema visual').selectOption('cyberpunk');
    await openDefaultNavigation(page);
    await expect(page.locator('aur-cyberpunk-shell .app-heading .eyebrow')).toHaveText('AUR / ESPACIO VISUAL');
    await expect(menu(page, 'primary')).toHaveAccessibleName('Menú principal');
    await expect(menu(page, 'primary').getByRole('button', { name: 'Clientes', exact: true })).toBeVisible();
    await present(page, 'Idioma', 'en');
    await expect(menu(page, 'primary').getByRole('button', { name: 'Customers', exact: true })).toBeVisible();
});
