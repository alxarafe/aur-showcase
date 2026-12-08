# AUR Showcase

An independent Apache-2.0 Angular 22 simulated business application for human review of **installed Angular UI Runtime APF packages**. It combines in-memory master-data lists with the existing Clientes editor, using public AUR grid, form, validation, regional formatting, menu and theme APIs. It is not a production ERP, customer database or screen-description protocol.

## Run locally

Requirements: a Linux/WSL2 shell with Bash, Git, GNU core utilities and Docker Engine (Linux containers). Node.js, npm, Angular CLI and Chromium
run exclusively in disposable Docker containers. The first run needs network
access for pinned images and locked dependencies.

From the showcase checkout:

```bash
./bin/fetch-packages
./bin/check
./bin/dev
```

Open **http://localhost:4200**. Home is the initial screen; choose **Edit CLI-001** (or Customers → select CLI-001) to follow the existing form walkthrough. Ctrl+C stops the foreground container. The server
binds to loopback only. Use `AUR_SHOWCASE_PORT=4300 ./bin/dev` for another host
port. Source edits under `src/` are watched through a read-only Docker mount.
Restart after changing manifests, configuration or package inventory.

See [README_es.md](README_es.md) for a Spanish walkthrough and visual checklist.

## APF installation and provenance

`package-inventory.json` pins the seven imported versions, original archive names,
SHA-256 digests and peers. The package lock pins their npm integrity values.
No AUR source file is imported, aliased or linked. Tarballs are local dependencies
under ignored `vendor/`; archive bytes are not committed or redistributed here.

`./bin/fetch-packages` restores missing **exact, pinned** tarballs from
`../angular-ui-runtime/artifacts/exports/current/` and verifies SHA-256 before use. Already present
matching vendor files work even when the AUR checkout is unavailable.

A clean clone contains no `vendor/` archives. Clone AUR alongside the showcase,
check out the **exact clean source commit**, and generate the APF files with its
pinned Docker tooling:

```bash
# Run from the directory containing the aur-showcase checkout.
git clone https://github.com/alxarafe/angular-ui-runtime.git angular-ui-runtime
AUR_COMMIT=$(sed -n 's/^ *"commit": "\([0-9a-f]\{40\}\)",$/\1/p' aur-showcase/package-inventory.json)
git -C angular-ui-runtime checkout --detach "$AUR_COMMIT"
(cd angular-ui-runtime && ./bin/pack)
cd aur-showcase
./bin/fetch-packages
./bin/check
./bin/dev
```

The exact AUR source revision is `aurSource.commit` in `package-inventory.json`.
Use a clean detached checkout, not a floating main branch, a source ZIP without
Git metadata, or uncommitted changes. Theme conformance records include the
commit, tree fingerprint and clean status, which this consumer verifies. No host
Node.js/npm is needed. The only required source repositories are AUR and this
showcase; GitHub credentials are not required to clone the public AUR source.

The showcase never runs this command automatically and never writes to that
checkout. `AUR_ARTIFACTS_DIR=/absolute/path/to/archives` overrides the lookup
location. If rebuilt archives have different bytes under the same version, fetch
fails rather than silently accepting a new distribution. Restore the original
archive or deliberately re-import and review the new inventory and lockfile.

To deliberately replace the imported distribution:

```bash
AUR_FACADE_VERSION=0.1.0-alpha.1 AUR_RUNTIME_VERSION=0.3.0-alpha.3 AUR_THEME_VERSION=0.1.0-alpha.3 ./bin/import-packages
./bin/check
```

These are the versions currently available locally, **not 0.9.0**. This command
selects exact filenames; stale archives in the artifacts directory cannot win by
timestamp. It updates this application's file dependencies, clean-source provenance, inventory and lockfile
using Docker and strict peer resolution. It does not modify any AUR version or
publish a package. Angular dependencies are pinned to 22.2.5; compiler/build tools
to the corresponding existing 22.2.x toolchain. Other Angular versions are untested.

`./bin/check` installs from the committed lock in an isolated container, checks all
seven installed package versions, hashes, APF exports and single Angular/runtime
resolution, rejects private source imports/TypeScript aliases, builds production,
and runs Chromium desktop/mobile tests. Outputs:

- `artifacts/installed-packages.json`: actual installed APF evidence.
- `artifacts/browser-results.json` and `artifacts/browser-report/index.html`.
- `artifacts/desktop-*.png` and `artifacts/mobile-*.png`: six-theme review captures.
- `artifacts/conformance-gallery/`: comparable Default/Custom business surfaces (20 PNGs).
- `artifacts/site/`: the checked production application.

All generated outputs and Docker npm caches are disposable. No host dependency
installation is required. Containers use `--rm`; scripts do not prune Docker or
remove resources belonging to other projects. `bin/check` replaces only this
project's `artifacts/site/` build output.

## Form definition boundaries

