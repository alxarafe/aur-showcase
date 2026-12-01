# AUR-API-003 — Application row labels in bindDocumentEditor

Status: observed public binding limitation; no workaround or AUR modification.

`bindDocumentEditor` creates collection row presentation labels as `Row ` followed
by the stable row key. Collection options accept label/columns/cell presentation
but no public row-label callback. The showcase therefore exposes native keyed
row labels, including generated UUID-based keys after Add row. This is useful for
identity review but unsuitable as a final customer-facing row label.

Reproduce: add a Clientes address and inspect the row's accessible field/action
names. Removing the preceding row preserves the new row key and its DOM controls.

A separate AUR task could consider application-supplied accessible row labels,
with duplicate-label disambiguation and stable keyed identity. The showcase does
not replace the binding, rewrite DOM labels or use positions as identity.
