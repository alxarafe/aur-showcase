import { test,expect } from '@playwright/test';
import { actionThemes, openActionTheme, captureAction } from './action-theme-matrix.mjs';
import { recordRow } from './grid-locators.mjs';
const editor=page=>page.getByTestId('order-editor');
const form=page=>editor(page).locator('aur-form');
const feedback=page=>page.getByTestId('order-action-result');
const snapshot=async page=>JSON.parse(await page.getByTestId('order-document').textContent());
async function open(page,theme){
    await openActionTheme(page,theme);
    const primary=page.getByRole('navigation',{name:'Menú principal',exact:true});
    const destination=primary.getByRole('button',{name:'Pedidos',exact:true});
    if(!await destination.isVisible())await primary.getByText('Ventas',{exact:true}).click();
    await destination.click();
    await recordRow(page.getByTestId('orders-list').locator('aur-list-grid'),'PED-001').getByRole('button').click();
}
for (const theme of actionThemes) {
    test(`public form and keyed row actions round-trip through the independent consumer [${theme}]`,async({page},info)=>{
        await open(page,theme);
        await form(page).getByRole('combobox',{name:'Identidad del cliente',exact:true}).selectOption({label:'CLI-002 · Estudio del Río'});
        const before=await snapshot(page);
        await form(page).getByRole('button',{name:'Consultar crédito del cliente (simulado)',exact:true}).click();
        await expect(feedback(page)).toContainText('Crédito disponible del cliente:');
        await expect(feedback(page)).toContainText('CLI-002');
        expect(await snapshot(page)).toEqual(before);
        await captureAction(page,info,theme,'credit');
        await form(page).getByRole('tab',{name:'Líneas del pedido',exact:true}).click();
        await form(page).getByRole('combobox',{name:'Identidad del artículo — line-1-a',exact:true}).selectOption({label:'ART-001 · Martillo'});
        const group=form(page).getByRole('group',{name:'line-1-a',exact:true}).filter({has:page.getByRole('button',{name:'Actualizar precio de catálogo (simulado)',exact:true})});
        await group.getByRole('button',{name:'Actualizar precio de catálogo (simulado)',exact:true}).click();
        await expect(feedback(page)).toContainText('Precio de catálogo aplicado al borrador.');
        const draft=await snapshot(page);
        expect(draft.properties.lines.rows.find(row=>row.key==='line-1-a').value.properties.price.input.value).toBe('9007199254740993.1250');
        expect(draft.properties.lines.rows.find(row=>row.key==='line-1-b')).toEqual(before.properties.lines.rows.find(row=>row.key==='line-1-b'));
        await captureAction(page,info,theme,'catalogue-price');
    });
}
