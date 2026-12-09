# Theme architecture audit — CONFORMANCE-001G4B

Status: **Consumer phase H accepted (2026-12-08); upstream execution evidence remains open.**
Verdict: **PASS for CONFORMANCE-001 in Showcase; CONDITIONAL PASS for the
broader AUR architectural verification.** Sections 1–8 preserve the incremental
review and earlier gates. Section 9 records the final consumer evidence,
remaining limitations and acceptance scope. No merge or upstream release is
asserted by this record.

## 1. Scope and provenance

- Showcase snapshot: `9975be3d852d1f6f6de7fbb67e099ec7a657032a`
  (Git archive comment, not an independently verified Git object).
- Pinned AUR source: `db2cf1abd224fcde615732040aef65c7af4af23f`.
- Pinned source tree SHA-256:
  `776fb7996552d34386f2465522cf3180a49d1568828e9b63c3d7afd6b25ea066`.
- Source: `package-inventory.json`, `package.json`, lockfile, consumer source,
  test sources and milestone documentation at the supplied snapshot.
- The archive excludes the seven vendor archives, installed packages, upstream
  source and ignored execution evidence. Docker is unavailable in the audit
  environment. No Node, Angular or browser test was executed. Historical test
  claims are not fresh results. No package or public contract was changed.

Evidence grades: **S** = directly supported by consumer static source;
**P** = partial evidence or test source exists but execution or upstream
inspection remains necessary; **N** = not demonstrated by this snapshot.
Line references below refer to the audited base, not subsequent edits.

## 2. Seven personalization levels

| Level | Evidence at this snapshot | Grade |
| --- | --- | --- |
| No explicit theme configuration | The app always calls `provideThemeRuntime(SHOWCASE_THEMES, [ACTIVE_CONTROL])` (`src/main.ts:7`); default startup selection is explicit. No-provider behavior is an upstream requirement. | N |
| CSS customization over Default | Consumer-owned controls and inherited tokens in `src/styles.css`; no dedicated Default-only consumer configuration. | P |
| CSS-only theme | Installed alternatives are imported, but their actual definitions and styles are absent. A CSS-only theme cannot be inferred merely from its name or appearance. | N |
| Single renderer replacement | Activo registers one optional control per selected definition (`src/themes/presentations.ts:15–29`); this is not proof of an isolated arbitrary editor or artifact replacement. | P |
| Navigation-only replacement | Local `menu` and `menuOverflow` ports exist; Cyberpunk also replaces the shell, tabs and Activo, so it is a combined example, not navigation-only evidence. | P |
| Combined partial replacement | Cyberpunk composes the installed definition with local shell, tabs, menus and switch; definitions are spread without mutating imports. | S / execution P |
| Independent theme | Custom supplies 20 named component registrations, a map over `EDITOR_KEYS`, shell, panel and Activo. Remaining artifact and fallback resolution and CSS independence require upstream review. | P |

All six displayed configurations share one explicit runtime provider in this
application. `src/themes/selection-policy.ts` constrains availability, initial
selection and preference; white-label mode still registers Default. It is not
a test of loading only one theme or excluding Default from the dependency graph.

## 3. Named component registrations

All 20 entries below are present in `src/themes/showcase-custom.ts:39–60`.
This verifies registration, not that every runtime outlet resolves them in all
contexts. Focused test sources are evidence of intended coverage only.

| Port | Local implementation | Consumer probe (`tests/*.spec.mjs`) |
| --- | --- | --- |
| form | ShowcaseCustomFormPresentation | form-presentations, diversity |
| formBody | ShowcaseFormBody | form-frames |
| formSection | ShowcaseFormSection | form-frames |
| formActions | ShowcaseFormActions | form-frames, conformance-gallery |
| listGrid | ShowcaseListFrame | form-frames |
| listQuery | ShowcaseListQuery | list-presentations |
| listPagination | ShowcaseListPagination | list-presentations |
| listGridBody | ShowcaseListBody | list-presentations, conformance-gallery |
| detailGrid | ShowcaseDetailFrame | form-frames |
| detailRowActions | ShowcaseDetailActions | detail-presentations |
| detailCollectionActions | ShowcaseDetailActions | detail-presentations |
| detailGridBody | ShowcaseDetailBody | detail-presentations, conformance-gallery |
| formTabs | ShowcaseFormTabs | form-presentations |
| formGroup | ShowcaseFormGroup | form-presentations |
| formText | ShowcaseFormText | form-presentations (field help) |
| menu | ShowcaseMenu | menu-presentations |
| menuOverflow | ShowcaseMenuOverflow | menu-presentations |
| presence | ShowcasePresence | presence-feedback-presentations |
| feedbackMessages | ShowcaseFeedbackMessages | presence-feedback-presentations |
| feedbackSummary | ShowcaseFeedbackSummary | presence-feedback-presentations |

