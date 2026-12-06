// Adapter for the installed ListGrid representation, not a public DOM contract.
// Keys are semantic identities; the current data attribute is a temporary QA bridge.
export const recordRows = scope => scope.locator('[data-row-key]');
export const recordRow = (scope, key) => scope.locator(`[data-row-key=${JSON.stringify(key)}]`);
export const recordKeys = scope => recordRows(scope).evaluateAll(rows => rows.map(row => row.dataset.rowKey));
