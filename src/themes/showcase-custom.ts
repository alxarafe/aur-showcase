import { Component, input } from '@angular/core';
import {
    ThemeArtifact,
    type FormPresentationContext,
    type ThemeDefinition,
} from '@alxarafe/aur';
import { ShowcaseFormTabs, ShowcaseFormGroup, ShowcaseFormText } from './form-presentations';
import { ShowcaseMenu, ShowcaseMenuOverflow } from './menu-presentations';
import { ShowcasePresence, ShowcaseFeedbackMessages, ShowcaseFeedbackSummary } from './presence-feedback-presentations';
import { SHOWCASE_EDITORS } from './editor-presentation';
import { ShowcaseFormBody, ShowcaseFormSection, ShowcaseFormActions, ShowcaseListFrame, ShowcaseDetailFrame } from './form-frames';
import { ShowcaseListQuery, ShowcaseListPagination, ShowcaseListBody } from './list-presentations';
import { ShowcaseDetailActions, ShowcaseDetailBody } from './detail-presentations';

@Component({
    selector: 'aur-showcase-custom-panel',
    template: `<div class="aur-showcase-panel"><ng-content /></div>`,
})
export class ShowcaseCustomPanel {}

@Component({
    selector: 'aur-showcase-custom-form',
    template: `<div class="aur-showcase-form-frame" [attr.data-form-id]="context().id">
        <p class="aur-showcase-form-kicker" aria-hidden="true">Showcase Custom · {{ context().label }}</p>
        <ng-content />
    </div>`,
})
export class ShowcaseCustomFormPresentation {
    readonly context = input.required<FormPresentationContext>();
}

export const SHOWCASE_CUSTOM_THEME: ThemeDefinition = Object.freeze({
    id: 'showcase-custom',
    cssClass: 'theme-showcase-custom',
    overrides: Object.freeze({
        [ThemeArtifact.Panel]: ShowcaseCustomPanel,
    }),
    editors: SHOWCASE_EDITORS,
    components: Object.freeze({
        form: ShowcaseCustomFormPresentation,
        formBody: ShowcaseFormBody,
        formSection: ShowcaseFormSection,
        formActions: ShowcaseFormActions,
        listGrid: ShowcaseListFrame,
        listQuery: ShowcaseListQuery,
        listPagination: ShowcaseListPagination,
        listGridBody: ShowcaseListBody,
        detailGrid: ShowcaseDetailFrame,
        detailRowActions: ShowcaseDetailActions,
        detailCollectionActions: ShowcaseDetailActions,
        detailGridBody: ShowcaseDetailBody,
        formTabs: ShowcaseFormTabs,
        formGroup: ShowcaseFormGroup,
        formText: ShowcaseFormText,
        menu: ShowcaseMenu,
        menuOverflow: ShowcaseMenuOverflow,
        presence: ShowcasePresence,
        feedbackMessages: ShowcaseFeedbackMessages,
        feedbackSummary: ShowcaseFeedbackSummary,
    }),
});
