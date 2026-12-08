# Real presentation diversity — AUR-SHOWCASE-DIVERSITY-001

Historical increment record. For current registrations, exception dispositions
and acceptance status, see [theme conformance](theme-conformance.md).

This report preserves the original diversity increment. The later
[i18n delivery](i18n-delivery.md) updates the APF distribution, adds a third
navigation action and resolves localization. Current acceptance evidence and
remaining customization limits are in [the final review](i18n-acceptance.md).

This increment changes presentation inside the existing Clientes screen. The
same `FormDefinition`, layout, validation plan, values and `DocumentSession`
instance are used across all six themes. No AUR source, package version, archive,
peer, lockfile, API or metadata contract is changed.

## Public API inspection and the chosen path

The installed runtime is pinned in `package-inventory.json`. `FormFieldOutlet`
selects `DocumentInput` when an artifact field has `documentInput`; consequently
an override of `ThemeArtifact.FieldBoolean` alone does **not** change Activo's
current lossless editing. `DocumentInput` provides a native checkbox for admitted
boolean slots, with its own lossless controls. This was confirmed by inspecting
FormFieldOutlet, DocumentInput and the optional-control path before implementing.

The public API already supplies the required bridge: an explicit
`kind: 'control'` field plus a registered `OptionalControlDefinition` is resolved
through `DocumentControl`. That adapter resolves `ThemeDefinition.controls`,
admits scalar values without coercion and emits the same lossless field-edit
channel used by the rest of the form. No runtime extension is necessary.

Activo's catalogue entry is changed **once**, for every theme, to opt into
`showcase-active`. The domain in `src/themes/active-domain.ts` has one semantic
identity and exact values `[false, true]`. Its value path, field ID and public
BOOLEAN validation rule remain unchanged. The definition is never reconstructed
or switched when a theme is selected. The presentation components accept only
`FieldRendererContext` and emit `FieldValue`; they hold no editing value/store.

| Theme | Navigation | Activo for a boolean value |
| --- | --- | --- |
| Default | Installed reference shell; lateral on desktop, responsive on mobile | Native checkbox |
| Alternative | Existing installed composition and fallback | Checkbox from Default's optional-control map |
| Cyberpunk | Local command-bar shell with horizontal navigation above the content | Native checkbox with switch semantics and a visibly different track |
| Vintage | Existing installed composition and fallback | Default checkbox |
| High Contrast | Existing installed composition and fallback | Default checkbox |
| Showcase Custom | Local full-width workspace with a native contextual disclosure | Segmented native radio group, Sí/No |

`src/themes/presentations.ts` composes local copies of the public theme definitions;
it never mutates imported constants. Default retains its mandatory artifacts.
The existing Showcase Custom panel/form components remain. Cyberpunk retains its
installed panel and stylesheet. Only local shell/navigation and optional-control
ports are added, keeping all six IDs and the same two navigation actions.

## Projection and navigation

Both local shells implement the public `ThemeShellComponent` port and its
heading/content/footer/catch-all projection selectors. Their `ThemeNavigationOutlet`
resolves local `ThemeNavigationComponent` wrappers. Those wrappers reuse the
installed, public `DefaultNavigation` component and forward items, selections and
link-activation callbacks; no router, menu policy or document store is reimplemented.
Cyberpunk lays out the rendered navigation horizontally with scoped CSS. Showcase
Custom places it inside native `details`/`summary`; keyboard disclosure and both
application actions remain available. Styles target only the local presentation.

AUR's owned projection retains form nodes while replaceable shells/panels change.
`src/app.ts` still owns one session outside them. A theme event calls only the
existing activation method. Tests compare retained field nodes, edited values,
validation, tabs and real diagnostic document slots across every theme.

## Values, lossless fallback and accessibility

All three scalar controls use native inputs. Checkbox/switch use Space; segmented
radios use native grouping, Tab and arrow keys. The current context supplies the
checked state. The components forward boolean intentions through DocumentControl,
then the unchanged `fieldEdit` handler calls `applyDocumentFieldIntent` on the real
session. Controlled DOM state is reconciled after Angular's next render; rendering
or theme activation never emits an edit or initializes a new session.

Disabled, readOnly and busy context guards reject synthetic as well as native
intentions. The component inputs are disabled for blocked contexts. The simulated
save's existing session lock supplies disabled contexts; saving and correction
flows are unchanged. Stable logical control IDs cooperate with AUR's focus
retention/reveal behavior. Labels, group semantics, focus rings, help/feedback
references and invalid state are preserved.

The scalar domain deliberately does **not** claim it can express null/absent/raw
states. In those cases the existing public DocumentControl fallback renders its
exact-value chooser and DocumentInput editor. The original slot is preserved
across theme changes; choosing an exact boolean recovers the themed control.
Null is still invalid under the current nonnullable BOOLEAN validation plan;
absence and raw text likewise retain AUR's existing validation. No fallback state
is silently mapped to false. The lossless draft editor and presence operations
remain visible even alongside an admitted scalar control; they are AUR's real
editing UI, not a second local implementation.

## Evidence and limits

`./bin/check` builds the installed APF consumer and runs seven Node tests plus
22 Chromium scenarios on desktop/mobile. New coverage checks actual document
boolean slots, dirty/clean transitions, all six themes, navigation positions and
actions, native keyboard operation, logical focus, null/absent/raw recovery,
blocked synthetic events, retained drafts/tabs/errors and simulated saves.
Node guard tests cover readOnly, disabled and busy, including rejected nonboolean
scalar input. Real browser save-lock tests cover all three presentations.

The six-theme gallery is regenerated by `tests/gallery.spec.mjs`, including real
Default/Cyberpunk/Showcase Custom captures for both viewports. Curated images live
in `docs/screenshots/`; `./bin/audit` checks their metadata and publication scope.

The direct FieldBoolean/documentInput limitation still exists in AUR and is not
claimed to be fixed. Generic replacement of any artifact's DocumentInput editor,
a simplified presence policy and other domain-specific controls would need
separate design work. This boolean-specific public opt-in completes the requested
three interactive views without a runtime change. Screenshots remain review
candidates rather than accessibility or upstream visual-baseline certification.
