import test from 'node:test';
import assert from 'node:assert/strict';
import { THEME_CHOICES, THEME_POLICIES, themeContext, effectiveThemePolicy, activateAllowedTheme } from '../src/themes/selection-policy.ts';
const registered = THEME_CHOICES.map(theme => theme.id);
test('three contexts separate available, initial, selector and optional in-memory preference from registered fallback', () => {
    const dev = effectiveThemePolicy(THEME_POLICIES.development, registered, 'vintage');
    assert.equal(dev.available.length, 6); assert.equal(dev.selector, true); assert.equal(dev.selected, 'vintage');
    const brand = effectiveThemePolicy(THEME_POLICIES['white-label'], registered, 'cyberpunk');
    assert.deepEqual(brand.available, ['showcase-custom']); assert.equal(brand.selector, false); assert.equal(brand.selected, 'showcase-custom');
    const limited = effectiveThemePolicy(THEME_POLICIES.restricted, registered, 'default');
    assert.equal(limited.selected, 'cyberpunk'); assert.equal(limited.selector, true); assert(!limited.available.includes('default'));
    assert.equal(effectiveThemePolicy(THEME_POLICIES.restricted, registered, 'alternative').selected, 'alternative');
    assert.equal(effectiveThemePolicy(THEME_POLICIES.development, registered, 'unknown').selected, 'default');
    assert.equal(themeContext('unknown'), 'development');
});
test('rejected activations never call AUR, including registered but unavailable Default', () => {
    const calls = [];
    const activate = id => { calls.push(id); return true; };
    for (const id of ['default', 'vintage', 'unknown', '', '__proto__'])
        assert.equal(activateAllowedTheme(THEME_POLICIES.restricted, registered, id, activate), false);
    assert.deepEqual(calls, []);
    assert.equal(activateAllowedTheme(THEME_POLICIES.restricted, registered, 'alternative', activate), true);
    assert.deepEqual(calls, ['alternative']);
    assert.equal(activateAllowedTheme(THEME_POLICIES.restricted, registered, 'cyberpunk', () => false), false);
});
test('invalid configuration fails before activation and snapshots availability', () => {
    for (const available of [[], ['unknown'], ['default', 'default'], ['alternative']])
        assert.throws(() => effectiveThemePolicy({ ...THEME_POLICIES.development, available }, registered));
    assert.throws(() => effectiveThemePolicy(THEME_POLICIES.restricted, registered.filter(id => id !== 'default')));
    const available = ['default']; const policy = effectiveThemePolicy({ ...THEME_POLICIES.development, available }, registered);
    available.push('vintage'); assert.deepEqual(policy.available, ['default']);
});
