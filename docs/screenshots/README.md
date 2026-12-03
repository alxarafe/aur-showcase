# Six-theme review gallery

These screenshots show diverse presentations of the same Clientes screen using
fixed fictional fixtures. Five themes come from the six APF packages pinned in
package-inventory.json; the sixth, Showcase Custom, is defined locally in
`src/themes/`. Desktop viewport: 1440 × 1000; mobile: 390 × 844. Images capture
the full page, so their height exceeds the viewport. No real customer, desktop,
browser console, local path or technical event log is shown. Playwright writes
pixel-only PNGs.

The gallery source is tests/gallery.spec.mjs. Run ./bin/check from the repository
root, inspect artifacts/gallery/, then copy the reviewed PNGs here explicitly.
The Apache-2.0 license and third-party notices at the repository root apply;
these are documentation captures, not approved upstream visual baselines.

| Theme | Desktop | Mobile |
| --- | --- | --- |
| Default | [View](desktop-default.png) | [View](mobile-default.png) |
| Alternative | [View](desktop-alternative.png) | [View](mobile-alternative.png) |
| Cyberpunk | [View](desktop-cyberpunk.png) | [View](mobile-cyberpunk.png) |
| Vintage | [View](desktop-vintage.png) | [View](mobile-vintage.png) |
| High Contrast | [View](desktop-high-contrast.png) | [View](mobile-high-contrast.png) |
| Showcase Custom | [View](desktop-showcase-custom.png) | [View](mobile-showcase-custom.png) |

## Default

![Default desktop](desktop-default.png)

## Alternative

![Alternative desktop](desktop-alternative.png)

## Cyberpunk

![Cyberpunk desktop](desktop-cyberpunk.png)

## Vintage

![Vintage desktop](desktop-vintage.png)

## High Contrast

![High Contrast desktop](desktop-high-contrast.png)

## Showcase Custom

The local theme replaces the content panel, form frame, shell and navigation
through public AUR ports. Activo uses a segmented optional control; other field
artifacts retain Default fallback.

![Showcase Custom desktop](desktop-showcase-custom.png)

![Showcase Custom mobile](mobile-showcase-custom.png)

## Presentation comparison

Default retains the reference shell and checkbox. Cyberpunk uses a horizontal
command bar and real switch. Showcase Custom uses contextual navigation and native
segmented radios. Every view is bound through the same public AUR document adapter;
null/absent/raw states retain its lossless fallback. The screenshots are real UI
captures of the same initial document, not detached renderer mockups.

## Internationalization review (2026-12-03)

All 16 captures were regenerated with the pinned Chromium Docker image and
visually inspected. Default, Cyberpunk, Vintage and High Contrast show Spanish;
Alternative shows English; Showcase Custom shows consumer-owned French. The
language and locale selectors are independent (the initial form captures retain
es-ES). Data values remain the same fictional Spanish fixture strings in every
language. The twelve original filenames are retained.

Four additional real captures demonstrate existing AUR/contact errors translated
into French and exact regional formatting in French with the independent hi-IN
locale. Mobile regional examples stack the three representations for readability.

| Demonstration | Desktop | Mobile |
| --- | --- | --- |
| Translated AUR/contact feedback | [View](desktop-feedback-fr.png) | [View](mobile-feedback-fr.png) |
| Exact and regional values, French / hi-IN | [View](desktop-regional-fr.png) | [View](mobile-regional-fr.png) |

![French feedback](desktop-feedback-fr.png)

![French regional presentation with hi-IN](desktop-regional-fr.png)

The final acceptance review regenerates the same 16 files after correcting the
Spanish header/command-bar captions and clarifying both regional policies. All
captures were inspected again; no personal data or technical event log is shown.
See [the acceptance findings](../i18n-acceptance.md).
