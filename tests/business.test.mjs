import test from 'node:test';
import assert from 'node:assert/strict';
import { SEEDS, CATALOG_IDS, EMPTY_QUERY, catalogPage, acceptedCustomer, related } from '../src/business/catalogs.ts';
import { initialDocument } from '../src/clientes/values.ts';
test('deterministic normalized catalogs retain duplicate descriptions, exact values and valid foreign identities', () => {
    assert.deepEqual(CATALOG_IDS.map(id=>SEEDS[id].length),[6,4,4,12]);
    for(const id of CATALOG_IDS) assert.equal(new Set(SEEDS[id].map(row=>row.id)).size,SEEDS[id].length);
    assert.equal(SEEDS.families[0].description,SEEDS.families[1].description);
    assert.notEqual(SEEDS.families[0].id,SEEDS.families[1].id);
    for(const row of SEEDS.articles) {
        assert(SEEDS.families.some(f=>f.id===row.familia_id));assert(SEEDS.suppliers.some(s=>s.id===row.proveedor_id));
        assert.equal(Object.hasOwn(row,'familyDescription'),false); assert.equal(Object.hasOwn(row,'supplierDescription'),false);
    }
    assert.equal(SEEDS.articles[0].price,'9007199254740993.1250');assert.equal(SEEDS.articles[0].stock,'18446744073709551615');
});
test('five-row pages, empty result and page clamp apply after filtering; related identity and description have separate semantics', () => {
    const query=(changes={})=>({...EMPTY_QUERY,...changes});
    assert.deepEqual([0,5,10].map(offset=>catalogPage(SEEDS,'articles',query({offset})).rows.length),[5,5,2]);
    assert.equal(catalogPage(SEEDS,'articles',query({search:' HERRAMIENTAS '})).total,6);
    for(const family of ['FAM-001','FAM-002']) {
        const page=catalogPage(SEEDS,'articles',query({family}));assert.equal(page.total,3);
        assert(page.rows.every(row=>row.familia_id===family));
    }
    assert.equal(catalogPage(SEEDS,'articles',query({family:'FAM-001',supplier:'PRO-002'})).total,0);
    const empty=catalogPage(SEEDS,'articles',query({search:'unmatched',offset:10}));
    assert.deepEqual([empty.total,empty.offset,empty.next,empty.previous],[0,0,false,false]);
    const active=catalogPage(SEEDS,'articles',query({status:'active',offset:999}));
    assert.equal(active.total,10); assert.equal(active.offset,5);assert(active.rows.every(row=>row.active));
});
test('sorting by related description uses a stable identity tie-break in both directions without mutating seeds', () => {
    const all=(sort)=>[0,5,10].flatMap(offset=>catalogPage(SEEDS,'articles',{...EMPTY_QUERY,sort,offset}).rows);
    for(const sort of ['family','family-desc','description','description-desc']) {
        const rows=all(sort); assert.equal(new Set(rows.map(row=>row.id)).size,12);
        for(let i=1;i<rows.length;i++) {
            const a=sort.startsWith('family')?related(SEEDS,rows[i-1]).familyDescription:rows[i-1].description;
            const b=sort.startsWith('family')?related(SEEDS,rows[i]).familyDescription:rows[i].description;
            if(a===b) assert(rows[i-1].id<rows[i].id); else assert(sort.endsWith('-desc')?a>b:a<b);
        }
    }
    assert.equal(SEEDS.articles[0].id,'ART-001');
});
test('accepted CLI-001 projection updates committed fields by stable identity and preserves decimal strings and other records', () => {
    const document=structuredClone(initialDocument);
    document.properties.name.input.value='Cliente aceptado';document.properties.code.input.value='NUEVO-CODIGO';
    document.properties.credit.input.value='1234.50';document.properties.active.input.value=false;
    const next=acceptedCustomer(SEEDS,document);
    assert.deepEqual(next.customers[0],{id:'CLI-001',code:'NUEVO-CODIGO',description:'Cliente aceptado',credit:'1234.50',active:false});
    assert.equal(next.customers[1],SEEDS.customers[1]);assert.equal(next.articles,SEEDS.articles);assert.equal(SEEDS.customers[0].description,'Taller del Norte');
    document.properties.credit.input={kind:'raw',text:'bad'};assert.equal(acceptedCustomer(SEEDS,document),SEEDS);
});

test('new customer projection appends exactly once and never uses an editable code as identity', () => {
    const document=structuredClone(initialDocument);
    document.properties.code.input.value='CLI-001';
    document.properties.name.input.value='Cliente nuevo';
    const created=acceptedCustomer(SEEDS,document,'CLI-007',true);
    assert.equal(created.customers.length,7);
    assert.equal(created.customers.at(-1).id,'CLI-007');
    assert.equal(created.customers.at(-1).code,'CLI-001');
    assert.equal(created.customers[0],SEEDS.customers[0]);
    assert.equal(acceptedCustomer(created,document,'CLI-007',true),created);
    assert.equal(acceptedCustomer(SEEDS,document,'CLI-007'),SEEDS);
    document.properties.name.input.value='Cliente actualizado';
    assert.equal(acceptedCustomer(created,document,'CLI-007').customers.at(-1).description,'Cliente actualizado');
});
