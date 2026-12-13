import assert from 'node:assert/strict';
import test from 'node:test';
import { definition, fieldPresentation, path } from '../src/clientes/fields.ts';
import { validationPlan } from '../src/clientes/validation.ts';
import { initialDocument } from '../src/clientes/values.ts';

// The native document BOOLEAN contract replaces the former local optional renderer.
// Event admission, state preservation and recovery are exercised in diversity.spec.mjs.
test('customer active is a standard BOOLEAN with a stable property path', () => {
    assert.deepEqual(definition.fields.find(field => field.id === 'active'), {
        id: 'active', artifact: 'field.BOOLEAN', path: path('active'),
    });
    assert.equal(fieldPresentation.active.id, 'cliente-active');
});
test('customer BOOLEAN validation remains required and non-nullable', () => {
    assert.deepEqual(validationPlan.properties.active, {
        kind: 'field', definition: { type: 'BOOLEAN', required: true, nullable: false },
    });
});
test('customer active starts with an exact boolean, not a string or an optional-control index', () => {
    assert.deepEqual(initialDocument.properties.active, {
        kind: 'field', equality: { type: 'exact' }, input: { kind: 'value', value: true },
    });
});
