# Six-theme review gallery

These screenshots show the unchanged Clientes application with fixed fictional
fixtures. Five themes come from the six APF packages pinned in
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

The local theme replaces the content panel and form presentation through public
AUR ports while shell, navigation and field renderers fall back to Default.

![Showcase Custom desktop](desktop-showcase-custom.png)

![Showcase Custom mobile](mobile-showcase-custom.png)
