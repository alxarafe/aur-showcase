/** SPDX-License-Identifier: Apache-2.0 */
import { Component, ElementRef, computed, input, viewChildren } from '@angular/core';
import type {
    PresenceAction, PresencePresentation, PresencePresentationContext,
    FeedbackMessagesPresentation, FeedbackMessagesPresentationContext,
    FeedbackSummaryActionId, FeedbackSummaryPresentation, FeedbackSummaryPresentationContext,
} from '@alxarafe/aur';

// Only the visual representation is local; AUR supplies admission and semantic state.
const controls = `
    button { font: inherit; max-width: 100%; min-height: var(--aur-control-min-height, 2.75rem);
        padding: var(--aur-control-padding, .45rem .7rem); white-space: normal; overflow-wrap: anywhere;
        color: var(--aur-control-text, #23332b); background: var(--aur-control-surface, #fffdf8);
        border: var(--aur-border-width, 1px) solid var(--aur-control-border, #b6a88e);
        border-radius: var(--aur-radius, .65rem); cursor: pointer; }
    button:disabled { opacity: var(--aur-disabled-opacity, .6); cursor: default; }
    button:focus-visible { outline: var(--aur-focus-width, 3px) solid var(--aur-focus-color, #a44a1f);
        outline-offset: var(--aur-focus-offset, 3px); }
    button:not(:disabled):hover { background: var(--aur-hover-surface, #f1e6d4); }
    @media (forced-colors: active) { button:focus-visible { outline-color: Highlight; } }
`;

function focusButton(node: HTMLButtonElement | undefined): boolean {
    if (!node || node.disabled) return false;
    node.focus({ preventScroll: true });
    return node.ownerDocument.activeElement === node;
}

@Component({
    selector: 'showcase-presence',
    template: `<div class="presence" [class.compact]="context().compact">
        @if (!context().compact) { <span class="state" [attr.data-state]="context().state">{{ context().stateLabel }}</span> }
        @for (action of context().actions; track action.id) {
            <button #control type="button" [attr.data-presence-action]="action.id"
                [disabled]="action.disabled || context().access.disabled || context().access.readOnly"
                [attr.aria-label]="action.accessibleLabel"
                [attr.aria-describedby]="context().access.describedBy.join(' ') || null"
                [attr.title]="context().compact ? action.label : null"
                (click)="context().request(action.id)">
                @if (context().compact) { <span aria-hidden="true">×</span> } @else { {{ action.label }} }
            </button>
        }
    </div>`,
    styles: [controls, `
        :host { display: block; min-width: 0; max-width: 100%; }
        .presence { display: flex; flex-wrap: wrap; align-items: center; gap: .35rem; margin-block: .35rem; }
        .presence.compact { margin: 0; }
        .presence.compact button { min-width: var(--aur-control-min-height, 2.75rem); padding: .25rem; }
        .state { border: 1px solid #c9bda7; border-radius: 1rem; padding: .2rem .55rem;
            color: #34483e; background: #f1e6d4; overflow-wrap: anywhere; font-size: .875em; }
    `],
})
export class ShowcasePresence implements PresencePresentation {
    readonly context = input.required<PresencePresentationContext>();
    private readonly controls = viewChildren<ElementRef<HTMLButtonElement>>('control');

    focus(action: PresenceAction): boolean {
        return focusButton(this.controls().find(({ nativeElement }) =>
            nativeElement.dataset['presenceAction'] === action)?.nativeElement);
    }
    activeAction(): PresenceAction | undefined {
        const node = this.controls().find(({ nativeElement }) =>
            nativeElement.ownerDocument.activeElement === nativeElement && !nativeElement.disabled)?.nativeElement;
        return this.context().actions.find(action => action.id === node?.dataset['presenceAction'])?.id;
    }
    reconcile(): void {
        // Controlled native buttons have no mutable selection or secondary state.
    }
}

