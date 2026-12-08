/** SPDX-License-Identifier: Apache-2.0 */
import { Component, ElementRef, input, viewChildren } from '@angular/core';
import type {
    FormGroupPresentation,
    FormGroupPresentationContext,
    FormTabsPresentation,
    FormTabsPresentationContext,
    FormTextPresentation,
    FormTextPresentationContext,
} from '@alxarafe/aur';

// The runtime supplies identities, selected state and admitted intentions.
// This consumer owns the tab markup, keyboard presentation and visual layout only.
@Component({
    selector: 'showcase-form-tabs',
    template: `
        <div class="showcase-form-tablist" role="tablist" [attr.aria-label]="context().label">
            @for (tab of context().tabs; track tab.id) {
                <button #tabButton type="button" class="showcase-form-tab" role="tab"
                    [id]="tab.tabId" [attr.aria-controls]="tab.panelId"
                    [attr.aria-selected]="context().selectedTab === tab.id"
                    [tabIndex]="context().selectedTab === tab.id ? 0 : -1"
                    (click)="context().request(tab.id)" (keydown)="navigate($event, tab.id)">
                    {{ tab.label }}
                </button>
            }
        </div>
        <ng-content />
    `,
    styles: [`
        :host { display: block; min-width: 0; }
        .showcase-form-tablist { display: flex; flex-wrap: wrap; gap: .4rem; margin: 1rem 0; }
        .showcase-form-tab {
            min-height: var(--aur-control-min-height, 2.75rem); max-width: 100%;
            white-space: normal; overflow-wrap: anywhere; font: inherit; cursor: pointer;
            padding: var(--aur-control-padding, .5rem .85rem);
        }
        .showcase-form-tab:focus-visible {
            outline: var(--aur-focus-width, 3px) solid var(--aur-focus-color, currentColor);
            outline-offset: var(--aur-focus-offset, 2px);
        }
        @media (forced-colors: active) {
            .showcase-form-tab:focus-visible { outline-color: Highlight; }
            .showcase-form-tab[aria-selected='true'] { border: 2px solid Highlight; }
        }
    `],
})
export class ShowcaseFormTabs implements FormTabsPresentation {
    readonly context = input.required<FormTabsPresentationContext>();
    private readonly buttons = viewChildren<ElementRef<HTMLButtonElement>>('tabButton');

    focus(id: string): boolean {
        const tab = this.context().tabs.find(item => item.id === id);
        const node = this.buttons().find(item => item.nativeElement.id === tab?.tabId)?.nativeElement;
        if (!node) return false;
        node.focus({ preventScroll: true });
        return node.ownerDocument.activeElement === node;
    }

    activeTab(): string | undefined {
        const active = this.buttons().find(({ nativeElement }) =>
            nativeElement.ownerDocument.activeElement === nativeElement)?.nativeElement;
        return this.context().tabs.find(tab => tab.tabId === active?.id)?.id;
    }

    navigate(event: KeyboardEvent, id: string): void {
        if (event.defaultPrevented) return;
        const { tabs, request } = this.context();
        const index = tabs.findIndex(tab => tab.id === id);
        if (index < 0) return;
        let next: string | undefined;
        switch (event.key) {
            case 'Home': next = tabs[0]?.id; break;
            case 'End': next = tabs.at(-1)?.id; break;
            case 'ArrowRight': next = tabs[(index + 1) % tabs.length]?.id; break;
            case 'ArrowLeft': next = tabs[(index + tabs.length - 1) % tabs.length]?.id; break;
            default: return;
        }
        if (next === undefined) return;
        event.preventDefault();
        if (request(next)) this.focus(next);
    }
}

@Component({
    selector: 'showcase-form-group',
    template: `<fieldset class="showcase-form-group"><legend class="showcase-group-label">{{ context().label }}</legend><ng-content /></fieldset>`,
    styles: [':host { display: block; min-width: 0; } fieldset { min-width: 0; margin: var(--aur-group-gap, .75rem) 0; } legend { overflow-wrap: anywhere; }'],
})
export class ShowcaseFormGroup implements FormGroupPresentation {
    readonly context = input.required<FormGroupPresentationContext>();
}

@Component({
    selector: 'showcase-form-text',
    template: `@if (context().scope === 'field-help') {
        <small class="showcase-field-help">{{ context().text }}</small>
    } @else {
        <p class="showcase-empty-form-text" [attr.data-scope]="context().scope">{{ context().text }}</p>
    }`,
    styles: [`
        :host { display: block; min-width: 0; }
        small { display: block; margin: .4rem 0; font-size: var(--aur-secondary-size, .85rem); color: #566158; overflow-wrap: anywhere; }
        p { padding: .75rem; border-inline-start: .2rem solid #b58052; background: #fffaf0; color: #34483e; overflow-wrap: anywhere; }
    `],
})
export class ShowcaseFormText implements FormTextPresentation {
    readonly context = input.required<FormTextPresentationContext>();
}
