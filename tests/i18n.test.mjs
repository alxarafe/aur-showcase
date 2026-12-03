import '@angular/compiler';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { AurI18n, AUR_EN_CATALOG, AUR_ES_CATALOG, formatAurValue } from '@alxarafe/ui-runtime';
const json = path => JSON.parse(readFileSync(path, 'utf8'));
const app = Object.fromEntries(['en', 'es', 'fr'].map(language => [language, json(`src/i18n/${language}.json`)]));
const french = json('src/i18n/aur-fr.json');
const keys = value => Object.keys(value).sort();
const params = text => [...new Set(text.match(/\{[a-zA-Z_][a-zA-Z0-9_]*\}/g) ?? [])].sort();
function parity(source, target) {
    assert.deepEqual(keys(target), keys(source));
    for (const [key, value] of Object.entries(source)) {
        if (typeof value === 'string') {
            assert.equal(typeof target[key], 'string', key);
            assert.deepEqual(params(target[key]), params(value), key);
        } else {
            assert.deepEqual(keys(target[key]), keys(value), key);
            for (const branch of keys(value)) assert.deepEqual(params(target[key][branch]), params(value[branch]), key);
        }
    }
}
test('consumer French covers the installed public inventory, parameters and plurals without exceptions', () => {
    parity(AUR_EN_CATALOG.messages, AUR_ES_CATALOG.messages);
    parity(AUR_EN_CATALOG.messages, french);
    parity(app.en, app.es); parity(app.en, app.fr);
    const controls = json('src/i18n/controls.json');
    parity(controls.en, controls.es); parity(controls.en, controls.fr);
    assert.equal(json('package-inventory.json').aurSource.commit, '78155e8d1461c25ebd92ef0183ebdc07b93489d8');
    console.log(`Catalogs: Showcase ${keys(app.en).length} × 3; consumer French AUR ${keys(french).length}; controls 4 × 3.`);
});
test('independent language/locale, complete French and controlled partial catalog fallback', () => {
    const service = new AurI18n();
    service.registerCatalog({ id: 'consumer.fr', namespace: 'aur', language: 'fr', messages: french });
    for (const [language, messages] of Object.entries(app)) service.registerCatalog({ id: `showcase.${language}`, namespace: 'showcase', language, messages });
    const controls = json('src/i18n/controls.json');
    for (const [language, messages] of Object.entries(controls)) service.registerCatalog({ id: `controls.${language}`, namespace: 'showcase.controls', language, messages });
    const caption = service.message({ id: 'showcase.controls.yes' });
    assert.equal(caption(), 'Yes');
    service.setLanguage('es'); assert.equal(caption(), 'Sí');
    service.setLocale('hi-IN'); service.setLanguage('fr');
    assert.equal(caption(), 'Oui');
    assert.equal(service.translate({ id: 'showcase.save' }), 'Enregistrer (simulation)');
    assert.equal(service.translate({ id: 'aur.i18n.greeting', parameters: { name: 'Ada' } }), 'Bonjour, Ada.');
    assert.equal(service.translate({ id: 'aur.i18n.items', count: 0 }), '0 élément');
    assert.equal(service.translate({ id: 'aur.i18n.items', count: 2 }), '2 éléments');
    assert.equal(service.locale(), 'hi-IN');
    assert.equal(service.translate({ id: 'aur.grid.next' }), 'Page suivante');
    service.setLocale('ar-EG'); assert.equal(service.language(), 'fr');
    // Separate instance: the principal French catalog stays complete.
    const partial = new AurI18n();
    partial.registerCatalog({ id: 'partial.fr', namespace: 'aur', language: 'fr', messages: { 'grid.next': 'Page suivante' } });
    partial.setLanguage('fr');
    assert.equal(partial.translate({ id: 'aur.grid.next' }), 'Page suivante');
    assert.equal(partial.translate({ id: 'aur.grid.previous' }), 'Previous page');
    assert.equal(partial.feedback({ message: 'aur.grid.next' }), 'aur.grid.next');
    assert.equal(partial.feedback({ message: 'literal', messageDescriptor: { id: 'aur.grid.next' } }), 'Page suivante');
});
test('regional formatting preserves exact integers, decimal scale, percent meaning and temporal precision', () => {
    assert.equal(formatAurValue('18446744073709551615', 'en-GB', { kind: 'integer' }), '18,446,744,073,709,551,615');
    assert.equal(formatAurValue('1234567.5000', 'hi-IN', { kind: 'decimal' }), '12,34,567.5000');
    assert.match(formatAurValue('1234.5000', 'es-ES', { kind: 'decimal' }), /1234,5000|1\.234,5000/);
    assert.match(formatAurValue('1234.5000', 'ar-EG', { kind: 'decimal' }), /١/);
    assert.match(formatAurValue('1234.5000', 'en-GB', { kind: 'currency', currency: 'EUR', currencyDisplay: 'code' }), /EUR.*1,234.5000/);
    assert.equal(formatAurValue('2026-12-03', 'en-GB', { kind: 'date' }), '3 December 2026');
    const instant = '2026-12-03T14:30:45.1234567+00:00';
    assert.match(formatAurValue(instant, 'en-GB', { kind: 'datetime', zone: 'convert', timeZone: 'Europe/Madrid', hourCycle: 'h23' }), /15:30:45.1234567/);
    assert.match(formatAurValue(instant, 'en-GB', { kind: 'datetime', zone: 'preserve-offset', hourCycle: 'h23' }), /14:30:45.1234567.*\+00:00/);
    for (const locale of ['es-ES', 'en-GB', 'en-US', 'fr-FR', 'de-DE', 'hi-IN', 'ar-EG']) {
        assert.equal(formatAurValue('0.1250', locale, { kind: 'percent', input: 'ratio' }), formatAurValue('12.50', locale, { kind: 'percent', input: 'percentage' }));
        assert.match(formatAurValue('14:30:45.1234567', locale, { kind: 'time', hourCycle: 'h23' }), locale === 'ar-EG' ? /١٢٣٤٥٦٧/ : /1234567/);
    }
});

test('public rowLabel opt-in resolves AUR-API-003 without changing generated identity or document state', async () => {
    const { DocumentSession, createDocumentState, bindDocumentEditor } = await import('@alxarafe/ui-runtime');
    const document = { kind: 'object', properties: { addresses: {
        kind: 'collection', ordered: true, allowAdd: true, allowRemove: true, allowReorder: false, rows: [{ key: 'stable-key', value: { kind: 'object', properties: {} } }],
    } } };
    const session = new DocumentSession(createDocumentState(document));
    const before = session.state;
    const options = {
        definition: { id: 'review', fields: [], collections: [{ id: 'addresses', path: [{ kind: 'property', name: 'addresses' }] }] },
        plan: { kind: 'object', properties: { addresses: { kind: 'collection', row: { kind: 'object', properties: {} } } } },
        fields: {}, collections: { addresses: { label: 'Addresses', columns: [] } },
    };
    const generated = bindDocumentEditor(session, options).collectionContexts.addresses.rows[0];
    assert.equal(generated.key, 'stable-key');
    assert.equal(generated.labelDescriptor.id, 'aur.grid.generatedRow');
    const literal = bindDocumentEditor(session, { ...options, collections: {
        addresses: { ...options.collections.addresses, rowLabel: row => `Address ${row.key}` },
    } }).collectionContexts.addresses.rows[0];
    assert.equal(literal.key, generated.key);
    assert.equal(literal.label, 'Address stable-key');
    assert.equal(literal.labelDescriptor, undefined);
    assert.equal(session.state, before);
});
