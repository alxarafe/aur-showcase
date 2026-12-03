# AUR-SHOWCASE-I18N-001 delivery

This records the original implementation and verification. See the later
[final acceptance review](i18n-acceptance.md) for corrective findings and current
verification results.

Date: 2026-12-03. Scope: local feature branch only; no push, PR, merge, tag,
package publication or deployment.

## Implementation and ownership

Showcase configures Spanish/es-ES explicitly through public `provideAurI18n`.
Header language, locale and theme controls are independent. Available languages:
English, Español, Français. Locales: es-ES, en-GB, en-US, fr-FR, de-DE, hi-IN,
ar-EG. AUR defaults remain English/en-GB. There is no storage, language detection,
HTTP loader, backend, source alias, internal import or external i18n dependency.

Seven consumer registrations are supplied at bootstrap: three `showcase`
catalogs (84 keys each), three `showcase.controls` catalogs (four keys each), and
one complete consumer-owned French `aur` catalog (183 keys). Official English and
Spanish runtime catalogs remain inside the untouched APF. French key, parameter
and plural-branch parity is tested against those **installed public exports**;
there are no parity exceptions. A separate AurI18n instance with one French key
checks partial-catalog English fallback without degrading the main French UI.

Presentation computeds translate form labels, help, collection columns, layout,
navigation and custom artifacts. A single DocumentSession and the original field
catalogue, layout structure and validation plan remain. The document binding
snapshot depends on document notifications, not presentation signals. Diagnostics
expose its evaluation counter alongside revision, dirty/save/validation states,
active selectors, exact document, regional credit and imported package provenance.

Contact predicates retain their existing syntax and add semantic descriptors.
The simulated rejecting adapter demonstrates both an explicitly translated issue
and a deliberately opaque literal. AUR feedbackMessages and FeedbackSummary
resolve existing descriptors in place. Technical tokens and document values stay
unchanged. Native browser dialog chrome and date-picker rendering remain browser
responsibilities.

## Source and archive identity

The existing main was clean and already matched fetched origin/main before creating
`feature/aur-showcase-i18n-001`. No applicable Showcase AGENTS.md was present.
A separate local clone of AUR was detached at
`78155e8d1461c25ebd92ef0183ebdc07b93489d8`, with empty source status, then built
using its unchanged official `bin/pack` Docker workflow. The normal runtime
checkout, its branches, versions, commits and tracked files were not changed.

Source-file SHA-256 fingerprint:
`2fa78a686bf23db42afa6ed0c714c6bb7c17496494fa779726ea6a755236bdc8`.
The existing Showcase importer consumed that isolated artifacts directory and
refreshed the six lock entries despite identical versions/archive names.
`fetch-packages` verifies the archive SHA-256 and shared clean conformance source;
`verify.mjs` verifies the real installation, public exports, peers, source records,
archive SHA-256, lock SHA-512 and single Angular/runtime resolution. Tarballs remain
ignored under vendor; they are restored from a matching official AUR build.

| Package | Version | Archive SHA-256 | npm integrity |
| --- | --- | --- | --- |
| `@alxarafe/ui-runtime` | `0.3.0-alpha.3` | `8fa6ec08647cb7e671e258eb177f1a219c5a11a8aeb57611162c5212c8cb113e` | `sha512-EehZGu7j4kuGGFc8Ivefn76LSpg+7RBqDgeWXD6v4Ams+ozlPSJBPvnFthVkq6oT3xvAlZ4AxA7gh7odfCAoVA==` |
| `@alxarafe/ui-theme-default` | `0.1.0-alpha.3` | `43faa7d6dd409f057b2f06835b4fe81c826d612ccb91464ea9969ec3d65c283f` | `sha512-yu5BeJHl9ionbViNBd0Xa61Q+OU6yc1UvIsQFEROFdUdr0E0wXlJSBxo8dFkoCiCMd99OqkOGZoE0d7ozQjjjQ==` |
| `@alxarafe/ui-theme-alternative` | `0.1.0-alpha.3` | `24a333ae5efadc64025bfea57c9fa647d1af06cf99968691d155a01b194079bb` | `sha512-pYUZliSQ+7U09w0QKvfxn5WZCYcX7wSfaYi2HxI+egfma/0HuKjPAgsBJT2I8WSQOS1YvwzMBapgLYr2C4oAQw==` |
| `@alxarafe/ui-theme-cyberpunk` | `0.1.0-alpha.3` | `b46ac45c1d46f2773dc5e7976a89882ebbcc3ef72d0a451740b564f2beb0774e` | `sha512-FQm1HmAWN1GqbE9sOiTonxUhmgNDeySLiCxH0SjQAJNNxWkWsztcuFLoE02UTtoGySdGUE+r62pHZLR4h6Z2Jw==` |
| `@alxarafe/ui-theme-vintage` | `0.1.0-alpha.3` | `1db028df9523648cc34cd243e5e5ab2c6d4d09fb4f4345abab24611884cab26f` | `sha512-suoYBNTRvpP5cufGXSXC6kk4abB5jigGLT9YrTnHrZ84rAyExf59WXifchOim5zC7Tk+Kjsf4iA+FiX+lSqmMA==` |
| `@alxarafe/ui-theme-high-contrast` | `0.1.0-alpha.3` | `0b26de6e712081948d2b8510937abe3be725cd60afd37ae260887e7709a98ead` | `sha512-5tDa0lZJCkIi9t8XoVTH25rXmiXjnZMIx3O4YyDUFn8xeTsVLvNG7eKe5WBCf4AuaAFZiac+2FhzPdGR4vYmUg==` |

