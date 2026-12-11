/** Exact base-ten arithmetic. Number is used only for bounded scale counters, never magnitudes. */
import { createAurMoneyProfile, validateField, type DecimalFieldDefinition, type AurMoneyDecimalPolicy } from '@alxarafe/aur';

// One business definition drives document validation and calculation admission.
const decimalRule = (minimum: string, maximum?: string): DecimalFieldDefinition => ({
    type: 'DECIMAL', required: true, nullable: false, allowExponent: false,
    constraints: { minimum: { value: minimum }, ...(maximum === undefined ? {} : { maximum: { value: maximum } }), scale: 4, precision: 38 },
});
// All orders in this demo settle in EUR. Unit prices carry two extra decimal places.
export const ORDER_MONEY = { currency: 'EUR', currencyPosition: 'after' } as const;
export const ORDER_PRICE_MONEY = { ...ORDER_MONEY, precision: 2 } as const;
export const ORDER_PRICE_POLICY = {
    required: true, nullable: false, allowExponent: false,
    constraints: { minimum: { value: '0' }, precision: 38 },
} satisfies AurMoneyDecimalPolicy;
export const ORDER_DECIMAL_RULES = Object.freeze({
    quantity: decimalRule('0.0001'),
    price: createAurMoneyProfile(ORDER_PRICE_MONEY, ORDER_PRICE_POLICY).definition,
    discount: decimalRule('0', '100'),
});

type DecimalField = keyof typeof ORDER_DECIMAL_RULES;
interface Decimal { coefficient: bigint; scale: number; }
function parse(text: string, name: DecimalField): Decimal | null {
    const result = validateField({
        definition: ORDER_DECIMAL_RULES[name], input: { kind: 'raw', text },
        path: [{ kind: 'property', name }],
    });
    if (result.state !== 'valid' || result.parsed.kind !== 'value' || typeof result.parsed.value !== 'string') return null;
    // The public validator admits the lexeme and constrains its normalized value.
    // Normalize only the arithmetic operand; preserve the document's exact spelling.
    const [whole, fraction = ''] = result.parsed.value.split('.');
    const significantFraction = fraction.replace(/0+$/, '');
    const sign = whole.startsWith('-') ? -1n : 1n;
    const digits = (whole.replace(/^[+-]/, '') + significantFraction).replace(/^0+/, '') || '0';
    return { coefficient: sign * BigInt(digits), scale: significantFraction.length };
}
const power = (scale:number) => 10n ** BigInt(scale);
function render(coefficient:bigint,scale:number):string {
    const sign=coefficient<0n?'-':''; const digits=(coefficient<0n?-coefficient:coefficient).toString().padStart(scale+1,'0');
    return sign+digits.slice(0,-scale)+'.'+digits.slice(-scale);
}
/** Nonnegative business amounts round half up once per line to two currency decimals. */
export function lineAmount(quantity:string,price:string,discount:string):string | null {
    try {
        const q=parse(quantity,'quantity'),p=parse(price,'price'),d=parse(discount,'discount');
        if(!q || !p || !d) return null;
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
