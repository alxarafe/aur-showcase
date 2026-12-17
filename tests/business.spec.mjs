import { expectActionHint } from './action-hints.mjs';
import { openShowcase, openDefaultNavigation, enableReviewNavigation, signIn } from './navigation.mjs';
import { menu } from './menu-locators.mjs';
import { test, expect } from '@playwright/test';
import { recordRows, recordRow, recordKeys } from './grid-locators.mjs';
const grid=page=>page.locator('showcase-catalog aur-list-grid');
const row=(page,id)=>recordRow(grid(page),id);
async function include(page,id) { const checkbox=row(page,id).getByRole('checkbox'); await checkbox.click(); await expect(checkbox).toBeChecked(); }
const select=(page,label)=>grid(page).getByRole('combobox',{name:label,exact:true});
async function catalog(page,label) {
    await openDefaultNavigation(page);
    const primary=page.getByRole('navigation',{name:'Menú principal',exact:true});
    const destination=primary.getByRole('button',{name:label,exact:true});
    if(label!=='Clientes' && !await destination.isVisible())await primary.getByText('Maestros (simulación)',{exact:true}).click();
    await destination.click();
}
const faults=new WeakMap();
test.beforeEach(async({page})=>{
    const errors=[];faults.set(page,errors);page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    page.on('request',r=>{if(['fetch','xhr'].includes(r.resourceType()))errors.push(r.url());});
    await openShowcase(page, '/');
});
test.afterEach(async({page})=>expect(faults.get(page)).toEqual([]));
test('customer credit and article unit prices use their declared currency display scale',async({page,isMobile})=>{
    await catalog(page,'Clientes');
    await expectActionHint(page, grid(page).getByRole('button',{name:'Aplicar consulta',exact:true}), 'Aplicar consulta', isMobile);
    await expect(row(page,'CLI-001').getByRole('button')).toHaveAccessibleName(/^Seleccionar /);
    await expectActionHint(page, row(page,'CLI-001').getByRole('button'), 'Seleccionar', isMobile);
    await expect(row(page,'CLI-001')).toContainText('2.500,00 €');
    await expect(row(page,'CLI-002')).toContainText('2.000,00 €');
    await expect(row(page,'CLI-005')).toContainText('5.000,00 €');
    await catalog(page,'Artículos');
    await expect(row(page,'ART-002')).toContainText('2,5000 €');
});
test('seed indicators, five-row pages and independent additive selections survive catalogs and themes',async({page},info)=>{
    await expect(page.getByTestId('home')).toBeVisible();
    await expect(page.getByRole('combobox',{name:'Idioma',exact:true})).toHaveValue('es');
    await page.screenshot({path:`/artifacts/app-${info.project.name}-home.png`,fullPage:true});
    for(const [id,count] of [['customers','6'],['suppliers','4'],['families','4'],['articles','12']]) await expect(page.getByTestId('indicator-'+id)).toContainText(count);
    await catalog(page,'Clientes');await expect(recordRows(grid(page))).toHaveCount(5);
    await include(page,'CLI-001');
    await grid(page).getByRole('button',{name:'Página siguiente',exact:true}).click();
    await expect(recordRows(grid(page))).toHaveCount(1);
    await include(page,'CLI-006');
    await expect(page.getByTestId('selected-records')).toContainText('CLI-001, CLI-006');
    await grid(page).getByRole('button',{name:'Aplicar consulta',exact:true}).click();
    await expect(recordRows(grid(page))).toHaveCount(1);
    await expect(row(page,'CLI-006').getByRole('checkbox')).toBeChecked();
    await expect(page.getByTestId('selected-records')).toContainText('CLI-001, CLI-006');
    await catalog(page,'Proveedores');await expect(recordRows(grid(page))).toHaveCount(4);
    await expect(page.getByTestId('selected-records')).not.toContainText('CLI-001');
    await include(page,'PRO-001');
    await row(page,'PRO-003').click({modifiers:['Shift']});
    await expect(page.getByTestId('selected-records')).toContainText('PRO-001, PRO-002, PRO-003');
    await row(page,'PRO-001').getByRole('button').click();await expect(page.getByTestId('catalog-detail').getByRole('textbox',{name:'Correo electrónico',exact:true})).toHaveValue('proveedor1@example.com');
    await catalog(page,'Familias');await expect(recordRows(grid(page))).toHaveCount(4);
    await row(page,'FAM-002').getByRole('button').click();await expect(page.getByTestId('catalog-detail').getByRole('textbox',{name:'Descripción',exact:true})).toHaveValue('Herramientas');
    await catalog(page,'Clientes');await expect(row(page,'CLI-006').getByRole('checkbox')).toBeChecked();
    for(const id of ['default','alternative','cyberpunk','vintage','high-contrast','showcase-custom']){
        await page.getByRole('combobox',{name:'Tema visual',exact:true}).selectOption(id);
        await expect(row(page,'CLI-006').getByRole('checkbox')).toBeChecked();
        await expect(page.getByTestId('selected-records')).toContainText('CLI-001, CLI-006');
        // The consumer must not cap the workspace for a particular theme.
        // A shell may still determine its own available content width.
        await expect(page.locator('.page-content')).toHaveCSS('max-width', 'none');
        const table = grid(page).getByRole('table');
        await expect(table).toHaveCSS('min-width', '1024px');
        const heading = table.getByRole('columnheader').first();
        await expect(heading).toHaveCSS('white-space', 'nowrap');
        await expect(heading).toHaveCSS('overflow-wrap', 'normal');
        await expect(heading).toHaveCSS('word-break', 'normal');
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        if (info.project.name === 'mobile') {
            const region = grid(page).getByRole('region', { name: 'Clientes', exact: true });
            expect(await region.evaluate(node => node.scrollWidth > node.clientWidth + 1)).toBe(true);
        }
    }
    await grid(page).getByRole('button',{name:'Página anterior',exact:true}).click();await expect(row(page,'CLI-001').getByRole('checkbox')).toBeChecked();
    await catalog(page,'Proveedores');await expect(row(page,'PRO-001').getByRole('checkbox')).toBeChecked();
});
test('related descriptions search and sort separately from family identities; articles navigate to independent masters',async({page},info)=>{
    await catalog(page,'Artículos');
    await grid(page).getByRole('textbox',{name:'Buscar registros',exact:true}).fill('herramientas');
    await grid(page).getByRole('button',{name:'Aplicar consulta',exact:true}).click();
    await expect(recordRows(grid(page))).toHaveCount(5);
    await select(page,'Identidad de familia').selectOption({label:'Herramientas [FAM-002]'});
    await expect(recordRows(grid(page))).toHaveCount(3);
    expect(await recordKeys(grid(page))).toEqual(['ART-002','ART-006','ART-010']);
    await select(page,'Identidad de familia').selectOption({label:'Herramientas [FAM-001]'});
    expect(await recordKeys(grid(page))).toEqual(['ART-001','ART-005','ART-009']);
    await select(page,'Estado').selectOption({label:'Inactivo'});await expect(grid(page)).toContainText('Sin registros coincidentes');await expect(recordRows(grid(page))).toHaveCount(0);
    await select(page,'Estado').selectOption({label:'Todos'});
    await select(page,'Identidad de familia').selectOption({label:'Todos'});
    await grid(page).getByRole('textbox',{name:'Buscar registros',exact:true}).fill('');
    await select(page,'Ordenación').selectOption({label:'Descripción de familia ascendente'});
    expect(await recordKeys(grid(page))).toEqual(['ART-003','ART-007','ART-011','ART-001','ART-002']);
    await row(page,'ART-001').getByRole('button').click();
    await page.getByRole('checkbox',{name:'Modo de depuración',exact:true}).check();
    await expect(page.getByTestId('catalog-detail')).toContainText('9007199254740993.1250');
    await expect(page.getByTestId('catalog-detail')).toContainText('18446744073709551615');
    await page.getByRole('checkbox',{name:'Modo de depuración',exact:true}).uncheck();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    if(info.project.name==='mobile') expect(await grid(page).getByRole('table').evaluate(table=>table.scrollWidth>innerWidth)).toBe(true);
    await page.screenshot({path:`/artifacts/app-${info.project.name}-article.png`,fullPage:true});
    await page.getByTestId('catalog-detail').getByRole('button',{name:'FAM-001 · Herramientas',exact:true}).click();
    await expect(grid(page).getByRole('table')).toHaveAccessibleName('Familias');
    await expect(page.getByTestId('catalog-detail')).toContainText('FAM-001');
    await catalog(page,'Artículos');await expect(page.getByTestId('catalog-detail')).toContainText('ART-001');
    await page.getByTestId('catalog-detail').getByRole('button',{name:'PRO-001 · Suministros Sierra',exact:true}).click();
    await expect(grid(page).getByRole('table')).toHaveAccessibleName('Proveedores');
    await expect(page.getByTestId('catalog-detail')).toContainText('PRO-001');
});
test('CLI-001 draft is retained while only applied accepted saves update the list and home indicators',async({page})=>{
    await catalog(page,'Clientes');await row(page,'CLI-001').getByRole('button').click();
    const name=page.locator('section.workspace aur-form').getByRole('textbox',{name:'Nombre',exact:true});const node=await name.elementHandle();
    await name.fill('Cliente comprometido');await page.locator('section.workspace aur-form').getByRole('textbox',{name:'Límite de crédito (EUR)',exact:true}).fill('1234,50');
    await page.locator('section.workspace aur-form').getByRole('checkbox',{name:'Activo',exact:true}).uncheck();
    await catalog(page,'Clientes');await expect(row(page,'CLI-001')).toContainText('Taller del Norte');
    await row(page,'CLI-001').getByRole('button').click();await expect(name).toHaveValue('Cliente comprometido');
    expect(await name.evaluate((el,old)=>el===old,node)).toBe(true);
    await enableReviewNavigation(page);
    await menu(page, 'secondary').getByRole('button',{name:'Diagnóstico de revisión',exact:true}).click();
    await page.getByRole('combobox',{name:'Respuesta simulada',exact:true}).selectOption('reject');
    await catalog(page,'Clientes');await row(page,'CLI-001').getByRole('button').click();
    await page.getByRole('button',{name:'Guardar (simulado)',exact:true}).click();await expect(page.getByTestId('save-message')).toContainText('Guardado rechazado');
    await catalog(page,'Clientes');await expect(row(page,'CLI-001')).toContainText('Taller del Norte');
    await enableReviewNavigation(page);
    await menu(page, 'secondary').getByRole('button',{name:'Diagnóstico de revisión',exact:true}).click();
    await page.getByRole('combobox',{name:'Respuesta simulada',exact:true}).selectOption('accept');
    await catalog(page,'Clientes');await row(page,'CLI-001').getByRole('button').click();await name.fill('Cliente aceptado');
    await page.getByRole('button',{name:'Guardar (simulado)',exact:true}).click();
    await catalog(page,'Clientes');await expect(row(page,'CLI-001')).toContainText('Cliente aceptado');await expect(row(page,'CLI-001')).toContainText('Inactivo');
    await select(page,'Estado').selectOption({label:'Inactivo'});await expect(recordRows(grid(page))).toHaveCount(2);
    await menu(page, 'primary').getByRole('button',{name:'Inicio',exact:true}).click();
    await expect(page.getByTestId('indicator-customers')).toContainText('Activo: 4');
    await page.reload();await expect(page.getByRole('heading',{name:'Iniciar sesión',exact:true})).toBeVisible();await signIn(page);await catalog(page,'Clientes');await expect(row(page,'CLI-001')).toContainText('Taller del Norte');
});
test('catalog queries and exact regional values survive ES/EN/FR and theme availability contexts',async({page})=>{
    await page.getByRole('checkbox',{name:'Modo de depuración',exact:true}).check();
    await catalog(page,'Artículos');await include(page,'ART-001');await row(page,'ART-001').getByRole('button').click();
    const detail=page.getByTestId('catalog-detail');
    await expect(detail.getByRole('textbox')).toHaveCount(7);
    await expect(detail.getByRole('textbox',{name:'Precio',exact:true})).toBeVisible();
    for(const control of await detail.getByRole('textbox').all())await expect(control).not.toBeEditable();
    for(const [language,label,search] of [['en','Idioma','Search records'],['fr','Language','Rechercher des fiches'],['es','Langue','Buscar registros']]) {
        await page.getByRole('combobox',{name:label,exact:true}).selectOption(language);
        await expect(grid(page).getByRole('textbox',{name:search,exact:true})).toBeVisible();
        await expect(detail).toContainText('9007199254740993.1250');
        await expect(row(page,'ART-001').getByRole('checkbox')).toBeChecked();
    }
    await page.getByRole('combobox',{name:'Configuración regional',exact:true}).selectOption('ar-EG');
    await expect(detail.getByRole('textbox',{name:'Precio',exact:true})).toHaveValue(/٩/);
    await page.getByRole('combobox',{name:'Configuración de temas',exact:true}).selectOption('white-label');
    await expect(page.getByRole('combobox',{name:'Tema visual',exact:true})).toHaveCount(0);
    await expect(row(page,'ART-001').getByRole('checkbox')).toBeChecked();await expect(detail).toContainText('ART-001');
    await page.getByRole('combobox',{name:'Configuración de temas',exact:true}).selectOption('restricted');
    // AUR may render a disabled presence placeholder; count real choices.
    const availableThemes = page.getByRole('combobox',{name:'Tema visual',exact:true}).locator('option:not(:disabled)');
    await expect(availableThemes).toHaveCount(3);
    expect(await availableThemes.evaluateAll(options => options.map(option => option.value))).toEqual(['alternative','cyberpunk','showcase-custom']);
    await expect(row(page,'ART-001').getByRole('checkbox')).toBeChecked();
});

