# Asset sources and licences

Everything third-party on this site, with where it came from and what it is licensed under.
Last updated: 18 December 2026.

## Photography — Pexels licence

Pexels Licence: free to use, including for commercial purposes, no attribution required.
Photographs may not be sold unmodified, and no person shown may be portrayed in a
negative or misleading way. https://www.pexels.com/license/

These are illustrative photographs, not photographs of the client's own work, stock or
premises. No brand, model or stock claim is made by any of them.

| File | Use | Source |
| --- | --- | --- |
| `public/photos/stage-living.jpg` | Demo B stage, plan: living room | https://www.pexels.com/photo/modern-design-of-interior-design-12498613/ |
| `public/photos/r19751426.jpg` | Plan: bedroom | https://www.pexels.com/photo/interior-of-a-modern-bedroom-19751426/ |
| `public/photos/r19227245.jpg` | Plan: kitchen | https://www.pexels.com/photo/modern-kitchen-interior-19227245/ |
| `public/photos/r18331431.jpg` | Plan: terrace | https://www.pexels.com/photo/lanterns-and-tables-on-the-restaurant-terrace-18331431/ |
| `public/devices/p16003905.jpg` | Retail card: mobiles | https://www.pexels.com/photo/smartphone-on-a-desk-16003905/ |
| `public/devices/p15822008.jpg` | Retail card: mobiles (alternate) | https://www.pexels.com/photo/white-smartphone-on-white-background-15822008/ |
| `public/devices/p5240145.jpg` | Retail card: laptops | https://www.pexels.com/photo/a-modern-laptop-computer-on-white-surface-5240145/ |
| `public/devices/p29711663.jpg` | Retail card: networking | https://www.pexels.com/photo/modern-wireless-router-with-antennas-29711663/ |
| `public/devices/p2881224.jpg` | Retail card: networking (alternate) | https://www.pexels.com/photo/ethernet-cables-plugged-in-network-switch-2881224/ |
| `public/devices/p30608591.jpg` | Retail card: audio | https://www.pexels.com/photo/modern-wireless-earbuds-on-white-background-30608591/ |
| `public/devices/p786123.jpg` | Retail card: surveillance | https://www.pexels.com/photo/white-surveillance-cameras-786123/ |
| `public/devices/p33531806.jpg` | Retail card: maintenance and repair | https://www.pexels.com/photo/technician-repairing-laptop-in-workshop-33531806/ |

## Textures and lighting — Poly Haven, CC0

CC0 1.0 Universal (public domain dedication): no attribution required, commercial use
permitted. https://polyhaven.com/license

| File | Source |
| --- | --- |
| `public/tex/wood_floor` (diffuse, normal, roughness) | https://polyhaven.com/a/wood_floor |
| `public/tex/painted_plaster_wall` (diffuse, normal, roughness) | https://polyhaven.com/a/painted_plaster_wall |
| `public/tex/rough_linen` (diffuse, normal, roughness) | https://polyhaven.com/a/rough_linen |
| `public/tex/wood_table_001` (diffuse, normal, roughness) | https://polyhaven.com/a/wood_table_001 |
| `public/tex/env.hdr` (studio_small_09, 1k) | https://polyhaven.com/a/studio_small_09 |

## Fonts

Loaded through `next/font/google` and self-hosted by the build: Amiri, IBM Plex Sans
Arabic, Fraunces and Inter. All under the SIL Open Font License 1.1.

## Client assets

`public/brand/eh-logo.png` and `public/brand/store.jpg` are the client's own logo and a
photograph of their shopfront, supplied by the client. Not licensed for reuse elsewhere.

| `public/photos/stage-living-900.jpg` | 900px derivative of `stage-living.jpg`, served to phones | derived in-repo (same Pexels source) |
| `public/devices/p33693581.jpg` | Retail card: audio and systems | https://www.pexels.com/photo/radiotehnika-s-20n-stereo-speakers-on-wooden-surface-33693581/ |
| `public/devices/p28771661.jpg` | Retail card: audio and systems | https://www.pexels.com/photo/vintage-stereo-system-with-speakers-28771661/ |

## Fonts

Amiri and IBM Plex Sans Arabic are licensed under the SIL Open Font License 1.1, which permits subsetting and commercial use. The files in `public/fonts/` are subsets made in-repo with fontTools (pyftsubset) from the Google Fonts builds next/font had already downloaded, reduced to the glyphs the two pages actually render, with the Arabic shaping features (ccmp, locl, mark, mkmk, rlig, init, medi, fina, isol, liga, calt) kept. Latin ranges are merged into the same files so a Latin word inside Arabic text still sets in the same face. Source families: Amiri (400, 700), IBM Plex Sans Arabic (400, 500, 600). Fraunces and Inter are loaded through next/font/google for Latin text and are not preloaded.
| `public/photos/living-closed.jpg` | Living room with the blind drawn (cross-faded state) | https://www.pexels.com/photo/living-room-with-couch-near-table-and-window-with-curtains-6782480/ |
| `public/fabric.jpg` | Voile fabric texture for the drawn blind in the other rooms | https://www.pexels.com/photo/white-textile-in-close-up-shot-7641222/ |
