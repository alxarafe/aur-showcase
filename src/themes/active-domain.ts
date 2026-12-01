import type { OptionalControlDefinition } from '@alxarafe/ui-runtime';

// A single field/domain definition shared by every presentation, never a value store.
export const ACTIVE_CONTROL: OptionalControlDefinition = Object.freeze({
    id: 'showcase-active',
    domain: Object.freeze({ semantic: 'showcase.customer.active', values: Object.freeze([false, true]) }),
});
