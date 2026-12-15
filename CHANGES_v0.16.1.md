# CHANGES v0.16.1 · G-OD1 fix (the cover did not fly on Ahmed's Chrome)

**Date:** 8 December 2026 (after conversation 4). **Base:** v0.16.0. **Kind:** a bug fix to an approved behaviour (G-OD1). No new visual decision, so no new line for 01.

## What Ahmed saw

Desktop Chrome on Windows, the package's `preview/` opened from his drive (`file:///E:/…`), with the real fonts loading from the network. Clicking a cover in the home strip ("من أعمالي"): the card faded in place (200 ms), then the page rose in the stair. No flight, forward or back. The design viewer inside the project (S7-AN1) worked.

## Cause

A race in v0.16.0's code, not his setup.

- G-OD1 names the clicked card at `pageswap` on the old page. The new page must name its cover at `pagereveal`, which fires **before the new page's first frame**.
- That listener sat in `app.js`, which is **deferred**. When the first frame came before the deferred script ran, the cover was never named. Only the old card had the name, so it faded alone (`::view-transition-old(cover):only-child`).
- **When it lost:** whenever the Adobe stylesheet (`use.typekit.net`) or the page itself arrives late.
- **Why earlier tests missed it:** the kit is blocked in the cloud and fails instantly, so the race mostly went the right way.
- **Measured on v0.16.0 with the kit delayed 0–250 ms:** failed in 9 of 12 navigations. Every Back failed.
- The live site would have had the same fault.

## What changed

| Code | Change | Files |
|---|---|---|
| **G-OD1 (fix)** | The whole G-OD1 block moves from `site.js` into the inline head script, which runs before the first frame. It is unchanged in behaviour. On a cover navigation only (a pending pair in sessionStorage), the head script adds `<link rel="expect" href="#foot" blocking="render">`, so the first frame waits until the page is parsed up to the footer and the card or cover exists when it is looked for. Ordinary navigations, reloads and reduced motion add nothing. | new `src/js/head.js`; `tools/build.mjs` (the inline script is now `head.js` minified, about 1.9 KB; its CSP hash is still computed by the build); `src/js/site.js` (block removed, one pointer line); `src/partials/footer.html` (`id="foot"`) |

**Removing the fix:** put the block back in `site.js` from v0.16.0, set `INLINE` in `build.mjs` back to `'document.documentElement.classList.add("js")'`, delete `head.js`, and drop `id="foot"`.

## Checks (v0.16.1 as delivered)

- **G-OD1 with the kit delayed 0, 80, 250 and 600 ms:**
  - From disk (`file://`): forward and back from the home strip to two projects, 16 of 16 flights.
  - Over HTTP, at 1536 × 730 and 390 × 844, Arabic and English, home strip and work gallery, forward and back: 32 of 32.
  - Recorded runs: 12 of 12.
  - Total 60 of 60; v0.16.0 under the same conditions failed 9 of 12.
- **Ordinary navigations:** no `rel=expect` on menu navigations or a reload, and the pair key is cleared after each reveal. With reduced motion, the key is never written and the `js` class is still set.
- **Full tests:** all at the v0.16.0 baseline.
  - Static: 2896 links, 0 broken; html-validate 0.
  - Sweep: 13 sizes × 24 pages, 0 in every item. axe 0.
  - Brass: 247 screens, 0 with more than one moment. Media 0.
  - kbd: the same 8 informational lines.
  - The prod build fails on purpose (`[[ناقص]]`).
- **Review video:** `_review/animate/G-OD1_fix_before_after.mp4`. Top: v0.16.0 losing the race. Bottom: v0.16.1. Real speed, then 0.4×.

## Still to confirm on Ahmed's Chrome

Open `preview/index.html` from this package (or over a local server), click a cover in the strip, then press Back. The cover should fly both ways.
