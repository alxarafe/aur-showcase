# Third-party notices

AUR Showcase is licensed under Apache-2.0; see [LICENSE](LICENSE) and [NOTICE](NOTICE).

The application uses six Apache-2.0 Angular UI Runtime APF packages. Their exact
versions, hashes and upstream commit are recorded in [package-inventory.json](package-inventory.json).
Original upstream notices are preserved verbatim in [docs/licenses/aur-notices.txt](docs/licenses/aur-notices.txt).
The packages themselves retain LICENSE, NOTICE and theme PROVENANCE.json records.
Historical references to erbas-client describe the origin of theme assets; no
ERBAS, ARP or URP source, dependency or service is required by this application.

Angular build/test configuration and the initial lockfile were adapted from AUR's
Apache-2.0 repository-local QA tooling. The showcase adds an independent customer
example, its consumer syntax constraints, simulated adapter, diagnostics and tests.
It does not vendor AUR source code or distribute the APF archives in Git.

Angular, RxJS, tslib, TypeScript, Playwright and their transitive dependencies
retain their own licenses. Exact versions and available npm license metadata are
in the root and tests lockfiles. The Angular production build emits
3rdpartylicenses.txt; bin/check preserves that file alongside LICENSE, NOTICE,
this document and upstream AUR notices in the disposable site output. No fonts,
photos, logos or other externally downloaded media are used in the gallery.

The checked-in gallery is generated from fictional example data. It illustrates
AUR's theme output and retains the attribution above; it is not an approved
upstream visual baseline or an accessibility certification.
