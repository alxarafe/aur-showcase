/** Exact base-ten arithmetic. Number is used only for bounded scale counters, never magnitudes. */
interface Decimal { coefficient: bigint; scale: number; }
function parse(text: string): Decimal {
    if (!/^[+-]?\d{1,38}(?:\.\d{1,4})?$/.test(text)) throw new Error('Unsupported decimal');
    const [whole,fraction=''] = text.split('.');
    return { coefficient:BigInt(whole+fraction), scale:fraction.length };
}
const power = (scale:number) => 10n ** BigInt(scale);
function render(coefficient:bigint,scale:number):string {
    const sign=coefficient<0n?'-':''; const digits=(coefficient<0n?-coefficient:coefficient).toString().padStart(scale+1,'0');
    return sign+digits.slice(0,-scale)+'.'+digits.slice(-scale);
}
/** Nonnegative business amounts round half up once per line to two currency decimals. */
export function lineAmount(quantity:string,price:string,discount:string):string | null {
    try {
        const q=parse(quantity),p=parse(price),d=parse(discount);
        if(q.coefficient<=0n || p.coefficient<0n || d.coefficient<0n || d.coefficient>100n*power(d.scale)) return null;
        const coefficient=q.coefficient*p.coefficient*(100n*power(d.scale)-d.coefficient);
        const scale=q.scale+p.scale+d.scale+2;
        const cents=scale>2 ? (coefficient+power(scale-2)/2n)/power(scale-2) : coefficient*power(2-scale);
        return render(cents,2);
    } catch { return null; }
}
export function sumAmounts(amounts:readonly (string|null)[]):string|null {
    if(!amounts.length || amounts.some(value=>value===null)) return null;
    return render(amounts.reduce((sum,value)=>sum+BigInt(value!.replace('.','')),0n),2);
}
