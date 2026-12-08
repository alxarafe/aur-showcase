/** SPDX-License-Identifier: Apache-2.0 */
import { Component, ElementRef, inject, input, viewChild } from '@angular/core';
import type {
    ChoicePageDirection,
    ListGridBodyFocusTarget,
    ListGridBodyPresentation,
    ListGridBodyPresentationContext,
    ListPaginationPresentation,
    ListPaginationPresentationContext,
    ListQueryPresentation,
    ListQueryPresentationContext,
} from '@alxarafe/aur';
import { ShowcaseScrollHint, scrollHintStyles } from './scroll-hint';

const controls = `
    :host { display: block; min-width: 0; max-width: 100%; }
    button { font: inherit; max-width: 100%; min-height: var(--aur-control-min-height, 2.75rem);
        padding: var(--aur-control-padding, .5rem .85rem); border: 1px solid #9d8f77;
        border-radius: .65rem; background: #fffdf7; color: #23332b;
        white-space: normal; overflow-wrap: anywhere; cursor: pointer; }
    button:disabled { opacity: .6; cursor: default; }
    :focus-visible { outline: var(--aur-focus-width, 3px) solid var(--aur-focus-color, currentColor);
        outline-offset: var(--aur-focus-offset, 2px); }
    @media (forced-colors: active) { :focus-visible { outline-color: Highlight; } }
`;

function focusNode(node: HTMLElement | undefined): boolean {
    if (!node?.isConnected || node.matches(':disabled')) return false;
    node.focus();
    return node.ownerDocument.activeElement === node;
}

@Component({
    selector: 'showcase-list-query',
    template: `<div class="query-panel" role="group" [attr.aria-label]="context().label">
        <div class="query-fields"><ng-content /></div>
        <div class="query-actions"><button #apply type="button" [disabled]="!context().enabled"
            (click)="context().request()">{{ context().applyLabel }}</button></div>
    </div>`,
    styles: [controls, `
        .query-panel { padding: .65rem; border: 1px solid #c9bda7; border-radius: .75rem; background: #f1e6d4; }
        .query-fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr)); gap: .65rem; min-width: 0; }
        .query-actions { display: flex; justify-content: flex-end; margin-block-start: .65rem; }
    `],
})
export class ShowcaseListQuery implements ListQueryPresentation {
    readonly context = input.required<ListQueryPresentationContext>();
    private readonly apply = viewChild<ElementRef<HTMLButtonElement>>('apply');

    focusApply(): boolean { return focusNode(this.apply()?.nativeElement); }
    activeApply(): boolean {
        const node = this.apply()?.nativeElement;
        return !!node && node.ownerDocument.activeElement === node;
    }
}

@Component({
    selector: 'showcase-list-pagination',
    template: `<nav class="page-bar" [attr.aria-label]="context().label">
        <span class="page-summary">{{ context().summary }}</span>
        <div class="page-actions">
            <button #previous type="button" [disabled]="!context().previousEnabled" (click)="context().request('previous')">
                <span aria-hidden="true">‹</span> {{ context().previousLabel }}
            </button>
            <button #next type="button" [disabled]="!context().nextEnabled" (click)="context().request('next')">
                {{ context().nextLabel }} <span aria-hidden="true">›</span>
            </button>
        </div>
    </nav>`,
    styles: [controls, `
        .page-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
            gap: .65rem; padding: .65rem; border-block-start: 1px solid #c9bda7; }
        .page-summary { min-width: 0; overflow-wrap: anywhere; }
        .page-actions { display: flex; flex-wrap: wrap; gap: .5rem; min-width: 0; }
    `],
})
export class ShowcaseListPagination implements ListPaginationPresentation {
    readonly context = input.required<ListPaginationPresentationContext>();
    private readonly previous = viewChild<ElementRef<HTMLButtonElement>>('previous');
    private readonly next = viewChild<ElementRef<HTMLButtonElement>>('next');

    focus(direction: ChoicePageDirection): boolean {
        return focusNode((direction === 'previous' ? this.previous() : this.next())?.nativeElement);
    }
    activeDirection(): ChoicePageDirection | undefined {
        const previous = this.previous()?.nativeElement;
        const next = this.next()?.nativeElement;
        if (previous && previous.ownerDocument.activeElement === previous) return 'previous';
        if (next && next.ownerDocument.activeElement === next) return 'next';
        return undefined;
    }
}

