import type { FieldRendererContext } from '@alxarafe/ui-runtime';

export const activeBlocked = (context: FieldRendererContext): boolean =>
    !!context.disabled || !!context.readOnly || !!context.selector?.busy;

/** A scalar intention only. Session transitions remain in AUR's DocumentControl. */
export function activeIntention(context: FieldRendererContext, checked: boolean, proposed?: boolean): boolean | undefined {
    if (activeBlocked(context) || typeof context.value !== 'boolean') return undefined;
    if (proposed !== undefined && !checked) return undefined;
    return proposed ?? checked;
}
