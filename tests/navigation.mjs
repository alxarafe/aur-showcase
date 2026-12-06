export async function openFixture(page) {
    await page.getByRole('button', { name:'Editar CLI-001', exact:true }).click();
}
export async function openCustomerRow(page) {
    await page.locator('showcase-catalog aur-list-grid [data-row-key="CLI-001"]').getByRole('button').click();
}
