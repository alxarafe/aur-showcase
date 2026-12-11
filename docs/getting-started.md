# AUR Showcase

An independent Apache-2.0 Angular 22 simulated business application for human review of **installed Angular UI Runtime APF packages**. It combines in-memory master-data lists with the existing Clientes editor, using public AUR grid, form, validation, regional formatting, menu and theme APIs. It is not a production ERP, customer database or screen-description protocol.

## Run locally

Requirements: a Linux/WSL2 shell with Bash, Git, GNU core utilities and Docker Engine (Linux containers). Node.js, npm, Angular CLI and Chromium
run exclusively in disposable Docker containers. The first run needs network
access for pinned images and locked dependencies.

From the showcase checkout:

```bash
./bin/fetch-packages
./bin/dev
```

Open **http://localhost:4200**. Home is the initial screen; choose **Edit CLI-001** (or Customers → select CLI-001) to follow the existing form walkthrough. Ctrl+C stops the foreground container. The server
binds to loopback only. Use `AUR_SHOWCASE_PORT=4300 ./bin/dev` for another host
port. Source edits under `src/` are watched through a read-only Docker mount.
Restart after changing manifests, configuration or package inventory.

See [the Spanish consumer guide](consumer-guide_es.md) for a walkthrough and visual checklist.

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
AUR_CHECKOUT="$(realpath ../angular-ui-runtime)"
AUR_ARTIFACTS_DIR="$(realpath "$AUR_CHECKOUT/artifacts/exports/current")" \
AUR_EXPECTED_COMMIT="$(git -C "$AUR_CHECKOUT" rev-parse HEAD)" \
AUR_FACADE_VERSION=0.1.0-alpha.1 AUR_RUNTIME_VERSION=0.3.0-alpha.3 AUR_THEME_VERSION=0.1.0-alpha.3 ./bin/import-packages
./bin/check
```

These are the versions currently available locally, **not 0.9.0**. This command
requires an explicit archive directory and expected full Git commit,
selected from the intended checkout (including a worktree if applicable). A stale
or dirty distribution is rejected before npm runs. It updates this application's file dependencies, clean-source provenance, inventory and lockfile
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
