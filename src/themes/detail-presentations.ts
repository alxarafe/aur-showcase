/** SPDX-License-Identifier: Apache-2.0 */
import { Component, ElementRef, inject, input, viewChild } from '@angular/core';
import {
    AurDetailGridPlacement,
    type DetailActionId,
    type DetailActionsPresentation,
    type DetailActionsPresentationContext,
    type DetailGridBodyContext,
    type DetailGridBodyPresentation,
} from '@alxarafe/aur';
import { ShowcaseScrollHint, scrollHintStyles } from './scroll-hint';

const focusStyle = `
    :host { display: block; min-width: 0; max-width: 100%; }
    :focus-visible { outline: var(--aur-focus-width, 3px) solid var(--aur-focus-color, currentColor);
        outline-offset: var(--aur-focus-offset, 2px); }
    @media (forced-colors: active) { :focus-visible { outline-color: Highlight; } }
`;

// Both action ports have the same contract. The runtime supplies the effective actions.
@Component({
    selector: 'showcase-detail-actions',
    template: `<div class="action-strip" role="group" [attr.aria-label]="context().label">
        @for (action of context().actions; track action.id) {
            <button type="button" [attr.data-showcase-detail-action]="action.id"
                [attr.aria-label]="action.label" [disabled]="!action.enabled"
                (click)="context().request(action.id)">{{ action.caption }}</button>
        }
    </div>`,
    styles: [focusStyle, `
        .action-strip { display: flex; flex-wrap: wrap; align-items: center; gap: .4rem; min-width: 0;
            padding-block: .35rem; }
        button { font: inherit; max-width: 100%; min-height: var(--aur-control-min-height, 2.75rem);
            padding: var(--aur-control-padding, .45rem .7rem); border: 1px solid #9d8f77;
            border-radius: .65rem; background: #fffdf7; color: #23332b;
            white-space: normal; overflow-wrap: anywhere; cursor: pointer; }
        button:disabled { opacity: .6; cursor: default; }
        button[data-showcase-detail-action="add"] { background: #23332b; color: #fffdf7; }
        button[data-showcase-detail-action="remove"]:not(:disabled) { color: #982c37; }
    `],
})
export class ShowcaseDetailActions implements DetailActionsPresentation {
    readonly context = input.required<DetailActionsPresentationContext>();
    private readonly root = inject<ElementRef<HTMLElement>>(ElementRef);

    focus(id: DetailActionId): boolean {
        const node = [...this.root.nativeElement.querySelectorAll<HTMLButtonElement>('button[data-showcase-detail-action]')]
            .find(button => button.dataset['showcaseDetailAction'] === id && !button.disabled);
        if (!node?.isConnected) return false;
        node.focus({ preventScroll: true });
        return node.ownerDocument.activeElement === node;
    }
    activeAction(): DetailActionId | undefined {
        const root = this.root.nativeElement;
        const node = root.ownerDocument.activeElement;
        if (!node || !root.contains(node)) return undefined;
        return this.context().actions.find(action =>
            (node as HTMLElement).dataset['showcaseDetailAction'] === action.id)?.id;
    }
}

// Placements are opaque capabilities, not values or editor factories.
@Component({
    selector: 'showcase-detail-body',
    imports: [AurDetailGridPlacement, ShowcaseScrollHint],
    template: `<span class="scroll-hint" aria-hidden="true" [hidden]="!hint.overflowing()">↔</span>
    <div #region showcaseScrollHint #hint="showcaseScrollHint" class="detail-scroll" role="region" tabindex="0"
        [attr.aria-label]="context().label" [attr.aria-describedby]="context().describedBy ?? null">
        <table>
            <caption>{{ context().label }}</caption>
            <thead><tr>
                @for (column of context().columns; track column.id) { <th scope="col">{{ column.label }}</th> }
                <th scope="col">{{ context().actionsLabel }}</th>
            </tr></thead>
            <tbody>
                @for (row of context().rows; track row.key) {
                    <tr [attr.data-showcase-detail-key]="row.key">
                        @for (cell of row.cells; track cell.columnId) {
                            <td class="cell"><ng-container [aurDetailGridPlacement]="cell.placement" /></td>
                        }
                        <td class="row-actions"><ng-container [aurDetailGridPlacement]="row.actions" /></td>
                    </tr>
                } @empty {
                    <tr><td class="empty" [attr.colspan]="context().columns.length + 1">{{ context().emptyLabel }}</td></tr>
                }
            </tbody>
        </table>
    </div>`,
    styles: [focusStyle, scrollHintStyles, `
        .detail-scroll { scrollbar-color: #9d8f77 #f1e6d4; overflow-x: auto; max-width: 100%; min-width: 0; padding: .3rem;
            border: 1px solid #c9bda7; border-radius: .65rem; background: #fffdf7; }
        table { border-collapse: separate; border-spacing: 0; width: 100%; text-align: start; min-width: var(--showcase-grid-min-width, 0); }
        caption { text-align: start; font-weight: 650; padding: .65rem; overflow-wrap: anywhere; }
        th, td { white-space: var(--showcase-grid-white-space, inherit);
            overflow-wrap: var(--showcase-grid-overflow-wrap, inherit);
            word-break: var(--showcase-grid-word-break, inherit);
            padding: var(--aur-cell-padding, .6rem); vertical-align: top; text-align: start;
            border-block-end: 1px solid #ded5c4; }
        th { background: #23332b; color: #fffdf7; }
        .cell { min-width: 9rem; }
        .row-actions { min-width: 8rem; }
        tbody tr:nth-child(even) { background: #f5eee2; }
        tbody tr:focus-within { background: #eee2cb; }
        .empty { text-align: center; overflow-wrap: anywhere; }
    `],
})
export class ShowcaseDetailBody implements DetailGridBodyPresentation {
    readonly context = input.required<DetailGridBodyContext>();
    private readonly region = viewChild<ElementRef<HTMLElement>>('region');

    focusRegion(): boolean {
        const node = this.region()?.nativeElement;
        if (!node?.isConnected) return false;
        node.focus();
        return node.ownerDocument.activeElement === node;
    }
    activeRegion(): boolean {
        const node = this.region()?.nativeElement;
        return !!node && node.ownerDocument.activeElement === node;
    }
}
