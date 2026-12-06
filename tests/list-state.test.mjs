import test from 'node:test';
import assert from 'node:assert/strict';
import { applyListQuery, requestedPageOffset, selectListKey, selectListRange } from '../src/business/list-state.ts';

const state = Object.freeze({ search:'', status:'all', offset:5 });
const controls = [
    { id:'search', label:'Search', value:'' },
    { id:'status', label:'Status', value:'all', choices:[{value:'all',label:'All'},{value:'active',label:'Active'}] },
];

test('immediate query policy resets paging only when effective values change', () => {
    const same = controls.map(({id,value})=>({id,value}));
    assert.equal(applyListQuery(state,controls,same),state);
    assert.equal(applyListQuery(state,controls,[]),state);
    const next = applyListQuery(state,controls,[{id:'search',value:'test'}]);
    assert.deepEqual(next,{search:'test',status:'all',offset:0});
    assert.equal(state.offset,5);
    assert.equal(applyListQuery(next,controls,[{id:'search',value:'test'}]),next);
    assert.equal(applyListQuery(state,controls,[{id:'search',value:'x'},{id:'search',value:''}]),state);
});

test('query policy rejects unknown, forbidden and invalid intents without resetting the page', () => {
    const extended = [...controls,{id:'offset',label:'Offset',value:'5'},{id:'unknown',label:'Unknown',value:''}];
    assert.equal(applyListQuery(state,extended,[{id:'status',value:'invalid'},{id:'offset',value:'0'},{id:'unknown',value:'x'},{id:'__proto__',value:'x'}]),state);
    for (const flag of ['disabled','readOnly']) {
        assert.equal(applyListQuery(state,[{...controls[0],[flag]:true}],[{id:'search',value:'x'}]),state);
    }
});

test('page intents require the current size and an available direction', () => {
    const page = {offset:5,pageSize:5,previous:true,next:false};
    assert.equal(requestedPageOffset(page,{direction:'previous',pageSize:5}),0);
    assert.equal(requestedPageOffset(page,{direction:'next',pageSize:5}),undefined);
    assert.equal(requestedPageOffset(page,{direction:'previous',pageSize:10}),undefined);
    assert.equal(requestedPageOffset({...page,next:true},{direction:'next',pageSize:5}),10);
});

test('selection preserves off-page identities, order, and idempotence', () => {
    const keys = Object.freeze(['outside','a']);
    const visible = [{id:'a'},{id:'b'},{id:'c'}];
    assert.equal(selectListKey(keys,visible,{key:'outside',selected:false}),keys);
    assert.equal(selectListKey(keys,visible,{key:'a',selected:true}),keys);
    assert.deepEqual(selectListKey(keys,visible,{key:'b',selected:true}),['outside','a','b']);
    assert.deepEqual(selectListKey(keys,visible,{key:'a',selected:false}),['outside']);
    assert.deepEqual(selectListRange(keys,visible,{keys:['b','invalid','b','c','a']}),['outside','a','b','c']);
    assert.equal(selectListRange(keys,visible,{keys:['a','invalid']}),keys);
});