The shared detail action implementation is legitimate reuse of a common
contract, not a second runtime. Projection is used for retained form content,
list query controls, overflow and grid frames. `AurDetailGridPlacement`
receives opaque supplied placements rather than reconstructed editor factories
(`src/themes/detail-presentations.ts:69–84`).

### Editors, artifacts and auxiliary surfaces

- `src/themes/editor-presentation.ts:291–293` maps every imported `EDITOR_KEYS`
  entry to `ShowcaseEditor`. The documented count is thirteen; the actual key
  inventory is not present in the archive and must be checked upstream. The
  generic implementation handles context-selected surfaces and renderer
  attachments, not thirteen separate state owners. Registration coverage must
  not be confused with exercised fixtures or all supported states per key.
- `src/themes/showcase-custom.ts:35–38` and `src/themes/presentations.ts:26–29`
  explicitly replace Panel and Shell and add the Activo optional control.
  They do not declare all remaining `ThemeArtifact` overrides. The documented
  eleven field artifacts and any additional artifacts require upstream inventory
  and resolution review; no claim that all use Default or are all exercised.
- `src/themes/diverse-shells.ts:5–43` implements typed-menu projection. The
  legacy navigation inputs are accepted but not rendered as a legacy navigation
  tree. This is a bounded typed-menu consumer implementation, not evidence of
  legacy navigation conformance. The menu port uses native controls and public
  context, not `DefaultNavigation`.
- `src/themes/form-presentations.ts:94–109` implements both field-help and
  non-help (including empty-form) text. The field-help test checks the actual
  component and the retained description anchor. Empty-form routing in every
  relevant scope remains unverified. These surfaces must not be listed as
  missing local registrations.
- Local glyphs (section expansion and scroll cue) are decorative and hidden
  from assistive technology. No general icon registry override or exhaustive
  auxiliary-artifact test is demonstrated. Inventory actual upstream contracts
  before treating that as a missing port.

## 4. Runtime boundary and fallback classification

| Surface | Classification | Evidence / qualification |
| --- | --- | --- |
| Custom named components, shell, panel, Activo | Own implementation | Registrations above; no Default component import in these local renderers. |
| Custom value editor | Own implementation / legitimate shared infrastructure | Public `AurEditorRendererOutlet`, role focus and reconciliation (`editor-presentation.ts:230–293`). The renderer attachment is selected by the host. |
| Unregistered artifact and optional-control routes | Intended public fallback, actual resolution pending | Custom definition is intentionally sparse in `overrides`. Audit resolution for each omitted key, including lossless nonboolean states. |
| Default technical fallback | Deliberate shared infrastructure | `selection-policy.ts` requires registered Default, including white-label mode. `package-inventory.json` records Default dependency of facade and peer of installed alternative themes. |
| Installed official themes | Undetermined internal implementation | Their source, CSS and APF bytes are absent. A package peer is not evidence of private DOM dependency or a defect. |
| Global grid sizing | Known residual DOM coupling | SC-05; see finding F-01. |
| QA DOM markers | Test-only instrumentation | `tests/grid-locators.mjs`, `tests/menu-locators.mjs`, `docs/browser-test-boundaries.md`. Do not promote test selectors to production API. |

Static scan of `src` found no `angular-ui-runtime/`, `projects/ui-runtime` or
`packages/themes` private source references and no non-inventoried quoted
`@alxarafe/` imports. `scripts/verify.mjs` additionally checks installed APF,
archive hashes, lock integrity, public exports and runtime/Angular resolution
when run through Docker. It has not been executed in this audit. Public package
imports alone cannot prove absence of internal dependencies within packages.

## 5. Functional invariants

| Invariant | Evidence | Grade |
| --- | --- | --- |
| Canonical exactness / no theme-owned arithmetic | Local editor sends observations; list displays `cell.text`, detail forwards placements; arithmetic stays in application `src/orders/decimal.ts`. `editor-presentations`, `orders`, `i18n` probes. | S / P |
| absent/null/empty/raw/value | Activo admits only booleans; presence and editor use supplied context. `diversity`, `presence-feedback-presentations`, `editor-presentations` probes. Full upstream fallback matrix pending. | P |
| Single intent / blocked operations | Menu requests, editor observations, list selection and detail actions use host callbacks; list reconciles native checkbox and cancels modified activation (`list-presentations.ts:148–184`). Active guards and form/detail action state. Runtime admission and synthetic event matrix pending. | P |
| Retired callbacks | No consumer-local callback epoch implementation is required; host admission is the intended boundary. No exhaustive stale-renderer callback test can be established here. | N |
| Permission and read-only | Context-driven availability and application guards (`app.ts:174–180`); consumer business tests and active-event probes. Not an authorization/security boundary. | P |
| Focus and reveal | Logical roles/IDs, local node lookup, public renderer focus, retained placements; customer, grid, editor and feedback probes. Different native editor implementations need not preserve selection/caret. | P |
| Locale and language | Explicit independent i18n provider, app translations, canonical formatting and `i18n` probes. | P |
| Accessibility | Native controls, labels, focus, description references, semantic tables and disclosures; manual assistive-technology review not supplied. | P |
| Isolation and theme switching | Session owned by App/order workspace, not a renderer; `app.ts:127–172`, customer/order/diversity probes. Multiple independently configured runtime injectors not demonstrated here. | P |
| No configuration | Explicit provider and activation in this consumer. | N |

