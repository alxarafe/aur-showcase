# APF import and fetch transaction

Stop the Showcase development server and other package consumers before changing
its APF distribution. Import an intentional clean AUR build using the existing
`AUR_ARTIFACTS_DIR=/path/to/build/artifacts AUR_EXPECTED_COMMIT=<full-commit-sha> ./bin/import-packages` command (replace the SHA placeholder). Both inputs are mandatory for import. Obtain the expected SHA from the intended clean Git checkout, not from the archive itself. The wrapper logs the resolved source directory; the importer rejects a mismatched distribution before copying archives or running npm, verifies the embedded provenance and reports the previous and installed commits after publication.
Use `./bin/fetch-packages` only to restore the exact pinned distribution.

Import copies all seven archives into a temporary directory on the project
filesystem, validates their metadata, clean shared provenance, distribution
SHA-256/SHA-512 and runtime reference, and runs npm's lockfile-only installation
there. The resulting seven lock entries must match the staged archive bytes,
including same-version replacements. No live archive or manifest is replaced
until these checks succeed. Fetch likewise verifies the complete distribution
and lock before restoring any missing archive; it never replaces a mismatched
local archive. Existing unrelated archives are retained.

Publication backs up each destination before replacing files. A synchronous
publication failure restores the previous bytes (and removes newly created
files). A local exclusive `.apf-package-lock` directory prevents overlapping
import/fetch operations. Successful operations and recoverable failures remove
staging and the guard. If rollback fails, recovery files and the guard are
preserved for inspection.

This is not a filesystem-wide atomic rename or a crash journal. Do not run
other package consumers during import. An abrupt termination or power failure
can leave `.apf-package-lock` and `.apf-stage-*` behind. In that case, first
confirm no importer is running, preserve the staging directory and its backups,
and inspect the live inventory, lock and archive hashes before removing the
stale guard or re-importing a complete clean distribution. Never delete recovery
files blindly. No AUR source file is modified.

Regression tests: `node --test tests/apf-import.test.mjs` (also executed by the
normal Showcase check inside Docker). The tests generate temporary synthetic APF
archives, exercise real npm lock generation and same-version replacement, and
inject failures in preflight, npm, fetch and publication. They do not modify the
working project's installed APF distribution.
