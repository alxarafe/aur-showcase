import { Component, DestroyRef, ElementRef, Injector, afterNextRender, computed, effect, inject, input, signal, viewChild } from '@angular/core';
import { FormComposition, FormSlot, FeedbackSummary, ListGrid, AurFormattedValue, AurFormatter,
    bindDocumentEditor, applyDocumentFieldIntent, applyDocumentCollectionIntent, updateFormInteraction,
    resolveDocumentAction, resolveDetailGridAction, type DocumentActionResult, type DetailGridActionSelection,
    type FormFieldEdit, type DetailGridEdit, type DetailGridChange, type DetailGridContext,
    type ListGridActionSelection, type ListGridContext, type ListQuery, type ListQueryChange, type ListPageChange, type ListSelectionChange,
    type ListSelectionRangeChange, type ValuePath, type EditorFeedback, type DocumentSaveOutcome } from '@alxarafe/aur';
import { DemoAccess } from '../access';
import { BusinessStore } from '../business/store';
import { RecordEditor } from '../business/record-editor';
import { consultation, relation } from '../business/consultation';
import { applyListQuery, requestedPageOffset, selectListKey, selectListRange } from '../business/list-state';
import { ShowcaseText } from '../i18n/catalogs';
import { focusSubmissionErrors } from '../save-feedback';
import { ORDER_DEFINITION, HEADER_FIELDS, LINE_FIELDS, orderLayout, orderPlan } from './definition';
import { ORDER_MONEY } from './decimal';
import { ORDER_SEEDS, path, newLine, newOrderDocument, orderDocument, lines, amount, orderTotal } from './model';
import { creditAction, priceAction, simulateOrderAction, executeOrderAction, type OrderActionFeedback } from './business-actions';
import { resolveOrderListAction, withRelatedActions, relatedActionKey, type OrderListResult } from './list-actions';
type Route = { kind: 'list' | 'order' | 'delivery' | 'invoice'; id: string };
class OrderEditor extends RecordEditor {
    readonly actionPending=signal(false);
    readonly actionFeedback=signal<OrderActionFeedback>({kind:'idle'});
    nextLine=1;
}
@Component({
    selector: 'showcase-orders',
    imports: [FormComposition, FormSlot, FeedbackSummary, ListGrid, AurFormattedValue],
    templateUrl: './workspace.html',
    styleUrl: './workspace.css',
})
export class OrderWorkspace {
    readonly listRequest=input(0);
    readonly debug=input(false);
    readonly store=inject(BusinessStore);
    private readonly access=inject(DemoAccess);
    private readonly role=this.access.role();
    private currentUser():boolean { return !this.owner.destroyed && this.role!==undefined && this.access.role()===this.role; }
    readonly administrator=computed(()=>this.access.role()==='admin' && this.role==='admin');
    readonly t=inject(ShowcaseText).t;
    readonly route=signal<Route>({kind:'list',id:''});
    private readonly fixture=new OrderEditor('PED-001',orderDocument(ORDER_SEEDS[0]));
    private readonly editors=new Map<string,OrderEditor>([[this.fixture.id,this.fixture]]);
    private readonly newDraft=signal<OrderEditor|undefined>(undefined);
    readonly record=signal(this.fixture);
    get session(){return this.record().session;}
    get view(){return this.record().view;}
    get message(){return this.record().message;}
    get confirming(){return this.record().confirming;}
    get actionPending(){return this.record().actionPending;}
    get actionFeedback(){return this.record().actionFeedback;}
    readonly state=computed(()=>{this.record().tick();return this.session.state;});
    readonly locked=computed(()=>{this.record().tick();return this.session.locked;});
    readonly mode=signal('accept');
    readonly active=input(true);
    readonly editing=computed(()=>this.route().kind==='order'&&this.route().id===this.record().id);
    private canEdit():boolean {return this.currentUser()&&this.active()&&this.editing();}
    private createOrder():void {
        if(!this.currentUser()||!this.active()||this.route().kind!=='list')return;
        let draft=this.newDraft();
        if(!draft){
            const id=this.store.allocateOrderId();
            draft=new OrderEditor(id,newOrderDocument(id),true);
            this.editors.set(id,draft);
            this.newDraft.set(draft);
        }
        this.open(draft.id);
    }
    readonly credit=computed(()=>{const feedback=this.actionFeedback();return feedback.kind==='credit'?feedback:undefined;});
    private readonly actionEnabled=computed(()=>this.administrator()&&this.canEdit()&&!this.locked()&&!this.confirming()&&!this.actionPending());
    readonly money={kind:'currency',...ORDER_MONEY} as const;
    readonly total=computed(()=>orderTotal(this.state().current));
    readonly definition=computed(()=>({...ORDER_DEFINITION,label:this.t(this.record().isNew()?'newOrder':'orderEditor'),actions:[
        {id:'back',icon:'back' as const,label:this.t('backToOrders'),enabled:true},
        {id:'save',icon:'save' as const,label:this.t('saveOrder'),enabled:!this.locked()&&!this.confirming()},
        {id:'discard',icon:'undo' as const,label:this.t('discardOrder'),enabled:!this.locked()&&!this.confirming()&&(this.state().dirty||this.record().isNew())},
        creditAction(this.t('orderCreditAction'),this.actionEnabled()),
    ]}));
    editorAction(id:string):void {
        if(!this.canEdit())return;
        if(id==='back')this.route.set({kind:'list',id:''});
        else if(id==='save')void this.save();
        else if(id==='discard'&&(this.state().dirty||this.record().isNew()))void this.discard();
        else if(id==='query-customer-credit')void this.businessAction(()=>resolveDocumentAction({
            definition:this.definition(),actionId:id,state:this.session.state,plan:this.plan(),
        }));
    }
    collectionAction(selection:DetailGridActionSelection):void {
        if(selection.collectionId!=='lines'||selection.actionId!=='refresh-line-price'||selection.rowKey===undefined)return;
        void this.businessAction(()=>resolveDetailGridAction({
            definition:this.definition(),context:this.collections().lines,selection,state:this.session.state,plan:this.plan(),
        }));
    }
    private async businessAction(resolve:()=>DocumentActionResult):Promise<void> {
        const route=this.route(),record=this.record();
        if(!this.actionEnabled())return;
        const result=resolve(),catalogs=this.store.data();
        record.actionPending.set(true);
        record.actionFeedback.set({kind:'pending'});
        try {
            const feedback=await executeOrderAction(record.session,result,async intent=>{
                await new Promise(resolve=>setTimeout(resolve,500));
                return simulateOrderAction(intent,catalogs);
            },()=>this.currentUser()&&this.administrator()&&this.active()&&this.route()===route&&this.record()===record&&!record.confirming());
            if(!this.owner.destroyed&&this.editors.get(record.id)===record)record.actionFeedback.set(feedback);
        } finally {
            if(!this.owner.destroyed)record.actionPending.set(false);
        }
    }
    readonly layout=computed(()=>orderLayout(this.t));
    readonly plan=computed(()=>orderPlan(this.store.data()));
    readonly encode=JSON.stringify;
    private readonly form=viewChild<FormComposition>('orderForm');
    private readonly summary=viewChild(FeedbackSummary);
    private readonly injector=inject(Injector);
    private readonly owner=inject(DestroyRef);
    private readonly root=inject<ElementRef<HTMLElement>>(ElementRef);
    private attempt=0;
    constructor(){
        this.owner.onDestroy(()=>{for(const editor of this.editors.values())editor.dispose();});
        effect(()=>{this.listRequest();this.route.set({kind:'list',id:''});});
    }
    readonly binding=computed(()=>{
        this.record().tick();
        const choice=(value:string,label:string)=>({value,label});
        const data=this.store.data();
        return bindDocumentEditor(this.session,{definition:ORDER_DEFINITION,plan:this.plan(),compactPresence:!this.debug(),fields:Object.fromEntries(HEADER_FIELDS.map(id=>[id,{id:'order-'+id,label:this.t('order_'+id),
            ...(id==='customer_id'?{selector:{options:data.customers.map(row=>choice(row.id,`${row.id} · ${row.description}`)),previous:false,next:false}}:{}),
            ...(id==='status'?{readOnly:!this.administrator(),selector:{options:['draft','confirmed','cancelled'].map(value=>choice(value,this.t('orderStatus_'+value))),previous:false,next:false}}:{}),
        }])),collections:{lines:{label:this.t('orderLines'),rowLabel:row=>row.key,columns:LINE_FIELDS.map(id=>({id,field:id,label:this.t('order_'+id),artifact:id==='article_id'?'field.ENUM':'field.DECIMAL'})),
            rowActions:()=>[priceAction(this.t('orderPriceAction'),this.actionEnabled())],
            fields:{article_id:{selector:{options:data.articles.map(row=>choice(row.id,`${row.id} · ${row.description}`)),previous:false,next:false}},discount:{numericUnit:'percent'}}}}});
    });
    readonly feedback=computed<readonly EditorFeedback[]>(()=>{
        const rank=(value:ValuePath)=>{
            const first=value[0];
            if(first?.kind!=='property')return -1;
            if(first.name!=='lines')return HEADER_FIELDS.indexOf(first.name as typeof HEADER_FIELDS[number]);
            const row=value[1],last=value[2];
            const index=row?.kind==='row'?lines(this.state().current).findIndex(item=>item.key===row.key):0;
            const column=last?.kind==='property'?LINE_FIELDS.indexOf(last.name as typeof LINE_FIELDS[number]):0;
            return HEADER_FIELDS.length+Math.max(index,0)*LINE_FIELDS.length+Math.max(column,0);
        };
        return [...this.binding().feedback,
            ...(!lines(this.state().current).length?[{source:'local' as const,path:path('lines'),message:'At least one line is required.',messageDescriptor:{id:'showcase.orderNeedsLine'}}]:[]),
        ].sort((a,b)=>rank(a.path)-rank(b.path));
    });
    readonly collections=computed(()=>{
        const base=this.binding().collectionContexts['lines'];
        const rows=lines(this.state().current);
        const projected:DetailGridContext={...base,allowRemove:base.allowRemove&&this.administrator(),columns:[...base.columns,{id:'amount',field:'amount',label:this.t('order_amount'),artifact:'field.DECIMAL',money:ORDER_MONEY,displayOnly:true}],rows:base.rows.map(row=>{
            const value=amount(rows.find(item=>item.key===row.key)!);
            const contexts=Object.fromEntries(Object.entries(row.contexts??{}).map(([field,context])=>[field,{...context,compactLabel:!this.debug()}]));
            return {...row,values:{...row.values,amount:value},contexts:{...contexts,amount:{readOnly:true,disabled:this.locked()}}};
        })};
        return {lines:projected};
    });
    edit(intent:FormFieldEdit):void {
        if(!this.canEdit()||this.session.locked||!HEADER_FIELDS.includes(intent.id as typeof HEADER_FIELDS[number])||
            intent.path.length!==1||intent.path[0]?.kind!=='property'||intent.path[0].name!==intent.id||
            (intent.id==='status'&&!this.administrator()))return;
        applyDocumentFieldIntent(this.session,intent);
    }
    cell(intent:DetailGridEdit):void {
        const [collection,row,field]=intent.path;
        if(!this.canEdit()||this.session.locked||!LINE_FIELDS.includes(intent.field as typeof LINE_FIELDS[number])||
            intent.collectionId!=='lines'||intent.collectionPath.length!==1||intent.collectionPath[0]?.kind!=='property'||intent.collectionPath[0].name!=='lines'||
            intent.path.length!==3||collection?.kind!=='property'||collection.name!=='lines'||row?.kind!=='row'||row.key!==intent.key||
            field?.kind!=='property'||field.name!==intent.field)return;
        applyDocumentCollectionIntent(this.session,intent);
    }
    structural(intent:DetailGridChange):void {
        if(!this.canEdit()||this.session.locked||intent.kind==='cell'||(intent.kind==='remove-row'&&!this.administrator())||
            intent.collectionId!=='lines'||intent.collectionPath.length!==1||intent.collectionPath[0]?.kind!=='property'||intent.collectionPath[0].name!=='lines')return;
        if(intent.kind==='remove-row')this.view.update(state=>updateFormInteraction(state,{kind:'forget',path:[...intent.collectionPath,{kind:'row',key:intent.key}]}));
        applyDocumentCollectionIntent(this.session,intent,intent.kind==='add-row'?newLine('added-'+this.record().nextLine++):undefined);
    }
    touch(path:ValuePath):void {this.view.update(view=>updateFormInteraction(view,{kind:'touch',path}));}
    readonly labelPath=(value:ValuePath):string=>{
        if(!value.length)return this.t('orderEditor');
        const last=value.at(-1),row=value.find(part=>part.kind==='row');
        return this.t('order_'+(last?.kind==='property'?last.name:'lines'))+(row?.kind==='row'?' — '+row.key:'');
    };
    readonly reveal=(value:ValuePath):Promise<boolean>=>{
        this.route.set({kind:'order',id:this.record().id});
        return new Promise(resolve=>{const form=this.form();if(form)form.revealPath(value,resolve);else resolve(false);});
    };
    async save():Promise<void>{
        if(!this.canEdit()||this.session.locked||this.confirming())return;
        this.view.update(view=>updateFormInteraction(view,{kind:'submit'}));
        const record=this.record(),attempt=++this.attempt,revision=this.state().revision,document=this.root.nativeElement.ownerDocument,origin=document.activeElement;
        const result=!lines(this.state().current).length?{kind:'blocked' as const}:this.session.submit(this.plan());
        if(result.kind==='blocked'){
            this.message.set('blocked');
            afterNextRender(()=>{const summary=this.summary();if(summary)void focusSubmissionErrors(summary,()=>!this.owner.destroyed&&this.record()===record&&this.canEdit()&&this.attempt===attempt&&this.state().revision===revision&&(document.activeElement===origin||document.activeElement===document.body));},{injector:this.injector});
            return;
        }
        this.message.set('pending');const mode=this.mode();
        await new Promise(resolve=>setTimeout(resolve,500));
        const outcome:DocumentSaveOutcome=mode==='accept'?{kind:'accepted',document:structuredClone(result.submission.document),checksConfirmed:true}:{kind:'rejected',reason:'validation',issues:[{path:path('number'),code:'simulated-order-rejection',message:'Simulated order rejection.',messageDescriptor:{id:'showcase.orderRejected'}}]};
        if(!this.currentUser())return;
        const applied=record.session.resolve(result.submission,outcome);
        if(!applied)return;
        if(outcome.kind==='accepted'){
            if(!this.store.acceptOrder(outcome.document,record.id,record.isNew()))return;
            if(record.isNew()){record.isNew.set(false);this.newDraft.set(undefined);}
        }
        record.message.set(outcome.kind==='accepted'?'accepted':'rejected');
    }
    async discard():Promise<void>{
        if(!this.canEdit()||this.session.locked||this.confirming())return;
        const record=this.record();
        record.confirming.set(true);
        try{
            if(record.isNew()){
                if(!window.confirm(this.t('confirmNewRecord'))){record.message.set('cancelled');return;}
                record.dispose();this.editors.delete(record.id);this.newDraft.set(undefined);
                this.record.set(this.fixture);this.route.set({kind:'list',id:''});return;
            }
            const result=await record.session.requestDiscard(this.t('orderEditor'),async()=>window.confirm(this.t('confirm')));
            if(result==='allowed')record.view.set(updateFormInteraction(record.view(),{kind:'reset'}));
            record.message.set(result==='allowed'?'discarded':'cancelled');
        }finally{record.confirming.set(false);}
    }
    readonly queryState=signal({search:'',status:'all',sort:'number',offset:0});
    readonly selected=signal<readonly string[]>([]);
    readonly page=computed(()=>{
        const q=this.queryState(),term=q.search.toLocaleLowerCase('es');
        const rows=this.store.orders().filter(order=>(q.status==='all'||order.status===q.status)&&[order.number,order.id,this.customer(order.customer_id)].some(value=>value.toLocaleLowerCase('es').includes(term))).sort((a,b)=>{
            const va=q.sort==='date'?a.date:a.number,vb=q.sort==='date'?b.date:b.number;
            return (va<vb?-1:va>vb?1:0)*(q.sort==='number-desc'?-1:1)||(a.id<b.id?-1:1);
        });
        const offset=Math.min(q.offset,Math.max(0,Math.floor((rows.length-1)/5)*5));
        return {rows:rows.slice(offset,offset+5),offset,total:rows.length,pageSize:5,previous:offset>0,next:offset+5<rows.length};
    });
    customer(id:string):string{return this.store.data().customers.find(row=>row.id===id)?.description??id;}
    readonly listQuery=computed<ListQuery>(()=>({inputs:[{id:'search',label:this.t('searchRecords'),value:this.queryState().search},
        {id:'status',label:this.t('recordStatus'),value:this.queryState().status,choices:['all','draft','confirmed','cancelled'].map(value=>({value,label:this.t(value==='all'?'allRecords':'orderStatus_'+value)}))},
        {id:'sort',label:this.t('sortRecords'),value:this.queryState().sort,choices:['number','number-desc','date'].map(value=>({value,label:this.t('orderSort_'+value)}))}],applyLabel:this.t('applyQuery')}));
    query(changes:readonly ListQueryChange[]):void {
        this.queryState.update(current=>applyListQuery(current,this.listQuery().inputs,changes));
    }
    pageChange(intent:ListPageChange):void {
        const offset=requestedPageOffset(this.page(),intent);
        if(offset!==undefined)this.queryState.update(q=>({...q,offset}));
    }
    selection(intent:ListSelectionChange):void {
        this.listActionResult.set(undefined);
        this.selected.update(keys=>selectListKey(keys,this.page().rows,intent));
    }
    range(intent:ListSelectionRangeChange):void {
        this.listActionResult.set(undefined);
        this.selected.update(keys=>selectListRange(keys,this.page().rows,intent));
    }
    readonly listActionResult=signal<Extract<OrderListResult,{kind:'total'|'rejected'}>|undefined>(undefined);
    readonly listWithActions=computed<ListGridContext>(()=>({
        ...this.list(),
        actions:[{id:'new-order',label:this.t('newOrder'),enabled:this.currentUser()&&this.active()&&this.route().kind==='list'},{id:'clear-order-selection',label:this.t('orderClearSelection'),enabled:this.active()&&this.route().kind==='list'&&this.selected().length>0}],
        selectionActions:[{id:'total-selected-orders',label:this.t('orderSelectedTotal'),enabled:this.active()&&this.route().kind==='list'&&this.selected().length>0}],
    }));
    listAction(selection:ListGridActionSelection):void {
        if(!this.currentUser()||!this.active()||this.route().kind!=='list')return;
        if(selection.kind==='list'&&selection.listId==='orders'&&selection.actionId==='new-order'){this.createOrder();return;}
        const result=resolveOrderListAction(selection,this.store.orders(),this.selected());
        if(result.kind==='clear'){
            this.selected.set([]);
            this.listActionResult.set(undefined);
        }else if(result.kind!=='ignored')this.listActionResult.set(result);
    }
    private relatedGridActive(tab:'deliveries'|'invoices'):boolean {
        const route=this.route(),view=this.view();
        return this.active()&&route.kind==='order'&&route.id===this.record().id&&view.selectedTab===tab&&
            !view.sections?.find(section=>section.tabId===tab&&section.sectionId===tab+'-section')?.collapsed;
    }
    readonly deliveryActions=computed(()=>withRelatedActions(this.deliveries(),this.t('orderOpenRelated'),this.relatedGridActive('deliveries')));
    readonly invoiceActions=computed(()=>withRelatedActions(this.invoices(),this.t('orderOpenRelated'),this.relatedGridActive('invoices')));
    editorRelatedAction(kind:'delivery'|'invoice',selection:ListGridActionSelection):void {
        if(!this.relatedGridActive(kind==='delivery'?'deliveries':'invoices'))return;
        const key=relatedActionKey(selection,kind==='delivery'?this.deliveryActions():this.invoiceActions());
        if(key!==undefined)this.consult(kind,key);
    }
    readonly list=computed<ListGridContext>(()=>({id:'orders',label:this.t('orders'),selectable:true,columns:[{id:'number',field:'number',label:this.t('order_number')},{id:'customer',field:'customer',label:this.t('order_customer_id')},{id:'date',field:'date',label:this.t('order_date'),valueFormat:{kind:'date'}},{id:'status',field:'status',label:this.t('order_status')},{id:'total',field:'total',label:this.t('orderTotal'),money:ORDER_MONEY}],rows:this.page().rows.map(order=>({key:order.id,label:order.id,values:{number:order.number,customer:this.customer(order.customer_id),date:order.date,status:this.t('orderStatus_'+order.status),total:orderTotal(orderDocument(order))}}))}));
    open(id:string):void {
        if(!this.currentUser())return;
        const record=this.editors.get(id);
        if(record){this.record.set(record);this.route.set({kind:'order',id});}
        else if(this.store.orders().some(order=>order.id===id))this.route.set({kind:'order',id});
    }
    consult(kind:'delivery'|'invoice',id:string):void {if((kind==='delivery'?this.store.deliveries:this.store.invoices).some(row=>row.id===id))this.route.set({kind,id});}
    readonly readOrder=computed(()=>this.route().kind==='order'&&!this.editing()?this.store.orders().find(row=>row.id===this.route().id):undefined);
    readonly delivery=computed(()=>this.route().kind==='delivery'?this.store.deliveries.find(row=>row.id===this.route().id):undefined);
    readonly invoice=computed(()=>this.route().kind==='invoice'?this.store.invoices.find(row=>row.id===this.route().id):undefined);
    private readonly formatter=inject(AurFormatter);
    readonly consultationRecord=computed(()=>{
        const order=this.readOrder(), delivery=this.delivery(), invoice=this.invoice(), record=order??delivery??invoice;
        if(!record)return undefined;
        const t=this.t, kind=this.route().kind;
        const label=t(kind==='order'?'orders':kind==='delivery'?'deliveries':'invoices');
        const fields=[{id:'date',label:t('order_date'),value:this.formatter.format(record.date,{kind:'date'})}];
        if(order)fields.unshift({id:'number',label:t('order_number'),value:order.number},{id:'customer',label:t('order_customer_id'),value:`${order.customer_id} · ${this.customer(order.customer_id)}`});
        if(invoice)fields.push({id:'total',label:t('orderTotal'),value:this.formatter.format(invoice.total,this.money)});
        const grids:{kind:'order'|'delivery'|'invoice';context:ListGridContext}[]=[];
        const add=(kind:'order'|'delivery'|'invoice',ids:readonly string[])=>grids.push({kind,context:withRelatedActions(relation('consult-'+kind,t(kind==='order'?'orders':kind==='delivery'?'deliveries':'invoices'),t('recordId'),ids),t('orderOpenRelated'),this.active())});
        if(order){add('delivery',this.store.deliveries.filter(row=>row.order_ids.includes(order.id)).map(row=>row.id));add('invoice',this.store.invoices.filter(row=>row.order_ids.includes(order.id)).map(row=>row.id));}
        if(delivery){add('order',delivery.order_ids);add('invoice',delivery.invoice_ids);}
        if(invoice){add('order',invoice.order_ids);add('delivery',invoice.delivery_ids);}
        return {id:record.id,label,grids,...consultation('sales-consult-form',label,fields,[{id:'back',icon:'back' as const,label:t('backToOrders'),enabled:true}],grids.map(grid=>({id:grid.kind,label:grid.context.label})))};
    });
    consultationAction(id:string):void {if(!this.currentUser())return;
        if(id==='back')this.route.set({kind:'list',id:''});}
    consultationRelatedAction(kind:'order'|'delivery'|'invoice',selection:ListGridActionSelection):void {
        if(!this.active())return;
        const grid=this.consultationRecord()?.grids.find(item=>item.kind===kind);
        if(!grid)return;
        const key=relatedActionKey(selection,grid.context);
        if(key!==undefined)this.relatedOpen(kind,key);
    }
    relatedOpen(kind:'order'|'delivery'|'invoice',id:string):void {
        if(!this.consultationRecord()?.grids.some(grid=>grid.kind===kind&&grid.context.rows.some(row=>row.key===id)))return;
        if(kind==='order')this.open(id);else this.consult(kind,id);
    }
    readonly deliveries=computed<ListGridContext>(()=>({id:'order-deliveries',label:this.t('deliveries'),selectable:true,columns:[{id:'id',field:'id',label:this.t('recordId')},{id:'date',field:'date',label:this.t('order_date'),valueFormat:{kind:'date'}},{id:'orders',field:'orders',label:this.t('orders')},{id:'invoices',field:'invoices',label:this.t('invoices')}],rows:this.store.deliveries.filter(row=>row.order_ids.includes(this.record().id)).map(row=>({key:row.id,label:row.id,values:{id:row.id,date:row.date,orders:row.order_ids.join(', '),invoices:row.invoice_ids.join(', ')}}))}));
    readonly invoices=computed<ListGridContext>(()=>({id:'order-invoices',label:this.t('invoices'),selectable:true,columns:[{id:'id',field:'id',label:this.t('recordId')},{id:'date',field:'date',label:this.t('order_date'),valueFormat:{kind:'date'}},{id:'orders',field:'orders',label:this.t('orders')},{id:'deliveries',field:'deliveries',label:this.t('deliveries')},{id:'total',field:'total',label:this.t('orderTotal'),money:ORDER_MONEY}],rows:this.store.invoices.filter(row=>row.order_ids.includes(this.record().id)).map(row=>({key:row.id,label:row.id,values:{id:row.id,date:row.date,orders:row.order_ids.join(', '),deliveries:row.delivery_ids.join(', '),total:row.total}}))}));
}
