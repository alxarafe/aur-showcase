import type { FormDefinition, FormLayout, ObjectValidationPlan, ValidationFieldDefinition } from '@alxarafe/aur';
import type { Catalogs } from '../business/catalogs';
import { path } from './model';
export const HEADER_FIELDS=['number','customer_id','date','status','notes'] as const;
export const LINE_FIELDS=['article_id','quantity','price','discount'] as const;
export const ORDER_DEFINITION:FormDefinition={id:'order',label:'Order',fields:HEADER_FIELDS.map(id=>({id,path:path(id),artifact:id==='date'?'field.DATE':id==='customer_id'||id==='status'?'field.ENUM':id==='notes'?'field.TEXT':'field.STRING'})),collections:[{id:'lines',path:path('lines')}]};
export function orderLayout(t:(key:string)=>string):FormLayout {
    return {actions:[],tabs:['orderHeader','orderLines','deliveries','invoices'].map((id,i)=>({id,label:t(id),actions:[],sections:[{id:id+'-section',label:t(id),collapsible:true,initiallyCollapsed:false,actions:[],groups:[{id:id+'-group',label:t(id),fields:i===0?HEADER_FIELDS.map(path):[],collections:i===1?[path('lines')]:[],slots:i>1?[{id}]:[]}]}]}))};
}
export function orderPlan(data:Catalogs):ObjectValidationPlan {
    const required={required:true,nullable:false};
    const decimal=(minimum:string,maximum?:string):ValidationFieldDefinition=>({type:'DECIMAL',...required,allowExponent:false,constraints:{minimum:{value:minimum},...(maximum?{maximum:{value:maximum}}:{}),scale:4,precision:38}});
    const schema=(rules:Record<string,ValidationFieldDefinition>):ObjectValidationPlan=>({kind:'object',properties:Object.fromEntries(Object.entries(rules).map(([id,definition])=>[id,{kind:'field',definition}]))});
    const header = schema({number:{type:'STRING',...required,constraints:{minimumLength:1,maximumLength:40}},customer_id:{type:'ENUM',...required,choices:data.customers.map(row=>row.id)},date:{type:'DATE',...required,format:'gregorian-date'},status:{type:'ENUM',...required,choices:['draft','confirmed','cancelled']},notes:{type:'TEXT',required:false,nullable:false,constraints:{maximumLength:500}}});
    return { ...header, properties:{...header.properties,lines:{kind:'collection',row:schema({article_id:{type:'ENUM',...required,choices:data.articles.map(row=>row.id)},quantity:decimal('0.0001'),price:decimal('0'),discount:decimal('0','100')})}} };
}
