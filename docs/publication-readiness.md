# Publication preparation report (historical: 2026-12-01)

The current distribution and verification are documented in
[i18n delivery](i18n-delivery.md). This report retains the original preparation
evidence; its package pin and counts describe the earlier distribution.

Date: 2026-12-01. Scope: source preparation only; no remote creation, push,
release, package publication or deployment. The application remains private for
npm and can be shared as an Apache-2.0 source repository when separately authorized.

## Source and dependency identity

The only application dependency outside the npm toolchain is the six-package APF
set from [Angular UI Runtime](https://github.com/alxarafe/angular-ui-runtime), pinned
to clean commit `60bfb69d109c6a75b7cb26c57ece3f6312235b3d`.
The commit was confirmed to exist in the public GitHub repository. Its Git tree is
`cae8e38f5a851568ec89df08bc346e72a1f61c94`; AUR's source-file fingerprint is
`9630eecb1bd215f1d43f4323b78d0ccae6dcc77350cb88d47275be2a44df5496`.

| Package | Version |
| --- | --- |
| `@alxarafe/ui-runtime` | `0.3.0-alpha.3` |
| `@alxarafe/ui-theme-default` | `0.1.0-alpha.3` |
| `@alxarafe/ui-theme-alternative` | `0.1.0-alpha.3` |
| `@alxarafe/ui-theme-cyberpunk` | `0.1.0-alpha.3` |
| `@alxarafe/ui-theme-vintage` | `0.1.0-alpha.3` |
| `@alxarafe/ui-theme-high-contrast` | `0.1.0-alpha.3` |

SHA-256 digests are recorded in `package-inventory.json`; npm integrity is recorded
in `package-lock.json`. Both are required inputs, not generated at clone time.
A clean checkout needs only to build the pinned upstream commit through its
`./bin/pack`, restore the six ignored files with `./bin/fetch-packages`, then run
`./bin/check` or `./bin/dev`. Both READMEs contain relative, machine-independent
commands. Tested environment: Linux/amd64, Bash/Git/GNU core utilities and Docker
Linux containers. No host Node.js/npm or personal credentials are required.

The former distribution was built from uncommitted AUR changes based on
`dcd614a403d899531588c67d63dd53b9e4498ec5`. For reproducibility this task replaced
that snapshot with the equivalent clean merged commit above, in an isolated copy.
The runtime archive is byte-identical. Each theme differs only in its
`conformance.json` source provenance; bundles, declarations, CSS and other members
are unchanged. No AUR source file, version or API was modified. Two independent
runs of `./bin/pack` produced identical SHA-256 for all six archives.
The importer now refreshes only the six APF lock entries on an explicit same-version
re-import, because npm otherwise can retain stale file-archive integrity.

## Privacy, licensing and scope review

- Tracked source/configuration/docs were reviewed for credentials, personal paths,
  private files and generated output. The former local-checkout examples in the
  READMEs were replaced with relative paths. No credential-like content was found.
- Git patches are included in the credential-pattern audit. Standard Git author
  identities are retained for attribution; this task does not anonymize or rewrite
  history. Generic temporary paths in scripts name disposable container locations,
  not private workstation directories.
- All customer values, contact strings and tests are fictional fixture data,
  not imported customer records. `example.com` and the contact examples exercise
  syntax only; telephone fixture strings must not be interpreted as contact details.
- `.env`, private-key formats, installed modules, tarballs, builds, reports, caches
  and local editor state are excluded from Git. Hash-pinned tarballs stay local;
  the source repository does not redistribute the private APF packages.
- `LICENSE` contains Apache-2.0. Root/test package metadata uses `Apache-2.0` and
  retains `private: true`. `NOTICE`, `THIRD_PARTY_NOTICES.md` and the verbatim
  upstream notices under `docs/licenses/` preserve relevant attribution.
- Production check output retains Angular's `3rdpartylicenses.txt`, the project
  license/notices and upstream AUR notices. Those build outputs remain ignored.
- No ARP/URP/ERBAS dependency, source alias, protocol implementation or backend
  was introduced. Historical ERBAS links in the original notices are attribution.
- Twelve curated PNGs show the six themes on desktop/mobile using fixed fictional
  fixtures. They contain no desktop/console/diagnostic events or embedded text/EXIF
  metadata. The gallery documents actual public component behavior and limitations.

## Validation and practical limits

The repeatable audit is `./bin/audit`; build, installed-package provenance,
TypeScript, four Node tests, and Chromium desktop/mobile regressions run through
`./bin/check`. Gallery coverage adds two Chromium scenarios to the existing twelve.
Generated local evidence is under `artifacts/` and is not part of the publication.
Clean-clone validation on 2026-12-01 completed as follows:

| Check | Result |
| --- | --- |
| Anonymous HTTPS clone of public AUR and checkout of the pinned commit | Passed |
| Two repeat APF builds, plus a build from the new HTTPS clone | All six SHA-256 values matched |
| Clean Git clone of the showcase without vendor, node_modules or artifacts | Confirmed before running commands |
| Default sibling-directory APF restoration and installed-source verification | Passed without a personal-path override |
| `./bin/check` | Production build, 4 Node tests and 14 Chromium scenarios passed |
| `AUR_SHOWCASE_PORT=4305 ./bin/dev` | Started; HTTP 200 and Angular root verified |
| `./bin/audit` | 59 tracked files, 12 PNGs, no flagged credentials/private paths/temporary files |
| `git diff --check` and clean-clone working tree | Passed; only ignored outputs generated |
| Production license/notice sidecars and twelve gallery images | Present and reviewed |

The preview container was stopped after verification. No Docker resources from
other projects were removed. Generated logs and install evidence remain local.
The supplied working checkout received an external LICENSE-only merge while this
preparation was running. Its Apache-2.0 text is byte-identical to the reviewed
license and is preserved, together with the existing Git history and remote
configuration. This task did not create that remote or perform any push/merge.

Known API/presentation limitations remain in `docs/issues/`: native lossless
editing controls and English labels, consumer contact syntax outside the public
AUR plan hook, and keyed row labels. Saving remains simulated and in-memory.
The current Angular 22.2.x/toolchain is tested; arbitrary Angular versions, every
browser/assistive technology and complete visual/accessibility acceptance are not
certified. Initial image and npm downloads need network access and enough Docker
resources; source pinning cannot ensure future registry/network availability.
The pattern audit complements manual review; it is not a proof that every possible
secret format can be detected. No application functionality was added in this task.