Static test inventory: 29 top-level unit test declarations and 44 top-level
browser test declarations across desktop and mobile projects. This is not a
pass count or guarantee of discovery/execution; use the actual runner reports.

## 6. Findings and disposition

| ID | Severity | Finding and next action |
| --- | --- | --- |
| F-01 | MEDIUM | SC-05 remains in `src/styles.css:94–102`: global descendant table/cell selectors affect installed and local grids. Explicitly documented temporary exception. Verify supported layout policy upstream and local body sizing before removing; do not regress scroll or exact values. |
| F-02 | MEDIUM | `src/themes/showcase-custom.css:14–19` scopes generic h1/h2/h3 descendants under the public shell host. These can affect projected runtime/third-party headings. Prefer consumer-owned heading selectors or public tokens after visual comparison; no dependency on a specific Default class established. |
| F-03 | MEDIUM | The typed-only shell scope (`diverse-shells.ts:18–43`) is deliberate for current usage, but legacy navigation compatibility cannot be generalized. Verify whether the public shell contract requires it for a general-purpose theme; do not silently claim coverage. |
| F-04 | LOW | README's older composition summary (`README.md:146–152`) still describes a navigation wrapper and only a panel/form base; `docs/presentation-diversity.md` describes an earlier DefaultNavigation path. Update the current description during G4C; retain clearly historical documents. |
| F-05 | INFO | Form text is locally registered; help is explicitly probed, empty-form resolution is not separately established in the inspected consumer tests. Verify upstream rather than reimplementing. |
| F-06 | HIGH (acceptance evidence) | Upstream source/APF and fresh execution evidence unavailable. Cannot certify all seven levels, exact editor/artifact inventories, stale callbacks, injector isolation or official theme independence. This is a verification blocker, not a proven runtime defect. |

No confirmed BLOCKER implementation defect was established by this static
consumer audit. The unresolved evidence gate prevents whole-runtime PASS.
The retained SC-05 exception must not be expanded or implicitly accepted as
permanent. No corrections are authorized by this report.

## 7. Completion gate

1. Inspect the exact pinned AUR source snapshot and its public port inventory,
   resolver, theme manifests/styles, conformance tests and evidence definitions.
   Compare the seven personalization configurations, not just six visual themes.
2. Verify public exports, package provenance, actual editor keys, artifact and
   auxiliary inventories and fallbacks against the pinned seven APF archives.
3. Reconcile upstream and consumer coverage, including empty-form text, stale
   callbacks, no-configuration and isolated injectors; distinguish real gaps
   from intentional shared infrastructure. Obtain targeted execution evidence
   where missing, using repository Docker workflows only.
4. Review findings and agree any separate corrective task before G4C. Do not
   modify production code, existing tests, lockfiles, package pins or visual
   references in this audit. Reserve the full acceptance cycle for phase H.

A final architectural verdict requires closure of these evidence gates. This
record is the consumer-side contribution to G4B, not approval to merge or publish.


## 8. Pinned upstream reconciliation — G4B completion of static review

### 8.1 Source identity and limitations

The supplied runtime Git archive identifies commit
`db2cf1abd224fcde615732040aef65c7af4af23f`, exactly the consumer pin. Its 631
regular files were independently inventoried from their actual bytes using the
ordered `{path, bytes, mode, sha256}` entries and compact JSON fingerprint
algorithm in `scripts/verification-run.mjs:26–46`. Git archives do not preserve
ordinary checkout write permission bits. Reconstructing the recorded group-writable
checkout modes (0664 regular, 0775 executable, using the archive executable bit)
produced exactly the pinned source fingerprint:

`776fb7996552d34386f2465522cf3180a49d1568828e9b63c3d7afd6b25ea066`

This is stronger evidence than the Git archive comment alone: file bytes, paths
and reconstructed modes match the distribution's source fingerprint. It is not
verification of a signed Git commit, generated APF bytes or an execution receipt.
The accompanying G4B patch was inspected and applied to the supplied Showcase
base for this review. Neither archive contains the seven installed package
archives or execution receipts. No Docker executable is available in this audit
environment; no Angular compilation, unit test or browser test was run here.
All upstream paths in this section are relative to `angular-ui-runtime` unless
explicitly marked Showcase. The earlier grades refer to the first review only.

### 8.2 Seven configuration levels, reconciled

