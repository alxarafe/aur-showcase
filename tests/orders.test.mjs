import '@angular/compiler';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DocumentSession,createDocumentState,bindDocumentEditor,applyDocumentCollectionIntent,applyDocumentFieldIntent } from '@alxarafe/aur';
import { registerHooks } from 'node:module';
// Resolve the application's extensionless local TS imports in Node's strip-types test worker.
registerHooks({resolve(specifier,context,next){return next(specifier.startsWith('./') && context.parentURL?.includes('/src/orders/') && !/\.[a-z]+$/.test(specifier) ? specifier+'.ts' : specifier,context);}});
import { lineAmount,sumAmounts } from '../src/orders/decimal.ts';
const { ORDER_SEEDS,DELIVERY_SEEDS,INVOICE_SEEDS,orderDocument,orderTotal,amount,committedOrder,newLine,path,lines } = await import('../src/orders/model.ts');
const { orderPlan,ORDER_DEFINITION,LINE_FIELDS,HEADER_FIELDS } = await import('../src/orders/definition.ts');
import { SEEDS } from '../src/business/catalogs.ts';
test('decimal multiplication, percentage and half-up per-line rounding never lose magnitude or scale',()=>{
    assert.equal(lineAmount('2.0000','10.1250','10.0000'),'18.23');
    assert.equal(lineAmount('3','0.0050','0'),'0.02');
    assert.equal(sumAmounts([lineAmount('1','0.0050','0'),lineAmount('1','0.0050','0')]),'0.02');
    assert.equal(lineAmount('2','9007199254740993.1250','0'),'18014398509481986.25');
    assert.equal(lineAmount('18446744073709551615','1','0'),'18446744073709551615.00');
    assert.equal(lineAmount('1','123.4567','100'),'0.00');
    for(const args of [['0','1','0'],['-1','1','0'],['1','-1','0'],['1','1','100.0001'],['1','1','-0.01'],['1e2','1','0'],['1.00001','1','0'],['bad','1','0']])assert.equal(lineAmount(...args),null);
    assert.equal(sumAmounts([]),null);assert.equal(sumAmounts(['1.00',null]),null);
    assert.equal(orderTotal(orderDocument(ORDER_SEEDS[0])),'38.23');
    const row=newLine('raw-preview');
    for(const [name,value] of [['quantity','3'],['price','0.0050'],['discount','0']])row.value.properties[name].input={kind:'raw',text:value};
    assert.equal(amount(row),'0.02');assert.equal(row.value.properties.quantity.input.kind,'raw');
    row.value.properties.quantity.input={kind:'raw',text:'not-a-number'};assert.equal(amount(row),null);
    assert.equal(lineAmount('+2','+1.50','+0'),'3.00');
});
test('calculation admission matches normalized document decimal validation',()=>{
    assert.equal(lineAmount('1.000000','1.25000','0.00000'),'1.25');
    assert.equal(lineAmount('1','0'.repeat(40)+'1.25000','-0.00000'),'1.25');
    assert.equal(lineAmount('1','9'.repeat(38)+'.1','0'),null);
    assert.equal(lineAmount('1','0'.repeat(4096)+'1','0'),null);
    assert.equal(lineAmount('1','1.23456','0'),null);
    const session=new DocumentSession(createDocumentState(orderDocument(ORDER_SEEDS[0]))),plan=orderPlan(SEEDS);
    for(const [name,value] of [['quantity','1.00000'],['price','1.25000'],['discount','0.00000']]){
        applyDocumentCollectionIntent(session,{collectionId:'lines',collectionPath:path('lines'),key:'line-1-a',field:name,path:[...path('lines'),{kind:'row',key:'line-1-a'},{kind:'property',name}],input:{kind:'raw',text:value}});
    }
    assert.equal(orderTotal(session.state.current),'21.25');
    const ready=session.submit(plan);assert.equal(ready.kind,'ready');
    assert.equal(orderTotal(ready.submission.document),'21.25');
    assert(session.resolve(ready.submission,{kind:'accepted',document:ready.submission.document,checksConfirmed:true}));
    assert.equal(orderTotal(session.state.current),'21.25');
    assert.equal(committedOrder('PED-001',session.state.current).lines[0].price,'1.25000');
    assert.equal(session.state.dirty,false);
});
test('independent many-to-many relation seeds are referentially valid and bidirectional',()=>{
    assert(DELIVERY_SEEDS.filter(row=>row.order_ids.includes('PED-001')).length>1);
    assert(INVOICE_SEEDS.filter(row=>row.order_ids.includes('PED-001')).length>1);
    for(const delivery of DELIVERY_SEEDS){
        for(const id of delivery.order_ids)assert(ORDER_SEEDS.some(order=>order.id===id));
        for(const id of delivery.invoice_ids)assert(INVOICE_SEEDS.find(row=>row.id===id)?.delivery_ids.includes(delivery.id));
    }
    for(const invoice of INVOICE_SEEDS){
        for(const id of invoice.order_ids)assert(ORDER_SEEDS.some(order=>order.id===id));
        for(const id of invoice.delivery_ids)assert(DELIVERY_SEEDS.find(row=>row.id===id)?.invoice_ids.includes(invoice.id));
    }
    const document=orderDocument(ORDER_SEEDS[0]);document.properties.number.input.value='changed';
    assert.equal(ORDER_SEEDS[0].number,'PED-2026-001');assert.equal(INVOICE_SEEDS[0].total,'100.00');
});
test('public document session validates identities/line decimals and retains keys across add/remove/reorder/submit',()=>{
    const session=new DocumentSession(createDocumentState(orderDocument(ORDER_SEEDS[0]))),plan=orderPlan(SEEDS);
    const binding=()=>bindDocumentEditor(session,{definition:ORDER_DEFINITION,plan,fields:Object.fromEntries(HEADER_FIELDS.map(id=>[id,{id,label:id}])),collections:{lines:{label:'lines',columns:LINE_FIELDS.map(id=>({id,field:id,label:id,artifact:id==='article_id'?'field.ENUM':'field.DECIMAL'}))}}});
    assert.equal(binding().validation.state,'valid');
    const monetary = binding().collectionContexts.lines.rows[0].contexts.price.moneyProfile;
    assert.equal(monetary.scale,4);
    assert.equal(monetary.format.currency,'EUR');
    assert.equal(monetary.format.currencyPosition,'after');
    assert.equal(binding().collectionContexts.lines.rows[0].contexts.quantity.moneyProfile,undefined);
    applyDocumentCollectionIntent(session,{collectionId:'lines',collectionPath:path('lines'),kind:'add-row'},newLine('stable-new'));
    applyDocumentCollectionIntent(session,{collectionId:'lines',collectionPath:path('lines'),kind:'move-row',key:'stable-new',before:'line-1-a'});
    assert.deepEqual(lines(session.state.current).map(row=>row.key),['stable-new','line-1-a','line-1-b']);
    applyDocumentCollectionIntent(session,{collectionId:'lines',collectionPath:path('lines'),kind:'remove-row',key:'line-1-b'});
    const revision=session.state.revision;
    const ready=session.submit(plan);assert.equal(ready.kind,'ready');
    assert.equal(session.resolve(ready.submission,{kind:'rejected',reason:'validation'}),true);
    assert.equal(session.state.revision,revision);
    const accepted=session.submit(plan);assert.equal(accepted.kind,'ready');
    assert.equal(session.resolve(accepted.submission,{kind:'accepted',document:accepted.submission.document,checksConfirmed:true}),true);
    assert.equal(session.state.dirty,false);
    assert.deepEqual(committedOrder('PED-001',session.state.current).lines.map(row=>row.key),['stable-new','line-1-a']);
    applyDocumentFieldIntent(session,{id:'customer_id',path:path('customer_id'),input:{kind:'value',value:'unknown'}});
    assert.equal(session.submit(plan).kind,'blocked');
});
test('invalid header/line identities and limits block submission; stale resolutions and cancelled discard cannot replace the draft',async()=>{
    const plan=orderPlan(SEEDS);
    for(const [name,value] of [['quantity','0'],['price','-1'],['discount','100.0001'],['article_id','unknown'],['customer_id','unknown'],['date','2026-02-31']]){
        const session=new DocumentSession(createDocumentState(orderDocument(ORDER_SEEDS[0])));
        if(['customer_id','date'].includes(name))applyDocumentFieldIntent(session,{id:name,path:path(name),input:{kind:'value',value}});
        else applyDocumentCollectionIntent(session,{collectionId:'lines',collectionPath:path('lines'),key:'line-1-a',field:name,path:[...path('lines'),{kind:'row',key:'line-1-a'},{kind:'property',name}],input:{kind:'value',value}});
        assert.equal(session.submit(plan).kind,'blocked',name);
    }
    const session=new DocumentSession(createDocumentState(orderDocument(ORDER_SEEDS[0])));
    const submission=session.submit(plan).submission;
    assert(session.resolve(submission,{kind:'accepted',document:submission.document,checksConfirmed:true}));
    applyDocumentFieldIntent(session,{id:'number',path:path('number'),input:{kind:'value',value:'DRAFT'}});
    assert.equal(session.resolve(submission,{kind:'accepted',document:submission.document,checksConfirmed:true}),false);
    const before=session.state.current;
    assert.equal(await session.requestDiscard('test',async()=>false),'cancelled');assert.equal(session.state.current,before);
    assert.equal(await session.requestDiscard('test',async()=>true),'allowed');assert.equal(session.state.dirty,false);
});

test('new order begins without fixture relations or rows and submits its own canonical document', async()=>{
    const { newOrderDocument }=await import('../src/orders/model.ts');
    const draft=new DocumentSession(createDocumentState(newOrderDocument('PED-007')));
    const original=new DocumentSession(createDocumentState(orderDocument(ORDER_SEEDS[0])));
    assert.deepEqual(lines(draft.state.current).map(row=>row.key),['initial-line']);
    assert.equal(orderTotal(draft.state.current),'2.50');
    const result=draft.submit(orderPlan(SEEDS));
    assert.equal(result.kind,'ready');
    assert(draft.resolve(result.submission,{kind:'accepted',document:result.submission.document,checksConfirmed:true}));
    assert.equal(committedOrder('PED-007',draft.state.current).id,'PED-007');
    assert.equal(committedOrder('PED-007',draft.state.current).number,'PED-2026-007');
    assert.equal(orderTotal(original.state.current),'38.23');
});
