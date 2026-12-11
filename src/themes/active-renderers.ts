import { Component, Directive, DestroyRef, Injector, afterNextRender, computed, inject, input, output } from '@angular/core';
import { AurI18n } from '@alxarafe/aur';
import type { FieldRenderer, FieldRendererContext, FieldValue } from '@alxarafe/aur';

import { activeBlocked, activeIntention } from './active-events';

@Directive()
abstract class ActiveRenderer implements FieldRenderer {
    readonly i18n = inject(AurI18n);
    readonly text = (key: string) => this.i18n.translate({ id: `showcase.controls.${key}` });
    readonly context = input.required<FieldRendererContext>();
    readonly valueChange = output<FieldValue>();
    readonly blocked = computed(() => activeBlocked(this.context()));
    private readonly injector = inject(Injector);
    private readonly owner = inject(DestroyRef);
    change(event: Event, proposed?: boolean): void {
        const control = event.target as HTMLInputElement;
        const intention = activeIntention(this.context(), control.checked, proposed);
        const restore = () => {
            if (!this.owner.destroyed && control.isConnected)
                control.checked = proposed === undefined ? this.context().value === true : this.context().value === proposed;
        };
        if (intention === undefined) { restore(); return; }
        this.valueChange.emit(intention);
        // Observe the next supplied context rather than restoring the retiring value.
        afterNextRender(restore, { injector: this.injector });
    }
}
const common = ':host{display:block;min-width:0}input{font:inherit}input:focus-visible{outline:3px solid currentColor;outline-offset:4px}label{cursor:pointer}';
@Component({
    selector: 'showcase-active-checkbox',
    template: `<label [for]="context().id"><input type="checkbox" [id]="context().id"
        [checked]="context().value === true" [disabled]="blocked()"
        [attr.aria-describedby]="context().describedBy?.join(' ') || null"
        [attr.aria-invalid]="context().invalid || null" (change)="change($event)" /> {{ context().label }}</label>`,
    styles: [common, `
        /* An inline label uses the control row, not the field title row. */
        :host { padding-block-start: calc(1lh + .55rem); }
        label { display:flex; align-items:center; gap:.4rem;
            min-height:var(--aur-control-min-height, 2.25rem); }
        input { width:1.1rem; height:1.1rem; margin:0; flex:none; }
    `],
})
export class ActiveCheckbox extends ActiveRenderer {}
@Component({
    selector: 'showcase-active-switch',
    template: `<label class="switch" [for]="context().id">
        <input type="checkbox" role="switch" [id]="context().id" [checked]="context().value === true"
            [disabled]="blocked()" [attr.aria-describedby]="context().describedBy?.join(' ') || null"
            [attr.aria-invalid]="context().invalid || null" (change)="change($event)" />
        <span>{{ context().label }}</span><strong aria-hidden="true">{{ context().value === true ? text('on') : text('off') }}</strong>
    </label>`,
    styles: [common, `.switch{display:flex;align-items:center;gap:.8rem;flex-wrap:wrap;font-family:system-ui,sans-serif}
        input{appearance:none;position:relative;width:3.6rem;height:2rem;margin:.25rem;background:#3d4259;border:2px solid #9fa4bc;border-radius:2rem;cursor:pointer}
        input::after{content:'';position:absolute;top:.2rem;left:.2rem;width:1.35rem;height:1.35rem;background:#fff;border-radius:50%}
        input:checked{background:#087d75;border-color:#70fff0}input:checked::after{left:1.7rem;background:#cafff9}
        input:disabled{opacity:.55;cursor:default}strong{font-size:.875rem;letter-spacing:.1em;color:#70fff0}`],
})
export class ActiveSwitch extends ActiveRenderer {}
@Component({
    selector: 'showcase-active-segmented',
    template: `<fieldset role="radiogroup" [disabled]="blocked()" [attr.aria-describedby]="context().describedBy?.join(' ') || null"
        [attr.aria-invalid]="context().invalid || null"><legend>{{ context().label }}</legend>
        <div class="segments">
            <label [class.selected]="context().value === true"><input type="radio" [name]="context().id"
                [id]="context().id + (context().value === true ? '' : '-other')"
                [checked]="context().value === true" [disabled]="blocked()" (focus)="selectedFocus($event)" (change)="change($event, true)" /> {{ text('yes') }}</label>
            <label [class.selected]="context().value === false"><input type="radio" [name]="context().id"
                [id]="context().id + (context().value === false ? '' : '-other')"
                [checked]="context().value === false" [disabled]="blocked()" (focus)="selectedFocus($event)" (change)="change($event, false)" /> {{ text('no') }}</label>
        </div></fieldset>`,
    styles: [common, `fieldset{border:0;margin:0;padding:0!important;background:transparent!important}legend{padding:0 0 .4rem;font-weight:650}
        .segments{display:inline-flex;max-width:100%;padding:.3rem;border:1px solid #7d9887;border-radius:2rem;background:#e6eee6;gap:.2rem}
        label{position:relative;display:flex;align-items:center;justify-content:center;min-width:4rem;padding:.7rem 1.1rem;border-radius:2rem;color:#204d38}
        input{position:absolute;width:1px;height:1px;opacity:0}label.selected{background:#245c4a;color:white;font-weight:700}
        label:has(input:focus-visible){outline:3px solid #a44a1f;outline-offset:2px}fieldset:disabled{opacity:.55}`],
})
export class ActiveSegmented extends ActiveRenderer {
    private entered = false;
    selectedFocus(event: FocusEvent): void {
        if (this.entered) return;
        this.entered = true;
        const control = event.target as HTMLInputElement;
        // AUR focuses the first input in a renderer. Enter this radio group at
        // its selected choice on initial entry; later arrow navigation stays native.
        queueMicrotask(() => {
            if (!control.isConnected || control.ownerDocument.activeElement !== control || control.checked) return;
            control.closest('fieldset')?.querySelector<HTMLInputElement>('input:checked')?.focus({ preventScroll: true });
        });
    }
}
