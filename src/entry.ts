import { Component, computed, inject, signal } from '@angular/core';
import { ThemeScope, ThemePanelOutlet, ThemeService, SemanticField, PasswordField, type FormFieldDefinition, type FieldRendererContext, type FormFieldChange } from '@alxarafe/aur';
import { App } from './app';
import { DemoAccess, identify } from './access';
import { ShowcaseText } from './i18n/catalogs';
import { SHOWCASE_THEMES } from './themes/presentations';
import { effectiveThemePolicy, THEME_POLICIES } from './themes/selection-policy';
@Component({
    selector: 'aur-showcase', imports: [App, ThemeScope, ThemePanelOutlet, SemanticField, PasswordField],
    template: `@if (access.role()) { <showcase-business /> } @else {
        <aur-theme-scope><main class="demo-login"><aur-theme-panel>
            <h1>AUR Showcase</h1><h2>{{ t('login') }}</h2>
            <form (submit)="login($event, password)">
                <aur-field [field]="userField" [context]="userContext()" (fieldChange)="changeUser($event)" />
                <aur-password-field #password inputId="demo-password" [label]="t('password')" [required]="true" autocomplete="current-password" />
                <button type="submit">{{ t('login') }}</button>
                <p role="alert" [hidden]="!failed()">{{ t('loginFailed') }}</p>
            </form>
            <h3>{{ t('demoCredentials') }}</h3>
            <p>{{ t('demoCredentialsHelp') }}</p>
            <dl><dt>{{ t('administrator') }}</dt><dd><code>admin / admin</code></dd>
            <dt>{{ t('regularUser') }}</dt><dd><code>user / user</code></dd></dl>
        </aur-theme-panel></main></aur-theme-scope>
    }`,
    styles: [`.demo-login { max-width: 32rem; margin: 0 auto; padding: 1rem; } .demo-login form { display: grid; gap: 1rem; } .demo-login button { font: inherit; min-height: 2.75rem; }`],
})
export class Entry {
    readonly access = inject(DemoAccess);
    readonly t = inject(ShowcaseText).t;
    readonly user = signal('');
    readonly failed = signal(false);
    readonly userField: FormFieldDefinition = { id: 'username', path: [{kind:'property',name:'username'}], artifact:'field.STRING' };
    readonly userContext = computed<FieldRendererContext>(() => ({ id:'demo-username', label:this.t('username'), value:this.user() }));
    constructor() {
        inject(ThemeService).activate(effectiveThemePolicy(THEME_POLICIES[this.access.context()], SHOWCASE_THEMES.map(theme=>theme.id), this.access.preference()).selected);
    }
    changeUser(change: FormFieldChange): void { if (typeof change.value === 'string') this.user.set(change.value); }
    login(event: Event, password: PasswordField): void {
        event.preventDefault();
        const role = identify(this.user(), password.takeValue());
        this.failed.set(!role);
        if (role) { this.user.set(''); this.access.role.set(role); }
    }
}
