import type { FormDefinition, FormFieldContexts, FormLayout, ListGridContext } from '@alxarafe/aur';
type Item = { id:string; label:string; value:string };
type Action = { id:string; label:string; enabled:boolean };
// A consultation owns display snapshots only, never an editing session.
export function consultation(id:string,label:string,items:readonly Item[],actions:readonly Action[],slots:readonly {id:string;label:string}[] = []) {
    const path=(name:string)=>[{kind:'property' as const,name}];
    const definition:FormDefinition={id,label,fields:items.map(item=>({id:item.id,path:path(item.id),artifact:'field.STRING'})),actions};
    const contexts:FormFieldContexts=Object.fromEntries(items.map(item=>[item.id,{id:id+'-'+item.id,label:item.label,value:item.value,readOnly:true}]));
    const layout:FormLayout={actions:actions.map(action=>({id:action.id})),tabs:[{id:'record',label,actions:[],sections:[{id:'record',label,collapsible:false,initiallyCollapsed:false,actions:[],groups:[{id:'fields',label,fields:items.map(item=>path(item.id))},...slots.map(slot=>({id:slot.id,label:slot.label,fields:[],slots:[{id:slot.id}]}))]}]}]};
    return {definition,contexts,layout};
}
export function relation(id:string,label:string,recordLabel:string,ids:readonly string[]):ListGridContext {
    return {id,label,selectable:true,columns:[{id:'id',field:'id',label:recordLabel}],rows:ids.map(key=>({key,label:key,values:{id:key}}))};
}
