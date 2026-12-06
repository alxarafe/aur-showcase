import { Component, computed, inject, input, output, signal } from '@angular/core';
import { ListGrid, FormComposition, FormSlot, AurFormatter, type ListGridContext, type ListQuery, type ListQueryChange, type ListPageChange, type ListSelectionChange, type ListSelectionRangeChange, type GridColumn } from '@alxarafe/aur';
import { ShowcaseText } from '../i18n/catalogs';
import { BusinessStore } from './store';
import { consultation } from './consultation';
import { EMPTY_QUERY, catalogPage, related, type CatalogId, type CatalogQuery, type Article, type Customer } from './catalogs';
interface View { readonly query: CatalogQuery; readonly selected: readonly string[]; readonly detail?: string; }
@Component({
    selector:'showcase-catalog', imports:[ListGrid, FormComposition, FormSlot],
    template:`<section [attr.aria-label]="t(catalog())" data-testid="catalog-workspace">
        <h2>{{ t(catalog()) }}</h2><p>{{ t('businessSimulation') }}</p>
        <p data-testid="selected-records">{{ t('selectedRecords') }}: {{ view().selected.join(', ') || '—' }}</p>
        <aur-list-grid [context]="grid()" [query]="query()" [paging]="page()" [selectedKeys]="view().selected" [regionalCounts]="true"
            (queryChange)="queryChange($event)" (queryApply)="apply($event)" (pageChange)="pageChange($event)"
            (selectionChange)="select($event)" (selectionRangeChange)="range($event)" (rowSelected)="open($event)" />
        @if (detail(); as row) {
            <section data-testid="catalog-detail" [attr.aria-label]="t('recordDetail')">
                <h3>{{ t('recordDetail') }} · {{ row.id }}</h3><p>{{ t('readOnlyRecord') }}</p>
                @if (recordForm(); as form) {
                    <aur-form [definition]="form.definition" [contexts]="form.contexts" [layout]="form.layout" [readOnly]="true" (actionSelected)="recordAction($event)">
                        <ng-template aurFormSlot="exact">@if (article(); as item) { <code>{{ item.price }}</code><code>{{ item.stock }}</code> }</ng-template>
                    </aur-form>
                }
            </section>
        }
    </section>`,
    styles:[`:host{display:block;min-width:0}[hidden]{display:none!important}dl{display:grid;grid-template-columns:minmax(5rem,1fr) minmax(0,3fr);gap:.5rem}dd{margin:0;overflow-wrap:anywhere}code{display:block;overflow-wrap:anywhere}button{font:inherit;max-width:100%;white-space:normal}`],
})
export class CatalogWorkspace {
    readonly catalog = input.required<CatalogId>();
    readonly catalogChange = output<CatalogId>();
    readonly editCustomer = output<void>();
    readonly store = inject(BusinessStore);
    readonly t = inject(ShowcaseText).t;
    readonly money = { kind:'currency', currency:'EUR', currencyDisplay:'code' } as const;
    readonly integer = { kind:'integer' } as const;
    private readonly views = signal<Record<CatalogId,View>>({ customers:{query:{...EMPTY_QUERY},selected:[]}, suppliers:{query:{...EMPTY_QUERY},selected:[]}, families:{query:{...EMPTY_QUERY},selected:[]}, articles:{query:{...EMPTY_QUERY},selected:[]} });
    readonly view = computed(() => this.views()[this.catalog()]);
    readonly page = computed(() => catalogPage(this.store.data(),this.catalog(),this.view().query));
    readonly detail = computed(() => this.store.data()[this.catalog()].find(row => row.id === this.view().detail));
    readonly article = computed(() => this.catalog() === 'articles' ? this.detail() as Article | undefined : undefined);
    readonly customer = computed(() => this.catalog() === 'customers' ? this.detail() as Customer | undefined : undefined);
    readonly email = computed(() => { const row = this.detail(); return row && 'email' in row ? String(row.email) : undefined; });
    readonly relations = computed(() => this.detail() ? related(this.store.data(),this.detail()!) : {});
    private readonly formatter=inject(AurFormatter);
    readonly recordForm=computed(()=>{
        const row=this.detail();if(!row)return undefined;
        const t=this.t, item=this.article(), customer=this.customer(), email=this.email();
        const fields=[{id:'recordId',label:t('recordId'),value:row.id},{id:'description',label:t('description'),value:row.description},{id:'recordStatus',label:t('recordStatus'),value:t(row.active?'enabled':'inactive')}];
        const actions=[{id:'close',label:t('closeRecord'),enabled:true}];
        if(item){
            const family=`${item.familia_id} · ${this.relations()['familyDescription']}`, supplier=`${item.proveedor_id} · ${this.relations()['supplierDescription']}`;
            fields.push({id:'family',label:t('families'),value:family},{id:'supplier',label:t('suppliers'),value:supplier},{id:'price',label:t('price'),value:this.formatter.format(item.price,this.money)},{id:'stock',label:t('stock'),value:this.formatter.format(item.stock,this.integer)});
            actions.push({id:'family',label:family,enabled:true},{id:'supplier',label:supplier,enabled:true});
        }
        if(customer)fields.push({id:'credit',label:t('credit'),value:this.formatter.format(customer.credit,this.money)});
        if(email)fields.push({id:'email',label:t('email'),value:email});
        return consultation('catalog-consult',t('recordDetail'),fields,actions,item?[{id:'exact',label:t('exact')}]:[]);
    });
    recordAction(id:string):void {
        const item=this.article();
        if(id==='close')this.update({detail:undefined});
        else if(id==='family'&&item)this.master('families',item.familia_id);
        else if(id==='supplier'&&item)this.master('suppliers',item.proveedor_id);
    }
    readonly query = computed<ListQuery>(() => {
        const q = this.view().query, t = this.t;
        const choice = (value:string,label:string) => ({ value,label });
        return { applyLabel:t('applyQuery'), inputs:[
            { id:'search', label:t('searchRecords'), value:q.search },
            { id:'status', label:t('recordStatus'), value:q.status, choices:[choice('all',t('allRecords')),choice('active',t('enabled')),choice('inactive',t('inactive'))] },
            { id:'sort', label:t('sortRecords'), value:q.sort, choices:['id','description','description-desc',...(this.catalog()==='articles'?['family','family-desc','supplier']:[])].map(value=>choice(value,t('sort_'+value))) },
            ...(this.catalog()==='articles' ? [
                { id:'family', label:t('familyFilter'), value:q.family, choices:[choice('',t('allRecords')),...this.store.data().families.map(row=>choice(row.id,`${row.description} [${row.id}]`))] },
                { id:'supplier', label:t('supplierFilter'), value:q.supplier, choices:[choice('',t('allRecords')),...this.store.data().suppliers.map(row=>choice(row.id,`${row.description} [${row.id}]`))] },
            ]:[]),
        ] };
    });
    readonly grid = computed<ListGridContext>(() => {
        const columns: GridColumn[] = ['recordId','description','recordStatus'].map((id,i)=>({ id,field:['id','description','status'][i],label:this.t(id) }));
        if(this.catalog()==='customers') columns.push({ id:'code',field:'code',label:this.t('code') },{ id:'credit',field:'credit',label:this.t('credit'),valueFormat:this.money });
        if(this.catalog()==='articles') columns.push(...[
            { id:'family',field:'familyDescription',label:this.t('families') }, { id:'supplier',field:'supplierDescription',label:this.t('suppliers') },
            { id:'price',field:'price',label:this.t('price'),valueFormat:this.money }, { id:'stock',field:'stock',label:this.t('stock'),valueFormat:this.integer },
        ]);
        return { id:this.catalog(), label:this.t(this.catalog()), selectable:true, emptyLabel:this.t('noRecords'), columns,
            rows:this.page().rows.map(row=>({ key:row.id,label:row.id,values:{ ...row,...related(this.store.data(),row), status:row.active?this.t('enabled'):this.t('inactive') } })) };
    });
    update(patch: Partial<View>, id=this.catalog()): void { this.views.update(views=>({...views,[id]:{...views[id],...patch}})); }
    queryChange(change: ListQueryChange): void { this.apply([change]); }
    apply(changes: readonly ListQueryChange[]): void {
        const inputs = this.query().inputs;
        const query = { ...this.view().query,offset:0 };
        for(const change of changes) {
            const control = inputs.find(input=>input.id===change.id);
            if(!control || (control.choices && !control.choices.some(choice=>choice.value===change.value))) continue;
            (query as unknown as Record<string,string|number>)[change.id]=change.value;
        }
        this.update({query});
    }
    pageChange(change: ListPageChange): void {
        const page=this.page();
        if(change.pageSize!==page.pageSize || (change.direction==='next'?!page.next:!page.previous)) return;
        this.update({query:{...this.view().query,offset:change.direction==='next'?page.offset+page.pageSize:page.offset-page.pageSize}});
    }
    select(change: ListSelectionChange): void {
        if(!this.page().rows.some(row=>row.id===change.key)) return;
        this.update({selected:change.selected?[...new Set([...this.view().selected,change.key])]:this.view().selected.filter(key=>key!==change.key)});
    }
    range(change: ListSelectionRangeChange): void {
        const visible=new Set(this.page().rows.map(row=>row.id));
        this.update({selected:[...new Set([...this.view().selected,...change.keys.filter(key=>visible.has(key))])]});
    }
    open(id:string): void {
        if(!this.store.data()[this.catalog()].some(row=>row.id===id)) return;
        if(this.catalog()==='customers' && id==='CLI-001') this.editCustomer.emit();
        else this.update({detail:id});
    }
    master(catalog:CatalogId,id:string): void {
        if(!this.store.data()[catalog].some(row=>row.id===id)) return;
        this.update({detail:id},catalog); this.catalogChange.emit(catalog);
    }
}
