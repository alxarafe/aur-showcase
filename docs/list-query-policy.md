# Showcase list query policy (SC-08 / SC-09)

Catalogs and sales orders use immediate queries: `queryChange` applies an accepted
change to application state and resets the page only when the effective query
changes. `queryApply` submits the current input snapshot through the same policy;
reapplying unchanged values preserves paging and selection. There is no separate
query draft or network request in this simulated consumer. The Apply action remains
available through the public ListGrid contract.

The local pure helpers in `src/business/list-state.ts` share query validation,
paging intents and additive selection. They do not own signals, sessions, routing,
filtering, sorting or persistence. Each catalog retains its independent query,
selection and detail; orders retain their separate state. Both validate current
page size and direction and accept selection intents only for visible identities.
Selection outside the current page is retained. Filtering and stable sorting remain
in the respective business projections, including their existing search semantics.

AUR remains unchanged. Browser tests exercise repeated Apply on the second page
of both kinds of list. Unit tests cover no-op identity, invalid intents and stable
selection. Future changes to query semantics require an explicit policy decision.
