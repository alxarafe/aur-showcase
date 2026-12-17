import type { DocumentObject, DocumentRow, DocumentField, FieldValue } from '@alxarafe/aur';
import { lineAmount, sumAmounts } from './decimal';
export interface OrderLine { readonly key:string; readonly article_id:string; readonly quantity:string; readonly price:string; readonly discount:string; }
export interface Order { readonly id:string; readonly number:string; readonly customer_id:string; readonly date:string; readonly status:string; readonly notes:string; readonly lines:readonly OrderLine[]; }
export interface Delivery { readonly id:string; readonly date:string; readonly order_ids:readonly string[]; readonly invoice_ids:readonly string[]; }
export interface Invoice { readonly id:string; readonly date:string; readonly order_ids:readonly string[]; readonly delivery_ids:readonly string[]; readonly total:string; }
export const ORDER_SEEDS:readonly Order[] = Array.from({length:6},(_,i)=>({id:`PED-00${i+1}`,number:`PED-2026-00${i+1}`,customer_id:`CLI-00${i+1}`,date:'2026-12-06',status:i===4?'confirmed':'draft',notes:'',lines:[
    {key:`line-${i+1}-a`,article_id:'ART-002',quantity:'2.0000',price:'10.1250',discount:'10.0000'},
    {key:`line-${i+1}-b`,article_id:'ART-003',quantity:'1.0000',price:'20.0000',discount:'0.0000'},
]}));
export const DELIVERY_SEEDS:readonly Delivery[] = [
    {id:'ALB-001',date:'2026-12-07',order_ids:['PED-001','PED-002'],invoice_ids:['FAC-001','FAC-002']},
    {id:'ALB-002',date:'2026-12-08',order_ids:['PED-001'],invoice_ids:['FAC-002']},
    {id:'ALB-003',date:'2026-12-09',order_ids:['PED-003'],invoice_ids:['FAC-003']},
];
export const INVOICE_SEEDS:readonly Invoice[] = [
    {id:'FAC-001',date:'2026-12-10',order_ids:['PED-001','PED-002'],delivery_ids:['ALB-001'],total:'100.00'},
    {id:'FAC-002',date:'2026-12-11',order_ids:['PED-001'],delivery_ids:['ALB-001','ALB-002'],total:'200.00'},
    {id:'FAC-003',date:'2026-12-12',order_ids:['PED-003'],delivery_ids:['ALB-003'],total:'300.00'},
];
const field=(value:FieldValue,decimal=false):DocumentField=>({kind:'field',input:{kind:'value',value},equality:decimal?{type:'DECIMAL',allowExponent:false}:{type:'exact'}});
export const path=(name:string)=>[{kind:'property' as const,name}];
export const newLine=(key:string):DocumentRow=>({key,value:{kind:'object',properties:{article_id:field('ART-002'),quantity:field('1.0000',true),price:field('2.5000',true),discount:field('0.0000',true)}}});
export function orderDocument(order:Order):DocumentObject {
    return {kind:'object',properties:{number:field(order.number),customer_id:field(order.customer_id),date:field(order.date),status:field(order.status),notes:field(order.notes),lines:{kind:'collection',ordered:true,allowAdd:true,allowRemove:true,allowReorder:true,rows:order.lines.map(line=>({key:line.key,value:{kind:'object',properties:{article_id:field(line.article_id),quantity:field(line.quantity,true),price:field(line.price,true),discount:field(line.discount,true)}}}))}}};
}
export function text(document:DocumentObject,name:string):string|null {
    const node=document.properties[name];
    return node?.kind==='field' && node.input.kind==='value' && typeof node.input.value==='string'?node.input.value:null;
}
export function lines(document:DocumentObject):readonly DocumentRow[] {const node=document.properties['lines'];return node?.kind==='collection'?node.rows:[];}
export function amount(row:DocumentRow):string|null {
    // Preview syntactically valid raw drafts without replacing their lossless document input.
    const decimal=(name:string)=>{const node=row.value.properties[name];return node?.kind==='field'&&node.input.kind==='raw'?node.input.text:text(row.value,name)??'';};
    return lineAmount(decimal('quantity'),decimal('price'),decimal('discount'));
}
export const orderTotal=(document:DocumentObject)=>sumAmounts(lines(document).map(amount));
export function committedOrder(id:string,document:DocumentObject):Order {
    return {id,number:text(document,'number')!,customer_id:text(document,'customer_id')!,date:text(document,'date')!,status:text(document,'status')!,notes:text(document,'notes')??'',lines:lines(document).map(row=>({key:row.key,article_id:text(row.value,'article_id')!,quantity:text(row.value,'quantity')!,price:text(row.value,'price')!,discount:text(row.value,'discount')!}))};
}

/** New orders have their own identity, no inherited relations, and one editable starter line. */
export function newOrderDocument(id: string): DocumentObject {
    return orderDocument({ id, number: 'PED-2026-' + id.slice(4), customer_id: 'CLI-001',
        date: '2026-12-17', status: 'draft', notes: '', lines: [
            { key: 'initial-line', article_id: 'ART-002', quantity: '1.0000', price: '2.5000', discount: '0.0000' },
        ] });
}
