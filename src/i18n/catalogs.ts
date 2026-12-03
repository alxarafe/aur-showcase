import { Injectable, inject } from '@angular/core';
import { AurI18n, type AurCatalog } from '@alxarafe/ui-runtime';
import en from './en.json';
import es from './es.json';
import fr from './fr.json';
import aurFr from './aur-fr.json';
import controls from './controls.json';
export const catalogs: readonly AurCatalog[] = [
    ...Object.entries({ en, es, fr }).map(([language, messages]) => ({
        id: `showcase.${language}`, namespace: 'showcase', language, messages,
    })),
    { id: 'showcase.aur.fr', namespace: 'aur', language: 'fr', messages: aurFr },
    ...Object.entries(controls).map(([language, messages]) => ({
        id: `showcase.controls.${language}`, namespace: 'showcase.controls', language, messages,
    })),
];
@Injectable({ providedIn: 'root' })
export class ShowcaseText {
    readonly i18n = inject(AurI18n);
    readonly t = (key: string): string => this.i18n.translate({ id: `showcase.${key}` });
}
