import type { DocumentObject, EditorFeedback } from '@alxarafe/ui-runtime';

// Showcase-specific syntax constraints, not new runtime types or a validation engine.
// AUR remains responsible for required/null/type/length validation and document state.
export function isShowcaseEmail(text: string): boolean {
    if (text.length > 200 || /[^A-Za-z0-9._+%@-]/.test(text)) return false;
    const parts = text.split('@');
    if (parts.length !== 2) return false;
    const [local, domain] = parts;
    if (!local || !domain || local.length > 64 || local.startsWith('.') || local.endsWith('.') || local.includes('..')) return false;
    if (!/^[A-Za-z0-9._+%-]+$/.test(local)) return false;
    const labels = domain.split('.');
    return labels.length >= 2 && labels.every((label) =>
        label.length > 0 && label.length <= 63 && /^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/.test(label)) &&
        /^[A-Za-z]{2,63}$/.test(labels.at(-1)!);
}

export function isShowcasePhone(text: string): boolean {
    // Optional field. Nonempty values allow a leading + and single ASCII spaces only.
    if (text === '') return true;
    if (text.length > 40 || /[^+0-9 ]/.test(text) || !/^\+?[0-9]+(?: [0-9]+)*$/.test(text)) return false;
    const digits = text.replace(/[^0-9]/g, '');
    return digits.length >= 7 && digits.length <= 15;
}

export function contactFeedback(document: DocumentObject): readonly EditorFeedback[] {
    const feedback: EditorFeedback[] = [];
    for (const [name, accepts, message] of [
        ['email', isShowcaseEmail, 'Introduzca un correo con un dominio con punto, como pepe@dominio.es.'],
        ['phone', isShowcasePhone, 'Introduzca de 7 a 15 dígitos, con espacios y un + inicial opcional.'],
    ] as const) {
        const node = document.properties[name];
        if (node?.kind !== 'field') continue;
        const input = node.input;
        const text = input.kind === 'raw' ? input.text : input.kind === 'value' && typeof input.value === 'string' ? input.value : undefined;
        // Missing/nontext/empty required values and excessive lengths already have AUR feedback.
        if (text === undefined || (name === 'email' && (text.length < 3 || text.length > 200)) || (name === 'phone' && text.length > 40)) continue;
        if (!accepts(text)) feedback.push(Object.freeze({ source: 'local',
            messageDescriptor: Object.freeze({ id: `showcase.${name}Error` }),
            path: Object.freeze([Object.freeze({ kind: 'property' as const, name })]), message }));
    }
    return Object.freeze(feedback);
}
