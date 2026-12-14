# Theme boundary review — AUR-SHOWCASE-THEME-BOUNDARY-001

## Scope and evidence

Source review of the consumer with the HAL NR/1 distribution pinned in
`package-inventory.json` (`e62add31ce89670dae58abc618f1836bda351a13`).
The official Cyberpunk implementation was inspected in the earlier AUR source
snapshot; the installed archives were not available in the consumer source
bundle. Browser acceptance of this increment is pending. This record supplements
historical conformance reports rather than rewriting their original evidence.

## Findings and ownership

| Surface | Effective consumer registration / policy | Disposition |
| --- | --- | --- |
| Default | Installed definition plus `showcase-active` checkbox | Preserve until a deliberate migration of the optional-control example. |
| Alternative | Unmodified installed definition | Preserve independent presentation; remove consumer-imposed workspace cap. |
| Cyberpunk | Local `CyberShell`, `ShowcaseMenu`, `ShowcaseMenuOverflow`, `ShowcaseFormTabs`, `ActiveSwitch` | Restore the installed shell and typed menu; use the supported fallback for other ports unless a distinct upstream presentation is required. Validate placement, focus and keyboard operation before retiring local equivalents. |
| Vintage / HAL NR/1 | Unmodified installed definition | Legacy Navigation and typed menus are independent. Complete upstream typed-menu presentation; do not implement a replacement in Showcase. |
| High Contrast | Unmodified installed definition | Review independently; fallback is not itself a defect. |
| Showcase Custom | Local shell, panel, controls, editors and form/grid/menu/feedback ports | Retain as the explicit consumer extension example. |
| Customer Active field | `kind: 'control'`, domain `showcase-active` with exact values `[false, true]` | A `FieldBoolean` replacement alone will not affect this route. Establish an official BOOLEAN presentation for the document editing path before moving the demonstration to a separate consumer extension. Preserve absent, null, raw, blocked and focus behavior. |
| Workspace width | Consumer `.page-content` maximum of 1120px, local CyberShell maximum of 1240px, Default exception | Remove these consumer width caps in this increment. A shell remains free to define its own workspace geometry. |
| Settings and account | Default-specific template branch, CSS and menu placement policy | Generalize application-owned settings disclosure and review account placement against the regions supported by each shell. Keep overflow accessible. |
| Native application controls and metrics | Consumer-owned markup and semantic token fallbacks | Review token consumption and theme-compatible styling separately; do not target private AUR DOM. |

## Acceptance boundaries

- Preserve the consumer's routing, menu identity, document state, exact numbers,
  focus, permission guards, and the explicit Showcase Custom implementation.
- Keep existing presentation-specific tests as evidence of the intended
  implementation; update those assertions when the implementation changes, not
  by dropping the underlying behavior. Test the actual official components.
- A valid direct fallback is allowed. Independent theme registration does not
  require each theme to duplicate all runtime presentations.
- Keep upstream changes separate from consumer changes. Do not change APF pins
  or reference images as part of the workspace-width correction.
- The width change adds an assertion to the existing six-theme business test;
  the existing mobile overflow, grid sizing and retained selection checks remain.
- Settings, typed-menu restoration, official BOOLEAN and Custom isolation are
  still open. Full acceptance and manual visual review remain pending.

## Increment 001C — restore official Cyberpunk

After the workspace-width regression passed (12 browser cases), Showcase no
longer registers a local Cyberpunk shell, menu, menu overflow or form tabs.
The installed Cyberpunk shell and typed menu are used directly; the supported
Default overflow and tabs remain in effect. The retired local shell and its CSS
are removed. Showcase Custom keeps its menu, overflow, tabs and contextual shell.
The optional `showcase-active` control remains a temporary exception in
Cyberpunk and Default until the document BOOLEAN migration is validated.

Tests now require official components and preserve logical focus, expansion,
keyboard navigation, disabled account actions and retained document identity.
The primary menu's native compact disclosure is opened through its actual toggle
in tests. Cross-renderer DOM identity is expected to change, while logical focus
and application state must survive. No APF pins or reference images change.
Compilation, browser regression and visual review of this increment are pending.

## Increment 001D1 — common application settings

The settings disclosure, compact heading, workspace spacing and footer are now
consumer-owned composition shared by every installed theme. Native application
controls and metrics use the existing semantic token vocabulary. No official
theme-specific class is needed to choose this composition. A browser regression
exercises collapsed startup, keyboard opening, locale changes and viewport
containment for all six themes.

The existing theme-dependent menu placement and account labels, and the two
official-theme optional-control registrations, remain explicit migration debt.
They must be removed before the final theme boundary acceptance. The menu
placement change needs its own overflow and logical focus regression coverage.
No APF pins, reference images or AUR sources change in this increment.

## Increment 001D2 — common semantic menu placement

The 001C and 001D1 selective regression passed (52 browser cases). All six
registered themes now receive the same menu definitions and placement policy:
primary in `navigation-before`, opt-in diagnostics in `navigation-after`, and
account in `topbar-actions`. The consumer uses the same compact account labels
in every theme. The Custom shell exposes its own secondary navigation region.
AUR alone resolves unavailable regions and presents overflow. For an explicit
consumer-extension/overflow demonstration, `?accountPlacement=overflow`
leaves account unassigned in every theme, independently of debug and theme
selection. This keeps overflow and cross-renderer focus regression coverage
without deliberately imposing different policies on official themes.

The boundary test now also guards application menu composition. Browser tests
exercise both the common placement and the explicit overflow policy. The
optional-control registrations in Default and Cyberpunk remain migration debt.
No APF pins, visual references or upstream source changes in this increment.


## Increment FINAL-001A — standard document BOOLEAN and official registrations

After importing the clean AUR `fb52210` distribution, register all five official
objects by reference and use the standard `field.BOOLEAN` for customer Active.
The old optional domain and its three renderer implementations are removed;
Custom retains its other external presentation ports for a separate review.
Cyberpunk's red/green native checkbox appearance is provided by its installed
package, not by Showcase. The business value and validation plan are unchanged.

The standard document editor displays absent/null as an unchecked checkbox
while the technical presence state remains distinct; invalid text uses the
lossless text surface. Recovery from invalid text uses an explicit unset action
before selecting a boolean. Adapt the former optional-renderer tests to these
public surfaces, retaining six-theme state, keyboard, blocked edits, focus,
validation, i18n and exact recovery coverage. Dedicated Cyberpunk assertions
verify the red and green state colours. Retire the unit tests of the deleted
renderer intentions in favor of assertions on the standard field, validation
and exact initial document; the real event behavior is exercised in browser
regressions. Keep the existing Custom editor/presence tests for this increment.

No dependency versions, package pins or gallery images change in this patch.
Compilation and targeted browser acceptance remain pending.
