import '@angular/compiler';
import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
registerHooks({resolve(specifier,context,next){return next(specifier.startsWith('./')&&context.parentURL?.includes('/src/orders/')&&!/\.[a-z]+$/.test(specifier)?specifier+'.ts':specifier,context);}});
const { ORDER_SEEDS }=await import('../src/orders/model.ts');
const { resolveOrderListAction, withRelatedActions, relatedActionKey }=await import('../src/orders/list-actions.ts');
const selected=['PED-001','PED-006'];
const intent={listId:'orders',kind:'selection',actionId:'total-selected-orders',keys:selected};
test('selection action uses committed records across pages and preserves exact monetary magnitudes',()=>{
    const before=JSON.stringify(ORDER_SEEDS);
    assert.deepEqual(resolveOrderListAction(intent,ORDER_SEEDS,selected),{kind:'total',value:'76.46',keys:selected});
    const records=ORDER_SEEDS.map(order=>order.id==='PED-001'?{...order,lines:[{...order.lines[0],quantity:'2',price:'9007199254740993.1250',discount:'0'}]}:order);
    const result=resolveOrderListAction(intent,records,selected);
    assert.equal(result.value,'18014398509482024.48');assert(Object.isFrozen(result.keys));
    assert.equal(JSON.stringify(ORDER_SEEDS),before);
});
test('stale or missing selections never yield a partial total; list and row origins stay separate',()=>{
    for(const keys of [[],['PED-001'],['PED-006','PED-001'],['PED-001','PED-001']])assert.deepEqual(resolveOrderListAction({...intent,keys},ORDER_SEEDS,selected),{kind:'rejected'});
    assert.deepEqual(resolveOrderListAction(intent,ORDER_SEEDS.slice(0,5),selected),{kind:'rejected'});
    assert.deepEqual(resolveOrderListAction({...intent,listId:'other'},ORDER_SEEDS,selected),{kind:'ignored'});
    assert.deepEqual(resolveOrderListAction({listId:'orders',kind:'list',actionId:'clear-order-selection'},ORDER_SEEDS,selected),{kind:'clear'});
    assert.deepEqual(resolveOrderListAction({listId:'orders',kind:'row',rowKey:'PED-001',actionId:'clear-order-selection'},ORDER_SEEDS,selected),{kind:'ignored'});
});
test('related record actions recheck the current grid, stable identity and effective permission',()=>{
    const base={id:'consult-order',label:'Orders',columns:[{id:'id',field:'id',label:'ID'}],rows:[{key:'PED-001',label:'PED-001',values:{id:'PED-001'}}]};
    const grid=withRelatedActions(base,'Open related record',true);
    const event={listId:base.id,kind:'row',rowKey:'PED-001',actionId:'open-related-record'};
    assert.equal(relatedActionKey(event,grid),'PED-001');
    assert.equal(relatedActionKey(event,withRelatedActions(base,'Open related record',false)),undefined);
    assert.equal(relatedActionKey(event,{...grid,rows:[]}),undefined);
    assert.equal(relatedActionKey({...event,listId:'other'},grid),undefined);
    assert.equal(relatedActionKey({...event,actionId:'forged'},grid),undefined);
    assert.equal(base.rows[0].actions,undefined);
});
