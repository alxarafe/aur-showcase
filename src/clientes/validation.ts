import type { ObjectValidationPlan, ValidationFieldDefinition } from '@alxarafe/aur';
const requiredText = (maximumLength: number): ValidationFieldDefinition => ({
    type: 'STRING', required: true, nullable: false, constraints: { minimumLength: 1, maximumLength },
});
const rules = {
    code: requiredText(24), name: requiredText(120),
    active: { type: 'BOOLEAN', required: true, nullable: false },
    joined: { type: 'DATE', format: 'gregorian-date', required: true, nullable: false },
    credit: { type: 'DECIMAL', required: true, nullable: false, allowExponent: false,
        constraints: { minimum: { value: '0' }, precision: 12 } },
    email: { type: 'STRING', required: true, nullable: false,
        constraints: { minimumLength: 3, maximumLength: 200 } },
    phone: { type: 'STRING', required: false, nullable: false, constraints: { maximumLength: 40 } },
    notes: { type: 'TEXT', required: false, nullable: false, constraints: { maximumLength: 500 } },
} satisfies Record<string, ValidationFieldDefinition>;
export const validationPlan: ObjectValidationPlan = {
    kind: 'object', properties: {
        ...Object.fromEntries(Object.entries(rules).map(([id, definition]) => [id, { kind: 'field' as const, definition }])),
        credit: { kind: 'field', definition: rules.credit, money: { currency: 'EUR', currencyPosition: 'after' } },
        addresses: { kind: 'collection', row: { kind: 'object', properties: {
            street: { kind: 'field', definition: requiredText(160) },
            city: { kind: 'field', definition: requiredText(80) },
            postal: { kind: 'field', definition: { type: 'STRING', required: true, nullable: false,
                constraints: { minimumLength: 1, maximumLength: 16 } } },
        } } },
    },
};