| Level | Static source / existing verification source | Conclusion |
| --- | --- | --- |
| No additional configuration | `docs/contracts/theme-composition-v1.md:269–272`; `packages/aur/src/provide-aur.ts`; `packages/aur/tests/providers.test.mjs:47` | Supported with `provideAur()` or ordinary Default registration. Zero configuration does not mean omitting all Angular providers or CSS. |
| CSS over Default | Composition contract, `tests/browser/specs/theme-base.spec.mjs:61` | Supported without registering a second theme; public tokens are the preferred independent boundary. |
| CSS-only theme | `packages/themes/vintage/src/public-api.ts`, `tests/theme.test.mjs:59`, theme-base browser scenario | Vintage registers no overrides; valid deliberate Default fallback. |
| Single renderer | Alternative supplies only `field.BOOLEAN`; `tests/theme.test.mjs:216`, theme-base STRING probe at line 102 | Artifact replacement is independent; a scalar artifact alone is not a controlled-editor replacement. |
| Navigation only | Composition contract, `tests/theme.test.mjs:216`, `tests/browser/specs/theme-base.spec.mjs:148` | Legacy Navigation can be replaced without Shell; typed `menu` is a distinct optional port. |
| Combined partial | Cyberpunk package; Showcase composed Cyberpunk and Custom; `whole-theme-fallback.spec.mjs` | Supported; independent per-key resolution, not theme inheritance. |
| Complete external | `apps/testbed/src/whole-theme-conformance.ts`; `tests/browser/specs/whole-theme-conformance.spec.mjs` and `whole-theme-fallback.spec.mjs` | Complete external catalogue exists and is asserted by test source. It is not the same configuration as Showcase Custom. |

All seven are supported by the inspected architecture and have relevant existing
verification source. Execution at this exact pin has not been independently
verified. The registry always requires a valid Default definition with all
14 artifacts (`theme-runtime.ts:520–536`); independence means no visual reliance
on Default on a fully replaced route, not removal of that technical registration.
The facade explicitly imports packaged Default and reexports the same public
runtime classes; it does not create a second runtime or registry.

### 8.3 Authoritative inventories and actual resolution

The four catalogs are independent. `ThemeArtifact` (`theme-definition.ts:11–27`)
contains `shell`, `navigation`, `panel`, and eleven `field.*` keys: BOOLEAN,
STRING, TEXT, INTEGER, DECIMAL, UUID, DATE, TIME, DATETIME, ENUM and BINARY.
`editor-presentation.ts:11–26` defines those eleven editor keys plus
`choice-selector` and `optional-control`. `ThemeComponents` (`form-definition.ts:146–169`)
and the resolver enumerate exactly the twenty ports in section 3.
`theme/icons.ts:10–64` defines 53 official icon names; namespaced external names
are additionally supported. The 48 optional semantic tokens are a CSS catalogue,
not extra mandatory registrations. Application optional controls have no fixed
universal count.

| Catalog | Packaged Default / runtime | Showcase Custom effective registration |
| --- | --- | --- |
| 14 artifacts | All fourteen registered; active → Default | Own Shell and Panel (2); Default Navigation and eleven field artifacts (12) |
| 13 editors | All thirteen registered; active → Default → legacy neutral | All thirteen mapped to ShowcaseEditor; a renderer attachment can still mount a Default field artifact |
| 20 components | 17 registered, 3 neutral frames; active → Default → neutral | All twenty explicitly registered; no component-key fallback in the definition |
| 53 official icons | Complete registered catalogue; active → Default | No own icon map; all official icon resolutions fall back to Default if requested |
| Optional controls | Per-domain active → Default, ordered compatible alternatives; may be unavailable | `showcase-active` has own boolean-only renderer; no obligation to cover other domains; host handles admissible exact fallback |

The three neutral frames are `form`, `listGrid`, `detailGrid`, all using
`DefaultFormPresentation` when not registered. Other neutral implementations
are public runtime reference presentations reexported by packaged Default.
See `packages/themes/default/src/public-api.ts` and
`projects/ui-runtime/src/theme/theme-runtime.ts:552–691`. Selection and
registration are injector-scoped, immutable snapshots; omissions are valid.
No recursive theme inheritance, previous-theme fallback or private consumer
registry was found.

A complete editor registration is not equivalent to independent underlying
renderer resolution: `document-input.ts:127,227–245` resolves `field.ENUM`
for the delegated route; the public `AurEditorRendererOutlet` mounts the
host's attachment. Legacy scalar field routes also have independent artifact
selection. This is expected, not a second editing engine. The external testbed
registers all artifacts, editors, components and official icons and verifies
actual identities and mounting across both advanced and facade providers.
Showcase Custom instead exercises extensive replacement plus intentional
fallback; do not describe it as a complete external theme across every catalog.

The optional official package source scan found imports only from Angular,
public runtime or package-local files. Alternative replaces BOOLEAN, Cyberpunk
Shell and Panel, Vintage none, High Contrast Panel. The peer dependency on
Default is legitimate. There is one concrete cross-theme stylesheet dependency:
`packages/themes/high-contrast/theme.css:16–19` styles anchors under
`aur-default-navigation`. This is a scoped enhancement of its deliberate
Default Navigation fallback, not proof of independently authored navigation.
It would not apply to a different navigation implementation. No analogous
Default DOM selector was found in the other three optional theme stylesheets.

