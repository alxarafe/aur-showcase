import { test, expect } from '@playwright/test';
import { signIn, openFixture } from './navigation.mjs';
test('demo credentials, failed login and restricted customer consultation', async ({page}) => {
    await page.goto('/');
    await expect(page.getByText('admin / admin')).toBeVisible();
    await expect(page.getByText('user / user')).toBeVisible();
    await expect(page.getByTestId('home')).toHaveCount(0);
    await signIn(page, 'user', 'wrong');
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page.getByLabel('Contraseña', {exact:true})).toHaveValue('');
    await signIn(page, 'user');
    await expect(page.getByTestId('home')).toBeVisible();
    await openFixture(page);
    await expect(page.getByRole('textbox', {name:'Nombre',exact:true})).not.toBeEditable();
});
