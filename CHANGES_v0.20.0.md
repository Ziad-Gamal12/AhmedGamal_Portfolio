# CHANGES v0.20.0 · phones: the project page (in progress)

**Date:** 22 December 2026. **Base:** v0.19.0. **Scope:** up to 599 px wide, the six project pages. **Approved by Ahmed on 22 December:** S7-DS1, S7-DS2 and S7-DS3.

## 1. Applied

| Code | What changed | Files | Roll back |
|---|---|---|---|
| **S7-DS1** | The head: the way back and the counter share a row, the cover follows the title, and the kind, the credit and the role stand under it as one block without rules | `source/src/css/site.css` `[S7-DS1]` | delete the rule |
| **S7-DS2** | The national team's page said the role four times. A chapter's role leaves its heading; the head keeps both lines as they were | `site.css` `[S7-DS2]` | delete the rule |
| **S7-DS3** | The link to the brief after the story leaves: the closing's button follows it. Behance stays | `site.css` `[S7-DS3]`; `sf-b` in the six `work-*.html` | delete the rule |

## 2. Waiting for Ahmed

- The shape of «مسار الحملة» inside a project on phones.
- «تصاميم أخرى» with an odd number of designs: unchanged for now (he leans to keep it as it is).

## 3. Verified

- 12 pages at nine phone sizes from 280 × 560 to 599 × 900: no sideways scroll, no clash in the first row, credit and role visible, equal margins. The whole cover is on the first screen at every upright size.
- From 600 up, every element at 600 × 900, 667 × 375, 768 × 1024, 844 × 390, 1366 × 657 and 1536 × 730: 0 differences from v0.19.0.
- test.js static, sweep, axe and media on the baseline. The full run comes with the arc.
