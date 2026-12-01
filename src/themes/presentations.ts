import { ThemeArtifact, type ThemeDefinition } from '@alxarafe/ui-runtime';
import { DEFAULT_THEME } from '@alxarafe/ui-theme-default';
import { ALTERNATIVE_THEME } from '@alxarafe/ui-theme-alternative';
import { CYBERPUNK_THEME } from '@alxarafe/ui-theme-cyberpunk';
import { VINTAGE_THEME } from '@alxarafe/ui-theme-vintage';
import { HIGH_CONTRAST_THEME } from '@alxarafe/ui-theme-high-contrast';
import { SHOWCASE_CUSTOM_THEME } from './showcase-custom';
import { ACTIVE_CONTROL } from './active-domain';
import { ActiveCheckbox, ActiveSwitch, ActiveSegmented } from './active-renderers';
import { CyberShell, CyberNavigation, ContextShell, ContextNavigation } from './diverse-shells';

// Compose immutable local definitions; installed packages and versions stay intact.
export const SHOWCASE_THEMES: readonly ThemeDefinition[] = Object.freeze([
    { ...DEFAULT_THEME, controls: { ...DEFAULT_THEME.controls,
        [ACTIVE_CONTROL.id]: { component: ActiveCheckbox, domain: ACTIVE_CONTROL.domain } } },
    ALTERNATIVE_THEME,
    { ...CYBERPUNK_THEME, overrides: { ...CYBERPUNK_THEME.overrides,
        [ThemeArtifact.Shell]: CyberShell, [ThemeArtifact.Navigation]: CyberNavigation },
        controls: { ...CYBERPUNK_THEME.controls,
            [ACTIVE_CONTROL.id]: { component: ActiveSwitch, domain: ACTIVE_CONTROL.domain } } },
    VINTAGE_THEME, HIGH_CONTRAST_THEME,
    { ...SHOWCASE_CUSTOM_THEME, overrides: { ...SHOWCASE_CUSTOM_THEME.overrides,
        [ThemeArtifact.Shell]: ContextShell, [ThemeArtifact.Navigation]: ContextNavigation },
        controls: { ...SHOWCASE_CUSTOM_THEME.controls,
            [ACTIVE_CONTROL.id]: { component: ActiveSegmented, domain: ACTIVE_CONTROL.domain } } },
]);
