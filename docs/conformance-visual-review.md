# Showcase visual refinement (CONFORMANCE-001G4A-fix01)

Historical increment record. For current registrations, exception dispositions
and acceptance status, see [theme conformance](theme-conformance.md).

The initial G4A gallery showed empty decorative action bars, excessive unused
space beside the desktop contextual disclosure, and insufficient visual cues
for horizontally overflowing tables. The local form-actions presentation now
renders its group only when the effective context contains actions, including
when all supplied actions are disabled. The contextual disclosure remains
keyboard-operable; its own primary menu uses a wrapping desktop layout.

The local list and detail presentations observe their own scroll region and
table geometry and display a non-interactive horizontal arrow only when there
is actual horizontal overflow. The native named focusable region and native
keyboard scrolling remain unchanged; the arrow is decorative and not an action.
No AUR private DOM, application state, package or policy is involved. Wide
editable tables remain scrollable; this is not a redesign of cell editors.

The comparison gallery checks the absence of empty action bars, the desktop
menu layout and overflow-dependent cues with actual keyboard scrolling. Manual
inspection of regenerated captures is still required. Other visual observations
(header height, editor density and official theme design) remain outside scope.
