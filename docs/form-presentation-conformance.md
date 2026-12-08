# External form presentation conformance (CONFORMANCE-001G3B1)

Historical increment record. For current registrations, exception dispositions
and acceptance status, see [theme conformance](theme-conformance.md).

The Showcase Custom theme now registers consumer-owned `formTabs`, `formGroup`
and `formText` presentations, in addition to its existing frame. The local
Cyberpunk composition uses the same tab presentation with its own styling.
No AUR package, document definition, layout, validation plan, session, business
rule or package provenance is changed by this increment.

The tabs use the host's public IDs, selected state and admitted request callback.
Native tab buttons provide roving tabindex, horizontal arrow navigation with
wraparound, Home and End. The presentation implements the public focus and
active-tab methods and projects the retained panels exactly once. Groups retain
native fieldset/legend semantics. Passive text displays the context's literal or
already localized text; AUR retains ownership of help IDs, visibility and the
empty-state decision. The theme does not manufacture feedback or editing events.

The former SC-06 / FORM-001 tab and group rules now target only markup created
by these consumer-owned presentations. The Cyberpunk tab edge also belongs to
consumer-owned markup. The invalid-control exception and the menu exceptions
remain unchanged pending the relevant presentation increments. Other ports are
still deliberately resolved through the existing fallback chain; this increment
is not evidence of full external-theme coverage.

Focused browser cases exercise the actual Clientes document, accessible help,
retained edit node and draft, native keyboard behavior, tab/panel identities,
focus during theme transitions and narrow viewport overflow. Existing diversity,
Clientes and orders suites remain regression coverage. Automated tests do not
constitute final visual or accessibility approval; that is a separate milestone.
