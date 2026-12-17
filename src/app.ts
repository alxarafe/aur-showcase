import { Component, DestroyRef, ElementRef, Injector, afterNextRender, computed, effect, inject, signal, viewChild } from '@angular/core';
import {
    ThemeShellOutlet, ThemePanelOutlet, ThemeService, FormComposition, SemanticField, FeedbackSummary, AurI18n, AurFormatter, AurFormattedValue,
    bindDocumentEditor, applyDocumentFieldIntent,
    applyDocumentCollectionIntent, updateFormInteraction, formPathKey,
    type FormFieldContexts, type FormFieldEdit, type DetailGridEdit,
    type DetailGridChange, type ValuePath, type MenuSelection,
    type ChoiceOption, type FieldRendererContext, type FormFieldDefinition, type FormFieldChange,
} from '@alxarafe/aur';
import { DemoAccess } from './access';
import { SHOWCASE_THEMES } from './themes/presentations';
import { THEME_CHOICES, THEME_POLICIES, themeContext, effectiveThemePolicy, activateAllowedTheme } from './themes/selection-policy';
import { showcaseMenus, showcaseMenuPlacements, menuDestination } from './navigation/menus';
import { OrderWorkspace } from './orders/workspace';
import { BusinessStore } from './business/store';
import { RecordEditor } from './business/record-editor';
import { CatalogWorkspace } from './business/catalog-workspace';
import { CATALOG_IDS, type CatalogId } from './business/catalogs';
import { ShowcaseText } from './i18n/catalogs';
import { regionalSamples } from './i18n/regional';
import inventory from '../package-inventory.json';
import { definition, fields, fieldPresentation, collectionPresentation } from './clientes/fields';
import { layout } from './clientes/layout';
import { initialDocument, address, newCustomerDocument } from './clientes/values';
import { validationPlan } from './clientes/validation';
import { contactFeedback } from './clientes/contact-validation';
import { focusSubmissionErrors } from './save-feedback';
import { simulatedSave, type AdapterMode } from './clientes/adapter';
interface SettingField {
    readonly field: FormFieldDefinition;
    readonly context: FieldRendererContext;
}

function setting(id: string, label: string, value: string | boolean, options?: readonly ChoiceOption[]): SettingField {
    return {
        field: { id, path: [{ kind: 'property', name: id }], artifact: typeof value === 'boolean' ? 'field.BOOLEAN' : 'field.ENUM' },
        context: {
            id: 'showcase-setting-' + id, label, value,
            ...(options ? { selector: { options, previous: false, next: false }, clearAction: 'none' as const } : {}),
        },
    };
}