| File | Responsibility |
| --- | --- |
| `src/clientes/fields.ts` | Public `FormDefinition`, field identities, artifacts, presentation labels/help, and collection columns |
| `src/clientes/layout.ts` | Public `FormLayout`: tabs, sections, groups and explicit value paths |
| `src/clientes/values.ts` | Initial immutable document tree, exact decimal strings and application-prepared stable address keys |
| `src/clientes/validation.ts` | Public `ObjectValidationPlan` and local scalar/collection validation rules |
| `src/clientes/contact-validation.ts` | Consumer-owned email/phone syntax constraints projected into public AUR feedback |
| `src/clientes/adapter.ts` | Asynchronous simulated acceptance/rejection; no transport or storage |
| `src/themes/showcase-custom.ts` | Local `ThemeDefinition`, panel, component and editor registrations for the sixth theme |
| `src/themes/showcase-custom.css` | Scoped Showcase Custom variables, layout, controls, focus and responsive styles |
| `src/app.ts` | Application lifetime, event forwarding, confirmation and diagnostics; no field-specific rendering |

To add a scalar field, add its catalogue/presentation entry in `fields.ts`, its
initial document field in `values.ts`, its rule in `validation.ts`, and its path
in the desired group in `layout.ts`. To add a tab, add a `tab(...)` entry to
`layout.ts` referencing defined fields/collections (place each once). No Angular
template, component handler or renderer changes are needed. Collection columns,
row defaults and validation live in the same definition files. Do not add a
second state store or renderer to work around an API limit.

`DocumentSession` is the only editing owner. `bindDocumentEditor` derives public
`FormFieldContexts` and collection contexts. `FormComposition` owns presentation;
lossless `fieldEdit`/`collectionEdit` events are forwarded using AUR's public
helpers. Structural add/remove intents prepare application-owned stable keys.
Legacy cell events are ignored to prevent duplicate edits. `FeedbackSummary`
navigates through `FormComposition.revealPath`, including hidden tabs and keyed
collection cells. Theme changes retain the same session and view state.

## Showcase Custom theme

Showcase Custom is an independently authored **partial theme composition** in
this repository, using only the installed AUR public APIs. It does not patch
or republish AUR. The effective definition in `src/themes/presentations.ts`
combines `SHOWCASE_CUSTOM_THEME` with a contextual shell and the Activo control.

| Public catalogue | AUR | Custom registrations |
| --- | ---: | ---: |
| Component presentations | 20 | 20 |
| Value editor keys | 13 | 13 (one context-driven implementation) |
| Theme artifacts | 14 | 2 (Shell and Panel) |
| Official semantic icons | 53 | 0 (Default fallback) |
| Semantic CSS tokens | 48 | Optional, not mandatory registrations |

- The component ports cover forms, tabs, groups, passive text, list and detail
  grids, menus, presence and feedback. The editor delegates attachments through
  the public outlet; a registered editor does not replace every field artifact.
- The remaining 12 artifacts and official icons resolve through Default when
  requested. Default stays registered as the technical fallback, including in
  white-label mode. The local Cyberpunk composition supplies a command-bar
  shell, tabs, menus and switch; Custom supplies contextual navigation and a
  segmented Activo control. Both local shells support this application's typed
  menus, not the general legacy navigation tree.
- `src/main.ts` registers the six definitions with `provideThemeRuntime`.
  `activateAllowedTheme` enforces consumer selection policy before calling
  `ThemeService.activate`; availability is not a security boundary.
- Styles belong to the consumer's own renderers and use public tokens where
  appropriate. `showcase-owned-heading` explicitly opts local headings into
  Custom styling. SC-05 is a documented temporary exception for grid sizing
  in fallback bodies only; do not extend it to consumer-owned bodies.
- The application retains the document sessions, business rules and query
  policy. AUR retains validation, exact-value semantics, admitted intentions,
  retained projection and logical focus/reveal. Themes own presentation only.

See the [current conformance guide](docs/theme-conformance.md) and
[architectural audit](docs/theme-conformance-architectural-audit.md) for all
seven customization levels, evidence, and remaining limitations.

## Simulation, review and limitations

Guardar records an explicit submission attempt and marks the view submitted using
`updateFormInteraction`. `bindDocumentEditor` runs the existing AUR plan; the two
consumer-owned contact syntax rules contribute immutable public `EditorFeedback`,
field messages and `invalid` flags. The combined local status gates submission
before `DocumentSession.submit` or the simulated adapter is called. Raw AUR
validation and contact feedback remain separately inspectable in diagnostics;
AUR's field-validation result is not rewritten or presented as a custom runtime type.

For invalid submissions, feedback follows the declared layout order. Angular's
`afterNextRender` delivers the updated feedback to `FeedbackSummary` before
`focusFirstInvalid()` calls the existing `FormComposition.revealPath()` callback.
AUR expands the target tab and schedules its field focus through its public API.
If no field is focusable, `FeedbackSummary.focus()` provides an accessible error
summary destination. Revision/attempt/focus checks cancel obsolete navigation.
Ordinary editing never requests focus. No timers or DOM queries drive navigation.
Individual summary buttons remain available.

