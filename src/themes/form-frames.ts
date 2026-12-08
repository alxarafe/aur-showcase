/** SPDX-License-Identifier: Apache-2.0 */
import { Component, ElementRef, input, viewChild, viewChildren } from '@angular/core';
import type {
    FormActionsPresentation,
    FormActionsPresentationContext,
    FormBodyPresentation,
    FormBodyPresentationContext,
    FormPresentation,
    FormPresentationContext,
    FormSectionPresentation,
    FormSectionPresentationContext,
} from '@alxarafe/aur';

// Only the visual hierarchy belongs to the theme. AUR retains the form,
// projected content and effective action/section state.
const buttons = `
    button { font: inherit; max-width: 100%; min-height: var(--aur-control-min-height, 2.75rem);
        padding: var(--aur-control-padding, .5rem .85rem); border: 1px solid #9d8f77;
        border-radius: .65rem; background: #fffdf7; color: #23332b;
        white-space: normal; overflow-wrap: anywhere; cursor: pointer; }
    button:disabled { opacity: .6; cursor: default; }
    button:focus-visible { outline: var(--aur-focus-width, 3px) solid var(--aur-focus-color, currentColor);
        outline-offset: var(--aur-focus-offset, 2px); }
    @media (forced-colors: active) { button:focus-visible { outline-color: Highlight; } }
`;

@Component({
    selector: 'showcase-form-body',
    template: `<header class="showcase-form-heading"><h2 class="showcase-owned-heading" [id]="context().headingId">{{ context().label }}</h2></header><ng-content />`,
    styles: [':host { display: block; min-width: 0; } header { border-block-end: 1px solid #c9bda7; margin-block-end: 1rem; } h2 { overflow-wrap: anywhere; margin: 0 0 .65rem; }'],
})
export class ShowcaseFormBody implements FormBodyPresentation {
    readonly context = input.required<FormBodyPresentationContext>();
}

@Component({
    selector: 'showcase-form-section',
    template: `<section class="showcase-section" [attr.aria-labelledby]="context().headingId">
        <h3 class="showcase-owned-heading" [id]="context().headingId">
            @if (context().collapsible) {
                <button #toggle type="button" class="showcase-section-toggle"
                    [attr.aria-expanded]="!context().collapsed" [attr.aria-controls]="context().contentId"
                    (click)="context().request(!context().collapsed)">
                    <span aria-hidden="true">{{ context().collapsed ? '+' : '−' }}</span>
                    {{ context().label }}
                </button>
            } @else { {{ context().label }} }
        </h3>
        <ng-content />
    </section>`,
    styles: [buttons, `:host { display: block; min-width: 0; }
        .showcase-section { margin-block: .75rem; min-width: 0; }
        h3 { margin: 0 0 .5rem; overflow-wrap: anywhere; }
        .showcase-section-toggle { display: flex; align-items: center; gap: .65rem; width: 100%; text-align: start; }
        .showcase-section-toggle span { color: #8b4a28; font-weight: 700; }
        .showcase-section-toggle[aria-expanded='true'] { border-inline-start: .3rem solid #245c4a; }`],
})
export class ShowcaseFormSection implements FormSectionPresentation {
    readonly context = input.required<FormSectionPresentationContext>();
    private readonly toggle = viewChild<ElementRef<HTMLButtonElement>>('toggle');

    focus(): boolean {
        const node = this.toggle()?.nativeElement;
        if (!node) return false;
        node.focus({ preventScroll: true });
        return node.ownerDocument.activeElement === node;
    }

    activeToggle(): boolean {
        const node = this.toggle()?.nativeElement;
        return !!node && node.ownerDocument.activeElement === node;
    }
}

@Component({
    selector: 'showcase-form-actions',
    template: `@if (context().actions.length) {
    <div class="showcase-action-bar" role="group" [attr.aria-label]="context().label">
        @for (action of context().actions; track action.id) {
            <button #actionButton type="button" [attr.data-showcase-action]="action.id"
                [disabled]="!action.enabled" (click)="context().request(action.id)">{{ action.label }}</button>
        }
    </div>
    }`,
    styles: [buttons, `:host { display: block; min-width: 0; }
        .showcase-action-bar { display: flex; flex-wrap: wrap; gap: .5rem; padding: .6rem;
            background: #f1e6d4; border-radius: .75rem; border: 1px solid #c9bda7; margin-block: .5rem; }`],
})
export class ShowcaseFormActions implements FormActionsPresentation {
    readonly context = input.required<FormActionsPresentationContext>();
    private readonly actions = viewChildren<ElementRef<HTMLButtonElement>>('actionButton');

    focus(id: string): boolean {
        const node = this.actions().find(({ nativeElement }) =>
            nativeElement.dataset['showcaseAction'] === id && !nativeElement.disabled)?.nativeElement;
        if (!node) return false;
        node.focus({ preventScroll: true });
        return node.ownerDocument.activeElement === node;
    }

    activeAction(): string | undefined {
        return this.actions().find(({ nativeElement }) =>
            nativeElement.ownerDocument.activeElement === nativeElement)?.nativeElement.dataset['showcaseAction'];
    }
}

@Component({
    selector: 'showcase-list-frame',
    template: `<div class="showcase-list-surface"><ng-content /></div>`,
    styles: [':host { display: block; min-width: 0; } .showcase-list-surface { min-width: 0; padding: clamp(.25rem, 1.5vw, .75rem); border: 1px solid #c9bda7; border-radius: .85rem; background: #fffaf0; }'],
})
export class ShowcaseListFrame implements FormPresentation {
    readonly context = input.required<FormPresentationContext>();
}

@Component({
    selector: 'showcase-detail-frame',
    template: `<div class="showcase-detail-surface"><ng-content /></div>`,
    styles: [':host { display: block; min-width: 0; } .showcase-detail-surface { min-width: 0; padding: clamp(.25rem, 1.5vw, .75rem); border-inline-start: .25rem solid #245c4a; background: #fffdf7; border-radius: .65rem; }'],
})
export class ShowcaseDetailFrame implements FormPresentation {
    readonly context = input.required<FormPresentationContext>();
}
