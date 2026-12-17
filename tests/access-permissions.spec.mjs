import { test, expect } from '@playwright/test';
import { signIn, openDefaultNavigation } from './navigation.mjs';
import { menu, menuGroup } from './menu-locators.mjs';
import { recordRow } from './grid-locators.mjs';
const form=page=>page.getByTestId('order-editor').locator('aur-form');
async function openOrder(page){
    await openDefaultNavigation(page);
    const primary=page.getByRole('navigation',{name:'Menú principal',exact:true});
    const destination=primary.getByRole('button',{name:'Pedidos',exact:true});
    if(!await destination.isVisible())await primary.getByText('Ventas',{exact:true}).click();
    await destination.click();
    await recordRow(page.getByTestId('orders-list').locator('aur-list-grid'),'PED-001').getByRole('button').click();
}
async function logout(page){
    const account=menu(page,'account');
    const group=menuGroup(account,'account-options');
    if(!await group.evaluate(element=>element.open))await group.locator('summary').click();
    await account.getByRole('button',{name:'Salir (simulación)',exact:true}).click();
    await expect(page.getByTestId('home')).toHaveCount(0);
}
test('restricted order editing permits additions but not removal or administrative actions',async({page})=>{
    await page.goto('/?debug=true');await signIn(page,'user');await openOrder(page);
    await expect(form(page).getByRole('button',{name:'Consultar crédito del cliente (simulado)',exact:true})).toBeDisabled();
    await form(page).getByRole('tab',{name:'Líneas del pedido',exact:true}).click();
    await form(page).getByRole('textbox',{name:'Cantidad — line-1-a',exact:true}).fill('3');
    await form(page).getByRole('button',{name:'Añadir fila a Líneas del pedido',exact:true}).click();
    await expect(form(page).getByRole('textbox',{name:'Cantidad — added-1',exact:true})).toBeVisible();
    const remove=form(page).getByRole('button',{name:'Eliminar line-1-a',exact:true});
    if(await remove.count())await expect(remove).toBeDisabled();
    await expect(form(page).getByRole('button',{name:'Actualizar precio de catálogo (simulado)',exact:true}).first()).toBeDisabled();
});
test('logout retires order drafts and pending actions before another user enters',async({page})=>{
    await page.goto('/?debug=true');await signIn(page);await openOrder(page);
    const number=()=>form(page).getByRole('textbox',{name:'Número de pedido',exact:true});
    const original=await number().inputValue();
    await number().fill('PREVIOUS-USER-DRAFT');
    await form(page).getByRole('button',{name:'Consultar crédito del cliente (simulado)',exact:true}).click();
    await logout(page);await signIn(page,'user');await openOrder(page);
    await expect(number()).toHaveValue(original);
    await expect(page.getByTestId('order-action-result')).toBeEmpty();
    await expect(page.getByTestId('order-dirty')).not.toContainText('PREVIOUS-USER-DRAFT');
});

test('order status is editable only by the administrator',async({page})=>{
    await page.goto('/?debug=true');await signIn(page,'user');await openOrder(page);
    const status=()=>form(page).getByRole('combobox',{name:'Estado del pedido',exact:true});
    await expect(status()).toBeDisabled();
    await expect(form(page).getByRole('textbox',{name:'Número de pedido',exact:true})).toBeEditable();
    await logout(page);await signIn(page);await openOrder(page);
    await expect(status()).toBeEnabled();
    await status().selectOption('confirmed');
    await expect(status()).toHaveValue('confirmed');
});