With valid input, Guardar calls `DocumentSession.submit`, waits for the simulated
adapter, then resolves the captured attempt with the full accepted document. Acceptance creates
an in-memory clean baseline. **No persistence, HTTP, localStorage or server exists.**
Reloading resets the original examples. Rejection preserves drafts and uses AUR
feedback. Descartar uses `DocumentSession.requestDiscard` and a native browser
confirmation, restoring the latest in-memory baseline only after confirmation.

The diagnostic view is deliberately separate from the customer-facing workspace.
It exposes dirty/clean and validation status, theme, bounded event history, save
state, mock response mode and package hashes. It is not a production feature.

Known public-API limitations are recorded independently under [docs/issues](docs/issues):

- [Editing controls, localization and theme coverage](docs/issues/AUR-API-001-editor-presentation.md).
- [Public plan extension boundary and consumer contact syntax](docs/issues/AUR-API-002-email-validation.md).
- [Collection row labels](docs/issues/AUR-API-003-row-labels.md).

Address grids may scroll horizontally on phones; the document itself must not
scroll horizontally. Runtime feedback and control labels follow the active language, including consumer-owned French.
Screenshots are review candidates, not approved visual baselines or an accessibility
certification. Only Chromium desktop/mobile is automated; assistive technology
and other browsers require separate review. There is no URP, ARP or external
business-application integration, visual designer, remote loading or screen protocol.

The lockfile started from the already-tested Angular 22 dependency graph and was
resolved independently for this application. This avoids a fresh-resolution peer
conflict in an optional WASM build dependency without disabling peer checks.

## Contact syntax policy (AUR-SHOWCASE-001B)

Email accepts ordinary ASCII local parts (including dots and plus addressing),
exactly one @, valid nonempty domain labels and a dotted domain with an alphabetic
TLD of 2–63 characters. Leading/trailing/consecutive local dots, bad domain label
edges, whitespace, newline suffixes and trailing punctuation reject. Local parts
are capped at 64 characters and the existing AUR field limit is 200 characters.
Quoted local parts, internationalized Unicode addresses and the complete RFC
address grammar are not claimed. Syntax does not prove mailbox existence.

Phone remains optional. Nonempty entries allow 7–15 ASCII digits, optional single
spaces between digit groups, and an optional leading +. There is no Spanish-only
prefix or national-length rule, normalization, allocation lookup or deliverability
check. Parentheses, hyphens, extensions, repeated/edge whitespace, letters and
punctuation are intentionally outside this showcase policy. Original drafts are
preserved unchanged.

These are two application constraints, not a second generic validation engine:
AUR still owns scalar types, presence/null rules, lengths, numeric/temporal rules,
collection traversal and session submission. The current public plan has no
consumer callback hook; that limitation remains documented independently. The
previous allowlist-only email limitation is superseded by this authorized consumer
integration, without modifying AUR or its APF inventory.

`./bin/check` also runs Node tests in Docker for valid/invalid contact syntax,
raw/value input projection, and inaccessible/stale focus fallback. Chromium covers
invalid submission guards, automatic and individual error navigation, ordinary
editing focus, correction followed by acceptance, all six themes and both viewports.

## Demonstrated functionality

- AUR shell/navigation, five independently installed AUR themes and the local Showcase Custom theme.
- Clientes fields and three tabs, exact date/decimal editing and stable keyed addresses.
- AUR local validation plus the consumer contact syntax policy described above.
- Simulated save/rejection, confirmed discard, dirty/clean state and error navigation.
- A separate technical diagnostic screen; no HTTP, persistence or business backend.

## License, gallery and publication preparation

The source, documentation and gallery are provided under [Apache-2.0](LICENSE).
`private: true` prevents npm publication; it does not prevent publishing this
source repository on GitHub. See [NOTICE](NOTICE), [third-party attribution](THIRD_PARTY_NOTICES.md)
and the [publication report](docs/publication-readiness.md).

[Six-theme desktop/mobile gallery](docs/screenshots/README.md): all data is
fictional, rendered from committed fixtures; no desktop, personal filesystem,
console or diagnostic event log is captured. Run `./bin/check` to regenerate
`artifacts/gallery/`, then review the images before replacing the curated PNGs
under `docs/screenshots/`. Screenshots are documentation, not visual acceptance.

`./bin/audit` scans tracked content and Git patches for common credential markers,
private paths, generated files and image text/EXIF metadata. It also checks license
metadata and dependency isolation. Run it alongside `./bin/check` before a future
publication. No script creates a remote, pushes, publishes packages or deploys.

## Presentation diversity

Default, Cyberpunk and Showcase Custom demonstrate a reference sidebar, horizontal
command bar and contextual navigation respectively. Activo is a checkbox, switch
or segmented native radio group; all edit the **same real boolean document slot**.
The same field catalogue, paths, layout, validation and DocumentSession apply to
all six themes. The i18n task was an earlier APF delivery; the current pin is in
`package-inventory.json`.

