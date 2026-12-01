import assert from 'node:assert/strict';
import test from 'node:test';
import { isShowcaseEmail, isShowcasePhone, contactFeedback } from '../src/clientes/contact-validation.ts';
import { focusSubmissionErrors } from '../src/save-feedback.ts';

test('email syntax accepts common addresses and requires complete dotted domains', () => {
    for (const value of ['pepe@dominio.es', 'pepe.apellido@dominio.com', 'pepe+ventas@empresa.es', 'a@sub.example.co.uk']) assert.equal(isShowcaseEmail(value), true, value);
    for (const value of ['pepe', 'pepe@', 'pepe@dominio', 'pepe dominio@empresa.es', 'pepe@dominio.es!', 'pepe@dominio.es.', 'pepe@dominio.es\n', 'pepe@dominio.es ', 'pepe@@dominio.es', '.pepe@dominio.es', 'pepe..a@dominio.es', 'pepe@-dominio.es', 'pepe@dominio-.es', 'pepe@dominio..es', 'pepe@dominio.e1', 'a'.repeat(65) + '@dominio.es']) assert.equal(isShowcaseEmail(value), false, JSON.stringify(value));
});
test('phone syntax is international-neutral, bounded and optional', () => {
    for (const value of ['', '910000000', '910 000 000', '+34 910 000 000', '+351 912 345 678', '+1 202 555 0198', '1234567', '123456789012345']) assert.equal(isShowcasePhone(value), true, value);
    for (const value of ['abcdefgh', '12345', '+34 910 000 000 !!!', '910-000-000', '910\n000000', '910000000\n', ' 910000000', '910000000 ', '910  000 000', '++34 910000000', '1234567890123456']) assert.equal(isShowcasePhone(value), false, JSON.stringify(value));
});
test('contact rules derive immutable feedback from raw/value slots, leaving AUR type and absence checks intact', () => {
    const document = { kind: 'object', properties: {
        email: { kind: 'field', equality: { type: 'exact' }, input: { kind: 'raw', text: 'pepe' } },
        phone: { kind: 'field', equality: { type: 'exact' }, input: { kind: 'value', value: 'abc' } },
    } };
    const before = structuredClone(document);
    const feedback = contactFeedback(document);
    assert.deepEqual(document, before);
    assert.deepEqual(feedback.map((item) => item.path[0].name), ['email', 'phone']);
    assert(Object.isFrozen(feedback)); assert(Object.isFrozen(feedback[0].path[0]));
    assert.deepEqual(contactFeedback({ kind: 'object', properties: {
        email: { ...document.properties.email, input: { kind: 'absent' } },
        phone: { ...document.properties.phone, input: { kind: 'value', value: null } },
    } }), []);
});
test('failed submission focuses the summary only when no field is focusable and the request is current', async () => {
    const calls = [];
    await focusSubmissionErrors({ focusFirstInvalid: async () => { calls.push('field'); return true; }, focus: () => calls.push('summary') }, () => true);
    assert.deepEqual(calls, ['field']);
    await focusSubmissionErrors({ focusFirstInvalid: async () => false, focus: () => calls.push('summary') }, () => true);
    assert.deepEqual(calls, ['field', 'summary']);
    await focusSubmissionErrors({ focusFirstInvalid: async () => { throw new Error('must not navigate'); }, focus: () => calls.push('stale') }, () => false);
    let current = true;
    await focusSubmissionErrors({ focusFirstInvalid: async () => { current = false; return false; }, focus: () => calls.push('stale') }, () => current);
    assert.deepEqual(calls, ['field', 'summary']);
});
