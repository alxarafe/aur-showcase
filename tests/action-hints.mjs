import { expect } from '@playwright/test';

// The localized hint is rendered by AUR, not a browser-native title.
export async function expectActionHint(page, action, text, isMobile) {
    const hint = page.locator('[data-aur-action-hint]');
    if (!isMobile) {
        await action.hover();
    } else {
        await page.keyboard.press('Tab');
        await action.scrollIntoViewIfNeeded();
        await action.evaluate(node => {
            node.blur();
            node.focus({ preventScroll: true });
        });
        await expect(action).toBeFocused();
    }
    await expect(hint).toHaveText(text);
    await expect(hint).toBeVisible();
    expect(await hint.evaluate(node => node.matches(':popover-open'))).toBe(true);
    await page.keyboard.press('Escape');
    await expect(hint).toHaveCount(0);
}
