# Theme conformance — current consumer guide (CONFORMANCE-001G4C)

Status: grid sizing consumer validation accepted on 2026-12-09. The preceding consumer phase H was accepted on 2026-12-08 at Showcase commit `4b4d827`. See also [grid sizing acceptance](theme-conformance-architectural-audit.md#10-public-grid-sizing-acceptance-2026-12-09).
See the [final acceptance record](theme-conformance-architectural-audit.md#9-final-consumer-acceptance--conformance-001h-2026-12-08).
The exact current AUR pin has independently verified upstream acceptance; this does not certify universal accessibility or future integrations.
This guide supersedes earlier incremental descriptions of current theme
coverage, without rewriting their historical evidence.

## Distribution and responsibility

The installed distribution is pinned in `package-inventory.json`: AUR source
`8fbf12809c4588db8b97a59837da966c8620c9c4`, source tree SHA-256
`5e1465c2f6f2488010b1e3f76fc2a16fd477701d569bfc8bffbd86c24fedc56e`,
Angular 22.2.5, facade 0.1.0-alpha.1, runtime 0.3.0-alpha.3 and five official
themes 0.1.0-alpha.3. The inventory and lockfile, not a version number alone,
identify the seven APF archives. The app imports public exports only.

The application owns document lifetimes, business data/rules, effective
permissions, routing, query policy and persistence decisions. AUR owns reusable
semantic UI behavior, lossless state, admission, retained projection and focus.
Themes consume immutable public contexts and render supplied content and
controlled intentions. They do not create an alternate runtime or value store.

## Seven customization levels

These levels describe the supported architecture of the pinned runtime, not
seven separately executed configurations in Showcase. The source review and
upstream test sources are detailed in the [architectural audit](theme-conformance-architectural-audit.md).

| Level | Supported route | Consumer evidence / limit |
| --- | --- | --- |
| 1. No explicit configuration | `provideAur()` or ordinary Default registration | Showcase explicitly registers its six themes; zero extra configuration is an upstream scenario, not omission of Angular providers. |
| 2. CSS over Default | Public semantic tokens and consumer-owned layout | Default and local styles coexist; not an isolated CSS-only experiment. |
| 3. CSS-only theme | Theme definition and CSS class with omitted presentation ports | Vintage is a packaged example; legitimate fallback is expected. |
| 4. One replacement | One artifact, editor, component or compatible optional control | Alternative supplies only `field.BOOLEAN`; Activo illustrates the separate optional-control route. |
| 5. Navigation-only replacement | Independent Navigation artifact or typed-menu ports without a mandatory Shell replacement | Local Cyberpunk and Custom combine ports; neither is a standalone navigation-only fixture. |
| 6. Combined partial replacements | Compose immutable registrations | Local Cyberpunk and Custom demonstrate combinations with fallback. |
| 7. Fully authored presentation | Register all relevant artifacts, editor keys, components and icon names | Supported by the upstream external fixture and resolution source. Showcase Custom is not that full-catalogue fixture. |

Default remains a registered technical root; a fully authored theme need not
render Default's presentation for the surfaces it replaces. This is not a
promise to remove Default from the dependency graph. Registrations are
independent and optional except for the required fallback root; a theme need
not implement unrelated ports. Artifact, editor, component, icon and optional
control resolution are distinct. See audit section 8 for exact fallback order,
including neutral and compatible-control routes.

## Effective Custom registrations

| Catalogue / surface | Own implementation | Deliberate fallback / boundary |
| --- | --- | --- |
| Form (7) | `form`, `formBody`, `formSection`, `formActions`, `formTabs`, `formGroup`, `formText` | Retained content and five passive-text scopes remain host-owned decisions. |
| List grid (4) | `listGrid`, `listQuery`, `listPagination`, `listGridBody` | Query state, selection and pagination are supplied by AUR/application. |
| Detail grid (4) | `detailGrid`, `detailRowActions`, `detailCollectionActions`, `detailGridBody` | Opaque editor placements are projected, not reconstructed. |
| Menus (2) | `menu`, `menuOverflow` | Typed menus; Default Navigation artifact remains available. |
| Presence/feedback (3) | `presence`, `feedbackMessages`, `feedbackSummary` | Host retains admission, message anchors, ordering and announcements. |
| Editors (13) | Every `EDITOR_KEYS` key maps to `ShowcaseEditor` | The public attachment route may mount a fallback field artifact. Not every key/state has a business fixture. |
| Artifacts (14) | Shell, Panel | Navigation and eleven field artifacts use Default. |
| Official icons (53) | No Custom icon registration | Default when requested. Not every control has a semantic icon route. |
| Optional control | `showcase-active`, exact boolean domain | Absent/null/raw remain lossless; no coercion or secondary state. |
| CSS tokens (52) | Optional styling catalogue | No mandatory complete token registration. |

The current definition is in `src/themes/showcase-custom.ts`; effective shell
and optional-control composition is in `src/themes/presentations.ts`. The local
shells use the public typed-menu regions; they do not implement a general
legacy navigation tree. Do not copy their bounded implementation as a universal
shell without considering that separate route.

## CSS, accessibility and remaining debt

- SC-05 / F-01: resolved. `src/styles.css` sets four optional public grid sizing
  tokens on consumer-owned catalog and order hosts. Native fallback bodies and
  opt-in Custom bodies consume them without private selectors. The isolation
  regression test and grid visual comparisons pass.
- F-02: the `showcase-owned-heading` marker prevents Custom styling from
  leaking into unowned h1/h2/h3. The marker is consumer-private.
- F-03: typed-menu-only shells are a documented scope, not a general legacy
  navigation implementation.
- F-05: all five passive form text scopes are replaceable in the audited source;
  the consumer exercises help explicitly, not every empty scope in isolation.
- F-07: official High Contrast deliberately styles its Default Navigation
  fallback. This is upstream scoped CSS coupling, not an independent navigation
  presentation or a change authorized in this consumer milestone.
- F-08: partial artifact/icon coverage is intentional. AUR supports additional
  registrations; the consumer does not need them for this example.

Native controls, named regions, keyboard operation and logical focus remain
required. Replacing an editor implementation may remount the native element;
logical focus is not a guarantee of transferring the native caret/selection
between different components. Automated Chromium and visual inspection do not
certify accessibility, other browsers or commercial ERP readiness.

## Verification and release gate

G4B focused evidence and dispositions are recorded in audit section 8.10;
section 9 records phase H and supersedes the earlier pending consumer gate.
The integral consumer run passed 29 Node tests, 90 Chromium desktop/mobile
tests, all seven APF installation checks and the production build. Publication
audit and `git diff --check` passed. The twenty comparison captures were
reviewed: sixteen pixel-identical and four inspected differences, including
three consistent with restored horizontal scroll positions. The curated
reference PNGs remain unchanged.

For subsequent consumer changes, preserve the pinned archives and use the
repository Docker workflow:

```bash
./bin/check
./bin/audit
```

Run the publication audit after candidate documentation is tracked. Record
exact candidate commit, installed-package manifest, complete unit/build receipt,
complete browser report (including skipped/flaky/unexpected counts), publication
receipt and `git diff --check`. Inspect the six-theme and comparison galleries;
keep generated evidence out of Git. Do not equate passing gallery tests with
pixel equality, or replace the 16 curated PNGs without explicit review.

The subsequent grid sizing run passed 29 Node and 92 browser tests. The full
upstream check at the exact current pin passed, and all seven archive hashes
match the consumer installation receipt. See the latest audit section for the
scope and remaining limits. Consumer and exercised upstream conformance: PASS.
No universal browser/accessibility certification, release, merge or push is implied.

## Incremental documentation

Historical implementation notes: [forms](form-presentation-conformance.md),
[menus](menu-presentation-conformance.md), [presence and feedback](presence-feedback-conformance.md),
[editors](editor-presentation-conformance.md), [frames](form-frame-conformance.md),
[list bodies](list-presentation-conformance.md), [detail bodies](detail-presentation-conformance.md),
[visual refinements](conformance-visual-review.md) and [original diversity](presentation-diversity.md).
The [browser test boundaries](browser-test-boundaries.md) explain test-only DOM
adapters. The [architectural audit](theme-conformance-architectural-audit.md)
retains source provenance, findings and focused acceptance records.
