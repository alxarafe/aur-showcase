import type { FormLayout, LayoutTab } from '@alxarafe/ui-runtime';
import { path } from './fields';
const tab = (id: string, label: string, names: readonly string[], collections: readonly string[] = []): LayoutTab => ({
    id, label, actions: [],
    sections: [{ id: `${id}-section`, label, collapsible: false, initiallyCollapsed: false, actions: [],
        groups: [{ id: `${id}-fields`, label: 'Información del cliente', fields: names.map(path), collections: collections.map(path) }] }],
});
export const layout: FormLayout = {
    actions: [], tabs: [
        tab('general', 'Datos generales', ['code', 'name', 'active', 'joined', 'credit']),
        tab('contact', 'Contacto', ['email', 'phone', 'notes']),
        tab('addresses', 'Direcciones', [], ['addresses']),
    ],
};