### 8.4 Passive text and retained runtime responsibilities

`FormTextScope` includes field-help, empty-form, empty-tab, empty-section and
empty-group (`projects/ui-runtime/src/form/form-text-presentation.ts:4–18`).
The field outlet and composition route all five through the presentation outlet
(`form-outlets.ts:127`, `form-composition.ts:119,163,281,348`); the outlet resolves
`formText` independently. Default supplies the paragraph reference presentation;
Showcase uses its own small/help or scoped paragraph presentation for all five.
The historical fixed-leaf finding from G1 is therefore resolved structurally
by G2 and adopted in Showcase. Existing upstream `form-text-presentation.test.mjs`
and `form-text-conformance.spec.mjs` assert independent resolution and all five
mounted leaves. The consumer's explicit help probe does not itself establish
all empty scopes at execution time.

Retained field IDs, accessible anchors, view ownership, overflow safety,
validation, admission, session lifetime and focus/reveal are functional host
responsibilities. These are not defects in presentation independence. Semantic
icons are replaceable when requested through their public host; the contract does
not promise that every existing button contains a semantic icon. A shared
action renderer across all hosts is not an existing required contract.

### 8.5 Invariants — reconciled source evidence, not execution results

| Invariant | Upstream verification source / functional owner |
| --- | --- |
| Exact values, distinct absent/null/empty/raw/value | `editor-bindings.test.mjs`, `document-session.test.mjs`, `editor-presentation.test.mjs`, whole-theme conformance and fallback browser specs; canonical state stays outside presentation |
| Single intent, permissions and protection | `editor-behavior.test.mjs`, `document-protection.test.mjs`, `grid.test.mjs`, `menu-presentation-gate.test.mjs`, detail action and list-body suites; gated host callbacks |
| Retired callbacks | `editor-presentation-gate.ts`, `editor-presentation-outlet.ts`; `editor-presentation.test.mjs:331`, `presence-presentation-gate.test.mjs:135`, `menu-presentation-gate.test.mjs:216`, `feedback-summary-presentation.test.mjs:194`; whole-theme component/mixed omission probes |
| Focus and reveal | `form-reveal.test.mjs`, `detail-grid-cell-focus.test.mjs`, retained role browser suite, whole-theme fallback specs; retained host identities and logical focus roles |
| Language / locale | `i18n.test.mjs`, `i18n-components.test.mjs`, `value-format.test.mjs`, theme-base browser probe at line 195 |
| Scoped theme selection | `theme.test.mjs:87`, facade `providers.test.mjs:115`; parent/child and sibling configurations retain original services with local selection |
| Dynamic theme / default usage | `theme.test.mjs:59`, facade `providers.test.mjs:47,87`; theme-base and whole-theme browser suites |
| Accessibility | Native control semantics, descriptions, retained focus, scoped overflow and browser assertions; manual assistive technology and contrast/reflow review remain distinct |

Static architecture and relevant assertion sources are now available for every
invariant listed in section 5. This supersedes its upstream N grades as source
coverage, not as verified behavioral PASS. No claim is made about exhaustive
combinations or unexercised consumer routes.

### 8.6 Final static findings and disposition

| ID | Status / severity | Disposition |
| --- | --- | --- |
| F-01 | OPEN / MEDIUM | SC-05 remains. Runtime has independent body ports and named scroll regions, but the inspected public token and grid contracts expose no generic minimum table width / no-wrap policy for all fallback bodies. Local body CSS can own Custom sizing; preserving equivalent official fallback sizing needs a separate scoped decision. Do not remove the workaround without validated equivalent usability. |
| F-02 | OPEN / MEDIUM | Broad Custom heading selectors affect projected headings; narrow to owned markup or public tokens after visual regression review. |
| F-03 | SCOPED / MEDIUM | Custom and Cyber shells accept legacy bindings but do not render a legacy tree. This is valid for their current typed-menu-only application; document that limit. A reusable general-purpose shell must support the legacy route too. |
| F-04 | OPEN / LOW | Correct outdated consumer documentation in G4C. |
| F-05 | RESOLVED IN SOURCE / INFO | All five passive form text scopes have a replaceable route; consumer registers the port. Execution remains part of acceptance evidence. |
| F-06 | SOURCE GATE CLOSED; EXECUTION GATE OPEN / HIGH (evidence) | Source fingerprint, inventories, resolver and test coverage are reconciled. APF bytes, installed-package and fresh execution receipts are still unverified in this review. |
| F-07 | OPEN / LOW | Official High Contrast styles its Default Navigation fallback using a concrete DOM selector; record as deliberate scoped presentation coupling, not an independent navigation implementation. Consider a public token in separate work only if required. |
| F-08 | CLASSIFIED / INFO | Showcase Custom is not the whole-catalogue external fixture: 12 artifact keys and all 53 official icon keys fall back. This is not a missing mandatory port; it is a scope limitation if claiming complete independence in this consumer. |