A bare FieldBoolean override does not control documentInput editing. This showcase
uses the existing public optional-control/DocumentControl bridge, with one shared
`kind: 'control'` declaration for Activo and domain `[false, true]`. Null, absent
and raw slots retain AUR's existing lossless fallback without coercion. Its native
draft/presence controls remain visible. There is no parallel editing state and no
runtime modification. See [the implementation/evidence note](docs/presentation-diversity.md)
and the [updated desktop/mobile gallery](docs/screenshots/README.md).

## Internationalization and regional presentation

The installed distribution now comes from clean AUR commit
`78155e8d1461c25ebd92ef0183ebdc07b93489d8`. Versions stay unchanged;
`package-inventory.json` records the new source fingerprint and six SHA-256 values,
and `package-lock.json` records the new SHA-512 npm integrities. Always build in a
separate clean clone or detached worktree. The official `bin/pack` runs in Docker.
Use `AUR_ARTIFACTS_DIR=/path/to/clean-build/artifacts ./bin/import-packages` for an
intentional distribution update; use `fetch-packages` for exact restoration.
Equal archive names/versions never authorize reuse of different bytes.

Showcase starts in **Español / es-ES** explicitly; AUR itself still defaults to
English / en-GB. The accessible header selectors independently control language,
locale and theme without reloading. Languages: English, Español, Français. Locales:
es-ES, en-GB, en-US, fr-FR, de-DE, hi-IN, ar-EG. Every available language can be used
with every locale and all six themes.

`src/i18n/{en,es,fr}.json` contains 84 application keys per language under
`showcase`. The custom controls own four keys per language under
`showcase.controls`. `aur-fr.json` is a consumer-owned complete translation of
all 183 public AUR keys, registered under `aur` with a distinct registration ID.
French is not added to or rebuilt into upstream packages. To add a language,
create consumer catalogs, add them to `catalogs.ts`, and extend the selector.
Use public `provideAurI18n`, `registerCatalog`, `translate` and semantic descriptors;
never translate document values, IDs, paths, codes or row keys. Tests compare
keys, named parameters and plural branches with the **installed APF exports**.
A separate service instance tests a partial French catalog and English fallback;
the primary French interface has no intentionally missing keys.

One field catalogue, layout structure, validation plan and DocumentSession remain.
Presentation computeds translate inputs around a retained binding snapshot;
language and locale never call `bindDocumentEditor`, submit or edit. Existing AUR
errors, consumer contact errors and adapter rejection descriptors translate after
creation. The simulated adapter also supplies an intentional opaque English literal
(`EXTERNAL DEMO / literal message`) which stays unchanged. Native confirmation text
belongs to the application; browser dialog chrome belongs to Chromium.

Open **Ejemplos regionales** from navigation to compare exact documentary text,
canonical editing text and regional output. It demonstrates INTEGER above
Number.MAX_SAFE_INTEGER, DECIMAL trailing zeros, explicit EUR currency, both ratio
and percentage semantics, DATE, seven-digit fractional TIME and DATETIME with
preserved offset or explicit Europe/Madrid conversion. The table contains immutable
examples; the existing credit editor remains the live exact canonical editing
example, with its EUR display in diagnostics. `AurFormattedValue` and
`AurFormatter` perform all regional formatting; there is no Number coercion,
regional parsing, currency conversion or second formatting engine.

To reproduce: edit credit to `1234.`; switch languages and locales while retaining
the draft; enter an invalid name/email and submit; switch language to inspect the
same errors; select a rejecting adapter in diagnostics and save valid fictional
data; switch language while saving; inspect French feedback and the literal;
visit regional examples and select hi-IN or ar-EG. Diagnostics show active language,
locale/theme, source commit, document revision, binding count, dirty state and
regional credit. Presentation changes add no functional event or request.

Chromium covers desktop/mobile, all six themes, successive language/locale/theme
changes, exact drafts, focus/caret, retained DOM, tabs, row identity, validation,
pending/rejected saves and page overflow. The native contextual menu remains
open/closed across language changes. No list selection or pagination is configured
in this form; those states are not claimed as Showcase coverage. Theme activation
may replace theme artifacts; language/locale alone retain them. Automated accessible
name assertions are retained in translated languages. This is not a full assistive
technology certification or RTL implementation: ar-EG demonstrates number formatting
in an otherwise LTR interface. Intl capability gaps fall back to canonical strings.
See [delivery evidence and remaining limits](docs/i18n-delivery.md) and the
[reviewed gallery](docs/screenshots/README.md).

The [final acceptance review](docs/i18n-acceptance.md) records the correction of
the reactive browser title, Spanish captions and regional help, regression
evidence and remaining theme customization limits. The document title and `lang`
attribute follow the selected language without editing the document.

