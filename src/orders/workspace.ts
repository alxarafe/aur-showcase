import { Component, DestroyRef, ElementRef, Injector, afterNextRender, computed, effect, inject, input, signal, viewChild } from '@angular/core';
import { DocumentSession, createDocumentState, FormComposition, FormSlot, FeedbackSummary, ListGrid, AurFormattedValue, AurFormatter,
    bindDocumentEditor, applyDocumentFieldIntent, applyDocumentCollectionIntent, updateFormInteraction,
    type FormViewState, type FormFieldEdit, type DetailGridEdit, type DetailGridChange, type DetailGridContext,
    type ListGridContext, type ListQuery, type ListQueryChange, type ListPageChange, type ListSelectionChange,
    type ListSelectionRangeChange, type ValuePath, type EditorFeedback, type DocumentSaveOutcome } from '@alxarafe/aur';
import { BusinessStore } from '../business/store';
import { consultation, relation } from '../business/consultation';
import { ShowcaseText } from '../i18n/catalogs';
import { focusSubmissionErrors } from '../save-feedback';
import { ORDER_DEFINITION, HEADER_FIELDS, LINE_FIELDS, orderLayout, orderPlan } from './definition';
import { ORDER_SEEDS, path, newLine, orderDocument, lines, amount, orderTotal } from './model';
type Route = { kind:'list'|'order'|'delivery'|'invoice'; id:string };
@Component({selector:'showcase-orders',imports:[FormComposition,FormSlot,FeedbackSummary,ListGrid,AurFormattedValue],templateUrl:'./workspace.html',
    styles:[`:host{display:block;min-width:0}button,select{font:inherit;max-width:100%}pre{white-space:pre-wrap;overflow-wrap:anywhere}code{display:block;overflow-wrap:anywhere}dl{display:grid;grid-template-columns:1fr 3fr;gap:.5rem}dd{margin:0;overflow-wrap:anywhere}`]})
