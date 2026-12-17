import { test, expect } from '@playwright/test';
import { signIn, openDefaultNavigation } from './navigation.mjs';
import { menu, menuGroup } from './menu-locators.mjs';
import { recordRow } from './grid-locators.mjs';

const customers = page => page.locator('showcase-catalog aur-list-grid');
const orders = page => page.getByTestId('orders-list').locator('aur-list-grid');
const customerForm = page => page.locator('section.workspace aur-form');
const orderForm = page => page.getByTestId('order-editor').locator('aur-form');
const button = (scope, name) => scope.getByRole('button', { name, exact:true });
const field = (scope, name) => scope.getByRole('textbox', { name, exact:true });
const tab = (scope, name) => scope.getByRole('tab', { name, exact:true });
async function start(page, role='admin') {
    await page.goto('/?debug=true');
    await signIn(page, role);
    await openDefaultNavigation(page);
}
async function navigate(page, label) {
    await openDefaultNavigation(page);
    const primary = page.getByRole('navigation', { name:'Menú principal', exact:true });
    const destination = button(primary, label);
    if (label === 'Pedidos' && !await destination.isVisible()) await primary.getByText('Ventas',{exact:true}).click();
    await destination.click();
}
async function search(grid, text) {
    await field(grid,'Buscar registros').fill(text);
    await button(grid,'Aplicar consulta').click();
}
async function logout(page) {
    const account=menu(page,'account'), group=menuGroup(account,'account-options');
    if(!await group.evaluate(element=>element.open))await group.locator('summary').click();
    await button(account,'Salir (simulación)').click();
    await expect(page.getByTestId('home')).toHaveCount(0);
}

test('administrator creates a customer only after valid acceptance; fixture and new draft stay independent', async ({page}) => {
    await start(page);
    await button(page,'Editar CLI-001').click();
    const form=customerForm(page);
    await field(form,'Nombre').fill('BORRADOR CLI-001');
    await button(form,'Volver al listado de clientes').click();
    await button(customers(page),'Nuevo cliente').click();
    await expect(field(form,'Código')).toHaveValue('CLI-007');
    await expect(field(form,'Nombre')).toHaveValue('');
    await button(form,'Guardar (simulado)').click();
    await expect(page.getByTestId('save-message')).toContainText('No se puede');
    await field(form,'Nombre').fill('Cliente creado');
    await tab(form,'Contacto').click();
    await field(form,'Correo electrónico').fill('alta@example.com');
    await button(form,'Volver al listado de clientes').click();
    await search(customers(page),'CLI-007');
    await expect(recordRow(customers(page),'CLI-007')).toHaveCount(0);
    await button(customers(page),'Nuevo cliente').click();
    await expect(field(form,'Correo electrónico')).toHaveValue('alta@example.com');
    await button(form,'Guardar (simulado)').click();
    await expect(page.getByTestId('save-message')).toContainText('Simulación aceptada');
    await button(form,'Volver al listado de clientes').click();
    await expect(recordRow(customers(page),'CLI-007')).toContainText('Cliente creado');
    await recordRow(customers(page),'CLI-007').getByRole('button').click();
    await expect(field(form,'Correo electrónico')).toHaveValue('alta@example.com');
    await button(form,'Volver al listado de clientes').click();
    await search(customers(page),'CLI-001');
    await expect(recordRow(customers(page),'CLI-001')).toContainText('Taller del Norte');
    await recordRow(customers(page),'CLI-001').getByRole('button').click();
    await expect(field(form,'Nombre')).toHaveValue('BORRADOR CLI-001');
    await navigate(page,'Pedidos');
    await button(orders(page),'Nuevo pedido').click();
    await orderForm(page).getByRole('combobox',{name:'Identidad del cliente',exact:true}).selectOption('CLI-007');
    await expect(orderForm(page).getByRole('combobox',{name:'Identidad del cliente',exact:true})).toHaveValue('CLI-007');
});

test('restricted profile cannot create customers and can create orders without administrative privileges', async ({page}) => {
    await start(page,'user');
    await navigate(page,'Clientes');
    await expect(button(customers(page),'Nuevo cliente')).toHaveCount(0);
    await navigate(page,'Pedidos');
    await button(orders(page),'Nuevo pedido').click();
    const form=orderForm(page);
    await expect(field(form,'Número de pedido')).toHaveValue('PED-2026-007');
    await expect(form.getByRole('combobox',{name:'Estado del pedido',exact:true})).toBeDisabled();
    await expect(button(form,'Consultar crédito del cliente (simulado)')).toBeDisabled();
    await field(form,'Número de pedido').fill('');
    await button(form,'Guardar pedido (simulado)').click();
    await expect(page.getByTestId('order-save-message')).toContainText('No se puede');
    await field(form,'Número de pedido').fill('PED-NUEVO-USUARIO');
    await tab(form,'Líneas del pedido').click();
    await button(form,'Añadir fila a Líneas del pedido').click();
    await expect(field(form,'Cantidad — added-1')).toBeVisible();
    const remove=button(form,'Eliminar initial-line');
    if(await remove.count())await expect(remove).toBeDisabled();
    await button(form,'Guardar pedido (simulado)').click();
    await expect(page.getByTestId('order-save-message')).toContainText('Simulación aceptada');
    await button(form,'Volver a pedidos').click();
    await search(orders(page),'PED-NUEVO-USUARIO');
    await expect(recordRow(orders(page),'PED-007')).toBeVisible();
    await recordRow(orders(page),'PED-007').getByRole('button').click();
    await expect(field(form,'Cantidad — added-1')).toBeVisible();
});