No confirmed BLOCKER or HIGH implementation defect was identified in the
combined source review. The architectural verdict is CONDITIONAL PASS within
its reviewed scope. This is not unconditional release acceptance. Do not
silently mark the open CSS exceptions as permanent or expand them. A separate
corrective task or explicit acceptance/defer decision is needed for F-01/F-02;
F-03 is a documented consumer scope, not an obligation to change the runtime.
The complete external testbed is distinct from the real ARP client. This audit
does not re-audit or approve `arp-contract` or any PHP/MariaDB integration;
upstream G1's broader consumer acceptance remains a separate evidence obligation.

### 8.7 Remaining execution evidence and gate before G4C/H

- Prefer existing accepted execution receipts matching the pinned source hash and
  the actual seven package hashes. Review the manifest and reports, including
  skipped/failed tests and the whole/fallback/form-text browser probes. Do not
  treat a `test` or `pack` run as an accepted full `check` run.
- Obtain Showcase's `artifacts/installed-packages.json` from the exact candidate
  and its corresponding successful Docker check log if already available.
  `scripts/verify.mjs` checks the actual seven archive hashes and lock integrities,
  installed APF, public paths and single Angular/runtime resolution. If the
  evidence is missing, `./bin/container check` is the supported focused consumer
  command (provided the pinned archives are already in `vendor/`); do not change
  pins or import a newer package distribution to make it pass.
- If upstream targeted execution is necessary, run the existing named suites
  using `./bin/test theme optional-themes-boundary form-text-presentation
  editor-presentation presence-presentation-gate menu-presentation-gate
  feedback-summary-presentation` on the exact pinned source. This does not
  substitute for installed-APF browser or facade verification. Reuse matching
  accepted browser evidence rather than performing repeated full cycles.
- Keep phase H's integral `./bin/check` separate. Do not claim G4B execution
  completion until matching evidence is supplied and the open findings have an
  explicit disposition. This patch changes documentation only; no code, tests,
  dependencies, versions, lockfiles, provenance pins or visual references.


### 8.8 G4B-fix01 — Scoped SC-05 reduction (candidate)

The supplied G4B consumer Docker receipt reports APF INSTALL PASS (seven
archives, SHA-256, public exports, one Angular 22.2.5, no source imports or
aliases), 29/29 unit tests and a successful production build. Its accompanying
installed-package manifest identifies the audited runtime source and archive
hashes. This closes the consumer installation/build/unit portion of F-06;
upstream/browser and visual evidence are separate. The receipt precedes this
candidate and is not proof of its execution.

F-01 / SC-05 is reduced, not eliminated. The consumer-owned catalog and sales
hosts now supply local CSS layout values to the independent list/detail body
renderers, which style their own native markup. The existing global workaround
excludes those two consumer-owned bodies without increasing selector specificity.
Official fallback bodies retain the original widths and wrapping rules until an
upstream public policy (or a validated equivalent) permits removing the exception.
No AUR public token or private runtime interface is invented. Existing layout
values are retained; no functional behavior or dependency pin changes.

The business theme-cycle test and the comparative gallery now additionally
assert computed minimum widths, no-wrap behavior and mobile scroll containment.
Existing exactness, selection, focus and visual evidence checks are retained.
Focused Docker/browser execution and visual comparison are pending for this
candidate. F-01 remains OPEN / MEDIUM for official fallback bodies; F-02 remains
outside this corrective patch. Full release acceptance is not claimed.

### 8.9 G4B-fix02 — Explicit ownership of heading styles (candidate)

G4B-fix01 was accepted by the maintainer after the focused build, 18/18
Chromium results (zero skipped, unexpected or flaky) and visual inspection of
20 captures. Full pixel-by-pixel comparison with the preceding baseline was
not available. F-01 remains a scoped fallback-only exception, not an eliminated
finding.

F-02: the Custom heading rule now requires an explicit consumer-owned class
on h1/h2/h3. The application templates and local menu, form and feedback
renderers opt in individually. The selector preserves the original specificity,
color and font declarations, but no longer applies them to unmarked runtime,
fallback or third-party headings merely because they occur inside the shell.
The marker is private to Showcase; it introduces no AUR contract or DOM
assumption about the projected content. Semantic heading levels, IDs and ARIA
relationships are unchanged. Other themes do not activate this rule.

The comparative gallery suite now checks actual local headings and a synthetic
projected-content probe containing marked and unmarked h1/h2/h3 pairs. The
probe verifies the computed color and font of both cases and is removed after
the test. F-02 is corrected in source; focused Docker, Chromium and visual
verification remain necessary before acceptance. F-01, F-03, F-06 and F-07
retain their prior scope/disposition. This patch does not change AUR, package
pins, public contracts, business logic or official visual references.


### 8.10 G4B acceptance record and G4C disposition (2026-12-08)

