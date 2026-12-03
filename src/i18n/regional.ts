import type { AurValueFormat } from '@alxarafe/ui-runtime';
// Exact canonical strings, never converted through Number or parsed from presentation.
export const regionalSamples: readonly { id: string; value: string; format: AurValueFormat }[] = [
    { id: 'INTEGER', value: '18446744073709551615', format: { kind: 'integer' } },
    { id: 'DECIMAL', value: '1234567.5000', format: { kind: 'decimal' } },
    { id: 'CURRENCY / EUR', value: '1234.5000', format: { kind: 'currency', currency: 'EUR', currencyDisplay: 'code' } },
    { id: 'PERCENT / ratio', value: '0.1250', format: { kind: 'percent', input: 'ratio' } },
    { id: 'PERCENT / percentage', value: '12.50', format: { kind: 'percent', input: 'percentage' } },
    { id: 'DATE', value: '2026-12-03', format: { kind: 'date' } },
    { id: 'TIME', value: '14:30:45.1234567', format: { kind: 'time', hourCycle: 'h23' } },
    { id: 'DATETIME / Europe/Madrid', value: '2026-12-03T14:30:45.1234567+00:00', format: { kind: 'datetime', zone: 'convert', timeZone: 'Europe/Madrid', hourCycle: 'h23' } },
    { id: 'DATETIME / preserve-offset', value: '2026-12-03T14:30:45.1234567+00:00', format: { kind: 'datetime', zone: 'preserve-offset', hourCycle: 'h23' } },
];