## Regional capabilities and representative matrix

The navigation example table compares immutable exact/canonical strings with
AurFormattedValue output. AurFormatter also displays the current live credit
field in diagnostics. Demonstrations include exact 18446744073709551615, decimal
scale/trailing zeros, explicit EUR, equivalent ratio/percentage inputs, civil DATE,
TIME with seven fractional digits, explicit Europe/Madrid conversion and preserved
offset DATETIME, Indian grouping and Arabic-Egyptian digits. Editors retain their
canonical input, including invalid drafts; presentation never feeds back into them.
On mobile each example stacks its representations while retaining the table’s
accessible structure.

| Scenario | Languages/locales | Themes | Viewports |
| --- | --- | --- | --- |
| Original edit/save/discard/contact/focus regressions | Spanish / es-ES | All six | 1440×1000, 390×844 |
| Exact draft, DOM, focus/caret, document/events/binding identity | Successive French/hi-IN, English/ar-EG, Spanish/en-US | All six | Both |
| Existing AUR/contact errors, aggregate reveal, generated rows | Spanish → French → English | Default and Custom | Both |
| Custom radios and contextual menu state | English → French → Spanish → French | Custom | Both |
| Pending/rejected save, literal and descriptor feedback | Spanish → French/de-DE → English | Default | Both |
| Exact regional surfaces and independent document state | Seven locales; Spanish/French | Default | Both |
| Curated initial gallery | Spanish; English Alternative; French Custom | All six | Both |

Tests retain accessible-name assertions; technical selectors are limited to
technical diagnostics and DOM identity observations. They also reject page errors,
unexpected transport, unresolved catalog markers and page-wide overflow. Existing
BOOLEANS still edit the same true/false slot via checkbox, switch or segmented
radios, retaining lossless null/absent/raw fallback. Theme changes can replace their
artifacts; language/locale changes alone do not. No selection/pagination is enabled
in this form, so this delivery does not claim a Showcase selection/pager scenario.

## Gallery and issue disposition

The 12 original theme/viewpoint files are replaced with new real Chromium captures.
Four additional images show French translated feedback and regional examples on
both viewports: 16 files total. Every image is inspected before incorporation;
all data remains fictional. Native date inputs may show host-owned date notation,
independently of the explicit AurFormattedValue examples.

- AUR-API-001: localization portion resolved; simplified presence presentation and
  direct scalar artifact overrides remain limitations. Original history retained.
- AUR-API-002: consumer plan callback limitation remains open; email/phone predicates
  and their restrictions are unchanged.
- AUR-API-003: resolved by public rowLabel support and generated label descriptors;
  original history retained. Showcase deliberately demonstrates keyed labels.
- No new AUR defect has been established; no installed package was patched.

## Limits

No full RTL/bidirectional UI support, regional parsing, persistence, currency
conversion, remote catalogs or extra official AUR language is introduced. ar-EG is
a regional-number demonstration in an LTR interface. Intl capability gaps preserve
canonical strings; ICU punctuation and native widgets vary by host. Browser-native
select popups/dialog chrome are not application-owned menus. Automated Chromium
checks and visual review do not certify every assistive technology or browser.
Regional table examples are fixed fixtures, while the existing credit field is the
live exact-editing demonstration.

## Verification

- Official isolated AUR `bin/pack`: runtime and five themes built as independent
  APF; clean source conformance recorded in every theme.
- `./bin/check`: reproducible `npm ci`, six installed APF/source checks, ten Node
  tests, production Angular compilation and 30/30 Chromium scenarios passed.
- `./bin/container check`: repeated after adding explicit lock SHA-512 checks and
  extra public catalog/plural/zone assertions; ten Node tests and build passed.
- `./bin/audit`: passed, 82 tracked files, 16 gallery PNGs, no flagged credentials,
  personal paths, tracked private/temporary files or image text/EXIF metadata.
- `git diff --check` and staged equivalent: passed; source/new files, complete diff
  and all 16 gallery images reviewed.
- Node prints its existing MODULE_TYPELESS_PACKAGE_JSON warning for stripped-TS
  unit fixtures; npm reports update notices. Neither causes a test/build failure.

GO for a separately authorized branch publication within the documented Showcase
scope. This is not a production-readiness or full RTL/accessibility certification.

Clean-checkout reproduction also passed: a new local Git clone of the implementation
commit started with no vendor directory, node_modules or artifacts. With only
`AUR_ARTIFACTS_DIR` pointing at the isolated official build, its unchanged
`./bin/check` restored the six exact archives, installed from the lockfile, verified
SHA-256/SHA-512/provenance, passed all ten Node tests, built the production app and
passed all 30 Chromium desktop/mobile scenarios. Its `./bin/audit` passed with the
same 82-file/16-image inventory, and `git status --short` remained empty. The only
subsequent change to that validated implementation is this verification record.
