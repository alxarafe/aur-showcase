import { Injectable, signal } from '@angular/core';
import { themeContext } from './themes/selection-policy';
export type DemoRole = 'admin' | 'user';
export function identify(user: string, password: string | undefined): DemoRole | undefined {
    return (user === 'admin' || user === 'user') && password === user ? user : undefined;
}
@Injectable({ providedIn: 'root' })
export class DemoAccess {
    readonly role = signal<DemoRole | undefined>(undefined);
    readonly context = signal(themeContext(new URLSearchParams(location.search).get('themeContext')));
    readonly preference = signal<string | undefined>(new URLSearchParams(location.search).get('theme') ?? undefined);
}
