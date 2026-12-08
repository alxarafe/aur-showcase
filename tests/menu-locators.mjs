// Test-only adapter for stable menu/item identities in the two known presentations.
// AUR's DOM attributes are not public presentation contracts. Never use these in application code.
export const menu = (root, id) => root.locator(`:is([data-aur-menu="${id}"], [data-showcase-menu="${id}"])`);
export const menus = root => root.locator(':is([data-aur-menu], [data-showcase-menu])');
export const menuGroup = (root, id) => root.locator(`:is([data-aur-menu-item="${id}"], [data-showcase-menu-item="${id}"]) > details`);