test('cancelled creation discard retains draft; confirmed discard retires identity and does not publish a record', async ({page}) => {
    await start(page);
    await navigate(page,'Clientes');
    await button(customers(page),'Nuevo cliente').click();
    const client=customerForm(page);
    await field(client,'Nombre').fill('NO PUBLICAR');
    page.once('dialog',dialog=>dialog.dismiss());
    await button(client,'Descartar cambios').click();
    await expect(field(client,'Nombre')).toHaveValue('NO PUBLICAR');
    page.once('dialog',dialog=>dialog.accept());
    await button(client,'Descartar cambios').click();
    await search(customers(page),'CLI-007');
    await expect(recordRow(customers(page),'CLI-007')).toHaveCount(0);
    await button(customers(page),'Nuevo cliente').click();
    await expect(field(client,'Código')).toHaveValue('CLI-008');
    await expect(field(client,'Nombre')).toHaveValue('');
    await navigate(page,'Pedidos');
    await button(orders(page),'Nuevo pedido').click();
    const order=orderForm(page);
    await expect(order.getByRole('combobox',{name:'Estado del pedido',exact:true})).toBeEnabled();
    await order.getByRole('combobox',{name:'Estado del pedido',exact:true}).selectOption('confirmed');
    page.once('dialog',dialog=>dialog.accept());
    await button(order,'Descartar cambios del pedido').click();
    await search(orders(page),'PED-007');
    await expect(recordRow(orders(page),'PED-007')).toHaveCount(0);
    await button(orders(page),'Nuevo pedido').click();
    await expect(field(order,'Número de pedido')).toHaveValue('PED-2026-008');
    await expect(order.getByRole('combobox',{name:'Estado del pedido',exact:true})).toHaveValue('draft');
});

test('order adapter rejects without appending and pending acceptance stays with its originating record', async ({page}) => {
    await start(page);
    await navigate(page,'Pedidos');
    await recordRow(orders(page),'PED-001').getByRole('button').click();
    const form=orderForm(page);
    await field(form,'Número de pedido').fill('BORRADOR PED-001');
    await button(form,'Volver a pedidos').click();
    await button(orders(page),'Nuevo pedido').click();
    await field(form,'Número de pedido').fill('PED-PENDIENTE');
    const adapter=page.getByTestId('order-editor').getByRole('combobox',{name:'Respuesta simulada del pedido',exact:true});
    await adapter.selectOption('reject');
    await button(form,'Guardar pedido (simulado)').click();
    await expect(page.getByTestId('order-save-message')).toContainText('Guardado rechazado');
    await button(form,'Volver a pedidos').click();
    await search(orders(page),'PED-PENDIENTE');
    await expect(recordRow(orders(page),'PED-007')).toHaveCount(0);
    await search(orders(page),'');
    await button(orders(page),'Nuevo pedido').click();
    await expect(field(form,'Número de pedido')).toHaveValue('PED-PENDIENTE');
    await adapter.selectOption('accept');
    await button(form,'Guardar pedido (simulado)').click();
    await button(form,'Volver a pedidos').click();
    await recordRow(orders(page),'PED-001').getByRole('button').click();
    await expect(field(form,'Número de pedido')).toHaveValue('BORRADOR PED-001');
    await expect(page.getByTestId('order-save-message')).not.toContainText('Simulación aceptada');
    await button(form,'Volver a pedidos').click();
    await search(orders(page),'PED-PENDIENTE');
    await expect(recordRow(orders(page),'PED-007')).toContainText('PED-PENDIENTE');
    await search(orders(page),'');
    await button(orders(page),'Nuevo pedido').click();
    await expect(field(form,'Número de pedido')).toHaveValue('PED-2026-008');
    await button(form,'Guardar pedido (simulado)').click();
    await logout(page);
    await signIn(page,'user');
    await navigate(page,'Pedidos');
    await search(orders(page),'PED-008');
    await expect(recordRow(orders(page),'PED-008')).toHaveCount(0);
});