## Installed distribution baseline (AUR-SHOWCASE-BASE-002)

The current baseline is AUR `61c02f85b083c1bd4f13641a48d147957ef71639`. Application and Node test imports use the public `@alxarafe/aur` facade (0.1.0-alpha.1); the runtime and five official theme packages retain their versions. Default CSS and its public theme exports remain valid public entry points. Showcase Custom and hot theme selection are preserved. Earlier delivery sections above describe historical baselines.

The seven archives remain ignored, as required by the existing publication policy. All filenames, SHA-256 values, source fingerprints and upstream distribution evidence are versioned in `package-inventory.json`; npm SRI values are pinned in the lockfile. AUR now exports packages to `artifacts/exports/current/`. Import checks the upstream seven-package evidence, including the facade, against the theme source records.

No CI workflows are versioned in this repository. Docker Node and Playwright image digests and the browser dependency version remain aligned with the pinned AUR toolchain. This update adds no business functionality or public contract changes. Validation is limited to the existing Angular 22 toolchain and Chromium desktop/mobile suite.

Compatibility adaptations: the consumer French catalog includes the two new public form labels (185 AUR keys total). The local segmented BOOLEAN control redirects initial entry to the selected radio, leaving subsequent arrow navigation native; this preserves hot-switch focus under the installed editor composition without changing document values.

Validation (2026-12-06, Docker only): clean pinned upstream `bin/pack`, explicit seven-package import with strict peers, restoration into an empty vendor directory, installed APF/source/export/single-resolution checks, 11 Node tests, production build and all 34 Chromium desktop/mobile tests passed. `bin/audit` and `git diff --check` passed. The first acceptance exposed the missing French labels and selected-radio focus regression; both were corrected and the affected test plus the complete browser suite passed on the final build. Evidence remains under ignored `artifacts/` (installed-packages, browser-results, browser-report and publication-audit). Node emits the existing typeless-module warning in stripped TypeScript tests; it does not fail validation. No cross-browser, other Angular version, full accessibility or visual design approval is claimed.

## Typed menus and theme availability (AUR-SHOWCASE-MENU-001)

This section supersedes earlier legacy-navigation descriptions and gallery layouts. The installed AUR reference remains `61c02f85b083c1bd4f13641a48d147957ef71639`; package versions, dependencies and lockfile are unchanged.

`src/navigation/menus.ts` supplies public `MenuDefinition`/`MenuItem` trees, `MenuPlacement` assignments and a consumer `MenuSelection` action resolver. AUR owns admission, rendering, hierarchy, placement and overflow. No parallel legacy navigation tree is supplied.

| Menu | Destinations | Public placement |
| --- | --- | --- |
| Main (`primary`) | Clientes; hierarchical Orders/Products simulations | `navigation-before` |
| Review tools (`secondary`) | Diagnostics; Regional examples | `topbar-actions` |
| Account (`account`) | Hierarchical Profile simulation; disabled Sign out simulation | Unassigned: AUR overflow |

Use the native hierarchy summaries to expand future destinations. These destinations explicitly identify themselves as simulations; they implement no business actions, login or account management. Menu identity and item identity determine action resolution, independently of translated labels. Disabled ancestors and items are rejected by the consumer resolver as well as by AUR's controls.

Default-derived shells place the main menu beside the content. The local Cyberpunk shell projects that region into its horizontal command bar; Showcase Custom projects it inside its collapsible contextual region. Both keep review tools in the header. Main content is retained by `ThemeShellOutlet`; switching themes or destinations does not recreate `DocumentSession` or the Clientes form. Hierarchy expansion and selected destination survive hot switching. Account stays reachable through AUR's translated “More menus” control; Escape closes overflow and returns focus to its toggle.

Real limits of this AUR revision: typed menus use the host-owned `MenuView`, not the legacy `ThemeArtifact.Navigation` overrides. Shells must still declare the public legacy presentation input/output bindings (AUR supplies an empty tree in typed mode); they render no legacy navigation. Shells control projection regions; they cannot select a different typed-menu renderer through that legacy port. Hierarchy uses native details/summary and lists, not an ARIA application menubar with arrow-key traversal. Missing/unavailable placements go to the mandatory host overflow rather than disappearing. That overflow is outside the replaceable shell and is not a per-theme popup. Existing curated screenshots illustrate the earlier navigation and are not visual approval of this change.

Theme registration remains in `src/themes/presentations.ts`. `src/themes/selection-policy.ts` separately defines context availability, initial theme, selector visibility and whether an in-memory preference may apply:

| Configuration | Available themes | Initial theme | Selector / preference |
| --- | --- | --- | --- |
| Development | All six | Default | Visible / in memory |
| White label | Showcase Custom (corporate example) | Showcase Custom | Hidden / ignored |
| Restricted selection | Alternative, Cyberpunk, Showcase Custom | Cyberpunk | Visible / in memory |

