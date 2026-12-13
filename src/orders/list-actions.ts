/** Consumer-owned operations on committed records, never on a displayed grid cell. */
import type { ListGridActionSelection, ListGridContext } from '@alxarafe/aur';
import { sumAmounts } from './decimal';
import { orderDocument, orderTotal, type Order } from './model';

export type OrderListResult = {kind:'clear'} | {kind:'ignored'} | {kind:'rejected'} | {kind:'total';value:string;keys:readonly string[]};

export function resolveOrderListAction(
    selection:ListGridActionSelection, orders:readonly Order[], selected:readonly string[],
):OrderListResult {
    if(selection.listId!=='orders')return {kind:'ignored'};
    if(selection.kind==='list'&&selection.actionId==='clear-order-selection')return selected.length?{kind:'clear'}:{kind:'ignored'};
    if(selection.kind!=='selection'||selection.actionId!=='total-selected-orders')return {kind:'ignored'};
    // Recheck the complete controlled selection and resolve identities against the committed store.
    if(!selected.length||selection.keys.length!==selected.length||new Set(selection.keys).size!==selection.keys.length||
        selection.keys.some((key,index)=>key!==selected[index]))return {kind:'rejected'};
    const records=selection.keys.map(key=>orders.find(order=>order.id===key));
    if(records.some(record=>!record))return {kind:'rejected'};
    const value=sumAmounts(records.map(record=>orderTotal(orderDocument(record!))));
    return value===null?{kind:'rejected'}:{kind:'total',value,keys:Object.freeze([...selection.keys])};
}

export function withRelatedActions(context:ListGridContext,label:string,enabled:boolean):ListGridContext {
    return {...context,rows:context.rows.map(row=>({...row,actions:[{id:'open-related-record',label,enabled}]}))};
}

/** A related identity must still belong to the current relation, even in a read-only document. */
export function relatedActionKey(selection:ListGridActionSelection,context:ListGridContext):string|undefined {
    if(selection.kind!=='row'||selection.listId!==context.id||selection.actionId!=='open-related-record')return undefined;
    const row=context.rows.find(item=>item.key===selection.rowKey);
    return row?.actions?.some(action=>action.id===selection.actionId&&action.enabled)?row.key:undefined;
}