@Component({
    selector: 'showcase-feedback-messages',
    host: { '[attr.data-feedback-scope]': 'context().scope' },
    template: `@if (context().scope === 'field') {
        @for (message of context().messages; track $index) {
            <p class="message" [attr.data-source]="message.source ?? null">{{ message.text }}</p>
        }
    } @else if (context().scope === 'row' || context().scope === 'collection') {
        @if (joinedText()) { <p class="message">{{ joinedText() }}</p> }
    } @else {
        <p class="message">{{ joinedText() }}</p>
    }`,
    styles: [`
        :host { display: contents; }
        .message { margin: .25rem 0; overflow-wrap: anywhere; font-size: .9em; }
        :host([data-feedback-scope='field']) .message,
        :host([data-feedback-scope='row']) .message,
        :host([data-feedback-scope='collection']) .message { border-inline-start: 2px solid currentColor; padding-inline-start: .45rem; }
    `],
})
export class ShowcaseFeedbackMessages implements FeedbackMessagesPresentation {
    readonly context = input.required<FeedbackMessagesPresentationContext>();
    protected readonly joinedText = computed(() => this.context().messages.map(message => message.text).join(' '));
}

@Component({
    selector: 'showcase-feedback-summary',
    template: `<div class="review">
        <h2 class="showcase-owned-heading">{{ context().heading }}</h2>
        @for (group of [context().errors, context().deferred]; track group.kind) {
            <section class="group" [class.errors]="group.kind === 'errors'" [attr.aria-label]="group.label">
                <h3 class="showcase-owned-heading">{{ group.heading }}</h3>
                @if (group.kind === 'errors') {
                    @if (context().firstInvalid; as first) {
                        <button #control class="first" type="button" data-summary-action="first-invalid"
                            [disabled]="!first.enabled" [attr.aria-disabled]="context().busy || !first.enabled"
                            (click)="context().request('first-invalid')">{{ first.label }}</button>
                    }
                }
                @if (group.items.length) {
                    <ul>
                        @for (item of group.items; track item.id) {
                            <li [attr.data-source]="item.source">
                                @if (item.action; as action) {
                                    <button #control type="button" [attr.data-summary-action]="action"
                                        [attr.aria-disabled]="context().busy"
                                        (click)="context().request(action)">{{ item.text }}</button>
                                } @else {
                                    <span>{{ item.text }}</span>
                                }
                            </li>
                        }
                    </ul>
                } @else { <p>{{ group.emptyText }}</p> }
            </section>
        }
    </div>`,
    styles: [controls, `
        :host { display: block; min-width: 0; overflow-wrap: anywhere; }
        .review { padding: clamp(.65rem, 2vw, 1.15rem); background: #fffaf0;
            border: 1px solid #c9bda7; border-radius: 1rem; }
        h2, h3 { margin-block: .3rem .6rem; }
        .group { padding: .65rem; margin-block: .5rem; border-inline-start: .25rem solid #245c4a; }
        .group.errors { border-inline-start-color: var(--aur-error-color, #a4262c); }
        ul { padding-inline-start: 1.25rem; margin-block: .5rem; }
        li { margin-block: .3rem; }
        button { text-align: start; }
        button[aria-disabled='true']:not(:disabled) { cursor: wait; }
        .first { font-weight: 700; }
    `],
})
export class ShowcaseFeedbackSummary implements FeedbackSummaryPresentation {
    readonly context = input.required<FeedbackSummaryPresentationContext>();
    private readonly controls = viewChildren<ElementRef<HTMLButtonElement>>('control');

    focus(id: FeedbackSummaryActionId): boolean {
        return focusButton(this.controls().find(({ nativeElement }) => nativeElement.dataset['summaryAction'] === id)?.nativeElement);
    }
    activeAction(): FeedbackSummaryActionId | undefined {
        const node = this.controls().find(({ nativeElement }) =>
            nativeElement.ownerDocument.activeElement === nativeElement && !nativeElement.disabled)?.nativeElement;
        return node?.dataset['summaryAction'] as FeedbackSummaryActionId | undefined;
    }
}
