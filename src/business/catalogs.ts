import type { DocumentObject } from '@alxarafe/aur';
export type CatalogId = 'customers' | 'suppliers' | 'families' | 'articles';
export interface Master { readonly id: string; readonly description: string; readonly active: boolean; }
export interface Customer extends Master { readonly code: string; readonly credit: string; }
export interface Supplier extends Master { readonly email: string; }
export interface Article extends Master { readonly familia_id: string; readonly proveedor_id: string; readonly price: string; readonly stock: string; }
export interface Catalogs { readonly customers: readonly Customer[]; readonly suppliers: readonly Supplier[]; readonly families: readonly Master[]; readonly articles: readonly Article[]; }
export const CATALOG_IDS: readonly CatalogId[] = ['customers','suppliers','families','articles'];
export const SEEDS: Catalogs = {
    customers: ['Taller del Norte','Estudio del Río','Cooperativa del Sur','Servicios del Valle','Comercial del Este','Almacén del Oeste'].map((description,i) => ({
        id: `CLI-00${i+1}`, code: `CLI-00${i+1}`, description, active: i !== 4, credit: i === 0 ? '2500.00' : `${(i+1)*1000}.0000`,
    })),
    suppliers: ['Suministros Sierra','Distribuciones Costa','Materiales Prado','Componentes Vega'].map((description,i) => ({
        id: `PRO-00${i+1}`, description, active: i !== 3, email: `proveedor${i+1}@example.com`,
    })),
    families: [
        { id:'FAM-001', description:'Herramientas', active:true },
        { id:'FAM-002', description:'Herramientas', active:true },
        { id:'FAM-003', description:'Consumibles', active:true },
        { id:'FAM-004', description:'Repuestos', active:false },
    ],
    articles: ['Martillo','Taladro','Destornillador','Llave','Broca','Alicates','Tornillo','Guante','Cinta','Filtro','Junta','Rodamiento'].map((description,i) => ({
        id:`ART-${String(i+1).padStart(3,'0')}`, description, active: i !== 9 && i !== 11,
        familia_id:`FAM-00${i%4+1}`, proveedor_id:`PRO-00${i%4+1}`,
        price: i === 0 ? '9007199254740993.1250' : `${i+1}.5000`, stock: i === 0 ? '18446744073709551615' : String((i+1)*7),
    })),
};
export interface CatalogQuery { readonly search: string; readonly status: string; readonly sort: string; readonly family: string; readonly supplier: string; readonly offset: number; }
export const EMPTY_QUERY: CatalogQuery = { search:'', status:'all', sort:'id', family:'', supplier:'', offset:0 };
export const PAGE_SIZE = 5;
export function related(catalogs: Catalogs, row: Master): Record<string,string> {
    if (!('familia_id' in row)) return {};
    const article = row as Article;
    return { familyDescription: catalogs.families.find(f => f.id === article.familia_id)?.description ?? '',
        supplierDescription: catalogs.suppliers.find(s => s.id === article.proveedor_id)?.description ?? '' };
}
const compare = (a: string,b: string) => a < b ? -1 : a > b ? 1 : 0;
export function catalogPage(catalogs: Catalogs, id: CatalogId, query: CatalogQuery) {
    const term = query.search.trim().normalize('NFC').toLocaleLowerCase('es');
    const rows = catalogs[id].filter(row => {
        const article = row as Article;
        return (query.status === 'all' || row.active === (query.status === 'active')) &&
            (id !== 'articles' || ((!query.family || article.familia_id === query.family) && (!query.supplier || article.proveedor_id === query.supplier))) &&
            (!term || [row.id, row.description, ...Object.values(related(catalogs,row))].some(text => text.normalize('NFC').toLocaleLowerCase('es').includes(term)));
    }).sort((a,b) => {
        const key = query.sort.replace(/-desc$/,'');
        const value = (row: Master) => key === 'description' ? row.description : key === 'family' ? related(catalogs,row)['familyDescription'] : key === 'supplier' ? related(catalogs,row)['supplierDescription'] : row.id;
        return compare(value(a),value(b)) * (query.sort.endsWith('-desc') ? -1 : 1) || compare(a.id,b.id);
    });
    const offset = Math.min(Math.max(0, Math.floor(query.offset/PAGE_SIZE)*PAGE_SIZE), Math.max(0,Math.floor((rows.length-1)/PAGE_SIZE)*PAGE_SIZE));
    return { rows:rows.slice(offset,offset+PAGE_SIZE), total:rows.length, offset, pageSize:PAGE_SIZE, previous:offset>0, next:offset+PAGE_SIZE<rows.length };
}
/** Project only an applied, accepted document, by its application identity (never by editable code). */
export function acceptedCustomer(catalogs: Catalogs, document: DocumentObject, id = 'CLI-001', create = false): Catalogs {
    const value = (name: string) => { const node = document.properties[name]; return node?.kind === 'field' && node.input.kind === 'value' ? node.input.value : undefined; };
    const code = value('code'), description = value('name'), active = value('active'), credit = value('credit');
    if (typeof code !== 'string' || typeof description !== 'string' || typeof active !== 'boolean' || typeof credit !== 'string') return catalogs;
    const exists = catalogs.customers.some(row => row.id === id);
    if (exists === create) return catalogs;
    const record = { id, code, description, active, credit };
    return { ...catalogs, customers: create ? [...catalogs.customers, record] :
        catalogs.customers.map(row => row.id === id ? record : row) };
}
