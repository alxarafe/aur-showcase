import '@angular/compiler';
import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { DocumentSession, createDocumentState } from '@alxarafe/aur';

// Compile consumer classes only in the test process. No browser debug hooks,
// production instrumentation or changes to the installed AUR packages.
registerHooks({
    resolve(specifier, context, next) {
        if (context.parentURL?.includes('/src/') && specifier.startsWith('.') && !/\.[a-z]+$/.test(specifier)) {
            return next(specifier + '.ts', context);
        }
        return next(specifier, context);
    },
    load(url, context, next) {
        if (url.startsWith('file:') && url.endsWith('.json') && !url.includes('/node_modules/')) {
            return {format:'module',source:`export default ${readFileSync(new URL(url),'utf8')};`,shortCircuit:true};
        }
        if (url.includes('/src/') && url.endsWith('.ts') && !url.includes('/node_modules/')) {
            const source=ts.transpileModule(readFileSync(new URL(url),'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,experimentalDecorators:true}}).outputText;
            return {format:'module',source,shortCircuit:true};
        }
        return next(url,context);
    },
});
const { App }=await import('../src/app.ts');
const { OrderWorkspace }=await import('../src/orders/workspace.ts');
const { CatalogWorkspace }=await import('../src/business/catalog-workspace.ts');
const { ORDER_SEEDS, orderDocument, path }=await import('../src/orders/model.ts');
const { initialDocument }=await import('../src/clientes/values.ts');
const fail=()=>assert.fail('Denied handler reached a side effect');
const input=value=>({kind:'value',value});
const field=(id,value,actual=id)=>({id,path:path(actual),input:input(value)});
const cell=(name,value,actual=name)=>({collectionId:'lines',collectionPath:path('lines'),key:'line-1-a',field:name,path:[...path('lines'),{kind:'row',key:'line-1-a'},...path(actual)],input:input(value)});
const remove={kind:'remove-row',collectionId:'lines',collectionPath:path('lines'),key:'line-1-a'};
function order(role='user',active=true){
    const receiver=Object.create(OrderWorkspace.prototype);
    const session=new DocumentSession(createDocumentState(orderDocument(ORDER_SEEDS[0])));
    Object.defineProperties(receiver,{session:{value:session},view:{value:{update:fail}},confirming:{value:fail}});
    Object.assign(receiver,{owner:{destroyed:false},role,access:{role:()=>role},active:()=>active,editing:()=>true,administrator:()=>role==='admin',actionEnabled:()=>role==='admin'&&active,record:fail,route:()=>({kind:'order',id:'PED-001'})});
    return {receiver,session};
}
test('customer mutation handlers reject a restricted user before any side effect',async()=>{
    const receiver=Object.create(App.prototype);
    const session=new DocumentSession(createDocumentState(initialDocument));
    Object.defineProperty(receiver,'session',{value:session});
    Object.assign(receiver,{screen:()=> 'clientes',administrator:()=>false,owner:{destroyed:false},log:fail,newDraft:fail});
    const before=session.state;
    receiver.edit(field('name','forbidden'));receiver.cell({});receiver.structural({kind:'add-row'});
    await receiver.save();await receiver.discard();receiver.createCustomer();
    assert.equal(session.state,before);
});
test('restricted catalog creation does not emit even with a valid action selection',()=>{
    const receiver=Object.create(CatalogWorkspace.prototype);
    Object.assign(receiver,{active:()=>true,catalog:()=> 'customers',access:{role:()=> 'user'},createCustomer:{emit:fail}});
    receiver.listAction({kind:'list',listId:'customers',actionId:'new-customer'});
});
test('restricted order handlers reject status, forged paths and row removal',()=>{
    const {receiver,session}=order();const before=session.state;
    receiver.edit(field('status','confirmed'));receiver.edit(field('number','confirmed','status'));
    receiver.cell(cell('quantity','confirmed','status'));receiver.structural(remove);
    assert.equal(session.state,before);
    receiver.edit(field('number','ALLOWED'));
    assert.equal(session.state.current.properties.number.input.value,'ALLOWED');
    receiver.cell(cell('quantity','3'));
    assert.equal(session.state.current.properties.lines.rows.find(row=>row.key==='line-1-a').value.properties.quantity.input.value,'3');
});
test('administrator can edit status but cannot submit mismatched field identities',()=>{
    const {receiver,session}=order('admin');const before=session.state;
    receiver.edit(field('number','confirmed','status'));assert.equal(session.state,before);
    receiver.edit(field('status','confirmed'));assert.equal(session.state.current.properties.status.input.value,'confirmed');
});
test('inactive order workspace rejects direct edits, structural changes and save/discard',async()=>{
    const {receiver,session}=order('admin',false);const before=session.state;
    receiver.edit(field('number','forbidden'));receiver.cell(cell('quantity','3'));receiver.structural(remove);
    await receiver.save();await receiver.discard();assert.equal(session.state,before);
});
test('restricted business actions do not resolve or dispatch',async()=>{
    const {receiver,session}=order();const before=session.state;
    // The real businessAction reads the current record before its authorization guard.
    receiver.record=()=>({session,actionPending:{set:fail},actionFeedback:{set:fail}});
    await receiver.businessAction(fail);
    assert.equal(session.state,before);
});
