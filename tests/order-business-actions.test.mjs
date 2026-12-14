import '@angular/compiler';
import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { DocumentSession, createDocumentState, resolveDocumentAction, resolveDetailGridAction, bindDocumentEditor } from '@alxarafe/aur';
import { SEEDS } from '../src/business/catalogs.ts';
registerHooks({resolve(specifier,context,next){return next(specifier.startsWith('./')&&context.parentURL?.includes('/src/orders/')&&!/\.[a-z]+$/.test(specifier)?specifier+'.ts':specifier,context);}});
const { ORDER_SEEDS, orderDocument, path, lines }=await import('../src/orders/model.ts');
const { ORDER_DEFINITION, HEADER_FIELDS, LINE_FIELDS, orderPlan }=await import('../src/orders/definition.ts');
const { creditAction, priceAction, simulateOrderAction, executeOrderAction }=await import('../src/orders/business-actions.ts');
function fixture(){
    const session=new DocumentSession(createDocumentState(orderDocument(ORDER_SEEDS[0]))),plan=orderPlan(SEEDS);
    const definition={...ORDER_DEFINITION,actions:[creditAction('Credit',true)]};
    const resolveCredit=()=>resolveDocumentAction({definition,actionId:'query-customer-credit',state:session.state,plan});
    const resolvePrice=(key='line-1-a')=>{
        const context=bindDocumentEditor(session,{definition,plan,fields:Object.fromEntries(HEADER_FIELDS.map(id=>[id,{id,label:id}])),
            collections:{lines:{label:'Lines',columns:LINE_FIELDS.map(id=>({id,field:id,label:id,artifact:id==='article_id'?'field.ENUM':'field.DECIMAL'})),rowActions:()=>[priceAction('Price',true)]}}}).collectionContexts.lines;
        return resolveDetailGridAction({definition,context,selection:{collectionId:'lines',collectionPath:path('lines'),rowKey:key,actionId:'refresh-line-price'},state:session.state,plan});
    };
    return {session,resolveCredit,resolvePrice};
}
const dispatch=async intent=>simulateOrderAction(intent,SEEDS);
const current=()=>true;
const edit=(session,name,value)=>session.change({kind:'field',path:path(name),input:{kind:'value',value}});
const cell=(session,key,name,value)=>session.change({kind:'field',path:[...path('lines'),{kind:'row',key},...path(name)],input:{kind:'value',value}});
test('credit lookup consumes current customer, ignores unrelated invalid fields and never changes the draft',async()=>{
    const {session,resolveCredit}=fixture();edit(session,'customer_id','CLI-002');edit(session,'number','');
    const before=session.state;let inputs;
    const feedback=await executeOrderAction(session,resolveCredit(),async intent=>{inputs=intent.inputs;return dispatch(intent);},current);
    assert.deepEqual(inputs,{customer:'CLI-002'});assert.deepEqual(feedback,{kind:'credit',customer:'CLI-002',value:'2000.0000'});assert.equal(session.state,before);
});
test('row result applies exact catalogue price only to the keyed current draft and never saves',async()=>{
    const {session,resolvePrice}=fixture();cell(session,'line-1-a','article_id','ART-001');
    session.change({kind:'move-row',path:path('lines'),key:'line-1-a',before:null});
    const original=session.state.original,other=lines(session.state.current)[0];let inputs;
    assert.deepEqual(await executeOrderAction(session,resolvePrice(),async intent=>{inputs=intent.inputs;return dispatch(intent);},current),{kind:'price'});
    assert.deepEqual(inputs,{customer:'CLI-001',article:'ART-001'});
    assert.equal(lines(session.state.current)[1].value.properties.price.input.value,'9007199254740993.1250');
    assert.deepEqual(lines(session.state.current)[0],other);assert.equal(session.state.original,original);assert.equal(session.state.dirty,true);
});
test('blocked action never dispatches, simulated rejection and invalid response never modify draft',async()=>{
    const {session,resolveCredit,resolvePrice}=fixture();edit(session,'customer_id','missing');
    assert.deepEqual(await executeOrderAction(session,resolveCredit(),async()=>assert.fail('dispatch'),current),{kind:'blocked'});
    edit(session,'customer_id','CLI-005');const before=session.state;
    assert.deepEqual(await executeOrderAction(session,resolveCredit(),dispatch,current),{kind:'failed'});assert.equal(session.state,before);
    edit(session,'customer_id','CLI-001');const valid=session.state;
    assert.deepEqual(await executeOrderAction(session,resolvePrice(),async()=>({kind:'price',value:'invalid'}),current),{kind:'failed'});assert.equal(session.state,valid);
});
test('late replies cannot overwrite edits, removed rows or a retired consumer route',async()=>{
    for(const retire of ['edit','remove','route']){
        const {session,resolvePrice}=fixture();let active=true,release;
        const pending=executeOrderAction(session,resolvePrice(),()=>new Promise(resolve=>{release=resolve;}),()=>active);
        if(retire==='edit')cell(session,'line-1-a','price','1.00');
        if(retire==='remove')session.change({kind:'remove-row',path:path('lines'),key:'line-1-a'});
        if(retire==='route')active=false;
        const before=session.state;release({kind:'price',value:'123.00'});
        assert.deepEqual(await pending,{kind:'stale'});assert.equal(session.state,before);
    }
});
