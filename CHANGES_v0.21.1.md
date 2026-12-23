# CHANGES v0.21.1 · the arrows are drawn, and the characters are guarded

**Date:** 23 December 2026. **Base:** v0.21.0 (`master` at `5326a27`). **Decided by Claude at Ahmed's request** («انت ليك القرار»), after weighing the gain against the risk he raised: a font that falls later because it is not on All Characters.

## 1. The decision on the Adobe web project (yix6bdk)

| Family | Character set | Why |
|---|---|---|
| **CoFo Sans Pro Arabic** (500, 700) | **All Characters, always** | In November the Arabic face stood on the default set, which is Latin, and Arabic fell to another font with no error. A lighter set would save 94 kB here: not worth that risk |
| **Acumin Variable** (upright) | **Default**, once this version is in `master` | 907.4 → 623.4 kB. Latin only, so it cannot touch Arabic. Default rather than Language Subsetting (English), which is 60 kB lighter but drops «_ é ü ñ ç ×»: characters a visitor can type in the brief |

Fonts on a first visit to an Arabic page: 1086.7 → 802.7 kB (26% less). Measured on the real files in Ahmed's browser on 23 December. OpenType features stay on (tabular figures) and `font-display` stays `swap`. **To go back:** All Characters for Acumin, one click, and nothing on the site changes.

## 2. Applied

| Code | What changed | Files | Roll back |
|---|---|---|---|
| **OP5** | ← and → are drawn by the site (`svg.aw`), as ↗ already is. Every Acumin set but All Characters drops them. In the source they stay characters. Each takes the width, the height on the line and the stroke of the arrow the real face drew in that place | `source/tools/build.mjs` (`drawArrows`); `source/src/js/site.js` (the viewer's two); `source/src/css/site.css` `[OP5]` | remove the `drawArrows(doc)` call, the `[OP5]` lines and the two strings, and put Acumin on All Characters |
| **T-FT1** | The build checks every character a page prints against the characters seen in the fonts. Outside them it warns by name; `--mode=prod` stops | `build.mjs` (`KIT_LATIN`, `KIT_ARABIC`) | delete the check |
| — | `checks/adobe-kit-check.html`: the arrows leave the list, and the approved settings stand at the top | `checks/` | — |

A gain that does not depend on Adobe: before the web fonts arrived, each phone drew these arrows in its own system font. Now they are the same from the first moment.

## 3. Verified

- **test.js, full run:** every part on the baseline (static 3522 links, 0 broken, html-validate 0, prod build exit 0; sweep 0 everywhere; axe 0; media 0; kbd 0 hidden, 0 without a ring; brass 253 screens and cta 1761, 0 over one in both; v0.21.0 had cta 1762, one screen fewer where a counter no longer wraps at 360 with the cloud's stand-in faces).
- **Nothing moves:** 9 pages, both languages, 14 sizes from 280 × 560 to 1920 × 1080 (252 comparisons, every element). With the old arrow given the width the real face gives it, no element but the arrow itself differs from v0.21.0. No sideways scroll.
- **On the real faces** (Ahmed's Edge, a before and after board): the links keep their widths (back 142.4 and 142.3 px at twice the size, details 279.1 and 279.1).
- **T-FT1:** a test line with «Č š ★» was named in review and stopped the prod build; without it both builds are clean.
- **Still to do after the merge:** Acumin to Default in the web project, then the same measurement again. Not before: `master` still prints the arrows from the font.
