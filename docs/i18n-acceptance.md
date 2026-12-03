# AUR-SHOWCASE-I18N-001 final acceptance review

Reviewed source: `feature/aur-showcase-i18n-001`, commit
`c8fd124c4d378a66dbcf488d37a22b9318814a73`, against main
`84fc28ccb50f3ddd16f0a15d6625ad9da423c8b7`. This report supersedes the original
[delivery verification](i18n-delivery.md) for the corrected implementation.

## Findings and correction

1. The browser document title remained `AUR · Clientes` after selecting English
   or French. This was an application-owned untranslated accessible surface.
   Reproduced in Chromium desktop/mobile with an expected `AUR · Customers` and
   actual `AUR · Clientes`. An application-owned Angular effect now synchronizes
   title and document language from the public AurI18n service, without touching
   the session or binding. Regression tests also compare document/event snapshots.
2. Spanish application catalogs retained `AUR / VISUAL WORKSPACE` and the Cyberpunk
   `WORKSPACE /` caption. Reproduced by Spanish header/command-bar assertions on
   both viewports. Both captions are now Spanish. Theme names and public technical
   identifiers remain unchanged.
3. Regional help described only ratio percentages and converted DATETIME although
   examples also demonstrate percentage input and preserved offsets. All three
   languages now describe both policies explicitly. The English email help was
   also corrected from the awkward “Usual address” to “Email address”.
4. The present-tense localization limitation at the end of AUR-API-001 and the
   older diversity report conflicted with the current partial closure. Their
   historical scope and the remaining presentation limitation are now explicit.

The first two regressions were run against the reviewed application before its
correction: the original 30 Chromium scenarios passed and the four added checks
(two per viewport) failed with the expected title/caption evidence. That JSON
report remains local in `artifacts/acceptance-before-correction.json`.
No runtime code, package bytes, versions, validation semantics, field catalogue,
layout identity, theme composition or dependency declaration was changed by the
corrective work. Existing screenshot filenames are retained; there are still
16 real captures.

## Package and contract review

AUR was rebuilt again using the unchanged official Docker `bin/pack` from the
clean detached checkout at `78155e8d1461c25ebd92ef0183ebdc07b93489d8`.
The six rebuilt SHA-256 digests match the inventory; SHA-512 lock integrities and
installed package/source records are checked by the reproducible installation.
Source fingerprint remains
`2fa78a686bf23db42afa6ed0c714c6bb7c17496494fa779726ea6a755236bdc8`.
The normal AUR checkout remains unchanged. Package names, versions, peers and the
complete digest/integrity inventory are in [the delivery report](i18n-delivery.md).
The difference from main's lockfile is limited to those six archive integrities.
There are no new dependency declarations, source aliases, symlinks to AUR or
internal package imports.

Application catalog counts remain 84 × three languages, with four custom-control
keys per language and 183 consumer-owned French AUR keys. Key, placeholder and
plural-branch parity is tested against installed public catalogs; no exceptions
are required. Spanish, English and French messages were read for meaning and
linguistic correctness. Technical tokens, immutable fictional document values,
theme names and the explicitly demonstrated external literal are intentional
untranslated content. French remains entirely consumer-owned.

Language/locale/theme independence and exact-draft/focus/caret/DOM preservation
remain covered across all six themes. Binding counts, revision, dirty state,
document snapshots and functional events remain unchanged on presentation-only
changes. Existing AUR/contact errors, generated row labels, aggregate navigation,
custom controls and opted-in external feedback translate reactively. Opaque
external messages stay literal. Exact integer/decimal, currency, percent, civil
date, fractional time and explicit-zone datetime examples use public AUR APIs;
no regional parsing or lossy Number conversion has been introduced.

## Issue disposition and future theme design limits

- **AUR-API-003 closure is justified.** The installed public binding contract
  supplies a `rowLabel` callback. An additional executable APF test verifies both
  the default generated semantic descriptor and an explicit consumer label,
  retaining the same stable row key and identical DocumentSession state. Chromium
  separately verifies translated generated row names and retained row DOM.
- **AUR-API-001 is only partially resolved.** Localization is supplied by public
  AurI18n and descriptor-aware controls/feedback. A FieldBoolean artifact override
  still does not replace the native DocumentInput editing path. The local optional
  control bridge customizes admitted booleans but retains the public lossless
  wrapper and its native draft/presence controls. A simplified presence policy or
  general editor replacement remains separate design work.
- **AUR-API-002 remains open.** Consumer contact predicates still project through
  public feedback; the validation plan has no general consumer callback hook.
- Local navigation wrappers deliberately reuse the public DefaultNavigation.
  A future redesign may need its own ThemeNavigationComponent rather than relying
  on styles to change that component's structure or interaction policy.
- Default fallback composition and owned projection constrain what changes when
  switching sparse themes. Replacing shell/panel/control types can recreate those
  artifacts; this is distinct from language/locale updates, which retain them.
- Browser-native date pickers, select popups and confirmation chrome are not fully
  controlled by theme catalogs or CSS. Full RTL, regional input parsing, list
  paging/selection scenarios and universal assistive-technology certification are
  outside this Showcase's acceptance scope.

These personalization limits have been identified only; no theme redesign or
runtime workaround has been implemented. No new AUR defect has been established.

## Verification results

- Official isolated Docker APF rebuild: passed. A disposable Docker directory
  containing only the newly built six archives passed the unchanged Showcase
  fetch verification against the pinned source/inventory; all digests matched.
- Corrected `./bin/check`: passed. All six installed packages, SHA-256/SHA-512,
  conformance source and dependency isolation passed; production compilation,
  11 Node tests and 34 Chromium desktop/mobile scenarios passed.
- All 16 regenerated captures were visually inspected and copied to the existing
  gallery. The six presentations and fictional fixture values remain consistent.
  Selectors and long labels wrap within the page; no page-wide overflow was found.
- The original APF inventory and lockfile remain byte-for-byte unchanged by this
  corrective review. Catalog counts and public key/parameter/plural parity remain
  unchanged. The new browser-title effect produces presentation updates only.

The review finds no remaining acceptance blocker after these corrections. GO for
a separately authorized branch publication within the documented scope; no push,
PR, merge, tag, deployment or publication is part of this review.

Docker `./bin/audit` passed for 83 tracked files and 16 PNGs, with no flagged
credentials, personal workstation paths, private/temporary tracked files or
image text/EXIF metadata. Docker `git diff --check`, its staged equivalent and
the complete diff check against main all passed.

Clean-clone acceptance also passed. A new clone of the corrective implementation
started without vendor, node_modules or artifacts and restored its packages only
from the newly rebuilt, isolated AUR artifacts. Its unchanged Docker `./bin/check`
passed all installation/source/integrity checks, 11 Node tests, the production
build and 34 Chromium scenarios. Its Docker audit passed (83 files, 16 images),
and its Docker diff checks and working-tree status were clean. All 16 versioned
PNG files were additionally compared in Docker with the clean clone's Chromium
output and were byte-identical. The only subsequent change to the tested
implementation is this verification record.