Use “Theme configuration” in the header to demonstrate context changes without reloading. Direct startup examples: `/?themeContext=white-label`, `/?themeContext=restricted`, `/?themeContext=restricted&theme=alternative`. `theme` is an optional initial preference and is accepted only when known, available and enabled by the context. Unknown context names use Development. Switching contexts retains the last accepted preference when allowed; otherwise it selects the configured initial theme. Reloading clears in-memory choices; URL inputs remain explicit startup inputs, not stored preferences.

Every consumer activation passes through `activateAllowedTheme` before calling `ThemeService.activate`. Unknown or unavailable requests are rejected and logged without calling AUR, so AUR's unknown-ID fallback cannot accidentally activate Default. Default remains registered as the technical fallback root even when it is absent from the selector. These frontend choices demonstrate presentation policy; they are not authorization, tenant resource isolation, multi-tenancy or a security boundary. All seven APF packages and six themes remain loaded; no dynamic package loading, persistent preference, authentication or reseller model is implemented.

Validation (2026-12-06, Docker only): final `./bin/check` passed APF restoration/installation and public-export checks, all 16 Node tests, the production build and all 40 Chromium desktop/mobile tests. The 34 previous browser cases remain; their legacy menu selectors and responsive geometry assertions now target the typed menus, retaining functional, focus, draft, exact-value and validation checks. Six new browser cases cover hierarchy/current destination, overflow/Escape/disabled actions, all six shells, policy changes without form recreation, rejected activation requests, startup preference validation and absence of persistent storage. The existing publication audit and `git diff --check` pass. Artifacts remain ignored under `artifacts/`; curated gallery PNGs were not replaced. The existing Node typeless-module warning remains non-fatal. Other browsers/Angular versions, full accessibility certification and visual design approval are outside this verification.

## Simulated business application (AUR-SHOWCASE-APP-001A)

This section supersedes earlier startup and simulated business-destination descriptions. Startup now opens **Home**. Its indicators derive the total and active record counts from the current in-memory catalogs; quick links open each list or the existing CLI-001 editor. The primary typed menu contains Home, Customers and a master-data hierarchy for Suppliers, Families and Articles. Diagnostics, regional examples, account overflow, six themes, ES/EN/FR and the three theme availability policies remain available. No orders screen is implemented.

| Catalog | Deterministic seeds | Interaction |
| --- | --- | --- |
| Customers | 6, including CLI-001 / Taller del Norte | List and read-only consultation; CLI-001 opens the existing editor |
| Suppliers | 4 | List and read-only consultation |
| Families | 4 independent identities | List and read-only consultation; FAM-001 and FAM-002 both describe “Herramientas” |
| Articles | 12 | List and read-only consultation; links to the related family and supplier masters |

`src/business/catalogs.ts` owns normalized, deterministic seed records and local data queries. An article stores `familia_id` and `proveedor_id`, never copies of their descriptions. Related descriptions are resolved into list projections for display/search/sorting. Family/supplier filters use identity; choice labels include both description and ID so duplicate family descriptions remain distinguishable. Search matches record identity/description and related descriptions, case-insensitively with Unicode NFC normalization. Description ordering is deterministic lexical ordering with an ascending immutable-ID tie-break, including descending sorts; it does not depend on regional formatting. Every catalog supports text search, active/inactive/all status, description/identity order and five-record pages. Articles additionally support ascending/descending family-description order and supplier-description order. Empty results and page bounds are explicit.

`CatalogWorkspace` consumes the installed public `ListGrid`, `ListGridContext`, `ListQuery`, selection/range and pagination ports. AUR renders the query controls, grid, multiple selection, keyboard range interaction and paging; the showcase only supplies local data and accepts intentions. No replacement grid, query renderer or selection engine is introduced. Query changes apply immediately and the public Apply action remains supported. Query/filter changes reset to the first page. A separate keyed view state for each catalog retains its query, page, selected identities and consulted record; selection is additive across pages and remains isolated between catalogs. Related-master navigation opens the exact identity without changing that master's existing list query. “Close details” returns to the list-only view.

The sole `DocumentSession` is still CLI-001's existing session. Navigating away hides rather than recreates its form, preserving drafts, tabs, feedback, pending save and discard behavior. Returning through Customers → select CLI-001 or Home → Edit CLI-001 restores it. Only an **applied accepted save** projects the submitted code/name/status/credit into the stable `CLI-001` list identity; rejected, blocked and stale outcomes do not update the catalog. Editing the code does not change that immutable identity. Other customers and all other catalogs are consultation-only. No document workspace or additional editable sessions are created.

Prices, credit and stock remain canonical strings. `GridColumn.valueFormat`, `AurFormattedValue` and public regional count formatting handle presentation; no numeric value is parsed through JavaScript `Number`. ART-001 deliberately contains price `9007199254740993.1250` and stock `18446744073709551615` to demonstrate precision and scale. Read-only article details also show those exact strings. Counts are derived from the small seed collections and update after an accepted status change. All changes and preferences remain in memory; reload restores the seeds. There is no backend, real persistence, dynamic package loading, messaging, charting, authentication or multi-document editing. Theme availability remains presentation policy, not a security or tenant isolation boundary.

