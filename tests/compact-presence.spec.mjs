import { test, expect } from '@playwright/test';
import { openFixture, openShowcase } from './navigation.mjs';

test('business form clears a string explicitly, without displaying technical presence actions', async ({ page }) => {
    await openShowcase(page, '/');
    await openFixture(page);
    const form = page.locator('section.workspace aur-form');
    const nameField = form.locator('aur-form-field[data-aur-field="name"]');
    const name = nameField.getByRole('textbox', { name: 'Nombre', exact: true });
    const clear = nameField.getByRole('button', { name: 'Borrar Nombre', exact: true });
    await expect(nameField.locator('details[data-aur-presence-options]')).toHaveCount(0);
    await expect(form.locator('aur-form-field[data-aur-field="active"] aur-presence-presentation-outlet')).toHaveCount(0);
    await expect(name).toHaveValue('Taller del Norte');
    await clear.focus();
    await page.keyboard.press('Enter');
    await expect(name).toHaveValue('');
    await expect(name).toHaveAttribute('aria-invalid', 'true');
    await expect.poll(async () => JSON.parse(await page.getByTestId('document').textContent()).properties.name.input).toEqual({ kind: 'value', value: '' });
    await name.fill('Cliente corregido');
    await expect(name).not.toHaveAttribute('aria-invalid', 'true');
});
