import { Injectable, signal } from '@angular/core';
import type { DocumentObject } from '@alxarafe/aur';
import { ORDER_SEEDS, DELIVERY_SEEDS, INVOICE_SEEDS, committedOrder } from '../orders/model';
import { SEEDS, acceptedCustomer, type Catalogs } from './catalogs';

@Injectable({ providedIn:'root' })
export class BusinessStore {
    readonly orders = signal(structuredClone(ORDER_SEEDS));
    readonly deliveries = structuredClone(DELIVERY_SEEDS);
    readonly invoices = structuredClone(INVOICE_SEEDS);
    readonly data = signal<Catalogs>(structuredClone(SEEDS));
    // Full accepted customer documents are separate from their list projection and from drafts.
    readonly customerDocuments = signal<ReadonlyMap<string, DocumentObject>>(new Map());
    private customerSequence = SEEDS.customers.length;
    private orderSequence = ORDER_SEEDS.length;
    allocateCustomerId(): string { return 'CLI-' + String(++this.customerSequence).padStart(3, '0'); }
    allocateOrderId(): string { return 'PED-' + String(++this.orderSequence).padStart(3, '0'); }
    acceptOrder(document: DocumentObject, id = 'PED-001', create = false): boolean {
        const orders = this.orders();
        if (orders.some(order => order.id === id) === create) return false;
        const record = committedOrder(id, document);
        this.orders.set(create ? [...orders, record] : orders.map(order => order.id === id ? record : order));
        return true;
    }
    acceptCustomer(document: DocumentObject, id = 'CLI-001', create = false): boolean {
        const data = this.data(), next = acceptedCustomer(data, document, id, create);
        if (next === data) return false;
        this.data.set(next);
        this.customerDocuments.update(documents => new Map(documents).set(id, structuredClone(document)));
        return true;
    }
}
