import { Component, inject, input, output } from '@angular/core';
import { ShowcaseText } from '../i18n/catalogs';
import { DefaultNavigation } from '@alxarafe/ui-theme-default';
import {
    ThemeNavigationOutlet,
    type ThemeShellComponent, type ThemeNavigationComponent, type ThemeNavigationItem,
    type ThemeNavigationSelection, type ThemeLinkActivationHandler,
} from '@alxarafe/ui-runtime';

// Reuse the installed public navigation component: no duplicated link/action policy.
@Component({
    selector: 'showcase-cyber-navigation', imports: [DefaultNavigation],
    template: `<div class="showcase-cyber-nav" data-navigation-layout="horizontal">
        <span class="nav-caption" aria-hidden="true">{{ t('command') }}</span>
        <aur-default-navigation [items]="items()" [linkActivation]="linkActivation()" (selected)="selected.emit($event)" />
    </div>`,
})
export class CyberNavigation implements ThemeNavigationComponent {
    readonly t = inject(ShowcaseText).t;
    readonly items = input<readonly ThemeNavigationItem[]>([]);
    readonly linkActivation = input<ThemeLinkActivationHandler>();
    readonly selected = output<ThemeNavigationSelection>();
}
@Component({
    selector: 'showcase-context-navigation', imports: [DefaultNavigation],
    template: `<details class="showcase-context-nav" data-navigation-layout="contextual" open>
        <summary>{{ t('sections') }}</summary>
        <aur-default-navigation [items]="items()" [linkActivation]="linkActivation()" (selected)="selected.emit($event)" />
    </details>`,
})
export class ContextNavigation implements ThemeNavigationComponent {
    readonly t = inject(ShowcaseText).t;
    readonly items = input<readonly ThemeNavigationItem[]>([]);
    readonly linkActivation = input<ThemeLinkActivationHandler>();
    readonly selected = output<ThemeNavigationSelection>();
}
@Component({
    selector: 'showcase-cyber-shell', imports: [ThemeNavigationOutlet],
    template: `<div class="showcase-cyber-shell" data-shell-layout="command-bar">
        <header><ng-content select="[aur-shell-heading]" /></header>
        <div class="command-bar"><aur-theme-navigation [items]="navigation()" [linkActivation]="linkActivation()"
            (selected)="navigationSelected.emit($event)" /></div>
        <main><ng-content select="[aur-shell-content]" /></main>
        <footer><ng-content select="[aur-shell-footer]" /></footer><ng-content />
    </div>`,
})
export class CyberShell implements ThemeShellComponent {
    readonly navigation = input<readonly ThemeNavigationItem[]>([]);
    readonly linkActivation = input<ThemeLinkActivationHandler>();
    readonly navigationSelected = output<ThemeNavigationSelection>();
}
@Component({
    selector: 'showcase-context-shell', imports: [ThemeNavigationOutlet],
    template: `<div class="showcase-context-shell" data-shell-layout="contextual">
        <header><ng-content select="[aur-shell-heading]" /></header>
        <div class="context-bar"><span class="context-caption">{{ t('workspace') }}</span>
            <aur-theme-navigation [items]="navigation()" [linkActivation]="linkActivation()"
                (selected)="navigationSelected.emit($event)" /></div>
        <main><ng-content select="[aur-shell-content]" /></main>
        <footer><ng-content select="[aur-shell-footer]" /></footer><ng-content />
    </div>`,
})
export class ContextShell implements ThemeShellComponent {
    readonly t = inject(ShowcaseText).t;
    readonly navigation = input<readonly ThemeNavigationItem[]>([]);
    readonly linkActivation = input<ThemeLinkActivationHandler>();
    readonly navigationSelected = output<ThemeNavigationSelection>();
}
