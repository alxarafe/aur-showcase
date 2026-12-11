import '@angular/compiler';
import test from 'node:test';
import assert from 'node:assert/strict';
import { snapshotMenus, composeMenus } from '@alxarafe/aur';
import { showcaseMenus, MENU_PLACEMENTS, menuDestination } from '../src/navigation/menus.ts';
test('public admission, independent menu identities, hierarchy, current state and disabled selection', () => {
    const menus = snapshotMenus(showcaseMenus(key => key, 'suppliers'));
    assert.deepEqual(menus.map(menu => menu.kind), ['primary', 'secondary', 'account']);
    assert.equal(menus[0].items[2].children[0].current, true);
    for (const [menuId, itemId] of [['primary','customers'], ['secondary','regional'], ['secondary','diagnostico'], ['primary','suppliers'], ['account','profile-demo']])
        assert.equal(menuDestination(menus, { menuId, itemId }), itemId);
    for (const selection of [{ menuId:'primary', itemId:'regional' }, { menuId:'account', itemId:'sign-out-demo' }, { menuId:'unknown', itemId:'customers' }, { menuId:'primary', itemId:'business' }])
        assert.equal(menuDestination(menus, selection), undefined);
    const blocked = [{ ...menus[2], items: [{ ...menus[2].items[0], disabled: true }] }];
    assert.equal(menuDestination(blocked, { menuId:'account', itemId:'profile-demo' }), undefined);
});
test('AUR composes public regions and owns overflow when unassigned or unavailable', () => {
    const menus = showcaseMenus(key => key, 'clientes');
    const composition = composeMenus(menus, MENU_PLACEMENTS, ['navigation-before', 'topbar-actions']);
    assert.deepEqual(composition.menus.map(entry => entry.region), ['navigation-before', 'topbar-actions', null]);
    assert.deepEqual(composeMenus(menus, MENU_PLACEMENTS, []).menus.map(entry => entry.region), [null,null,null]);
});

test('normal menus exclude technical review and retain account operations', () => {
    const menus = snapshotMenus(showcaseMenus(key => key, 'clientes', false));
    assert.deepEqual(menus.map(menu => menu.kind), ['primary', 'account']);
    assert.equal(menuDestination(menus, { menuId: 'secondary', itemId: 'diagnostico' }), undefined);
    assert.equal(menuDestination(menus, { menuId: 'account', itemId: 'profile-demo' }), 'profile-demo');
    assert.equal(menuDestination(menus, { menuId: 'account', itemId: 'sign-out-demo' }), undefined);
});
