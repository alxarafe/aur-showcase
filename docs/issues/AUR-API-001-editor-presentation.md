# AUR-API-001 — Lossless editor presentation controls

Status: observed limitation; follow-up proposal only. No AUR change is included.

Observed with the runtime version/digest in `package-inventory.json`: supplying
`documentInput` through `bindDocumentEditor` uses the public lossless editing
bridge. It renders native editing controls, Value/Draft/Absent state, presence
operations (Unset / Set null / Empty text), and some English labels. The public
binding has no reviewed localization/presence-operation presentation policy.
Some scalar theme renderers are bypassed by this bridge, so Alternative's boolean
renderer does not imply a visually different lossless checkbox. Shell/panel/CSS
and documented theme fallback still work.

Reproduce: open Clientes, edit Nombre, inspect its presence controls, then switch
the five themes. Edit Fecha de alta to inspect the text/native date assistance.

Impact: a customer-facing form cannot yet request a simplified, localized editor
presentation solely through these contracts. This showcase intentionally retains
the real controls; it neither hides them with CSS nor implements a second editor.
A separate AUR task should consider a public presentation/localization policy,
including accessibility and lossless raw/null/absent semantics, without adding
another state owner. Do not interpret a cosmetic theme change as full renderer
coverage or a completed production UI review.