@Component({
    selector: 'showcase-business', providers: [BusinessStore], imports: [OrderWorkspace, CatalogWorkspace, ThemeShellOutlet, ThemePanelOutlet, FormComposition, SemanticField, FeedbackSummary, AurFormattedValue],
    templateUrl: './app.html',
})
export class App {
    readonly access = inject(DemoAccess);
    readonly administrator = computed(() => this.access.role() === 'admin');
    readonly i18n = inject(AurI18n);
    private readonly initialOptions = new URLSearchParams(location.search);
    readonly debug = signal(this.initialOptions.get('debug') === 'true' || this.initialOptions.get('presence') === 'technical');
    readonly t = inject(ShowcaseText).t;
    readonly formatter = inject(AurFormatter);
    readonly languages = [{ id: 'en', label: 'English' }, { id: 'es', label: 'Español' }, { id: 'fr', label: 'Français' }];
    readonly locales = ['es-ES', 'en-GB', 'en-US', 'fr-FR', 'de-DE', 'hi-IN', 'ar-EG'];
    readonly samples = regionalSamples;
    readonly provenance = inventory.aurSource;
    readonly regionalCredit = computed(() => {
        const node = this.state().current.properties['credit'];
        return node?.kind === 'field' && node.input.kind === 'value' && typeof node.input.value === 'string'
            ? this.formatter.format(node.input.value, { kind: 'currency', currency: 'EUR', currencyDisplay: 'code' }) : '';
    });
    changeLanguage(language: string): void {
        this.i18n.setLanguage(language);
    }
    readonly translatedDefinition = computed(() => ({ ...definition, label: this.t('form'), actions:[
        {id:'save',icon:'save' as const,label:this.t(this.saving()?'saving':'save'),enabled:this.administrator()&&!this.saving()&&!this.confirming()},
        {id:'discard',icon:'undo' as const,label:this.t('discard'),enabled:this.administrator()&&!this.saving()&&!this.confirming()&&(this.state().dirty||this.record().isNew())},
        {id:'back',icon:'back' as const,label:this.t('backToCustomers'),enabled:true},
    ] }));
    editorAction(id:string):void {
        if(this.owner.destroyed || this.screen() !== 'clientes') return;
        if(id==='save')void this.save();
        else if(id==='discard'&&(this.state().dirty||this.record().isNew()))void this.discard();
        else if(id==='back')this.navigate('customers');
    }
    readonly translatedLayout = computed(() => ({ ...layout, tabs: layout.tabs.map(tab => ({ ...tab,
        label: this.t(tab.id === 'addresses' ? 'addressesTab' : tab.id),
        sections: tab.sections.map(section => ({ ...section, label: this.t(tab.id === 'addresses' ? 'addressesTab' : tab.id),
            groups: section.groups.map(group => ({ ...group, label: this.t('group') })) })) })) }));
    readonly collectionContexts = computed(() => Object.fromEntries(Object.entries(this.binding().collectionContexts).map(([id, context]) => [id, {
        ...context, label: this.t('addresses'), columns: context.columns.map(column => ({ ...column, label: this.t(column.id) })),
    }])));
    readonly theme = inject(ThemeService);
    readonly registeredThemes = SHOWCASE_THEMES.map(theme => theme.id);
    readonly context = this.access.context;
    readonly preference = this.access.preference;
    readonly policy = computed(() => effectiveThemePolicy(THEME_POLICIES[this.context()], this.registeredThemes, this.preference()));
    readonly themes = computed(() => THEME_CHOICES.filter(theme => this.policy().available.includes(theme.id)));
    readonly settingsOpen = signal(false);
    readonly settingsFields = computed(() => [
        setting('language', this.t('language'), this.i18n.language(),
            this.languages.map(item => ({ value: item.id, label: item.label }))),
        setting('locale', this.t('locale'), this.i18n.locale(),
            this.locales.map(value => ({ value, label: value }))),
        setting('context', this.t('themeContext'), this.context(), [
            { value: 'development', label: this.t('development') },
            { value: 'white-label', label: this.t('whiteLabel') },
            { value: 'restricted', label: this.t('restricted') },
        ]),
        ...(this.policy().selector ? [
            setting('theme', this.t('theme'), this.theme.current().id,
                this.themes().map(item => ({ value: item.id, label: item.label }))),
        ] : []),
        setting('debug', this.t('debugMode'), this.debug()),
    ]);
    changeSetting({ id, value }: FormFieldChange): void {
        if (id === 'debug' && typeof value === 'boolean') {
            this.setDebug(value);
        } else if (typeof value === 'string') {
            if (id === 'language' && this.languages.some(item => item.id === value)) this.changeLanguage(value);
            else if (id === 'locale' && this.locales.includes(value)) this.i18n.setLocale(value);
            else if (id === 'context' && ['development', 'white-label', 'restricted'].includes(value)) this.changeContext(value);
            else if (id === 'theme' && this.policy().selector) this.changeTheme(value);
        }
    }
    // Explicit consumer demo policy; independent of the selected theme.
    readonly menuPlacements = computed(() => showcaseMenuPlacements(this.debug(), this.initialOptions.get('accountPlacement') === 'overflow'));
    readonly menus = computed(() => showcaseMenus(this.t, this.screen() === 'catalog' ? this.catalog() : this.screen(), this.debug()));
    setDebug(enabled: boolean): void {
        this.debug.set(enabled);
        if (!enabled && ['diagnostico', 'regional'].includes(this.screen())) this.navigate('inicio');
    }
    readonly simulated = computed(() => ({ 'profile-demo': 'profileDemo' }[this.screen()]));
    changeContext(value: string): void {
        const context = themeContext(value);
        this.context.set(context);
        this.settingsOpen.set(true);
        this.activateTheme(this.policy().selected);
    }
    selectMenu(selection: MenuSelection): void {
        const destination = menuDestination(this.menus(), selection);
        if (destination) this.navigate(destination);
    }
    navigate(destination: string): void {
        if (destination === 'sign-out-demo') { this.access.role.set(undefined); return; }
        if (destination === 'orders') { this.ordersRequest.update(n=>n+1); this.screen.set('orders'); }
        else if (CATALOG_IDS.includes(destination as CatalogId)) { this.catalog.set(destination as CatalogId); this.screen.set('catalog'); }
        else if (destination === 'clientes') this.openCustomer('CLI-001');
        else if (['inicio','diagnostico','regional','profile-demo'].includes(destination)) this.screen.set(destination);
        else return;
        this.log('navigation', destination);
    }
    private activateTheme(id: string): boolean {
        return activateAllowedTheme(this.policy(), this.registeredThemes, id, value => this.theme.activate(value));
    }
    private readonly fixture = new RecordEditor('CLI-001', initialDocument);
    private readonly editors = new Map<string, RecordEditor>([[this.fixture.id, this.fixture]]);
    private readonly newDraft = signal<RecordEditor | undefined>(undefined);
    readonly record = signal(this.fixture);
    get session() { return this.record().session; }
    get view() { return this.record().view; }
    get message() { return this.record().message; }
    get confirming() { return this.record().confirming; }
    openCustomer(id: string): void {
        const record = this.editors.get(id);
        if (!record || (record.isNew() && !this.administrator())) return;
        this.record.set(record);
        this.screen.set('clientes');
    }
    createCustomer(): void {
        if (!this.administrator() || this.owner.destroyed || this.screen() !== 'catalog' || this.catalog() !== 'customers') return;
        let draft = this.newDraft();
        if (!draft) {
            const id = this.business.allocateCustomerId();
            draft = new RecordEditor(id, newCustomerDocument(id), true);
            this.editors.set(id, draft);
            this.newDraft.set(draft);
        }
        this.openCustomer(draft.id);
    }
    readonly screen = signal('inicio');
    readonly ordersRequest=signal(0);
    readonly business = inject(BusinessStore);
    readonly catalogIds = CATALOG_IDS;
    readonly catalog = signal<CatalogId>('customers');
    readonly screenTitle = computed(() => {
        switch (this.screen()) {
            case 'catalog': return this.t(this.catalog());
            case 'clientes': return this.t(this.record().isNew() ? 'newCustomer' : 'editing');
            case 'orders': return this.t('orders');
            case 'diagnostico': return this.t('diagnostics');
            case 'regional': return this.t('regional');
            case 'profile-demo': return this.t('profileDemo');
            default: return this.t('home');
        }
    });
    readonly indicators = computed(() => CATALOG_IDS.map(id => ({ id, total:String(this.business.data()[id].length), active:String(this.business.data()[id].filter(row=>row.active).length) })));
    readonly integerFormat = { kind:'integer' } as const;
    readonly adapterMode = signal<AdapterMode>('accept');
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
        this.activateTheme(this.policy().selected);
        effect(() => {
            const document = this.root.nativeElement.ownerDocument;
            document.documentElement.lang = this.i18n.language();
            document.title = `AUR · ${this.screenTitle()}`;
        });
        this.owner.onDestroy(() => { for (const editor of this.editors.values()) editor.dispose(); });
    }
    readonly state = computed(() => { this.record().tick(); return this.session.state; });
    readonly saving = computed(() => { this.record().tick(); return this.session.locked; });
    bindingReads = 0;
    readonly binding = computed(() => {
        this.bindingReads++;
        this.record().tick();
        const snapshot = bindDocumentEditor(this.session, { definition, plan: validationPlan, compactPresence: !this.debug(),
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
                feedbackMessages: Object.freeze([...(context.feedbackMessages ?? []), ...messages]) }) : context];
        })));
        return Object.freeze({ ...snapshot, contexts, feedback });
    });
    readonly contactFeedback = computed(() => contactFeedback(this.state().current));
    readonly validationState = computed(() => {
        const state = this.binding().validation.state;
        return state === 'definition-error' ? state : this.contactFeedback().length ? 'invalid' : state;
    });
    readonly contexts = computed<FormFieldContexts>(() => Object.fromEntries(Object.entries(this.binding().contexts).map(([id, context]) => [id, {
        ...context, label: this.t(id),
        help: this.debug() || !['code', 'active', 'joined'].includes(id) ? this.t(id + 'Help') : undefined,
    }])));
    log(kind: string, detail: string): void {
        this.events.update((items) => [{ time: new Date().toLocaleTimeString('es-ES'), kind, detail }, ...items].slice(0, 30));
    }
    changeTheme(id: string): void {
        if (this.activateTheme(id)) {
            this.settingsOpen.set(true);
            if (this.policy().preference) this.preference.set(id);
            this.log('theme', id);
        } else this.log('theme-rejected', id);
    }
    edit(intent: FormFieldEdit): void {
        if (this.screen() !== 'clientes' || !this.administrator() || this.owner.destroyed || this.session.locked) return;
        applyDocumentFieldIntent(this.session, intent); this.log('field-edit', intent.id);
    }
    cell(intent: DetailGridEdit): void {
        if (this.screen() !== 'clientes' || !this.administrator() || this.owner.destroyed || this.session.locked) return;
        applyDocumentCollectionIntent(this.session, intent); this.log('collection-edit', intent.field);
    }
    structural(intent: DetailGridChange): void {
        // The lossless collectionEdit channel owns cell edits, never process them twice.
        if (this.screen() !== 'clientes' || !this.administrator() || this.owner.destroyed || this.session.locked || intent.kind === 'cell') return;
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
        if (!path.length) return this.t('customer');
        const descriptor = fields.find((field) => formPathKey([{ kind: 'property', name: field.id }]) === formPathKey(path));
        if (descriptor) return this.t(descriptor.id);
        const last = path.at(-1);
        return last?.kind === 'property' ? ((['street', 'city', 'postal'].includes(last.name) ? this.t(last.name) : undefined) ?? last.name) : this.t('customer');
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
        if (this.screen() !== 'clientes' || !this.administrator() || this.owner.destroyed || this.session.locked || this.confirming()) return;
        this.view.update((state) => updateFormInteraction(state, { kind: 'submit' }));
        const record = this.record();
        const attempt = ++this.focusAttempt;
        this.log('submit-attempt', String(this.state().revision));
        // bindDocumentEditor runs AUR validation; contact syntax is a consumer preflight.
        const invalid = ['invalid', 'definition-error'].includes(this.validationState());
        const result = invalid ? { kind: 'blocked' as const } : this.session.submit(validationPlan);
        this.log('save', result.kind);
        if (result.kind === 'blocked') {
            this.message.set('blocked');
            const revision = this.state().revision;
            const document = this.root.nativeElement.ownerDocument;
            const origin = document.activeElement;
            const stillCurrent = () => !this.owner.destroyed && this.record() === record && this.screen() === 'clientes' && attempt === this.focusAttempt &&
                this.state().revision === revision && !this.session.locked &&
                (document.activeElement === origin || document.activeElement === document.body);
            afterNextRender(() => {
                const summary = this.summary();
                if (summary) void focusSubmissionErrors(summary, stillCurrent);
            }, { injector: this.injector });
            return;
        }
        this.message.set('pending');
        const outcome = await simulatedSave(result.submission, this.adapterMode());
        if (this.owner.destroyed || !this.administrator()) return;
        const applied = record.session.resolve(result.submission, outcome);
        if (!applied) return;
        if (outcome.kind === 'accepted') {
            if (!this.business.acceptCustomer(outcome.document, record.id, record.isNew())) return;
            if (record.isNew()) { record.isNew.set(false); this.newDraft.set(undefined); }
        }
        this.log('save-result', outcome.kind);
        record.message.set(outcome.kind === 'accepted' ? 'accepted' : 'rejected');
    }
    async discard(): Promise<void> {
        if (this.screen() !== 'clientes' || !this.administrator() || this.owner.destroyed || this.confirming() || this.session.locked) return;
        const record = this.record();
        record.confirming.set(true);
        try {
            if (record.isNew()) {
                if (!window.confirm(this.t('confirmNewRecord'))) { record.message.set('cancelled'); return; }
                record.dispose();
                this.editors.delete(record.id);
                this.newDraft.set(undefined);
                this.record.set(this.fixture);
                this.navigate('customers');
                return;
            }
            const result = await record.session.requestDiscard(this.t('example'), async () =>
                window.confirm(this.t('confirm')));
            if (result === 'allowed') record.view.set(updateFormInteraction(record.view(), { kind: 'reset' }));
            record.message.set(result === 'allowed' ? 'discarded' : 'cancelled');
            this.log('discard', result);
        } finally { record.confirming.set(false); }
    }
}
