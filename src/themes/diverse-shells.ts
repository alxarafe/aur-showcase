import { Component, inject, input, output } from '@angular/core';
import type { ThemeShellComponent, ThemeNavigationItem, ThemeNavigationSelection, ThemeLinkActivationHandler } from '@alxarafe/aur';
import { ShowcaseText } from '../i18n/catalogs';

// Typed menus are projected by AUR; this consumer shell only arranges public regions.
@Component({
    selector: 'showcase-context-shell',
    template: `<div class="showcase-context-shell" data-shell-layout="contextual">
        <header><ng-content select="[aur-shell-heading]" /><ng-content select='[aur-theme-region="topbar-actions"]' /></header>
        <div class="context-bar"><span class="context-caption">{{ t('workspace') }}</span>
            <details class="showcase-context-nav" data-navigation-layout="contextual" open>
                <summary>{{ t('sections') }}</summary><ng-content select='[aur-theme-region="navigation-before"]' />
                <ng-content select='[aur-theme-region="navigation-after"]' />
            </details></div>
        <main><ng-content select="[aur-shell-content]" /></main>
        <footer><ng-content select="[aur-shell-footer]" /></footer><ng-content />
    </div>`,
})
export class ContextShell implements ThemeShellComponent {
    // Required shell presentation bindings; AUR supplies an empty tree in typed mode.
    readonly navigation = input<readonly ThemeNavigationItem[]>([]);
    readonly linkActivation = input<ThemeLinkActivationHandler>();
    readonly navigationSelected = output<ThemeNavigationSelection>();
    readonly t = inject(ShowcaseText).t;
}
