/** SPDX-License-Identifier: Apache-2.0 */
import { Component, ElementRef, inject, input, viewChildren } from '@angular/core';
import {
    AurEditorRendererOutlet, AurI18n, EDITOR_KEYS,
    type EditorObservation, type EditorPresentation, type EditorPresentationContext,
    type EditorPresentations, type EditorRole, type EditorSurfaceIdentity,
} from '@alxarafe/aur';

// Presentation only: canonical values, admission and renderer selection belong to AUR.
@Component({
    selector: 'showcase-editor',
    imports: [AurEditorRendererOutlet],
    template: `<div class="editor" [attr.data-editor-key]="context().key" [attr.data-channel]="context().channel">
        @for (surface of context().surfaces; track surface.identity) {
            <div class="surface" [class.invalid]="surface.access.invalid" [class.delegated]="surface.kind === 'renderer'">
                @if (surface.kind === 'renderer') {
                    <aur-editor-renderer-outlet [context]="context()" [surface]="surface" />
                } @else {
                    <label [for]="surface.access.id">{{ surface.access.label }}</label>
                    @switch (surface.kind) {
                        @case ('text') {
                            @if (surface.multiline) {
                                <textarea
                                    #control
                                    [id]="surface.access.id"
                                    [attr.data-showcase-role]="surface.role"
                                    [value]="surface.text"
                                    [disabled]="surface.access.disabled"
                                    [readOnly]="surface.access.readOnly"
                                    [attr.aria-describedby]="
                                        surface.access.describedBy.join(' ') || null
                                    "
                                    [attr.aria-invalid]="surface.access.invalid || null"
                                    (input)="
                                        request({
                                            kind: 'text',
                                            surface: surface.identity,
                                            text: control.value,
                                        })
                                    "
                                ></textarea>
                            } @else {
                                <input
                                    #control
                                    type="text"
                                    [id]="surface.access.id"
                                    [attr.data-showcase-role]="surface.role"
                                    [value]="surface.text"
                                    [disabled]="surface.access.disabled"
                                    [readOnly]="surface.access.readOnly"
                                    [attr.aria-describedby]="
                                        surface.access.describedBy.join(' ') || null
                                    "
                                    [attr.aria-invalid]="surface.access.invalid || null"
                                    (input)="
                                        request({
                                            kind: 'text',
                                            surface: surface.identity,
                                            text: control.value,
                                        })
                                    "
                                />
                            }
                        }
                        @case ('boolean') {
                            <input
                                #control
                                type="checkbox"
                                [id]="surface.access.id"
                                [attr.data-showcase-role]="surface.role"
                                [checked]="surface.checked"
                                [disabled]="surface.access.disabled || surface.access.readOnly"
                                [attr.aria-describedby]="
                                    surface.access.describedBy.join(' ') || null
                                "
                                [attr.aria-invalid]="surface.access.invalid || null"
                                (change)="
                                    request({
                                        kind: 'boolean',
                                        surface: surface.identity,
                                        checked: control.checked,
                                    })
                                "
                            />
                        }
                        @case ('native') {
                            <input
                                #control
                                [type]="surface.type"
                                [id]="surface.access.id"
                                [attr.data-showcase-role]="surface.role"
                                [value]="surface.text"
                                [min]="surface.min"
                                [max]="surface.max"
                                [attr.step]="surface.step ?? null"
                                [disabled]="surface.access.disabled"
                                [readOnly]="surface.access.readOnly"
                                [attr.aria-describedby]="
                                    surface.access.describedBy.join(' ') || null
                                "
                                [attr.aria-invalid]="surface.access.invalid || null"
                                (input)="
                                    request({
                                        kind: 'native-input',
                                        surface: surface.identity,
                                        text: control.value,
                                    })
                                "
                            />
                        }
                        @case ('selection') {
                            <select
                                #control
                                [id]="surface.access.id"
                                [attr.data-showcase-role]="surface.role"
                                [value]="surface.selected"
                                [disabled]="surface.access.disabled || surface.access.readOnly"
                                [attr.aria-describedby]="
                                    surface.access.describedBy.join(' ') || null
                                "
                                [attr.aria-invalid]="surface.access.invalid || null"
                                (change)="
                                    request({
                                        kind: 'selection',
                                        surface: surface.identity,
                                        token: control.value,
                                    })
                                "
                            >
                                @for (option of surface.options; track option.token) {
                                    <option
                                        [value]="option.token"
                                        [disabled]="option.disabled"
                                        [selected]="option.token === surface.selected"
                                    >
                                        {{ option.label }}
                                    </option>
                                }
                            </select>
                        }
                    }
                }
            </div>
        }
        @if (context().paging; as page) {
            <div
                role="group"
                [attr.aria-busy]="page.busy || null"
                [attr.aria-label]="
                    i18n.translate({
                        id: 'aur.editor.choicePages',
                        parameters: { label: context().surfaces[0]?.access?.label ?? '' },
                    })
                "
            >
                <button
                    type="button"
                    data-showcase-page-role="previous"
                    [disabled]="page.busy || !page.previous || blocked()"
                    (click)="request({ kind: 'page', direction: 'previous' })"
                >
                    {{ i18n.translate({ id: 'aur.editor.previousChoices' }) }}
                </button>
                <button
                    type="button"
                    data-showcase-page-role="next"
                    [disabled]="page.busy || !page.next || blocked()"
                    (click)="request({ kind: 'page', direction: 'next' })"
                >
                    {{ i18n.translate({ id: 'aur.editor.nextChoices' }) }}
                </button>
                @if (page.label) {
                    <span>{{ page.label }}</span>
                }
                @if (page.busy) {
                    <span role="status">{{
                        i18n.translate({ id: 'aur.editor.loadingChoices' })
                    }}</span>
                }
                @if (page.error) {
                    <p role="alert" [id]="context().surfaces[0]?.access?.id + '-choices-error'">
                        {{ page.error }}
                    </p>
                }
            </div>
        }
    </div>`,
    styles: [`
        :host { display:block; min-width:0; color:var(--aur-text,inherit); font:inherit; }
        .editor { display:grid; gap:.4rem; min-width:0; }
        .surface { min-width:0; max-width:100%; overflow-wrap:anywhere; }
        label { display:block; margin-block-end:.25rem; font-size:var(--aur-label-size,inherit); font-weight:var(--aur-label-weight,650); }
        input, select, textarea, button { box-sizing:border-box; font:inherit; max-width:100%; color:var(--aur-control-text,#23332b); }
        input:not([type='checkbox']), textarea, select {
            width:100%; min-width:0; min-height:var(--aur-control-min-height,2.75rem);
            background:var(--aur-control-surface,#fffdf8);
            border:var(--aur-border-width,1px) solid var(--aur-control-border,#b6a88e);
            border-radius:var(--aur-radius,.65rem); padding:var(--aur-control-padding,.5rem);
        }
        textarea { resize:vertical; }
        input[type='checkbox'] { accent-color:var(--aur-control-accent,#245c4a); }
        input[readonly], textarea[readonly] { background:var(--aur-read-only-surface,#f1e6d4); }
        :disabled { opacity:var(--aur-disabled-opacity,.6); }
        button { min-height:var(--aur-control-min-height,2.75rem); margin:.15rem; padding:var(--aur-control-padding,.5rem); border:1px solid #b6a88e; border-radius:var(--aur-radius,.65rem); background:#fffdf8; cursor:pointer; }
        button:disabled { cursor:default; }
        :focus-visible { outline:var(--aur-focus-width,3px) solid var(--aur-focus-color,#a44a1f); outline-offset:var(--aur-focus-offset,3px); }
        .invalid > input:not([type='checkbox']), .invalid > textarea, .invalid > select {
            border-color:#a4262c; box-shadow:0 0 0 1px rgba(164,38,44,.25);
        }
        .invalid.delegated, .invalid:has(> input[type='checkbox']) {
            outline:2px solid #a4262c; outline-offset:2px; border-radius:var(--aur-radius,.65rem);
        }
        @media (forced-colors:active) {
            :focus-visible { outline-color:Highlight; }
            .invalid > input:not([type='checkbox']), .invalid > textarea, .invalid > select { border:2px dashed CanvasText; }
            .invalid.delegated, .invalid:has(> input[type='checkbox']) { outline:2px dashed CanvasText; }
        }
    `],
})
export class ShowcaseEditor implements EditorPresentation {
    readonly context = input.required<EditorPresentationContext>();
    protected readonly i18n = inject(AurI18n);
    private readonly root = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    private readonly renderers = viewChildren(AurEditorRendererOutlet);
    protected blocked(): boolean {
        return this.context().surfaces.some(
            (surface) => surface.access.disabled || surface.access.readOnly,
        );
    }
    protected request(observation: EditorObservation): void {
        const origin = this.context();
        origin.observe(observation);
    }
    private control(
        id: string,
    ): HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | undefined {
        return Array.from(
            this.root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
                '[data-showcase-role]',
            ),
        ).find((node) => node.id === id);
    }
    private pageButton(role: EditorRole): HTMLButtonElement | undefined {
        return Array.from(
            this.root.querySelectorAll<HTMLButtonElement>('button[data-showcase-page-role]'),
        ).find((node) => node.dataset['showcasePageRole'] === role);
    }
    focus(role: EditorRole): boolean {
        const surface = this.context().surfaces.find((item) => item.role === role);
        if (surface?.kind === 'renderer')
            return (
                this.renderers()
                    .find((outlet) => outlet.surface().identity === surface.identity)
                    ?.focus() === true
            );
        const node = surface ? this.control(surface.access.id) : this.pageButton(role);
        if (!node || node.disabled) return false;
        node.focus({ preventScroll: true });
        return node.ownerDocument.activeElement === node;
    }
    activeRole(): EditorRole | undefined {
        const renderer = this.renderers().find((outlet) => outlet.active());
        if (renderer) return renderer.surface().role;
        const active = this.root.ownerDocument.activeElement;
        if (!active || !this.root.contains(active)) return undefined;
        return (
            this.context().surfaces.find((surface) => this.control(surface.access.id) === active)
                ?.role ??
            (['previous', 'next'] as const).find((role) => this.pageButton(role) === active)
        );
    }
    reconcile(identity: EditorSurfaceIdentity): void {
        const surface = this.context().surfaces.find((item) => item.identity === identity);
        if (!surface) return;
        if (surface.kind === 'renderer') {
            this.renderers()
                .find((outlet) => outlet.surface().identity === identity)
                ?.reconcile();
            return;
        }
        const node = this.control(surface.access.id);
        if (!node) return;
        if (surface.kind === 'boolean') (node as HTMLInputElement).checked = surface.checked;
        else {
            const value = surface.kind === 'selection' ? surface.selected : surface.text;
            if (node.value !== value) node.value = value;
        }
    }
}

export const SHOWCASE_EDITORS: EditorPresentations = Object.freeze(
    Object.fromEntries(EDITOR_KEYS.map(key => [key, ShowcaseEditor])),
);
