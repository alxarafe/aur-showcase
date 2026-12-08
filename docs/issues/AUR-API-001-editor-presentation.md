# AUR-API-001 — Lossless editor presentation controls

Historical status: partially resolved by the imported AUR commit
`78155e8d1461c25ebd92ef0183ebdc07b93489d8` (2026-12-03).
Localization is resolved: public AurI18n, semantic feedback and translated presence
controls now work in English/Spanish and consumer-owned French. Chromium exercises
these accessible names. Simplified presence policy and artifact-renderer bypass
remain limitations; the optional-control integration below remains applicable.

## Current boundary (CONFORMANCE-001)

The pinned CONFORMANCE distribution provides separate editor, presence and
feedback presentation ports, adopted by Showcase Custom. The former lack of
replaceable presentation is therefore no longer a general limitation. This
does not change the independent artifact/DocumentInput route, guarantee that a
FieldBoolean override controls every lossless editor, or create a policy for
hiding semantic presence operations. The Activo optional-control opt-in remains
valid. See [current theme conformance](../theme-conformance.md) for the full
coverage and remaining fallback limits. The earlier status below is historical.

## Original observation (retained for history)

Observed with the former 60bfb69 distribution: supplying
`documentInput` through `bindDocumentEditor` uses the public lossless editing
bridge. It renders native editing controls, Value/Draft/Absent state, presence
operations (Unset / Set null / Empty text), and some English labels. The public
binding has no reviewed localization/presence-operation presentation policy.
Some scalar theme renderers are bypassed by this bridge, so Alternative's boolean
renderer does not imply a visually different lossless checkbox. Shell/panel/CSS
and documented theme fallback still work.

Reproduce: open Clientes, edit Nombre, inspect its presence controls, then switch
the six themes. Edit Fecha de alta to inspect the text/native date assistance.

Impact: a customer-facing form cannot yet request a simplified, localized editor
presentation solely through these contracts. This showcase intentionally retains
the real controls; it neither hides them with CSS nor implements a second editor.
A separate AUR task should consider a public presentation/localization policy,
including accessibility and lossless raw/null/absent semantics, without adding
another state owner. Do not interpret a cosmetic theme change as full renderer
coverage or a completed production UI review.

## Public opt-in used by AUR-SHOWCASE-DIVERSITY-001

Inspection confirmed the artifact/documentInput limitation above. For Activo,
the existing public optional-control contract provides an alternative route:
a single kind: control field is handled by DocumentControl, which resolves
ThemeDefinition.controls and forwards real lossless field-edit intentions.
The showcase now uses that route for checkbox/switch/segmented boolean views.
Its domain admits false/true only; null, absent and raw states remain in the
original AUR fallback. No AUR modification is required for this bounded use case.

This does not make FieldBoolean overrides effective for arbitrary artifact fields
with documentInput or remove the native draft/presence controls. Localization is
now provided independently by AurI18n, as recorded in the current status above.
See [presentation diversity](../presentation-diversity.md) for the exact scope.
