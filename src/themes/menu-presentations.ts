/** SPDX-License-Identifier: Apache-2.0 */
import { Component, ElementRef, inject, input, viewChild } from '@angular/core';
import type {
    MenuFocusTarget, MenuPresentation, MenuPresentationContext, MenuPresentationItem,
    MenuOverflowFocusTarget, MenuOverflowPresentation, MenuOverflowPresentationContext,
} from '@alxarafe/aur';

// Only consumer-owned controls are styled. AUR supplies the effective menu state.
const controls = `
    :host { display: block; min-width: 0; max-width: 100%; }
    .showcase-menu-control {
        box-sizing: border-box; max-width: 100%; min-height: var(--aur-control-min-height, 2.75rem);
        padding: var(--aur-control-padding, .5rem .75rem); font: inherit;
        color: var(--aur-control-text, var(--showcase-menu-ink, inherit));
        background: var(--showcase-menu-surface, transparent);
        border: var(--aur-border-width, 1px) solid var(--showcase-menu-border, currentColor);
        border-radius: var(--aur-radius, .5rem); overflow-wrap: anywhere; white-space: normal;
        cursor: pointer;
    }
    a.showcase-menu-control { display: inline-block; }
    .showcase-menu-control[aria-current='page'] {
        color: var(--showcase-menu-current-ink, white);
        background: var(--showcase-menu-current, #245c4a); font-weight: 700;
    }
    .showcase-menu-control:disabled { cursor: default; opacity: var(--aur-disabled-opacity, .6); }
    .showcase-menu-control:focus-visible {
        outline: var(--aur-focus-width, 3px) solid var(--aur-focus-color, currentColor);
        outline-offset: var(--aur-focus-offset, 2px);
    }
    @media (forced-colors: active) {
        .showcase-menu-control:focus-visible { outline-color: Highlight; }
        .showcase-menu-control[aria-current='page'] { border: 2px solid Highlight; }
    }
`;

@Component({
    selector: 'showcase-menu-activation',
    template: `@if (item().activation; as activation) {
        @if (activation.kind === 'link' && !item().disabled) {
            <a class="showcase-menu-control" [href]="activation.href"
                [attr.target]="activation.target ?? null" [attr.download]="activation.download ?? null"
                [attr.aria-current]="item().current ? 'page' : null"
                [attr.data-showcase-focus]="item().id" data-showcase-role="activation"
                (click)="follow($event)">{{ item().label }}</a>
        } @else {
            <button type="button" class="showcase-menu-control" [disabled]="item().disabled"
                [attr.aria-current]="item().current ? 'page' : null"
                [attr.data-showcase-focus]="item().id" data-showcase-role="activation"
                (click)="context().request({ kind: 'select', itemId: item().id })">{{ item().label }}</button>
        }
    }`,
    styles: [controls],
})
class ShowcaseMenuActivation {
    readonly context = input.required<MenuPresentationContext>();
    readonly item = input.required<MenuPresentationItem>();

    follow(event: MouseEvent): void {
        // Forward the live anchor click; retain the browser's native link behavior on admission.
        if (!this.context().request({ kind: 'link', itemId: this.item().id, event })) event.preventDefault();
    }
}

@Component({
    selector: 'showcase-menu-items',
    imports: [ShowcaseMenuItems, ShowcaseMenuActivation],
    template: `<ul class="showcase-menu-items" [class.showcase-menu-root]="topLevel()">
        @for (item of items(); track item.id) {
            <li class="showcase-menu-item" [attr.data-showcase-menu-item]="item.id">
                @if (item.children.length) {
                    <details class="showcase-menu-disclosure" [open]="item.expanded"
                        [attr.data-showcase-disclosure]="item.id" (toggle)="syncOpen(item, $event)">
                        <summary class="showcase-menu-control" [attr.data-showcase-focus]="item.id"
                            data-showcase-role="disclosure" [attr.aria-disabled]="item.disabled ? 'true' : null"
                            [attr.aria-current]="item.current ? 'page' : null" (click)="expand(item, $event)">{{ item.label }}</summary>
                        @if (item.activation) {
                            <showcase-menu-activation [context]="context()" [item]="item" />
                        }
                        <showcase-menu-items [context]="context()" [items]="item.children" />
                    </details>
                } @else {
                    <showcase-menu-activation [context]="context()" [item]="item" />
                }
            </li>
        }
    </ul>`,
    styles: [controls, `
        .showcase-menu-items { display: grid; gap: .4rem; list-style: none; margin: .35rem 0; padding: 0; }
        .showcase-menu-item, .showcase-menu-disclosure { min-width: 0; max-width: 100%; }
        .showcase-menu-disclosure > showcase-menu-items { padding-inline-start: .7rem; }
        .showcase-menu-disclosure > showcase-menu-activation { margin-block-start: .35rem; }
    `],
})
class ShowcaseMenuItems {
    readonly context = input.required<MenuPresentationContext>();
    readonly items = input.required<readonly MenuPresentationItem[]>();
    readonly topLevel = input(false);