The maintainer reported committing both corrective increments. The reviewed
consumer tree was reconstructed from the base archive and the effective fix01
and fix02 patches; their actual final Git commit IDs have not been supplied.
No fresh Docker execution was performed in the review environment.

| Evidence | Result / limit |
| --- | --- |
| G4B pre-fix Docker check log | Seven APF archives verified, 29/29 Node tests, production build successful. Typeless-module warnings were non-fatal. |
| fix01 focused evidence | Build success reported; Chromium JSON reports 18 expected, 0 skipped, 0 unexpected, 0 flaky. Twenty captures manually reviewed; no matching earlier full pixel baseline. |
| fix02 focused evidence | Maintainer reported 29/29 unit tests; Chromium JSON reports 20 expected, 0 skipped, 0 unexpected, 0 flaky, including heading isolation in both viewports. Full fix02 build log not supplied separately. |
| Installed APF manifests | Both corrective evidence bundles identify the same pinned source and distribution. |
| fix02 vs fix01 gallery | 15 of 20 pixel-identical; all ten Default images identical. Five Custom differences: four consistent with horizontal scroll-position variation, one feedback image with 42 differing RGB pixels and maximum channel difference 2. Manual review identified no blocking visual regression. |

The four larger differences occur in desktop/mobile order lines, mobile orders
list and mobile related records. Scroll-position variation is a plausible
explanation, not proof of deterministic capture. Stabilize the gallery capture
in separate test-only work before H, retaining the actual overflow and keyboard
checks. Do not declare pixel equivalence for all twenty captures.

| Finding | Current disposition |
| --- | --- |
| F-01 | DEFERRED / MEDIUM: accepted bounded fallback-only SC-05 exception; removal requires a supported layout alternative and visual/behavioral verification. |
| F-02 | RESOLVED: explicit heading ownership, focused Chromium and manual visual review accepted. |
| F-03 | SCOPED / MEDIUM: typed-menu-only consumer shells documented in the current guide and README files. |
| F-04 | DOCUMENTED in G4C candidate: obsolete current descriptions replaced, earlier increment records explicitly historical. |
| F-05 | RESOLVED IN SOURCE / INFO: five public passive-text scopes; exhaustive upstream execution evidence remains separate. |
| F-06 | CONSUMER FOCUSED EVIDENCE AVAILABLE: full H and matching upstream acceptance receipts still outstanding; no unconditional release PASS. |
| F-07 | DEFERRED / LOW: scoped official High Contrast fallback coupling, no change to AUR in this consumer milestone. |
| F-08 | CLASSIFIED / INFO: intentional partial artifact/icon registrations, not full-catalogue external fixture. |

G4C changes documentation only. The current [consumer guide](theme-conformance.md)
sets out the seven levels, scope, fallback debt and H checklist. The prior
candidate paragraphs are historical evidence rather than current open-status
statements. No code, tests, package pins or official screenshots are changed.


## 9. Final consumer acceptance — CONFORMANCE-001H (2026-12-08)

### 9.1 Candidate and provenance

The maintainer's H evidence archive reports the validated Showcase commit
`4b4d827` (short ID from the supplied Git log). The final increments recorded
in that log are:

| Commit | Increment |
| --- | --- |
| `9975be3` | G4A visual refinements |
| `aa95d82` | G4B-fix01: isolate Custom grid sizing |
| `af3f1a5` | G4B-fix02: isolate Showcase-owned headings |
| `3156931` | G4C: consolidated documentation |
| `4b4d827` | H-prep01: stabilize gallery scroll positions |

The audited distribution remains the seven pinned APF archives from AUR
`db2cf1abd224fcde615732040aef65c7af4af23f`, source-tree SHA-256
`776fb7996552d34386f2465522cf3180a49d1568828e9b63c3d7afd6b25ea066`.
The H evidence was reviewed from the supplied check log, installed-package
manifest, browser JSON report and generated galleries. The maintainer then
reran `./bin/audit` and reported a clean `git diff --check` and branch status.
No independent Docker execution is claimed by this document review.

### 9.2 Integral consumer checks

| Evidence | Observed result |
| --- | --- |
| `./bin/check`: APF installation | PASS; seven real archives, SHA-256, public exports, one Angular 22.2.5, no source imports or aliases |
| Node tests | 29 passed; 0 failed |
| Production compilation | PASS; 732.56 kB raw, 143.57 kB estimated transfer |
| Chromium desktop | 45 passed |
| Chromium mobile | 45 passed |
| Browser report totals | 90 expected, 0 unexpected, 0 skipped, 0 flaky |
| Total tests in the integral consumer run | 119 passed |
| H-prep01 focused validation | 12 passes across three repeated gallery runs, reported by maintainer; not added to the integral count |
| `./bin/audit` after H | PASS; 138 tracked files, 16 curated gallery images, dependency isolation passed, Apache-2.0 metadata |
| Publication pattern checks | No credential patterns, personal workstation paths, tracked temporary/private files or history credential patterns reported |
| `git diff --check` and status | No errors or tracked/untracked changes reported on the feature branch |