export class OrderWorkspace {
    readonly listRequest=input(0);
    readonly store=inject(BusinessStore);
    readonly t=inject(ShowcaseText).t;
    readonly route=signal<Route>({kind:'list',id:''});
    readonly session=new DocumentSession(createDocumentState(orderDocument(ORDER_SEEDS[0])));
    private readonly tick=signal(0);
    readonly state=computed(()=>{this.tick();return this.session.state;});
    readonly locked=computed(()=>{this.tick();return this.session.locked;});
    readonly view=signal<FormViewState>({});
    readonly mode=signal('accept');
    readonly message=signal('initial');
    readonly confirming=signal(false);
    readonly money={kind:'currency',currency:'EUR',currencyDisplay:'code'} as const;
    readonly total=computed(()=>orderTotal(this.state().current));
    readonly definition=computed(()=>({...ORDER_DEFINITION,label:this.t('orderEditor'),actions:[
        {id:'back',label:this.t('backToOrders'),enabled:true},
        {id:'save',label:this.t('saveOrder'),enabled:!this.locked()&&!this.confirming()},
        {id:'discard',label:this.t('discardOrder'),enabled:!this.locked()&&!this.confirming()&&this.state().dirty},
    ]}));
    editorAction(id:string):void {
        if(id==='back')this.route.set({kind:'list',id:''});
        else if(id==='save')void this.save();
        else if(id==='discard'&&this.state().dirty)void this.discard();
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
    private nextLine=1;
    constructor(){
        const unsubscribe=this.session.subscribe(()=>this.tick.update(n=>n+1));this.owner.onDestroy(unsubscribe);
        effect(()=>{this.listRequest();this.route.set({kind:'list',id:''});});
    }
    readonly binding=computed(()=>{
        this.tick();
        const choice=(value:string,label:string)=>({value,label});
        const data=this.store.data();
        return bindDocumentEditor(this.session,{definition:ORDER_DEFINITION,plan:this.plan(),fields:Object.fromEntries(HEADER_FIELDS.map(id=>[id,{id:'order-'+id,label:this.t('order_'+id),
            ...(id==='customer_id'?{selector:{options:data.customers.map(row=>choice(row.id,`${row.id} · ${row.description}`)),previous:false,next:false}}:{}),
            ...(id==='status'?{selector:{options:['draft','confirmed','cancelled'].map(value=>choice(value,this.t('orderStatus_'+value))),previous:false,next:false}}:{}),
        }])),collections:{lines:{label:this.t('orderLines'),rowLabel:row=>row.key,columns:LINE_FIELDS.map(id=>({id,field:id,label:this.t('order_'+id),artifact:id==='article_id'?'field.ENUM':'field.DECIMAL'})),
            fields:{article_id:{selector:{options:data.articles.map(row=>choice(row.id,`${row.id} · ${row.description}`)),previous:false,next:false}}}}}});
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
        const projected:DetailGridContext={...base,columns:[...base.columns,{id:'amount',field:'amount',label:this.t('order_amount'),artifact:'field.DECIMAL',valueFormat:this.money}],rows:base.rows.map(row=>{
            const value=amount(rows.find(item=>item.key===row.key)!);
            return {...row,values:{...row.values,amount:value},contexts:{...row.contexts,amount:{readOnly:true,disabled:this.locked()}}};
        })};
        return {lines:projected};
    });
    edit(intent:FormFieldEdit):void {if(!this.session.locked)applyDocumentFieldIntent(this.session,intent);}
    cell(intent:DetailGridEdit):void {if(!this.session.locked && LINE_FIELDS.includes(intent.field as typeof LINE_FIELDS[number]))applyDocumentCollectionIntent(this.session,intent);}
    structural(intent:DetailGridChange):void {
        if(this.session.locked || intent.kind==='cell')return;
        if(intent.kind==='remove-row')this.view.update(state=>updateFormInteraction(state,{kind:'forget',path:[...intent.collectionPath,{kind:'row',key:intent.key}]}));
        applyDocumentCollectionIntent(this.session,intent,intent.kind==='add-row'?newLine('added-'+this.nextLine++):undefined);
    }
    touch(path:ValuePath):void {this.view.update(view=>updateFormInteraction(view,{kind:'touch',path}));}
    readonly labelPath=(value:ValuePath):string=>{
        if(!value.length)return this.t('orderEditor');
        const last=value.at(-1),row=value.find(part=>part.kind==='row');
        return this.t('order_'+(last?.kind==='property'?last.name:'lines'))+(row?.kind==='row'?' — '+row.key:'');
    };
    readonly reveal=(value:ValuePath):Promise<boolean>=>{
        this.route.set({kind:'order',id:'PED-001'});
        return new Promise(resolve=>{const form=this.form();if(form)form.revealPath(value,resolve);else resolve(false);});
    };
    async save():Promise<void>{
        if(this.session.locked||this.confirming())return;
        this.view.update(view=>updateFormInteraction(view,{kind:'submit'}));
        const attempt=++this.attempt,revision=this.state().revision,document=this.root.nativeElement.ownerDocument,origin=document.activeElement;
        const result=!lines(this.state().current).length?{kind:'blocked' as const}:this.session.submit(this.plan());
        if(result.kind==='blocked'){
            this.message.set('blocked');
            afterNextRender(()=>{const summary=this.summary();if(summary)void focusSubmissionErrors(summary,()=>!this.owner.destroyed&&this.attempt===attempt&&this.state().revision===revision&&(document.activeElement===origin||document.activeElement===document.body));},{injector:this.injector});
            return;
        }
        this.message.set('pending');const mode=this.mode();
        await new Promise(resolve=>setTimeout(resolve,500));
        const outcome:DocumentSaveOutcome=mode==='accept'?{kind:'accepted',document:structuredClone(result.submission.document),checksConfirmed:true}:{kind:'rejected',reason:'validation',issues:[{path:path('number'),code:'simulated-order-rejection',message:'Simulated order rejection.',messageDescriptor:{id:'showcase.orderRejected'}}]};
        const applied=this.session.resolve(result.submission,outcome);
        if(applied&&outcome.kind==='accepted')this.store.acceptOrder(outcome.document);
        this.message.set(outcome.kind==='accepted'?'accepted':'rejected');
    }
    async discard():Promise<void>{
        if(this.session.locked||this.confirming())return;
        this.confirming.set(true);
        try{const result=await this.session.requestDiscard(this.t('orderEditor'),async()=>window.confirm(this.t('confirm')));
            if(result==='allowed')this.view.set(updateFormInteraction(this.view(),{kind:'reset'}));
            this.message.set(result==='allowed'?'discarded':'cancelled');
        }finally{this.confirming.set(false);}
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
        const q={...this.queryState(),offset:0};
        for(const change of changes){const input=this.listQuery().inputs.find(input=>input.id===change.id);if(!input||(input.choices&&!input.choices.some(item=>item.value===change.value)))continue;(q as unknown as Record<string,string|number>)[change.id]=change.value;}
        this.queryState.set(q);
    }
    pageChange(intent:ListPageChange):void{const page=this.page();if(intent.direction==='next'?page.next:page.previous)this.queryState.update(q=>({...q,offset:page.offset+(intent.direction==='next'?5:-5)}));}
    selection(intent:ListSelectionChange):void {if(this.page().rows.some(row=>row.id===intent.key))this.selected.update(keys=>intent.selected?[...new Set([...keys,intent.key])]:keys.filter(key=>key!==intent.key));}
    range(intent:ListSelectionRangeChange):void {const visible=new Set(this.page().rows.map(row=>row.id));this.selected.update(keys=>[...new Set([...keys,...intent.keys.filter(key=>visible.has(key))])]);}
    readonly list=computed<ListGridContext>(()=>({id:'orders',label:this.t('orders'),selectable:true,columns:[{id:'number',field:'number',label:this.t('order_number')},{id:'customer',field:'customer',label:this.t('order_customer_id')},{id:'date',field:'date',label:this.t('order_date'),valueFormat:{kind:'date'}},{id:'status',field:'status',label:this.t('order_status')},{id:'total',field:'total',label:this.t('orderTotal'),valueFormat:this.money}],rows:this.page().rows.map(order=>({key:order.id,label:order.id,values:{number:order.number,customer:this.customer(order.customer_id),date:order.date,status:this.t('orderStatus_'+order.status),total:orderTotal(orderDocument(order))}}))}));
    open(id:string):void {if(this.store.orders().some(order=>order.id===id))this.route.set({kind:'order',id});}
    consult(kind:'delivery'|'invoice',id:string):void {if((kind==='delivery'?this.store.deliveries:this.store.invoices).some(row=>row.id===id))this.route.set({kind,id});}
    readonly readOrder=computed(()=>this.route().kind==='order'&&this.route().id!=='PED-001'?this.store.orders().find(row=>row.id===this.route().id):undefined);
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
        const add=(kind:'order'|'delivery'|'invoice',ids:readonly string[])=>grids.push({kind,context:relation('consult-'+kind,t(kind==='order'?'orders':kind==='delivery'?'deliveries':'invoices'),t('recordId'),ids)});
        if(order){add('delivery',this.store.deliveries.filter(row=>row.order_ids.includes(order.id)).map(row=>row.id));add('invoice',this.store.invoices.filter(row=>row.order_ids.includes(order.id)).map(row=>row.id));}
        if(delivery){add('order',delivery.order_ids);add('invoice',delivery.invoice_ids);}
        if(invoice){add('order',invoice.order_ids);add('delivery',invoice.delivery_ids);}
        return {id:record.id,label,grids,...consultation('sales-consult-form',label,fields,[{id:'back',label:t('backToOrders'),enabled:true}],grids.map(grid=>({id:grid.kind,label:grid.context.label})))};
    });
    consultationAction(id:string):void {if(id==='back')this.route.set({kind:'list',id:''});}
    relatedOpen(kind:'order'|'delivery'|'invoice',id:string):void {
        if(!this.consultationRecord()?.grids.some(grid=>grid.kind===kind&&grid.context.rows.some(row=>row.key===id)))return;
        if(kind==='order')this.open(id);else this.consult(kind,id);
    }
    readonly deliveries=computed<ListGridContext>(()=>({id:'order-deliveries',label:this.t('deliveries'),selectable:true,columns:[{id:'id',field:'id',label:this.t('recordId')},{id:'date',field:'date',label:this.t('order_date'),valueFormat:{kind:'date'}},{id:'orders',field:'orders',label:this.t('orders')},{id:'invoices',field:'invoices',label:this.t('invoices')}],rows:this.store.deliveries.filter(row=>row.order_ids.includes('PED-001')).map(row=>({key:row.id,label:row.id,values:{id:row.id,date:row.date,orders:row.order_ids.join(', '),invoices:row.invoice_ids.join(', ')}}))}));
    readonly invoices=computed<ListGridContext>(()=>({id:'order-invoices',label:this.t('invoices'),selectable:true,columns:[{id:'id',field:'id',label:this.t('recordId')},{id:'date',field:'date',label:this.t('order_date'),valueFormat:{kind:'date'}},{id:'orders',field:'orders',label:this.t('orders')},{id:'deliveries',field:'deliveries',label:this.t('deliveries')},{id:'total',field:'total',label:this.t('orderTotal'),valueFormat:this.money}],rows:this.store.invoices.filter(row=>row.order_ids.includes('PED-001')).map(row=>({key:row.id,label:row.id,values:{id:row.id,date:row.date,orders:row.order_ids.join(', '),deliveries:row.delivery_ids.join(', '),total:row.total}}))}));
}
