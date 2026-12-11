/** Consumer presentation policy, not a security or tenant isolation boundary. */
export const THEME_CHOICES = Object.freeze([
    { id: 'default', label: 'Default' }, { id: 'alternative', label: 'Alternative' },
    { id: 'cyberpunk', label: 'Cyberpunk' }, { id: 'vintage', label: 'HAL NR/1' },
    { id: 'high-contrast', label: 'High Contrast' }, { id: 'showcase-custom', label: 'Showcase Custom' },
]);
export type ThemeContext = 'development' | 'white-label' | 'restricted';
export interface ThemePolicy {
    readonly available: readonly string[];
    readonly initial: string;
    readonly selector: boolean;
    readonly preference: boolean;
}
export const THEME_POLICIES: Readonly<Record<ThemeContext, ThemePolicy>> = Object.freeze({
    development: { available: THEME_CHOICES.map(theme => theme.id), initial: 'default', selector: true, preference: true },
    'white-label': { available: ['showcase-custom'], initial: 'showcase-custom', selector: false, preference: false },
    restricted: { available: ['alternative', 'cyberpunk', 'showcase-custom'], initial: 'cyberpunk', selector: true, preference: true },
});
export function themeContext(value: string | null): ThemeContext {
    return value === 'white-label' || value === 'restricted' ? value : 'development';
}
export function effectiveThemePolicy(policy: ThemePolicy, registered: readonly string[], preference?: string) {
    const known = new Set(registered);
    if (!known.has('default') || !policy.available.length || new Set(policy.available).size !== policy.available.length ||
        policy.available.some(id => !known.has(id)) || !policy.available.includes(policy.initial))
        throw new Error('Invalid showcase theme policy');
    return Object.freeze({ ...policy, available: Object.freeze([...policy.available]),
        selected: policy.preference && preference && policy.available.includes(preference) ? preference : policy.initial });
}
export function activateAllowedTheme(policy: ThemePolicy, registered: readonly string[], id: string,
    activate: (id: string) => boolean): boolean {
    return registered.includes(id) && policy.available.includes(id) ? activate(id) : false;
}
