import type { DocumentSubmission, DocumentSaveOutcome } from '@alxarafe/ui-runtime';
import { path } from './fields';
export type AdapterMode = 'accept' | 'reject';
// Deliberately no HTTP, storage or persistence. A reload always restores example values.
export async function simulatedSave(submission: DocumentSubmission, mode: AdapterMode): Promise<DocumentSaveOutcome> {
    await new Promise((resolve) => setTimeout(resolve, 600));
    return mode === 'accept'
        ? { kind: 'accepted', document: structuredClone(submission.document), checksConfirmed: true }
        : { kind: 'rejected', reason: 'validation', issues: [{ path: path('name'), code: 'simulation',
            messageDescriptor: { id: 'showcase.adapterError' },
            message: 'Rechazo simulado: revise el nombre y vuelva a intentarlo.' }, { path: [], code: 'external-literal', message: 'EXTERNAL DEMO / literal message' }] };
}