// SC-05 regression: policy tokens are inherited, but their effects belong to
// the grid renderer. An unrelated table in the same application scope must
// not acquire the former descendant-table/cell sizing rules.
test('public grid sizing tokens do not style unrelated tables in catalog or sales scopes', async ({page}) => {
    async function verify(scope, gridName, minWidth) {
        await expect(scope).toBeVisible();
        const table = scope.getByRole('table', {name:gridName,exact:true});
        await expect(table).toHaveCSS('min-width', minWidth);
        await expect(table.getByRole('columnheader').first()).toHaveCSS('white-space','nowrap');
        await scope.evaluate(parent => {
            const probe = document.createElement('div');
            probe.dataset.testid = 'unrelated-table-probe';
            probe.style.cssText = 'position:absolute;visibility:hidden;white-space:normal;overflow-wrap:break-word;word-break:break-all';
            const table = document.createElement('table');
            const cell = table.insertRow().insertCell();
            cell.textContent = 'Unrelated table';
            probe.append(table);
            parent.append(probe);
        });
        const probe = scope.getByTestId('unrelated-table-probe');
        try {
            const unrelated = probe.locator('table');
            const cell = unrelated.locator('td');
            // Avoid hardcoding an engine-specific computed default for table
            // min-width; exclude the former explicit application policy.
            await expect(unrelated).not.toHaveCSS('min-width', minWidth);
            await expect(cell).toHaveCSS('white-space','normal');
            await expect(cell).toHaveCSS('overflow-wrap','break-word');
            await expect(cell).toHaveCSS('word-break','break-all');
        } finally {
            await probe.evaluate(node => node.remove());
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    await catalog(page,'Clientes');
    const picker = page.getByRole('combobox',{name:'Tema visual',exact:true});
    for (const id of ['default','showcase-custom']) {
        await picker.selectOption(id);
        await verify(page.locator('showcase-catalog'),'Clientes','1024px');
    }
    await openDefaultNavigation(page);
    const primary = page.getByRole('navigation',{name:'Menú principal',exact:true});
    const orders = primary.getByRole('button',{name:'Pedidos',exact:true});
    if (!await orders.isVisible()) await primary.getByText('Ventas',{exact:true}).click();
    await orders.click();
    for (const id of ['default','showcase-custom']) {
        await picker.selectOption(id);
        await verify(page.locator('showcase-orders'),'Pedidos','960px');
    }
});
