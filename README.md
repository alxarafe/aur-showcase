# AUR Showcase

A private, independent Angular 22 consumer for human review of **installed Angular
UI Runtime APF packages**. The Clientes form uses AUR's existing form, layout,
editing, validation, feedback and theme APIs. This is a review application, not a
form engine, ERP, production customer database or screen-description protocol.

## Run locally

Requirements: Bash, Docker Engine and Git. Node.js, npm, Angular CLI and Chromium
run exclusively in disposable Docker containers. The first run needs network
access for pinned images and locked dependencies.

From `~/Desarrollo/Alxarafe/aur-showcase`:

```bash
./bin/fetch-packages
./bin/check
./bin/dev
```

Open **http://localhost:4200**. Ctrl+C stops the foreground container. The server
binds to loopback only. Use `AUR_SHOWCASE_PORT=4300 ./bin/dev` for another host
port. Source edits under `src/` are watched through a read-only Docker mount.
Restart after changing manifests, configuration or package inventory.

See [README_es.md](README_es.md) for a Spanish walkthrough and visual checklist.

## APF installation and provenance

`package-inventory.json` pins the six imported versions, original archive names,
SHA-256 digests and peers. The package lock pins their npm integrity values.
No AUR source file is imported, aliased or linked. Tarballs are local dependencies
under ignored `vendor/`; archive bytes are not committed or redistributed here.

`./bin/fetch-packages` restores missing **exact, pinned** tarballs from
`../angular-ui-runtime/artifacts/` and verifies SHA-256 before use. Already present
matching vendor files work even when the AUR checkout is unavailable.

If archives are missing, build them in the AUR checkout with:

```bash
../angular-ui-runtime/bin/pack
```

The showcase never runs this command automatically and never writes to that
checkout. `AUR_ARTIFACTS_DIR=/absolute/path/to/archives` overrides the lookup
location. If rebuilt archives have different bytes under the same version, fetch
fails rather than silently accepting a new distribution. Restore the original
archive or deliberately re-import and review the new inventory and lockfile.

To deliberately replace the imported distribution:

```bash
AUR_RUNTIME_VERSION=0.3.0-alpha.3 AUR_THEME_VERSION=0.1.0-alpha.3 ./bin/import-packages
./bin/check
```

These are the versions currently available locally, **not 0.9.0**. This command
selects exact filenames; stale archives in the artifacts directory cannot win by
timestamp. It updates this application's file dependencies, inventory and lockfile
using Docker and strict peer resolution. It does not modify any AUR version or
publish a package. Angular dependencies are pinned to 22.2.5; compiler/build tools
to the corresponding existing 22.2.x toolchain. Other Angular versions are untested.

`./bin/check` installs from the committed lock in an isolated container, checks all
six installed package versions, hashes, APF exports and single Angular/runtime
resolution, rejects private source imports/TypeScript aliases, builds production,
and runs Chromium desktop/mobile tests. Outputs:

- `artifacts/installed-packages.json`: actual installed APF evidence.
- `artifacts/browser-results.json` and `artifacts/browser-report/index.html`.
- `artifacts/desktop-*.png` and `artifacts/mobile-*.png`: five-theme review captures.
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
scroll horizontally. AUR feedback and some control labels remain English.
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
editing focus, correction followed by acceptance, all five themes and both viewports.
