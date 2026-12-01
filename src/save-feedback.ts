import type { FeedbackSummary } from '@alxarafe/ui-runtime';

/** Called after rendering an explicit failed submission, never on an ordinary edit. */
export async function focusSubmissionErrors(
    summary: Pick<FeedbackSummary, 'focusFirstInvalid' | 'focus'>,
    stillCurrent: () => boolean,
): Promise<void> {
    if (!stillCurrent()) return;
    const focused = await summary.focusFirstInvalid();
    // Preserve an accessible summary destination if no field can receive focus.
    // Do not steal focus after another user action or document revision.
    if (!focused && stillCurrent()) summary.focus();
}
