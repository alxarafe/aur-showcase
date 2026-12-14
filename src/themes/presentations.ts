import { ThemeArtifact, type ThemeDefinition } from '@alxarafe/aur';
import { DEFAULT_THEME } from '@alxarafe/ui-theme-default';
import { ALTERNATIVE_THEME } from '@alxarafe/ui-theme-alternative';
import { CYBERPUNK_THEME } from '@alxarafe/ui-theme-cyberpunk';
import { VINTAGE_THEME } from '@alxarafe/ui-theme-vintage';
import { HIGH_CONTRAST_THEME } from '@alxarafe/ui-theme-high-contrast';
import { SHOWCASE_CUSTOM_THEME } from './showcase-custom';
import { ContextShell } from './diverse-shells';

// Register installed official definitions by reference. Only Custom is composed here.
export const SHOWCASE_THEMES: readonly ThemeDefinition[] = Object.freeze([
    DEFAULT_THEME,
    ALTERNATIVE_THEME,
    CYBERPUNK_THEME,
    VINTAGE_THEME,
    HIGH_CONTRAST_THEME,
    { ...SHOWCASE_CUSTOM_THEME, overrides: { ...SHOWCASE_CUSTOM_THEME.overrides,
        [ThemeArtifact.Shell]: ContextShell } },
]);
