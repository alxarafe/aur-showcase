import { test,expect } from '@playwright/test';
import { actionThemes, openActionTheme, captureAction } from './action-theme-matrix.mjs';
import { recordRow } from './grid-locators.mjs';
const list=page=>page.getByTestId('orders-list').locator('aur-list-grid');
const editor=page=>page.getByTestId('order-editor');
const form=page=>editor(page).locator('aur-form');
const snapshot=async page=>JSON.parse(await page.getByTestId('order-document').textContent());
async function orders(page,theme){
    await openActionTheme(page,theme);
    const primary=page.getByRole('navigation',{name:'Menú principal',exact:true});
    const destination=primary.getByRole('button',{name:'Pedidos',exact:true});
    if(!await destination.isVisible())await primary.getByText('Ventas',{exact:true}).click();
    await destination.click();
}
const openRelated=(area,key)=>area.getByRole('group',{name:key,exact:true}).getByRole('button',{name:'Abrir documento relacionado',exact:true}).click();
for (const theme of actionThemes) {
    test(`list and multiple selection actions use all controlled keys, not only the current page [${theme}]`,async({page},info)=>{
        await orders(page,theme);
        await recordRow(list(page),'PED-001').getByRole('checkbox').click();
        await list(page).getByRole('button',{name:'Página siguiente',exact:true}).click();
        await recordRow(list(page),'PED-006').getByRole('checkbox').click();
        await list(page).getByRole('button',{name:'Calcular total de pedidos seleccionados',exact:true}).click();
        const result=page.getByTestId('order-list-action-result');
        await expect(result).toContainText('Total comprometido de pedidos seleccionados (2):');
        await expect(result).toContainText(/76,46/);
        await captureAction(page,info,theme,'selected-total');
        await list(page).getByRole('button',{name:'Limpiar selección de pedidos',exact:true}).click();
        await expect(recordRow(list(page),'PED-006').getByRole('checkbox')).not.toBeChecked();
        await expect(result).toHaveText('');
        await list(page).getByRole('button',{name:'Página anterior',exact:true}).click();
        await expect(recordRow(list(page),'PED-001').getByRole('checkbox')).not.toBeChecked();
    });
    test(`row business actions navigate independent read-only relations and return to the same draft [${theme}]`,async({page},info)=>{
        await orders(page,theme);await recordRow(list(page),'PED-001').getByRole('button').click();
        await form(page).getByRole('textbox',{name:'Observaciones del pedido',exact:true}).fill('Borrador por acciones');
        const before=await snapshot(page),node=await form(page).elementHandle();
        await form(page).getByRole('tab',{name:'Albaranes',exact:true}).click();
        await openRelated(form(page),'ALB-001');
        const consult=page.getByTestId('sales-consult');
        await expect(consult.getByRole('heading',{name:/ALB-001/})).toBeVisible();
        await openRelated(consult,'FAC-002');
        await expect(consult.getByRole('heading',{name:/FAC-002/})).toBeVisible();
        await captureAction(page,info,theme,'related-invoice');
        await openRelated(consult,'PED-001');
        await expect(form(page).getByRole('tab',{name:'Albaranes',exact:true})).toHaveAttribute('aria-selected','true');
        expect(await form(page).evaluate((el,old)=>el===old,node)).toBe(true);
        expect(await snapshot(page)).toEqual(before);
    });
}