The installed AUR commit, all dependency manifests, versions, lockfiles and Docker/CI pins are unchanged. The existing curated gallery depicts prior deliveries; fresh Home/article inspection screenshots and browser reports are generated only under ignored `artifacts/`.

Verification on 2026-12-06 ran exclusively in Docker. Focused model/browser development checks covered normalization, duplicate descriptions, exact values, range selection, five-row pages, cross-catalog isolation, master navigation, draft retention and accepted/rejected saves. Final `./bin/check` passed APF restoration/installation/public-export checks, 20 Node tests and the production build; 46 of 48 browser cases passed immediately. The other two were the same legacy reload assertion in desktop/mobile: Home now opens after reload, so the test must reopen CLI-001 before checking the restored seed. Only that test navigation step changed; its focused rerun passed 2/2 against the unchanged application build. Thus all 48 browser cases are covered without repeating the full suite. The original full report remains in `artifacts/browser-results.json` and the corrected-case report in `artifacts/app-001a-reload-results.json`. Home/article screenshots were inspected, including horizontal list scrolling in mobile. The existing Node typeless-module warning remains non-fatal. Other browsers/Angular versions and full accessibility certification were not assessed.

The existing `./bin/audit` passed for all 94 versioned files; `git diff --check` also passed. All required source/test/documentation files are versioned; generated evidence and private APF archives remain ignored.

## Orders and related documents (AUR-SHOWCASE-APP-001B)

This delivery supersedes APP-001A's “no orders” and “only CLI-001 editable” statements. Sales → Orders adds a public `ListGrid` with search by number/identity/customer description, status filtering, stable number/date ordering, five-row pages and controlled multiple/range selection. Six deterministic orders are in memory. Selecting PED-001 opens its editor; the other seeded orders are consultation-only. The four master-data catalogs, CLI-001, six themes, availability policies, ES/EN/FR and regional formats remain intact.

There are exactly two fixed editable lifetimes: the original CLI-001 `DocumentSession` and PED-001's session in `OrderWorkspace`. Reopening PED-001 reuses that session and the same retained `FormComposition`. Header fields are number, customer identity, date, status and notes. The form's public collection binding renders `DetailGrid` for article identity, quantity, unit price, discount percentage and a read-only calculated amount. Customer/article choices come from `BusinessStore` and include identity plus description; the document stores the identities. Changing an article does not overwrite a negotiated unit price. New rows receive monotonically allocated local keys; AUR's add/remove/move intentions preserve the identities of surviving rows. No general document manager is introduced.

`src/orders/decimal.ts` uses signed `BigInt` coefficients and bounded integer scale counters. Business magnitudes never pass through JavaScript `Number`. Quantity must be positive (minimum 0.0001), price nonnegative and discount between 0 and 100; the public `validateField` contract admits decimal inputs with normalized mathematical scale at most four and precision at most 38 (without exponent notation). Calculation and validation share `ORDER_DECIMAL_RULES`; trailing fractional zeros do not consume mathematical scale, and the original document spelling is retained. Each line computes `quantity × price × (100 − discount) / 100`, then rounds half up to two currency decimals. The total sums those rounded line amounts exactly. For example `2 × 10.1250 × 90% = 18.23`; two separately rounded 0.0050 lines total 0.02. Values larger than Number's safe range remain exact. Syntactically valid raw decimal drafts can be previewed without replacing their lossless document inputs; incomplete/invalid arithmetic or an empty collection displays an unavailable total, never a guessed zero. Amounts and total are derived projections, not editable/stored document fields. Public AUR formatting presents currency/date values regionally while exact canonical totals are also visible.

AUR's declarative plan validates the header and each line, including membership of customer/article identities. A showcase preflight requires at least one line. `FeedbackSummary` is ordered by the form's header/row/column layout and uses public reveal APIs to expand and focus errors across tabs. Ordinary edits do not invoke error navigation. Save/structural/edit actions are guarded while the session is locked; the response mode is captured at submission. Simulated rejection adds semantic feedback to the number field and retains the draft. Only an applied accepted response updates the stable PED-001 record in `BusinessStore.orders`; an edited number may therefore move the record to another sorted page. Explicit discard uses `requestDiscard` and a confirmation, resetting to the last accepted baseline only when allowed. Reloading restores all seeds.

| Independent seed catalog | Records | Identity relations |
| --- | --- | --- |
| Orders | 6 | Customers and line articles |
| Delivery notes | 3 | `order_ids[]`, `invoice_ids[]` |
| Invoices | 3 | `order_ids[]`, `delivery_ids[]`, independent seeded total |

