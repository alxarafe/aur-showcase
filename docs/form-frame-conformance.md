# External form structure and grid frames (CONFORMANCE-001G3B4A)

Historical increment record. For current registrations, exception dispositions
and acceptance status, see [theme conformance](theme-conformance.md).

Showcase Custom supplies the remaining form presentations (`formBody`,
`formSection`, `formActions`) and both projecting grid frames (`listGrid`,
`detailGrid`). The body emits the supplied heading identity and the section
uses the supplied heading, content and expansion state. Every projecting
presentation renders its retained content exactly once. Action admission,
collapse state, document lifetimes, table content and cell editing remain
runtime or application responsibilities. Focus methods refer exclusively to
consumer-owned controls; no AUR private DOM selectors are used in production.

The order workspace exercises the actual body, enabled and disabled actions,
collapsible sections, list selection, exact decimal drafts, detail frames and
related FormSlot content across theme changes. The existing suite retains its
business and accessibility assertions. Grid internals deliberately still use
the registered fallback presentations in this unit; the six internal grid
ports are a separate step. Manual visual review remains outstanding.