@Component({
    selector: 'showcase-list-body',
    imports: [ShowcaseScrollHint],
    template: `<span class="scroll-hint" aria-hidden="true" [hidden]="!hint.overflowing()">↔</span>
    <div #region showcaseScrollHint #hint="showcaseScrollHint" class="table-scroll" role="region" [attr.aria-label]="context().label" tabindex="0">
        <table>
            <caption>{{ context().label }}</caption>
            <thead><tr>
                @for (column of context().columns; track column.id) { <th scope="col">{{ column.label }}</th> }
                @if (context().multiple) { <th scope="col">{{ context().multipleLabel }}</th> }
                @if (context().selectable) { <th scope="col">{{ context().singleLabel }}</th> }
            </tr></thead>
            <tbody>
                @for (row of context().rows; track row.key) {
                    <tr [attr.data-row-key]="row.key" [attr.tabindex]="context().multiple && !context().blocked ? 0 : null"
                        [attr.aria-selected]="context().multiple ? row.selected : null"
                        [class.anchor]="row.anchor" (click)="rowClick(row.key, $event)" (keydown)="rowKeydown(row.key, $event)">
                        @for (cell of row.cells; track cell.id) { <td>{{ cell.text }}</td> }
                        @if (context().multiple) {
                            <td class="row-control"><input type="checkbox" [attr.aria-label]="row.includeLabel"
                                [checked]="row.selected" [disabled]="context().blocked"
                                (change)="selectionChanged(row.key, $event)" /></td>
                        }
                        @if (context().selectable) {
                            <td class="row-control"><button type="button" [disabled]="context().blocked"
                                [attr.aria-label]="row.selectLabel" (click)="activate(row.key, $event)">{{ context().selectCaption }}</button></td>
                        }
                    </tr>
                } @empty {
                    <tr><td class="empty" [attr.colspan]="context().columns.length + (context().multiple ? 1 : 0) + (context().selectable ? 1 : 0)">{{ context().emptyLabel }}</td></tr>
                }
            </tbody>
        </table>
    </div>`,
    styles: [controls, scrollHintStyles, `
        .table-scroll { scrollbar-color: #9d8f77 #f1e6d4; overflow-x: auto; max-width: 100%; min-width: 0; padding: .25rem; }
        table { border-collapse: separate; border-spacing: 0; width: 100%; min-width: var(--showcase-grid-min-width, 0); }
        caption { text-align: start; font-weight: 700; padding: .6rem; color: #23332b; }
        th, td { white-space: var(--showcase-grid-white-space, inherit);
            overflow-wrap: var(--showcase-grid-overflow-wrap, inherit);
            word-break: var(--showcase-grid-word-break, inherit);
            padding: var(--aur-cell-padding, .5rem); text-align: start; border-block-end: 1px solid #c9bda7; }
        th { background: #245c4a; color: #fffdf7; }
        tbody tr:nth-child(even) { background: #f8f0e2; }
        tbody tr[aria-selected='true'] { background: #dcebe1; }
        tbody tr.anchor > td:first-child { border-inline-start: .2rem solid #245c4a; }
        .row-control { text-align: center; }
        input { accent-color: #245c4a; }
        .empty { padding: 1rem; text-align: center; }
        @media (forced-colors: active) { th { border: 1px solid CanvasText; } tbody tr.anchor > td:first-child { border-color: Highlight; } }
    `],
})
export class ShowcaseListBody implements ListGridBodyPresentation {
    readonly context = input.required<ListGridBodyPresentationContext>();
    private readonly root = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly region = viewChild<ElementRef<HTMLElement>>('region');

    protected selectionChanged(key: string, event: Event): void {
        const node = event.target as HTMLInputElement;
        this.context().request({ kind: 'select', key, selected: node.checked });
        node.checked = this.context().selected(key);
    }

    protected activate(key: string, event: MouseEvent): void {
        const context = this.context();
        if (context.blocked || (context.multiple && (event.shiftKey || event.ctrlKey || event.metaKey))) return;
        context.request({ kind: 'activate', key });
    }

    protected rowClick(key: string, event: MouseEvent): void {
        const context = this.context();
        if (!context.multiple || context.blocked) return;
        const control = (event.target as HTMLElement).closest('input,button');
        const modified = event.shiftKey || event.ctrlKey || event.metaKey;
        if (control && !modified) return;
        // Cancel modified native checkbox activation, then reconcile the controlled value.
        event.preventDefault();
        if (control?.tagName === 'INPUT') {
            const checkbox = control as HTMLInputElement;
            queueMicrotask(() => { if (checkbox.isConnected) checkbox.checked = this.context().selected(key); });
        }
        if (event.shiftKey) context.request({ kind: 'range', key });
        else context.request({ kind: 'select', key, selected: !context.selected(key) });
    }

    protected rowKeydown(key: string, event: KeyboardEvent): void {
        const context = this.context();
        if (context.blocked || !context.multiple || !event.shiftKey || !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
        event.preventDefault();
        const tag = (event.target as HTMLElement).tagName;
        context.request({ kind: 'step', target: {
            key, kind: tag === 'INPUT' ? 'selection' : tag === 'BUTTON' ? 'activation' : 'row',
            direction: event.key === 'ArrowUp' ? 'previous' : 'next',
        } });
    }

    focus(target: ListGridBodyFocusTarget): boolean {
        if (target.kind === 'region') return focusNode(this.region()?.nativeElement);
        const context = this.context();
        if (context.blocked || (target.kind === 'activation' ? !context.selectable : !context.multiple)) return false;
        // The key marker belongs to this presentation. Never interpolate an opaque key into CSS.
        const row = [...this.root.nativeElement.querySelectorAll<HTMLTableRowElement>('tr[data-row-key]')]
            .find(node => node.dataset['rowKey'] === target.key);
        return focusNode(target.kind === 'selection' ? row?.querySelector<HTMLInputElement>('input') ?? undefined
            : target.kind === 'activation' ? row?.querySelector<HTMLButtonElement>('button') ?? undefined : row);
    }

    activeTarget(): ListGridBodyFocusTarget | undefined {
        const root = this.root.nativeElement;
        const active = root.ownerDocument.activeElement;
        if (!active || !root.contains(active)) return undefined;
        if (active === this.region()?.nativeElement) return { kind: 'region' };
        const row = active.closest<HTMLTableRowElement>('tr[data-row-key]');
        const key = row?.dataset['rowKey'];
        if (key === undefined) return undefined;
        if (active === row) return { kind: 'row', key };
        if (active === row?.querySelector('input')) return { kind: 'selection', key };
        if (active === row?.querySelector('button')) return { kind: 'activation', key };
        return undefined;
    }
}
