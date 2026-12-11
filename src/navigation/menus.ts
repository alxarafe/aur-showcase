import type { MenuDefinition, MenuItem, MenuPlacement, MenuSelection } from '@alxarafe/aur';
export const MENU_PLACEMENTS: readonly MenuPlacement[] = Object.freeze([
    { menuId: 'primary', region: 'navigation-before' },
    { menuId: 'secondary', region: 'navigation-after' },
    { menuId: 'account', region: 'topbar-actions' },
]);
// Request the same semantic regions for every shell. AUR resolves unavailable regions.
export function showcaseMenuPlacements(debug: boolean, overflowAccount = false): readonly MenuPlacement[] {
    return MENU_PLACEMENTS.filter(placement =>
        (debug || placement.menuId !== 'secondary') && (!overflowAccount || placement.menuId !== 'account'));
}
export function showcaseMenus(t: (key: string) => string, screen: string, debug = true): readonly MenuDefinition[] {
    const destination = (id: string, key: string): MenuItem => ({ id, label: t(key), action: id, current: screen === id || (id === 'customers' && screen === 'clientes') });
    return [
        { id: 'primary', kind: 'primary', label: t('primaryMenu'), items: [destination('inicio','home'),
            destination('customers','clients'),
            { id: 'business', label: t('businessMenu'), children: [
                destination('suppliers','suppliers'), destination('families','families'), destination('articles','articles'),
            ] }, { id:'sales', label:t('salesMenu'), children:[destination('orders','orders')] }] },
        ...(debug ? [{ id: 'secondary', kind: 'secondary' as const, label: t('secondaryMenu'), items: [
            destination('diagnostico', 'diagnostics'), destination('regional', 'regional'),
        ] }] : []),
        { id: 'account', kind: 'account', label: t('accountShort'), items: [
            { id: 'account-options', label: t('accountShort'), children: [destination('profile-demo', 'profileDemo'),
                { id: 'sign-out-demo', label: t('signOutDemo'), action: 'sign-out-demo', disabled: true }] },
        ] },
    ];
}
/** Resolve only current, enabled consumer actions; AUR owns hierarchy and rendering. */
export function menuDestination(menus: readonly MenuDefinition[], selection: MenuSelection): string | undefined {
    const find = (items: readonly MenuItem[]): string | undefined => {
        for (const item of items) {
            if (item.disabled) continue;
            if (item.id === selection.itemId) return item.action;
            const child = item.children && find(item.children);
            if (child) return child;
        }
        return undefined;
    };
    const menu = menus.find(menu => menu.id === selection.menuId);
    return menu && find(menu.items);
}
