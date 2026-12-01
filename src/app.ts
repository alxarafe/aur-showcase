import { Component, DestroyRef, ElementRef, Injector, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import {
    ThemeShellOutlet, ThemePanelOutlet, ThemeService, FormComposition, FeedbackSummary,
    DocumentSession, createDocumentState, bindDocumentEditor, applyDocumentFieldIntent,
    applyDocumentCollectionIntent, updateFormInteraction, formPathKey,
    type FormFieldContexts, type FormViewState, type FormFieldEdit, type DetailGridEdit,
    type DetailGridChange, type ValuePath, type ThemeNavigationItem,
} from '@alxarafe/ui-runtime';
import inventory from '../package-inventory.json';
import { definition, fields, fieldPresentation, collectionPresentation } from './clientes/fields';
import { layout } from './clientes/layout';
import { initialDocument, address } from './clientes/values';
import { validationPlan } from './clientes/validation';
import { contactFeedback } from './clientes/contact-validation';
import { focusSubmissionErrors } from './save-feedback';
import { simulatedSave, type AdapterMode } from './clientes/adapter';
@Component({
    selector: 'aur-showcase', imports: [ThemeShellOutlet, ThemePanelOutlet, FormComposition, FeedbackSummary],
    templateUrl: './app.html',
})
export class App {
    readonly theme = inject(ThemeService);
    readonly themes = [
        { id: 'default', label: 'Default' }, { id: 'alternative', label: 'Alternative' },
        { id: 'cyberpunk', label: 'Cyberpunk' }, { id: 'vintage', label: 'Vintage' },
        { id: 'high-contrast', label: 'High Contrast' }, { id: 'showcase-custom', label: 'Showcase Custom' },
    ];
    readonly session = new DocumentSession(createDocumentState(initialDocument));
    private readonly tick = signal(0);
    readonly view = signal<FormViewState>({});
    readonly screen = signal('clientes');
    readonly adapterMode = signal<AdapterMode>('accept');
    readonly message = signal('Los cambios de esta ficha solo existen en esta sesión de ejemplo.');
    readonly confirming = signal(false);
    readonly events = signal<readonly { time: string; kind: string; detail: string }[]>([]);
    readonly inventory = inventory.packages;
    readonly definition = definition;
    readonly layout = layout;
    readonly encode = (value: unknown) => JSON.stringify(value, null, 2);
    private readonly form = viewChild(FormComposition);
    private readonly summary = viewChild(FeedbackSummary);
    private readonly injector = inject(Injector);
    private readonly owner = inject(DestroyRef);
    private readonly root = inject<ElementRef<HTMLElement>>(ElementRef);
    private focusAttempt = 0;
    constructor() {
        const unsubscribe = this.session.subscribe(() => this.tick.update((value) => value + 1));
        inject(DestroyRef).onDestroy(unsubscribe);
    }
    readonly state = computed(() => { this.tick(); return this.session.state; });
    readonly saving = computed(() => { this.tick(); return this.session.locked; });
    readonly binding = computed(() => {
        this.tick();
        const snapshot = bindDocumentEditor(this.session, { definition, plan: validationPlan,
            fields: fieldPresentation, collections: collectionPresentation });
        const extra = this.contactFeedback();
        const paths = layout.tabs.flatMap((tab) => tab.sections.flatMap((section) =>
            section.groups.flatMap((group) => [...group.fields, ...(group.collections ?? [])])));
        const rank = (path: ValuePath) => path.length ? paths.findIndex((base) =>
            base.length <= path.length && formPathKey(base) === formPathKey(path.slice(0, base.length))) : -1;
        const feedback = Object.freeze([...snapshot.feedback, ...extra].sort((a, b) => rank(a.path) - rank(b.path)));
        const contexts = Object.freeze(Object.fromEntries(Object.entries(snapshot.contexts).map(([id, context]) => {
            const messages = extra.filter((item) => item.path[0]?.kind === 'property' && item.path[0].name === id);
            return [id, messages.length ? Object.freeze({ ...context, invalid: true,
                feedback: Object.freeze([...(context.feedback ?? []), ...messages.map((item) => `local: ${item.message}`)]) }) : context];
        })));
        return Object.freeze({ ...snapshot, contexts, feedback });
    });
    readonly contactFeedback = computed(() => contactFeedback(this.state().current));
    readonly validationState = computed(() => {
        const state = this.binding().validation.state;
        return state === 'definition-error' ? state : this.contactFeedback().length ? 'invalid' : state;
    });
    readonly contexts = computed<FormFieldContexts>(() => this.binding().contexts);
    readonly navigation = computed<readonly ThemeNavigationItem[]>(() => [
        { id: 'clientes', label: 'Clientes', current: this.screen() === 'clientes' },
        { id: 'diagnostico', label: 'Diagnóstico de revisión', current: this.screen() === 'diagnostico' },
    ]);
    log(kind: string, detail: string): void {
        this.events.update((items) => [{ time: new Date().toLocaleTimeString('es-ES'), kind, detail }, ...items].slice(0, 30));
    }
    navigate(id: string): void {
        if (!['clientes', 'diagnostico'].includes(id)) return;
        this.screen.set(id); this.log('navigation', id);
    }
    changeTheme(id: string): void {
        if (this.theme.activate(id)) this.log('theme', id);
    }
    edit(intent: FormFieldEdit): void {
        if (this.session.locked) return;
        applyDocumentFieldIntent(this.session, intent); this.log('field-edit', intent.id);
    }
    cell(intent: DetailGridEdit): void {
        if (this.session.locked) return;
        applyDocumentCollectionIntent(this.session, intent); this.log('collection-edit', intent.field);
    }
    structural(intent: DetailGridChange): void {
        // The lossless collectionEdit channel owns cell edits, never process them twice.
        if (this.session.locked || intent.kind === 'cell') return;
        if (intent.kind === 'remove-row') this.view.update((state) => updateFormInteraction(state,
            { kind: 'forget', path: [...intent.collectionPath, { kind: 'row', key: intent.key }] }));
        applyDocumentCollectionIntent(this.session, intent,
            intent.kind === 'add-row' ? address('direccion-' + crypto.randomUUID()) : undefined);
        this.log(intent.kind, intent.collectionId);
    }
    touch(path: ValuePath): void {
        this.view.update((state) => updateFormInteraction(state, { kind: 'touch', path }));
    }
    readonly labelPath = (path: ValuePath): string => {
        if (!path.length) return 'Cliente';
        const descriptor = fields.find((field) => formPathKey([{ kind: 'property', name: field.id }]) === formPathKey(path));
        if (descriptor) return descriptor.label;
        const last = path.at(-1);
        return last?.kind === 'property' ? (({ street: 'Dirección', city: 'Localidad', postal: 'Código postal' } as Record<string, string>)[last.name] ?? last.name) : 'Cliente';
    };
    readonly reveal = (path: ValuePath): Promise<boolean> => {
        this.screen.set('clientes');
        this.log('reveal', this.labelPath(path));
        return new Promise((resolve) => {
            const form = this.form();
            if (form) form.revealPath(path, resolve); else resolve(false);
        });
    };
    async save(): Promise<void> {
        if (this.session.locked || this.confirming()) return;
        this.view.update((state) => updateFormInteraction(state, { kind: 'submit' }));
        const attempt = ++this.focusAttempt;
        this.log('submit-attempt', String(this.state().revision));
        // bindDocumentEditor runs AUR validation; contact syntax is a consumer preflight.
        const invalid = ['invalid', 'definition-error'].includes(this.validationState());
        const result = invalid ? { kind: 'blocked' as const } : this.session.submit(validationPlan);
        this.log('save', result.kind);
        if (result.kind === 'blocked') {
            this.message.set('No se puede simular el guardado: revise los errores visibles.');
            const revision = this.state().revision;
            const document = this.root.nativeElement.ownerDocument;
            const origin = document.activeElement;
            const stillCurrent = () => !this.owner.destroyed && attempt === this.focusAttempt &&
                this.state().revision === revision && !this.session.locked &&
                (document.activeElement === origin || document.activeElement === document.body);
            afterNextRender(() => {
                const summary = this.summary();
                if (summary) void focusSubmissionErrors(summary, stillCurrent);
            }, { injector: this.injector });
            return;
        }
        this.message.set('Guardado simulado en curso. No se envían datos a un servidor.');
        const outcome = await simulatedSave(result.submission, this.adapterMode());
        const applied = this.session.resolve(result.submission, outcome);
        this.log('save-result', applied ? outcome.kind : 'stale');
        this.message.set(outcome.kind === 'accepted'
            ? 'Simulación aceptada. Estado limpio en memoria; no hay persistencia real.'
            : 'Guardado rechazado por el adaptador simulado. Los cambios se conservan.');
    }
    async discard(): Promise<void> {
        if (this.confirming() || this.session.locked) return;
        this.confirming.set(true);
        try {
            const result = await this.session.requestDiscard('Cliente de ejemplo', async () =>
                window.confirm('¿Descartar los cambios pendientes del cliente? Esta operación solo afecta a la sesión de ejemplo.'));
            if (result === 'allowed') this.view.set(updateFormInteraction(this.view(), { kind: 'reset' }));
            this.message.set(result === 'allowed' ? 'Cambios descartados; se restauró la última base de esta sesión.' : 'Descarte cancelado; los cambios se conservan.');
            this.log('discard', result);
        } finally { this.confirming.set(false); }
    }
}
