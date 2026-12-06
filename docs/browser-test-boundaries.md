# Browser test boundaries (SC-12)

Functional consumer tests should exercise public behavior: accessible actions,
field labels, stable record/collection identities, exact values, state transitions,
validation, focus, selection, pagination and navigation. Do not prescribe an
internal HTML tree to test a business operation.

The catalog and sales tests use accessible menu destinations and field identities.
Record counts and order use the current `data-row-key` marker via the test-only
adapter in `tests/grid-locators.mjs`. The row key is part of the public grid model;
the DOM attribute is not asserted to be a public presentation contract. The
adapter is a temporary boundary until replaceable grid presentations supply a
supported, representation-neutral way to address records. It must not be used by
application code. Named grid regions and existing accessible control roles also
remain expectations of the installed representation, not of all future themes.

Keep assertions for empty results, related identities, read-only fields, focus,
exact numbers, document snapshots, session continuity and independent selection.
Preserve the desktop/mobile viewport and horizontal-scroll checks: these validate
an intentional property of the installed presentation. Keep screenshots and
specific shell/control assertions in the gallery and diversity tests.

The customer and i18n suites retain some native table/row locators, including
checks of retained DOM node identity after row operations or language changes.
The menu policy suite still checks the current disclosure structure and retained
open state. Revisit these remaining structural assumptions with FORM, GRID and
MENU presentation work; do not remove their behavioral or visual assertions.
A passed browser suite is not visual acceptance or WCAG certification.
