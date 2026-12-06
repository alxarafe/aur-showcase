import { Injectable, signal } from '@angular/core';
import type { DocumentObject } from '@alxarafe/aur';
import { ORDER_SEEDS, DELIVERY_SEEDS, INVOICE_SEEDS, committedOrder } from '../orders/model';
import { SEEDS, acceptedCustomer, type Catalogs } from './catalogs';
@Injectable({ providedIn:'root' })
export class BusinessStore {
    readonly orders = signal(structuredClone(ORDER_SEEDS));
    readonly deliveries = structuredClone(DELIVERY_SEEDS);
    readonly invoices = structuredClone(INVOICE_SEEDS);
    acceptOrder(document: DocumentObject): void { this.orders.update(orders=>orders.map(order=>order.id==='PED-001'?committedOrder(order.id,document):order)); }
    readonly data = signal<Catalogs>(structuredClone(SEEDS));
    acceptCustomer(document: DocumentObject): void { this.data.update(data => acceptedCustomer(data,document)); }
}
