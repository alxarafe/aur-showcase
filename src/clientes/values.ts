import type { DocumentField, DocumentObject, DocumentRow, FieldValue } from '@alxarafe/ui-runtime';
const field = (value: FieldValue, equality: DocumentField['equality'] = { type: 'exact' }): DocumentField => ({
    kind: 'field', equality, input: { kind: 'value', value },
});
// Keys are application identities. Never derive them from a row position or label.
export const address = (key: string, street = '', city = '', postal = ''): DocumentRow => ({
    key, value: { kind: 'object', properties: { street: field(street), city: field(city), postal: field(postal) } },
});
export const initialDocument: DocumentObject = {
    kind: 'object', properties: {
        code: field('CLI-001'), name: field('Taller del Norte'), active: field(true),
        joined: field('2026-03-16'), credit: field('2500.00', { type: 'DECIMAL', allowExponent: false }),
        email: field('contacto@example.com'), phone: field('+34 910 000 000'),
        notes: field('Cliente de ejemplo para revisar AUR.\nNo se envían datos a ningún servidor.'),
        addresses: { kind: 'collection', ordered: true, allowAdd: true, allowRemove: true, allowReorder: false,
            rows: [address('principal', 'Calle del Olmo, 12', 'Madrid', '28001')] },
    },
};
