# AUR accessibility adoption — 2026-12-09

**AUR-THEME-ACCESSIBILITY-001D: PASS within the exercised consumer scope.**

Showcase adopts the seven public AUR archives from clean runtime commit
`5f5d4cae36080ee57187609fd37916e44846f5b3` (source-tree SHA-256
`857a4506b1e773fd84407830eb4ec37d007b35334fda0664b4cfdc59f277744e`). The archive hashes in the current installed
inventory match all seven archives from accepted runtime check `20261209T090859Z-check-EvDej1`.

The import updates only the package inventory and lockfile. No application
source, public API usage, theme renderer or functional behavior is changed.
The previous SC-05 closure remains in effect.

## Evidence

- 29 unit tests and 92 Chromium tests (46 desktop, 46 mobile) passed.
- Browser report: zero unexpected, skipped or flaky results.
- APF installation and production compilation passed.
- 36 gallery captures compared against GRID-SIZING-001: 17 identical and 19
  different. Publication gallery: 8/16 identical. Conformance gallery: 9/20
  identical.
- The intended changes are light control and separator borders
  (`#dce3ed` to `#76859a`). The largest changed-pixel share is 0.5186%.
  The one independent Custom feedback capture differs by 42 pixels, maximum
  channel delta 2. No capture dimensions change.

The official High Contrast navigation correction removes dependency on private
Default markup in AUR. The measured official control-boundary improvements
are delivered through the installed packages, without consumer source changes.

| Archive | SHA-256 |
| --- | --- |
| `alxarafe-aur-0.1.0-alpha.1.tgz` | `10752a151503f7e80bbbac4845d62d1c8559cf278781ab1b31e09e326a3b18ce` |
| `alxarafe-ui-runtime-0.3.0-alpha.3.tgz` | `b977307cb0d50bd071f1571641ea511350bee14ee8b11302820fd55b8a4f4449` |
| `alxarafe-ui-theme-alternative-0.1.0-alpha.3.tgz` | `daeac140eb7a723800bbd6a42abd2ee97640065101c3895cc8aa7b96d18aa5e5` |
| `alxarafe-ui-theme-cyberpunk-0.1.0-alpha.3.tgz` | `b1db4ad30e3131265a5c9c620d8b4dd9ac8e7178208f8d0ae076108f570448e1` |
| `alxarafe-ui-theme-default-0.1.0-alpha.3.tgz` | `90b224f9e7d2652a30f57bbb9ef11541d378a96d89902e6b712ab33282bd2a10` |
| `alxarafe-ui-theme-high-contrast-0.1.0-alpha.3.tgz` | `c02a8bcbf2c1db13f957da3b33406b24a10feb8b627c5e58be921f1d065440fa` |
| `alxarafe-ui-theme-vintage-0.1.0-alpha.3.tgz` | `a01b97aedf94543968b7c288da9511d53d6e67353fb9e11997aaa66d1e373f27` |

The current `package-inventory.json` and lockfile remain authoritative for
installation. Historical audit and clean-install artifacts must not be used
as evidence of the current pin. This acceptance does not certify every
consumer palette, Custom renderer, state or WCAG criterion.

Further individual official theme design reviews precede AUR 0.9.0.
Showcase remains a consumer and visual review application. Do not refresh
the pin until the next reviewed distribution is available.
