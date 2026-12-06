import { Injectable, signal } from '@angular/core';
import type { DocumentObject } from '@alxarafe/aur';
import { SEEDS, acceptedCustomer, type Catalogs } from './catalogs';
@Injectable({ providedIn:'root' })
export class BusinessStore {
    readonly data = signal<Catalogs>(structuredClone(SEEDS));
    acceptCustomer(document: DocumentObject): void { this.data.update(data => acceptedCustomer(data,document)); }
}
