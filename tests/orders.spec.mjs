import { test,expect } from '@playwright/test';
const area=page=>page.locator('showcase-orders');
const editor=page=>page.getByTestId('order-editor');
const form=page=>editor(page).locator('aur-form');
const list=page=>page.getByTestId('orders-list').locator('aur-list-grid');
const row=(page,id)=>list(page).locator(`[data-row-key="${id}"]`);
const field=(page,name)=>form(page).getByRole('textbox',{name,exact:true});
const lineRows=page=>form(page).locator('aur-detail-grid tbody > tr');
const total=page=>page.getByTestId('order-total-exact');
const snapshot=async page=>JSON.parse(await page.getByTestId('order-document').textContent());
async function orders(page){
    const branch=page.locator('[data-aur-menu-item=sales] > details');
    if(!await branch.evaluate(el=>el.open))await branch.locator('summary').click();
    await branch.getByRole('button',{name:'Pedidos',exact:true}).click();
}
async function open(page){await orders(page);await row(page,'PED-001').getByRole('button').click();}
async function tab(page,label){await form(page).getByRole('tab',{name:label,exact:true}).click();}
const faults=new WeakMap();
test.beforeEach(async({page})=>{
    const errors=[];faults.set(page,errors);page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    page.on('request',r=>{if(['fetch','xhr'].includes(r.resourceType()))errors.push(r.url());});await page.goto('/');
});
test.afterEach(async({page})=>expect(faults.get(page)).toEqual([]));
test('sales list uses controlled queries, stable order, five-row paging and additive selection',async({page})=>{
    await orders(page);await expect(list(page).locator('tbody tr')).toHaveCount(5);
    await row(page,'PED-001').getByRole('checkbox').click();await expect(row(page,'PED-001').getByRole('checkbox')).toBeChecked();
    await list(page).getByRole('button',{name:'Página siguiente',exact:true}).click();await expect(list(page).locator('tbody tr')).toHaveCount(1);
    await row(page,'PED-006').getByRole('checkbox').click();await expect(page.getByTestId('orders-selected')).toContainText('PED-001, PED-006');
    await list(page).getByRole('button',{name:'Aplicar consulta',exact:true}).click();
    await expect(list(page).locator('[data-row-key]')).toHaveCount(1);
    await expect(row(page,'PED-006').getByRole('checkbox')).toBeChecked();
    await expect(page.getByTestId('orders-selected')).toContainText('PED-001, PED-006');
    await list(page).getByRole('combobox',{name:'Ordenación',exact:true}).selectOption({label:'Número descendente'});
    await expect(list(page).locator('[data-row-key]')).toHaveCount(5);
    await expect(list(page).locator('[data-row-key]').first()).toHaveAttribute('data-row-key','PED-006');
    await list(page).getByRole('combobox',{name:'Estado',exact:true}).selectOption({label:'Confirmado'});
    await expect(list(page).locator('tbody tr')).toHaveCount(1);await expect(row(page,'PED-005')).toBeVisible();
    await list(page).getByRole('combobox',{name:'Estado',exact:true}).selectOption({label:'Todos'});
    await list(page).getByRole('textbox',{name:'Buscar registros',exact:true}).fill('Taller del Norte');await expect(row(page,'PED-001')).toBeVisible();
    await row(page,'PED-001').getByRole('button').click();await expect(form(page).getByRole('combobox',{name:'Identidad del cliente',exact:true})).toBeVisible();
});
test('public detail grid edits exact decimals, projects read-only amounts and maintains stable line keys',async({page},info)=>{
    await open(page);await expect(total(page)).toHaveText('38.23');
    await form(page).getByRole('combobox',{name:'Identidad del cliente',exact:true}).selectOption({label:'CLI-002 · Estudio del Río'});
    await tab(page,'Líneas del pedido');
    const first=lineRows(page).first();
    await first.getByRole('textbox',{name:'Cantidad — line-1-a',exact:true}).fill('3');
    await first.getByRole('textbox',{name:'Precio unitario — line-1-a',exact:true}).fill('0.0050');
    await first.getByRole('textbox',{name:'Descuento (%) — line-1-a',exact:true}).fill('0');
    await expect(total(page)).toHaveText('20.02');
    await expect(first.getByRole('textbox',{name:'Importe — line-1-a',exact:true})).not.toBeEditable();
    await first.getByRole('combobox',{name:'Identidad del artículo — line-1-a',exact:true}).selectOption({label:'ART-001 · Martillo'});
    await first.getByRole('textbox',{name:'Cantidad — line-1-a',exact:true}).fill('2');
    await first.getByRole('textbox',{name:'Precio unitario — line-1-a',exact:true}).fill('9007199254740993.1250');
    await expect(total(page)).toHaveText('18014398509482006.25');
    await form(page).getByRole('button',{name:'Añadir fila a Líneas del pedido',exact:true}).click();
    await expect.poll(async()=>(await snapshot(page)).properties.lines.rows.map(row=>row.key)).toEqual(['line-1-a','line-1-b','added-1']);
    await form(page).getByRole('button',{name:'Subir added-1',exact:true}).click();
    await expect.poll(async()=>(await snapshot(page)).properties.lines.rows.map(row=>row.key)).toEqual(['line-1-a','added-1','line-1-b']);
    await form(page).getByRole('button',{name:'Eliminar line-1-b',exact:true}).click();
    await expect.poll(async()=>(await snapshot(page)).properties.lines.rows.map(row=>row.key)).toEqual(['line-1-a','added-1']);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await page.screenshot({path:`/artifacts/orders-${info.project.name}-lines.png`,fullPage:true});
});
test('header and line errors block saving and public FeedbackSummary reveals the correct tab and field',async({page})=>{
    await open(page);await field(page,'Número de pedido').fill('');await tab(page,'Líneas del pedido');
    await lineRows(page).first().getByRole('textbox',{name:'Cantidad — line-1-a',exact:true}).fill('0');
    await area(page).getByRole('button',{name:'Guardar pedido (simulado)',exact:true}).click();
    await expect(field(page,'Número de pedido')).toBeFocused();await expect(page.getByTestId('order-save-message')).toContainText('No se puede');
    await field(page,'Número de pedido').fill('PED-CORREGIDO');
    await tab(page,'Facturas');
    await area(page).getByRole('region',{name:'Revisión del pedido',exact:true}).getByRole('button',{name:/Cantidad/}).first().click();
    await expect(form(page).getByRole('tab',{name:'Líneas del pedido',exact:true})).toHaveAttribute('aria-selected','true');
    await expect(lineRows(page).first().getByRole('textbox',{name:'Cantidad — line-1-a',exact:true})).toBeFocused();
    await lineRows(page).first().getByRole('textbox',{name:'Cantidad — line-1-a',exact:true}).fill('1');
    for(const key of ['line-1-a','line-1-b'])await form(page).getByRole('button',{name:'Eliminar '+key,exact:true}).click();
    await area(page).getByRole('button',{name:'Guardar pedido (simulado)',exact:true}).click();
    await expect(area(page).getByRole('region',{name:'Revisión del pedido',exact:true})).toContainText('El pedido necesita al menos una línea');
    await expect(page.getByTestId('order-save-message')).not.toContainText('Simulación aceptada');
});
test('many-to-many FormSlot links navigate both ways without recreating the order session or visual state',async({page})=>{
    await open(page);const node=await form(page).elementHandle();
    await field(page,'Observaciones del pedido').fill('Borrador relacionado');
    await tab(page,'Líneas del pedido');await form(page).getByRole('button',{name:'Añadir fila a Líneas del pedido',exact:true}).click();await form(page).getByRole('button',{name:'Subir added-1',exact:true}).click();
    await expect.poll(async()=>(await snapshot(page)).properties.lines.rows.map(row=>row.key)).toEqual(['line-1-a','added-1','line-1-b']);
    const before=await snapshot(page);
    await tab(page,'Albaranes');
    const related=form(page).getByRole('table',{name:'Albaranes',exact:true});await expect(related.locator('tbody tr')).toHaveCount(2);
    await related.locator('tr').filter({hasText:'ALB-001'}).getByRole('button').click();
    const consult=page.getByTestId('sales-consult');await expect(consult).toContainText('PED-001');await expect(consult).toContainText('PED-002');
    await consult.locator('[data-row-key="FAC-002"]').getByRole('button').click();await expect(consult).toContainText('ALB-001');await expect(consult).toContainText('ALB-002');
    await consult.locator('[data-row-key="ALB-002"]').getByRole('button').click();await consult.locator('[data-row-key="PED-001"]').getByRole('button').click();
    await expect(form(page).getByRole('tab',{name:'Albaranes',exact:true})).toHaveAttribute('aria-selected','true');
    expect(await form(page).evaluate((el,old)=>el===old,node)).toBe(true);expect(await snapshot(page)).toEqual(before);
    await tab(page,'Facturas');await expect(form(page).getByRole('table',{name:'Facturas',exact:true}).locator('tbody tr')).toHaveCount(2);
    await form(page).getByRole('table',{name:'Facturas',exact:true}).locator('tr').filter({hasText:'FAC-001'}).getByRole('button').click();
    await consult.locator('[data-row-key="PED-002"]').getByRole('button').click();await expect(consult).toContainText('PED-002');await expect(consult.getByRole('textbox').first()).toBeVisible();for(const control of await consult.getByRole('textbox').all())await expect(control).not.toBeEditable();
    await consult.locator('[data-row-key="ALB-001"]').getByRole('button').click();await consult.locator('[data-row-key="PED-001"]').getByRole('button').click();
    await tab(page,'Cabecera del pedido');await expect(field(page,'Observaciones del pedido')).toHaveValue('Borrador relacionado');
    await orders(page);await row(page,'PED-001').getByRole('button').click();expect(await form(page).evaluate((el,old)=>el===old,node)).toBe(true);
    await expect(field(page,'Observaciones del pedido')).toHaveValue('Borrador relacionado');
});
test('accepted/rejected save, protected discard and theme/language changes retain independent CLI and order state',async({page})=>{
    await page.getByRole('button',{name:'Editar CLI-001',exact:true}).click();const client=page.locator('section.workspace aur-form').getByRole('textbox',{name:'Nombre',exact:true});await client.fill('CLI independiente');
    await open(page);await field(page,'Número de pedido').fill('PED-BORRADOR');
    await area(page).getByRole('combobox',{name:'Respuesta simulada del pedido',exact:true}).selectOption('reject');
    await area(page).getByRole('button',{name:'Guardar pedido (simulado)',exact:true}).click();await expect(page.getByTestId('order-save-message')).toContainText('Guardado rechazado');
    await orders(page);await expect(row(page,'PED-001')).toContainText('PED-2026-001');await row(page,'PED-001').getByRole('button').click();
    await field(page,'Número de pedido').fill('PED-ACEPTADO');await area(page).getByRole('combobox',{name:'Respuesta simulada del pedido',exact:true}).selectOption('accept');
    await area(page).getByRole('button',{name:'Guardar pedido (simulado)',exact:true}).click();await orders(page);await list(page).getByRole('textbox',{name:'Buscar registros',exact:true}).fill('PED-ACEPTADO');await expect(row(page,'PED-001')).toContainText('PED-ACEPTADO');
    await row(page,'PED-001').getByRole('button').click();await field(page,'Número de pedido').fill('NO DESCARTAR');
    page.once('dialog',dialog=>dialog.dismiss());await area(page).getByRole('button',{name:'Descartar cambios del pedido',exact:true}).click();await expect(field(page,'Número de pedido')).toHaveValue('NO DESCARTAR');
    for(const id of ['default','alternative','cyberpunk','vintage','high-contrast','showcase-custom']){
        await page.getByRole('combobox',{name:'Tema visual',exact:true}).selectOption(id);await expect(field(page,'Número de pedido')).toHaveValue('NO DESCARTAR');
    }
    await page.getByRole('combobox',{name:'Idioma',exact:true}).selectOption('fr');await expect(field(page,'Numéro de commande')).toHaveValue('NO DESCARTAR');
    await page.getByRole('combobox',{name:'Langue',exact:true}).selectOption('en');await expect(field(page,'Order number')).toHaveValue('NO DESCARTAR');
    await page.getByRole('combobox',{name:'Language',exact:true}).selectOption('es');
    for(const context of ['white-label','restricted','development']){await page.getByRole('combobox',{name:'Configuración de temas',exact:true}).selectOption(context);await expect(field(page,'Número de pedido')).toHaveValue('NO DESCARTAR');}
    page.once('dialog',dialog=>dialog.accept());await area(page).getByRole('button',{name:'Descartar cambios del pedido',exact:true}).click();await expect(field(page,'Número de pedido')).toHaveValue('PED-ACEPTADO');
    await page.locator('[data-aur-menu=primary]').getByRole('button',{name:'Clientes',exact:true}).click();await page.locator('showcase-catalog [data-row-key="CLI-001"]').getByRole('button').click();await expect(client).toHaveValue('CLI independiente');
    await page.reload();await open(page);await expect(field(page,'Número de pedido')).toHaveValue('PED-2026-001');
});
