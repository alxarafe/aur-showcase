# External menu presentation conformance (CONFORMANCE-001G3B2)

Historical increment record. For current registrations, exception dispositions
and acceptance status, see [theme conformance](theme-conformance.md).

Showcase Custom and the local Cyberpunk composition now register `menu` and
`menuOverflow` through the public AUR facade. Both use the same local
implementations, independently decorated by their selected visual theme.
Default and the other packaged themes retain their existing resolution.

The menu renders a named navigation region, native lists, summary disclosures,
buttons and links. Its immutable context supplies stable identities, hierarchy,
current state, expanded state, effective permissions and the request callback.
The theme owns layout and DOM only. Native disclosure clicks send an explicit
desired state, unexpected native toggles are reconciled, disabled groups remain
inspectable, and disabled activations are unavailable. Link clicks forward the
live event with href, target and download preserved; the presentation cancels
rejected requests. AUR retains admission and item epochs. The actual Showcase
menus contain action destinations, not external links; live link coverage remains
in AUR's dedicated installed-package tests rather than introducing demo routes.

The overflow frame displays the public translated toggle and close labels and
projects the retained content exactly once. It implements logical focus methods;
AUR owns placement, open state, Escape and focus restoration. Menu focus tracks
item identity and disclosure/activation separately. No document, route, menu
policy, business action, package version or lockfile changes in this increment.

The former SC-06 / MENU-001 CSS exceptions are replaced with a shell-owned
region wrapper, inherited presentation variables and local menu classes.
No production selector targets the runtime menu view, its lists or its controls.
Tests use accessible names and stable menu identities. `tests/menu-locators.mjs`
is a test-only adapter for the existing neutral and local native disclosure DOM,
not a runtime API; the assertions of hierarchy, open state and responsive
geometry are retained. The form's invalid-state CSS exception and other
presentation fallbacks remain separate work.

Focused browser cases cover an actual customer draft, logical disclosure and
activation focus across theme replacements, retained nodes between themes that
share the implementation, open overflow, keyboard close, disabled account
actions and current destination. Existing menu, diversity, business, orders,
regional and gallery checks remain regression coverage. Automated Chromium
checks do not establish final visual or accessibility approval.
