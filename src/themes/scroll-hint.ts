/** SPDX-License-Identifier: Apache-2.0 */
import { afterNextRender, DestroyRef, Directive, ElementRef, inject, signal } from '@angular/core';

// Presentation-only geometry. No scrolling policy, grid state or AUR internals.
@Directive({ selector: '[showcaseScrollHint]', exportAs: 'showcaseScrollHint' })
export class ShowcaseScrollHint {
    private readonly root = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly owner = inject(DestroyRef);
    private readonly overflow = signal(false);
    readonly overflowing = this.overflow.asReadonly();

    constructor() {
        afterNextRender(() => {
            if (this.owner.destroyed) return;
            const region = this.root.nativeElement;
            const table = region.querySelector('table');
            const measure = () => this.overflow.set(region.scrollWidth > region.clientWidth + 1);
            const observer = new ResizeObserver(measure);
            observer.observe(region);
            if (table) observer.observe(table);
            this.owner.onDestroy(() => observer.disconnect());
            measure();
        });
    }
}

export const scrollHintStyles = `
    .scroll-hint { display: block; box-sizing: border-box; text-align: end;
        padding-inline: .5rem; color: #245c4a; font: bold 1.15rem/1.35 system-ui, sans-serif; }
    .scroll-hint[hidden] { display: none; }
    @media (forced-colors: active) { .scroll-hint { color: CanvasText; } }
`;