PED-001 has two delivery notes and two invoices. ALB-001 references both PED-001/PED-002 and FAC-001/FAC-002; FAC-002 references ALB-001/ALB-002. The two related lists are mounted in the order's Delivery notes and Invoices tabs through public `FormSlot` templates. Selecting a related row opens read-only consultation with explicit identity links in both directions. Returning through any link to PED-001 preserves its draft, reordered line keys, active tab and retained form node. Other seeded orders can be consulted on these routes without creating sessions. Related document dates/totals are independent fixtures: editing/saving an order never generates, edits, reconciles or reallocates deliveries/invoices. No backend, persistence, reports or fiscal processing is implemented.

Implementation: `src/orders/model.ts` (documents/relations), `definition.ts` (public form/schema), `decimal.ts` (exact arithmetic), `workspace.ts/html` (fixed editor, list and consultation). The existing browser tests now scope CLI-001 and master-data grids explicitly because an independently retained order form/list also exists. Business and Sales menu branches are identified separately. These selector changes preserve the earlier functional assertions. No AUR/ARP source, public contract, dependency, version, lockfile, distribution or Docker/CI pin changes are required.

Initial APP-001B verification (2026-12-06, Docker only, before architectural corrections): focused development checks preceded a complete `./bin/check`. APF restoration/installation/public exports, all 24 Node tests and the production build passed. That complete run passed 56/58 browser cases; both failures were the relation test capturing its baseline before the DOM reflected a completed line reorder. Only the test synchronization changed afterward: it now awaits the expected reordered keys before capturing the baseline. Its desktop/mobile rerun passed 2/2 on the unchanged application build, covering all 58 cases without repeating the complete command. At that stage the full and focused reports were written to `artifacts/browser-results.json` and `artifacts/app-001b-relations-results.json`. This initial result was not a single green 58-test complete run; later executions may replace generated reports. The existing Node typeless-module warning remains non-fatal. Screenshots of the order line editor were inspected, including the mobile horizontal scroll. Other browsers/Angular versions, full accessibility certification and production accounting/fiscal correctness are outside this simulated delivery.

At the initial delivery, `./bin/audit` passed for all 101 versioned files; `git diff --check` passed. All required source, test and documentation files are versioned; generated evidence and private APF archives remain ignored.

## APP-001B architectural acceptance (AUR-AUDIT-ARCH-001)

Historical acceptance; the current distribution and presentation boundaries are
recorded in [CONFORMANCE-001](docs/theme-conformance.md).

The eight local corrective commits from `8aa86f6` through `aff1161` complete the
consumer-side review. The original delivery evidence above is historical. The
installed AUR source remains `61c02f85b083c1bd4f13641a48d147957ef71639`; package
versions, inventory, lockfiles, Docker pins and public runtime contracts are unchanged.

- Decimal calculation and public validation share one admission rule. Read-only
  consultations use `FormComposition`; related records use public list projections,
  and save/discard use declarative form actions without replacing session guards.
- Consumer CSS is scoped and public design tokens replace private selectors where
  supported. Remaining grid, menu, form and invalid-state styling exceptions are
  explicitly temporary; the runtime needs replaceable internal presentations.
- Immediate list queries reset the page only on an effective change. Reapplying
  the current query preserves paging and selection. See [query policy](docs/list-query-policy.md).
- Catalog templates and component styles are separated; the main heading and
  browser title follow the active screen and language. Functional browser tests
  use accessible controls and stable identities where possible. See
  [test boundaries](docs/browser-test-boundaries.md) for remaining DOM assumptions.

Acceptance evidence (2026-12-06, reviewed application commit `aff1161`): the
reported complete Docker browser run passed **58/58** cases (desktop/mobile
Chromium, 2.3 minutes). The sequential `bin/check` command reaches Playwright
only after package checks, Node tests and production compilation succeed. The
unit suite contains 29 expected cases (20 APP-001A, five order cases and four
list-state cases); its exact final TAP count was not separately supplied.
`git diff --check` and the publication audit passed; the latter reported 111
tracked files, 16 curated gallery images, dependency isolation, Apache-2.0 metadata
and no detected credential/private-path patterns. The review of the accumulated
diff from `b08ede7` to `aff1161` found no blocking consumer change.

The manual review of the supplied 34 generated desktop/mobile PNGs covered the
six themes, home, catalogs, order lines, regional examples and feedback. No visual
blocker for the simulated demonstrator was identified. Native-looking actions,
wrapped row-selection labels, horizontal grid scrolling, mobile navigation height,
nested borders, repeated headings and visible exact-value diagnostics remain
follow-up presentation work. The curated gallery is not replaced by this review.
The captures are not a pixel-comparison baseline, a WCAG certification, or proof
of commercial ERP readiness. Generated evidence remains outside Git.

The next architecture work belongs to AUR (presence, menu, form, grid, feedback
and action presentation ports). The separately proposed 265 SVG icons are not
included in this delivery. No new backend, persistence or accounting semantics
are introduced. This documentation records acceptance of the reviewed code, not
a claim that a subsequent push, merge, or release has already occurred.
