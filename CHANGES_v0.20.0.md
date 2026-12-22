# CHANGES v0.20.0 · phones: the project page

**Date:** 22 December 2026. **Base:** v0.19.0. **Scope:** up to 599 px wide, the six project pages. **Approved by Ahmed on 22 December:** S7-DS1, S7-DS2, S7-DS3 and S7-DS4 (option C of three).

## 1. Applied

| Code | What changed | Files | Roll back |
|---|---|---|---|
| **S7-DS1** | The head: the way back and the counter share a row, the cover follows the title, and the kind, the credit and the role stand under it as one block without rules | `source/src/css/site.css` `[S7-DS1]` | delete the rule |
| **S7-DS2** | The national team's page said the role four times. A chapter's role leaves its heading; the head keeps both lines as they were | `site.css` `[S7-DS2]` | delete the rule |
| **S7-DS3** | The link to the brief after the story leaves: the closing's button follows it. Behance stays | `site.css` `[S7-DS3]`; `sf-b` in the six `work-*.html` | delete the rule |
| **S7-DS4** | «مسار الحملة» inside a project: the five stages in sight without a swipe. The teaser and the reveal side by side, the matchday and the result under them, then the trophy alone at the column's whole width. The arrows and the counter leave; a tap opens any stage full screen. `sizes` of the thirty stage images follow | `site.css` `[S7-DS4]` (in the arc-by-width block); `sizes` in the six `work-*.html` | restore the sideways row's three rules and the `78vw` sizes from v0.19.0 |
| **S7-DS4, keyboard** | The row of stages was a tab stop because phones scrolled it sideways. No width scrolls it now, and on the national team's page the empty stop landed under the header, so it leaves the tab order at every width. The designs in it keep their own stops | `tabindex` of `.arc5` in the six `work-*.html`; its focus rule in `site.css` | put `tabindex="0"` back with the sideways row |

## 2. Kept, and tried

- «تصاميم أخرى» stays two in a row, also when the last one stands alone (Ahmed, 22 December): with S7-DS4 the trophy is the only large design of the section.
- The five stages one under the other at full width: about three more screens a page, and no peak, since all five have one size.
- That, with the other designs swiped sideways: in most projects it gave back less than a screen.
- The markup of the row's arrows (`.arc5-c`) is left in the pages, hidden at every size.

## 3. Length at 393 × 722 (Arabic), v0.19.0 → v0.20.0

FIFAe 3551 → 3992 · Awards 3519 → 3960 · National team 5670 → 6055 · Bright Future 4697 → 5138 · PRIME 3686 → 4127 · PUBG MOBILE 3023 → 3440.

## 4. Verified

- **test.js, full run:** every part on the baseline (static 3522 links, 0 broken, html-validate 0, prod build exit 0; sweep 0 everywhere; axe 0; media 0; kbd 0 hidden, 0 without a ring; brass 258 screens and cta 1782, 0 over one in both: the counts follow the pages' length). The first full run caught the empty tab stop above; it was fixed and the run repeated.
- **Phones:** the 12 project pages at nine sizes from 280 × 560 to 599 × 900: no sideways scroll, two pairs and the trophy at equal margins, every design whole, every stage label on one line, the whole cover on the first screen at every upright size, the credit and the role visible. A tap on a stage opens the viewer at that stage.
- **From 600 up,** every element on the 12 pages at 600 × 900, 667 × 375, 768 × 1024, 844 × 390, 1366 × 657 and 1536 × 730: 0 differences from v0.19.0.
- Measured with the stand-in faces.