The publication audit is a pattern scan plus manual source/image review, not a
proof of absence of every possible secret. Git author metadata remains present.
Fixtures are fictional. Existing Node typeless-module notices are non-fatal.

### 9.3 Visual acceptance

The twenty H Default/Custom captures were compared with the corresponding
G4B-fix02 captures. Sixteen are pixel-identical (including all ten Default
captures). RGB comparisons count a pixel once if any channel differs.

| Changed Custom capture | Differing pixels | Maximum RGB channel difference |
| --- | ---: | ---: |
| Desktop order lines | 135281 | 220 |
| Mobile order lines | 36128 | 220 |
| Mobile orders list | 15468 | 220 |
| Desktop client feedback | 42 | 2 |

The three grid differences are consistent with restoring the initial horizontal
scroll position, the intended effect of H-prep01. Manual visual inspection
found no blocking regression. The feedback difference is minor. This is a
reviewed visual PASS, not a claim that all images are pixel-identical or that
independent future captures are guaranteed deterministic. The six-theme
publication gallery was inspected; curated reference PNGs were not replaced.

### 9.4 Final dispositions and scope

| Finding | Final consumer disposition |
| --- | --- |
| F-01 / SC-05 | DEFERRED: bounded fallback-only table sizing exception; requires a supported public alternative and separate validation. |
| F-02 | RESOLVED: heading ownership isolated and tested. |
| F-03 | SCOPED: consumer shells support typed menus, not the general legacy navigation tree. |
| F-04 | RESOLVED: current consumer documentation consolidated; historical reports retained. |
| F-05 | RESOLVED IN SOURCE: five passive form-text scopes are replaceable; exhaustive upstream execution receipts remain outstanding. |
| F-06 | CONSUMER CLOSED: H executed successfully; exact-pin upstream whole-theme, fallback, facade and all passive-text execution receipts remain an open verification obligation. |
| F-07 | DEFERRED: scoped official High Contrast fallback coupling, outside this consumer change. |
| F-08 | CLASSIFIED: partial artifact/icon coverage is intentional; Custom is not the complete external-theme fixture. |

**Consumer acceptance: PASS.** The reviewed Showcase milestone can proceed to
merge review, with the limitations above explicitly retained. The final
acceptance documentation changes no application code, tests, package pins or
curated screenshots; rerun the publication audit on its tracked final commit.

**Broader architectural verification: CONDITIONAL PASS.** Source inspection
and consumer execution do not establish that every upstream suite passed at
the exact AUR pin. Seven customization levels are architecturally supported;
Showcase does not independently execute seven isolated configurations. No
claim of complete independent Custom artifact/icon coverage, universal browser
support, full accessibility certification, production ERP readiness or new
AUR release is made. Recover matching upstream receipts or run the relevant
upstream suites before upgrading that separate verdict.

## 10. Public grid sizing acceptance (2026-12-09)

This section supersedes the earlier SC-05/F-01 disposition and exact-pin upstream evidence obligation for the current distribution. Historical dispositions remain above.

- Installed AUR revision: `8fbf12809c4588db8b97a59837da966c8620c9c4`; source SHA-256 `5e1465c2f6f2488010b1e3f76fc2a16fd477701d569bfc8bffbd86c24fedc56e`.
- Four optional public CSS properties replace all four fallback table/cell selectors: `--aur-grid-min-width`, `--aur-grid-white-space`, `--aur-grid-overflow-wrap`, `--aur-grid-word-break`. Showcase configures these on consumer-owned `showcase-catalog` and `showcase-orders` hosts; its custom bodies opt into the properties. No TypeScript contract expansion or private DOM dependency is required for this policy.
- 29 Node tests and 92 Chromium tests passed (46 per viewport, zero failures, skipped or flaky). Seven APF checks and production build passed. The new isolation test covers unrelated tables.
- Compared with the accepted H galleries: 16/16 publication captures and 19/20 conformance captures identical; all 12 grid images identical. The only difference (Custom desktop feedback) is 42 pixels, maximum RGB delta 2. No curated references were changed.
- The upstream full check `20261209T072019Z-check-yqRbbq` has accepted true, 601 unit, 535 browser and 10 capture passes, one deliberate duplicate skip, and 20/20 unchanged official reference comparisons. All seven generated archive SHA-256 values match the current installed receipt. The independently checked runtime evidence manifest has 927 matching file hashes.

**F-01 / SC-05: RESOLVED. F-06: CLOSED for the current exact pin and exercised scope.** This does not retroactively establish exact archive identity at the old pin. Other historical dispositions remain, including scoped shells, High Contrast coupling and intentional artifact/icon fallback. No full accessibility certification or real backend integration is implied.

The final documentary changes do not affect the application or its installed packages. Run `./bin/audit` after staging the new documents; preserve the verified package pin rather than rebuilding from a newer documentation commit and silently importing different archives. No additional application test run is required for this documentation-only step.