    expand(item: MenuPresentationItem, event: MouseEvent): void {
        event.preventDefault();
        // Disabled groups remain inspectable; the host guards descendant activations.
        this.context().request({ kind: 'expand', itemId: item.id, expanded: !item.expanded });
    }

    syncOpen(item: MenuPresentationItem, event: Event): void {
        const details = event.currentTarget as HTMLDetailsElement;
        if (details.open !== item.expanded) details.open = item.expanded;
    }
}

@Component({
    selector: 'showcase-menu',
    imports: [ShowcaseMenuItems],
    template: `<nav class="showcase-menu" [attr.aria-label]="context().label"
            [attr.data-showcase-menu]="context().id">
        <h2 class="showcase-menu-label showcase-owned-heading">{{ context().label }}</h2>
        <showcase-menu-items [context]="context()" [items]="context().items" [topLevel]="true" />
    </nav>`,
    styles: [':host { display: block; min-width: 0; max-width: 100%; } .showcase-menu { min-width: 0; overflow-wrap: anywhere; } .showcase-menu-label { font: inherit; font-weight: 700; margin: .35rem 0; }'],
})
export class ShowcaseMenu implements MenuPresentation {
    readonly context = input.required<MenuPresentationContext>();
    private readonly root = inject<ElementRef<HTMLElement>>(ElementRef);

    focus(target: MenuFocusTarget): boolean {
        const node = [...this.root.nativeElement.querySelectorAll<HTMLElement>('[data-showcase-focus]')]
            .find(element => element.dataset['showcaseFocus'] === target.itemId
                && element.dataset['showcaseRole'] === target.role && !element.matches(':disabled'));
        if (!node) return false;
        node.focus({ preventScroll: true });
        return node.ownerDocument.activeElement === node;
    }

    activeTarget(): MenuFocusTarget | undefined {
        const root = this.root.nativeElement;
        const node = root.ownerDocument.activeElement as HTMLElement | null;
        if (!node || !root.contains(node)) return undefined;
        const itemId = node.dataset['showcaseFocus'], role = node.dataset['showcaseRole'];
        return itemId !== undefined && (role === 'activation' || role === 'disclosure') ? { itemId, role } : undefined;
    }

    reconcile(): void {
        const states = new Map<string, boolean>();
        const visit = (items: readonly MenuPresentationItem[]): void => {
            for (const item of items) {
                if (item.children.length) states.set(item.id, item.expanded);
                visit(item.children);
            }
        };
        visit(this.context().items);
        for (const node of this.root.nativeElement.querySelectorAll<HTMLDetailsElement>('[data-showcase-disclosure]')) {
            const open = states.get(node.dataset['showcaseDisclosure']!);
            if (open !== undefined && node.open !== open) node.open = open;
        }
    }
}

@Component({
    selector: 'showcase-menu-overflow',
    template: `<div class="showcase-menu-overflow">
        <button type="button" #toggle class="showcase-menu-control" [attr.aria-expanded]="context().open"
            (click)="context().request(!context().open)">{{ context().label }}</button>
        <section class="showcase-overflow-region" [attr.aria-label]="context().label" [hidden]="!context().open">
            <button type="button" #close class="showcase-menu-control" (click)="context().request(false)">{{ context().closeLabel }}</button>
            <ng-content />
        </section>
    </div>`,
    styles: [controls, `
        .showcase-menu-overflow, .showcase-overflow-region { min-width: 0; max-width: 100%; }
        .showcase-overflow-region { margin-block: .4rem; padding: .6rem; border: 1px solid var(--showcase-menu-border, currentColor); border-radius: .5rem; }
        [hidden] { display: none !important; }
    `],
})
export class ShowcaseMenuOverflow implements MenuOverflowPresentation {
    readonly context = input.required<MenuOverflowPresentationContext>();
    private readonly toggle = viewChild<ElementRef<HTMLButtonElement>>('toggle');
    private readonly close = viewChild<ElementRef<HTMLButtonElement>>('close');

    focus(target: MenuOverflowFocusTarget): boolean {
        if (target === 'close' && !this.context().open) return false;
        const node = (target === 'toggle' ? this.toggle() : this.close())?.nativeElement;
        if (!node) return false;
        node.focus({ preventScroll: true });
        return node.ownerDocument.activeElement === node;
    }

    activeTarget(): MenuOverflowFocusTarget | undefined {
        for (const role of ['toggle', 'close'] as const) {
            const node = (role === 'toggle' ? this.toggle() : this.close())?.nativeElement;
            if (node && node.ownerDocument.activeElement === node) return role;
        }
        return undefined;
    }
}
