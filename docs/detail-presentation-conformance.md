# External detail grid presentations

Historical increment record. For current registrations, exception dispositions
and acceptance status, see [theme conformance](theme-conformance.md).

Showcase Custom supplies all three detail grid interior ports: `detailGridBody`,
`detailRowActions`, and `detailCollectionActions`. The two action ports share
one independently authored presentation because their public contract is identical.
The body is an independently styled semantic table with a named scroll region.

Each cell and row-action placement is forwarded exactly once, unchanged, to
`AurDetailGridPlacement`. Rows and cells are tracked by their supplied keys.
The application retains its document and business rules; AUR retains ownership
of the editor fragments, action admission, feedback, and focus coordination.
The presentation does not interpret values, create editors, mutate a collection,
or derive enabled actions. The region preserves the supplied description ID.
All captions and accessible labels are taken from the current public context.

The browser probes use the existing order workspace to check exact decimal
input and logical editor/region focus across replacement, read-only totals,
controlled add/reorder/remove actions, stable row keys, empty/repopulated
collections, and bounded page width. Existing regression tests remain intact.
No claim of manual visual or accessibility acceptance is made by these probes.

## Caret contract boundary

The full Showcase Custom/Default transition replaces both the detail body and
the editor implementation. The editor contract guarantees logical role focus,
not transfer of a native text selection between different components. The probe
checks retirement of the old native editor in both directions, the exact text,
the document, and actual focus. It separately checks native node identity and
backward text selection across Default/Alternative transitions, where the
editor implementation is unchanged. Upstream
`detail-grid-body-presentation.spec.mjs` retains its dedicated same-native-node
caret coverage when only the body is replaced. No production code is changed
to compensate for an unspecified cross-editor selection transfer. Supporting
that transfer would be a separate runtime enhancement.
