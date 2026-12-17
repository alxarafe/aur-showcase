import { signal, type WritableSignal } from '@angular/core';
import { DocumentSession, createDocumentState, type DocumentObject, type FormViewState } from '@alxarafe/aur';

/** Application-owned state for one record. AUR owns its document and editing identity. */
export class RecordEditor {
    readonly session: DocumentSession;
    readonly tick = signal(0);
    readonly view = signal<FormViewState>({});
    readonly message = signal('initial');
    readonly confirming = signal(false);
    readonly isNew: WritableSignal<boolean>;
    private readonly unsubscribe: () => void;
    constructor(readonly id: string, document: DocumentObject, isNew = false) {
        this.isNew = signal(isNew);
        this.session = new DocumentSession(createDocumentState(document));
        this.unsubscribe = this.session.subscribe(() => this.tick.update(n => n + 1));
    }
    dispose(): void { this.unsubscribe(); }
}
