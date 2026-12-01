import type { DocumentBindingOptions, FormDefinition, ValuePath } from '@alxarafe/ui-runtime';
import { ACTIVE_CONTROL } from '../themes/active-domain';
export const path = (name: string): ValuePath => [{ kind: 'property', name }];
// Field catalogue and presentation only. Values, layout and validation are separate.
export const fields = [
    { id: 'code', label: 'Código', artifact: 'field.STRING', help: 'Identificador de ejemplo del cliente.' },
    { id: 'name', label: 'Nombre', artifact: 'field.STRING', help: 'Obligatorio. Entre 1 y 120 caracteres.' },
    { id: 'active', label: 'Activo', artifact: 'field.BOOLEAN', help: 'Estado editable de ejemplo.' },
    { id: 'joined', label: 'Fecha de alta', artifact: 'field.DATE', help: 'Fecha local, sin conversión de zona horaria.' },
    { id: 'credit', label: 'Límite de crédito', artifact: 'field.DECIMAL', help: 'Importe exacto, no negativo y con un máximo de dos decimales.' },
    { id: 'email', label: 'Correo electrónico', artifact: 'field.STRING', help: 'Dirección habitual con dominio con punto, por ejemplo pepe+ventas@empresa.es. No verifica la existencia del buzón.' },
    { id: 'phone', label: 'Teléfono', artifact: 'field.STRING', help: 'Opcional: entre 7 y 15 dígitos, con espacios y un + inicial opcional. No verifica la existencia de la línea.' },
    { id: 'notes', label: 'Observaciones', artifact: 'field.TEXT', help: 'Notas de ejemplo. Hasta 500 caracteres.' },
] as const;
export const definition: FormDefinition = {
    id: 'clientes', label: 'Ficha de cliente',
    fields: fields.map(({ id, artifact }) => id === 'active'
        ? { id, kind: 'control' as const, controlId: ACTIVE_CONTROL.id, path: path(id) }
        : { id, artifact, path: path(id) }),
    collections: [{ id: 'addresses', path: path('addresses') }],
};
export const fieldPresentation: DocumentBindingOptions['fields'] = Object.fromEntries(
    fields.map(({ id, label, help }) => [id, { id: `cliente-${id}`, label, help }]),
);
export const collectionPresentation: DocumentBindingOptions['collections'] = {
    addresses: {
        label: 'Direcciones del cliente',
        columns: [
            { id: 'street', field: 'street', label: 'Dirección', artifact: 'field.STRING' },
            { id: 'city', field: 'city', label: 'Localidad', artifact: 'field.STRING' },
            { id: 'postal', field: 'postal', label: 'Código postal', artifact: 'field.STRING' },
        ],
    },
};
