# External value editor presentation (CONFORMANCE-001G3B3B)

Historical increment record. For current registrations, exception dispositions
and acceptance status, see [theme conformance](theme-conformance.md).

Showcase Custom registers its own editor for the thirteen public `EDITOR_KEYS`.
The representation handles exact single-line and multiline text, boolean,
selection, native date/time assistance and host-selected renderer attachments.
It uses the context's stable surface identities, translated labels, access
metadata and observations. It never parses or owns document values, selects a
renderer implementation, synthesizes an option or emits a second edit channel.
Paging uses the supplied state, translated labels and existing error reference.

The native controls own their CSS and invalid styling; delegated renderers are
placed in a consumer-owned surface whose invalid state is also visible. The
SC-06 global descendant selector for invalid AUR form controls is removed.
No external renderer DOM is styled by the new presentation. Standalone list
query artifacts continue to use their existing public scalar route; this work
does not redefine that route or the eleven field artifact implementations.

Logical focus, native reconciliation and renderer reconciliation use public
presentation methods. A changed implementation legitimately remounts its native
controls. The existing tests retain their actual field host, exact document,
focus and navigation guarantees and check native node identity within the same
implementation, rather than expecting retired editor nodes to survive. No
caret transfer between different implementations is claimed.

Focused Chromium scenarios exercise real Clientes fields, incomplete exact
decimal text, invalid cues and error descriptions, language updates without a
remount, optional control delegation, lossless fallback and native date
assistance. Existing form, menu, presence, feedback, customer, i18n and order
regressions remain. Not every registered key has a corresponding Showcase
fixture; whole-theme AUR conformance supplies separate upstream coverage.
Manual visual acceptance and exhaustive accessibility checks remain separate.
