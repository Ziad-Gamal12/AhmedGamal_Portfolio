# CHANGES v0.18.2 · the header's brief button

**Date:** 15 December 2026. **Base:** v0.18.1. **Who decided what:** HD-HAS1, HD-IO1 and HD-NM1 are engineering fixes found in a code review of the header's brief button; they enforce rules already approved (PRODUCT «طريق التحويل الواحد», S1-F2, S4-F1, S9-F1, S10-PL2) and change no design, no copy and no decision. HD-OR1 and HD-NR1 do change what the visitor sees on phones: they were first written up as open items for Ahmed, then applied on request in the same review conversation (15 December). Each row says how to roll it back.

## 1. Applied

| Code | What changed | Files | Roll back |
|---|---|---|---|
| **HD-HAS1** | The rule that hides the header's brief button was one selector list holding `:has()`. A browser that does not know `:has()` (Safari < 15.4, Firefox < 121) drops the whole rule, so there the header's button never stepped aside: two ink buttons in sight, and the header's button shown on the brief page itself. The `:has()` selector now has a rule of its own. Modern browsers: no visible change | `src/css/site.css` (the S1-F2 block, marked `[HD-HAS1]`) | merge the two rules back into one |
| **HD-IO1** | The page's brief buttons were "on screen" for the header from the first pixel of the viewport, even when scrolled up behind the 60 px fixed header. For one header-height of scroll no brief button was in sight (home hero, About, the closing, at every width). The observer now starts "on screen" under the header (`rootMargin` top = minus the header's height), so the header's button returns as the page's slides under it | `src/js/site.js` (the S1-F2 observer, marked `[HD-IO1]`) | remove `,{rootMargin:'-'+hd.offsetHeight+'px 0px 0px 0px'}` |
| **HD-NM1** | At 360 wide the Arabic wordmark read «...MED GAMAL» on every Arabic page with the brief button in the header: its box was 0.19 px short of its text with Acumin (0.31 with the stand-in), and any shortfall draws the ellipsis. The header gap in the 360–389 band is 7 px, was 8. Nothing else moves | `src/css/site.css` (the 360–389 header rule, marked `[HD-NM1]`) | `.hd{gap:7px}` → `8px` in that rule |
| **HD-OR1** | Phones (up to 900): the brief button comes straight after the name, name · button · language · menu (was name · language · button · menu). Where it steps aside (the home opening, the brief page) its kept place now falls into the free space beside the name, not as a gap between «English» and «القائمة». Order only (`order:1` on the language link and the menu button); the source, the tab order and the desktop header are as before. Cost: on phones a screen reader meets the language link before the button, which sits before it on screen (two neighbours). Desktop left as is: there the gap would move from the edge to between «من أنا» and «English» | `src/css/site.css` (the `max-width:900px` header rule, marked `[HD-OR1]`) | delete `.hd .lang,.hd .menu-btn{order:1}` |
| **HD-NR1** | 320–359 wide, with script: the language link leaves the header instead of the brief button (the menu's foot keeps the language link), so a brief button is in sight on these phones too; the button takes the compact padding (8) and the gap is 7. Without script nothing changes there (the menu is dead without it, so the header's link is the only way to the other language). Below 320 the button still leaves: measured, it would cut the name by up to 40 px at 280 | `src/css/site.css` (new rule after `max-width:359px`, marked `[HD-NR1]`); `DESIGN.md` (Header CTA) | delete the `(min-width:320px) and (max-width:359px)` rule |
| **test name cut** | The sweep's wordmark check compared `scrollWidth` with `clientWidth`, whole pixels with 1 px of slack (109 = 109), so it never saw the HD-NM1 cut. It now measures the text against the box in fractions of a pixel (over 1/64 px, one layout unit, is a cut) and reports by how much | `tools/test.js` (sweep, `name truncated by …px`) | restore `nm.scrollWidth > nm.clientWidth + 1` |
| **test cta** | New part in `tools/test.js`, in the default run: on 24 pages × 6 sizes it scrolls each page and counts the solid brief buttons in sight. `overOne` (more than one), `none` (none, off the brief page; the two known cases are labelled: below 320, HD-NR1, and the header away on short windows, C-100), `ownHeader` (header button on the brief page), `tucked` (page button just under the header), `menu` (menu open: its button alone), and `noHas` (the same scan with `:has()` renamed in the built CSS) | `tools/test.js` (`partCta`, `briefScan`, `BRIEF_PROBE`) | remove the part and `cta` from the default list |

`DESIGN.md` (Header CTA) now states the rule exactly: at most one brief button on screen, and at least one from 320 wide; the two exceptions are below 320 and short windows while the header is away (C-100).

## 2. Verified

Built from source on 15 December; the v0.18.1 build was first rebuilt byte for byte (`diff -rq` empty) and served as the baseline.

- **test.js, full run, after HD-HAS1 and HD-IO1:** every v0.18.1 part identical to the baseline (static 3522 links, 0 broken, html-validate 0, prod build exit 0; sweep 0 everywhere; axe 0; brass 249 screens, 0 over one; media 0; kbd as before). cta part, v0.18.1 → then: overOne 0 → 0; tucked 16 → 0; none in sight, unexplained 6 → 0; menu 0 → 0; without `:has()`: two in sight 51 → 0, header button on the brief page 19 → 0.
- **The full run is still to do after HD-NM1, HD-OR1 and HD-NR1** (held on request). What was run instead, each against the build before it:
  - **HD-NM1:** the sweep's header checks on all 24 pages at every width 360–389, stand-ins and real faces. Before: the wordmark cut on the 12 Arabic pages at 360, and the old check caught 0 of them. After: 0 cuts, 0 overlaps, 0 at the edges, 0 targets under 44.
  - **HD-OR1 and HD-NR1:** the header on all 24 pages at every width 280–389 and at 400, 430, 480, 600, 768, 820, 900, 901, 1024, 1366, stand-ins and real faces (2 880 checks each): 0 name cuts, 0 overlaps, 0 targets under 44, and the order as intended at every width. Against the previous build, the only changes are the intended ones: 320–359 language → button, 360–900 the new order; below 320 and above 900 unchanged. Without script: only the 360–900 order changed; 320–359 still shows the language link.
  - **One button, 320 × 568 and 340 × 720, all 24 pages (566 screens):** none in sight 401 → 0, more than one 0 → 0, tucked 8 → 0; with the menu open, its one button and the language link in sight on every page.
- The built CSS differs from v0.18.1 only in the lines above.

## 3. Seen, not touched

- **Without script, on phones,** the header's wrapped row of links (C-077) has «الأعمال» and «من أنا» («Work», «About») under 44 px wide. It was so before v0.18.2; the sweep runs with script and does not measure this state.

## 4. Withdrawn

- **Copy:** the review suggested «أرسل موجزك» as narrower than «أرسل الموجز». It is not: in CoFo it is 3.2 px wider (the final kaf is wide, the lam-alef narrow), and at 360 it would cut the name by 3.4 px.
