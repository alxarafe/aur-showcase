/** Fictional, application-owned operations; no transport or AUR state duplication. */
import { applyDocumentCollectionIntent, validateField, type DocumentSession, type DocumentActionIntent,
    type DocumentActionResult, type FormActionDefinition, type DetailGridRowActionDefinition } from '@alxarafe/aur';
import type { Catalogs } from '../business/catalogs';
import { path } from './model';
import { ORDER_DECIMAL_RULES } from './decimal';

export const creditAction=(label:string,enabled:boolean):FormActionDefinition=>({
    id:'query-customer-credit',label,enabled,parameters:[{name:'customer',path:path('customer_id')}],
});
export const priceAction=(label:string,enabled:boolean):DetailGridRowActionDefinition=>({
    id:'refresh-line-price',label,enabled,
    parameters:[{name:'customer',path:path('customer_id')}],
    rowParameters:[{name:'article',path:path('article_id')}],
});
export type OrderActionResponse = {kind:'credit'|'price';value:string} | {kind:'failed'};
export type OrderActionFeedback = {kind:'idle'|'pending'|'blocked'|'stale'|'failed'|'price'} | {kind:'credit';customer:string;value:string};

/** A local backend simulation using only explicitly admitted parameters. */
export function simulateOrderAction(intent:DocumentActionIntent,catalogs:Catalogs):OrderActionResponse {
    const customer=catalogs.customers.find(row=>row.id===intent.inputs['customer']);
    if(!customer||!customer.active)return {kind:'failed'};
    if(intent.actionId==='query-customer-credit'&&!intent.origin)return {kind:'credit',value:customer.credit};
    if(intent.actionId==='refresh-line-price'&&intent.origin?.rowKey!==undefined){
        const article=catalogs.articles.find(row=>row.id===intent.inputs['article']);
        if(article?.active)return {kind:'price',value:article.price};
    }
    return {kind:'failed'};
}

/** Correlate with the exact session snapshot and consumer-owned request lifetime.
 * A lookup is not a save. Only the explicitly permitted response field can change. */
export async function executeOrderAction(
    session:DocumentSession,result:DocumentActionResult,
    dispatch:(intent:DocumentActionIntent)=>Promise<OrderActionResponse>,
    current:()=>boolean,
):Promise<OrderActionFeedback> {
    if(result.kind==='blocked')return {kind:'blocked'};
    const initial=session.state,intent=result.intent;
    if(session.locked||!current()||intent.revision!==initial.revision)return {kind:'stale'};
    let response:OrderActionResponse;
    try {response=await dispatch(intent);} catch {return {kind:'failed'};}
    if(session.locked||!current()||session.state!==initial)return {kind:'stale'};
    if(response.kind==='failed')return response;
    if(response.kind==='credit'&&intent.actionId==='query-customer-credit'&&!intent.origin){
        // The simulated catalogue provides an exact EUR value, never a localized string.
        const validation=validateField({definition:ORDER_DECIMAL_RULES.price,input:{kind:'value',value:response.value},path:path('credit')});
        const customer=intent.inputs['customer'];
        return validation.state==='valid'&&typeof customer==='string'?{kind:'credit',customer,value:response.value}:{kind:'failed'};
    }
    const origin=intent.origin;
    if(response.kind!=='price'||intent.actionId!=='refresh-line-price'||origin?.collectionId!=='lines'||origin.rowKey===undefined)return {kind:'failed'};
    const fieldPath=[...origin.collectionPath,{kind:'row' as const,key:origin.rowKey},...path('price')];
    const validation=validateField({definition:ORDER_DECIMAL_RULES.price,input:{kind:'value',value:response.value},path:fieldPath});
    if(validation.state!=='valid')return {kind:'failed'};
    try {
        applyDocumentCollectionIntent(session,{collectionId:origin.collectionId,collectionPath:origin.collectionPath,
            key:origin.rowKey,field:'price',path:fieldPath,input:{kind:'value',value:response.value}});
    } catch {return {kind:'failed'};}
    return {kind:'price'};
}
