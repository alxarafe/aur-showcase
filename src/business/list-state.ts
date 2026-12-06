import type { ListPageChange, ListQuery, ListQueryChange, ListSelectionChange, ListSelectionRangeChange } from '@alxarafe/aur';

// Consumer policy: immediate query changes; applying the same values is a no-op.
export function applyListQuery<Q extends { readonly offset: number }>(
    state: Q, controls: ListQuery['inputs'], changes: readonly ListQueryChange[],
): Q {
    const values = state as unknown as Readonly<Record<string, unknown>>;
    const updates = new Map<string, string>();
    for (const change of changes) {
        const control = controls.find(input => input.id === change.id);
        if (!control || control.disabled || control.readOnly ||
            !Object.hasOwn(state, change.id) || typeof values[change.id] !== 'string' ||
            typeof change.value !== 'string' ||
            (control.choices && !control.choices.some(choice => choice.value === change.value))) continue;
        updates.set(change.id, change.value);
    }
    const effective = [...updates].filter(([id, value]) => values[id] !== value);
    return effective.length ? { ...state, ...Object.fromEntries(effective), offset: 0 } : state;
}

type Page = { readonly offset: number; readonly pageSize: number; readonly previous: boolean; readonly next: boolean };
export function requestedPageOffset(page: Page, intent: ListPageChange): number | undefined {
    if (intent.pageSize !== page.pageSize) return undefined;
    if (intent.direction === 'next' && page.next) return page.offset + page.pageSize;
    if (intent.direction === 'previous' && page.previous) return page.offset - page.pageSize;
    return undefined;
}

type Identified = { readonly id: string };
export function selectListKey(keys: readonly string[], visible: readonly Identified[], intent: ListSelectionChange): readonly string[] {
    if (!visible.some(row => row.id === intent.key)) return keys;
    const included = keys.includes(intent.key);
    if (included === intent.selected) return keys;
    return intent.selected ? [...keys, intent.key] : keys.filter(key => key !== intent.key);
}

export function selectListRange(keys: readonly string[], visible: readonly Identified[], intent: ListSelectionRangeChange): readonly string[] {
    const allowed = new Set(visible.map(row => row.id));
    const next = new Set(keys);
    for (const key of intent.keys) if (allowed.has(key)) next.add(key);
    return next.size === keys.length ? keys : [...next];
}
