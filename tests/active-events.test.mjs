import assert from 'node:assert/strict';
import test from 'node:test';
import { activeBlocked, activeIntention } from '../src/themes/active-events.ts';
const base = { id: 'opaque/?active', label: 'Activo', value: true };
test('all boolean presentations emit exact booleans and no intention for an unchecked radio', () => {
    assert.equal(activeIntention(base, false), false);
    assert.equal(activeIntention({ ...base, value: false }, true), true);
    assert.equal(activeIntention(base, true, false), false);
    assert.equal(activeIntention(base, false, false), undefined);
    assert.deepEqual(base, { id: 'opaque/?active', label: 'Activo', value: true });
});
test('disabled, readOnly and busy suppress even synthetic scalar intentions for every presentation', () => {
    for (const context of [{ ...base, disabled: true }, { ...base, readOnly: true },
        { ...base, selector: { busy: true, options: [], previous: false, next: false } }]) {
        assert.equal(activeBlocked(context), true);
        for (const proposed of [undefined, true, false]) assert.equal(activeIntention(context, true, proposed), undefined);
    }
});
test('nonboolean states never coerce into false; AUR owns lossless fallback for them', () => {
    for (const value of [null, '', 'false', 'true', 'invalid']) assert.equal(activeIntention({ ...base, value }, true), undefined);
});
