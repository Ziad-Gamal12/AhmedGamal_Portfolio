# CHANGES v0.18.3 · the campaign arc on phones

**Date:** 22 December 2026. **Base:** v0.18.2 (`master` at `1da2102`). **Approved by Ahmed on 22 December:** the arc's design at the column's whole width on phones (S3-AD4, option B of three), and the numbers leaving the index there (S3-AD5).

## 1. Applied

| Code | What changed | Files | Roll back |
|---|---|---|---|
| **S3-AD5** | On phones (up to 599, and up to 700 when taller than 500) the index under the design is its five parts alone; the numbers 01–05 leave the screen. On short phones they were cut by the fold, and the bar already says where you are. A screen reader still reads «03 يوم الحدث». Each part keeps its 44 px target. The campaign line stands 36 px under the bar. Landscape phones, tablets and desktop keep the numbers | `source/src/css/site.css` (the S3-AD3 phone block, marked `[S3-AD5]`); `source/DESIGN.md` (Campaign Arc) | in that block, delete the `.arc-s .lb` and `.arc-s .no` lines and restore `.arc-cap{grid-row:5;padding-top:var(--s24)}` |
| **T-PL2** | `checks/adobe-kit-check.html` tested ↗ in the five Acumin weights and reported «5 problems». The site draws ↗ as an SVG, never as a character. It left the list, and the verdict now names what is missing | `checks/adobe-kit-check.html` | put ↗ back in `LAT` |

**Tried and not applied:** the number before the stage's name («03 يوم الحدث»). It pushes the name off the edge that «مسار الحملة» above it and its line below it stand on.

## 2. On `master` since 15 December, not listed in CHANGES_v0.18.2

Three visible changes were pushed with v0.18.2 without a row in its file. Recorded here as they are in the source:

| Code | What changed | Commit |
|---|---|---|
| **S3-AD4** | The arc stacked (phones, upright tablets 701–1100): the design takes the column's whole width at 4:5, never under 240 px tall; landscape phones take the side-by-side layout from 600, not 701. It replaces «heading, stage, design and index in one screen» on phones (S3-AD3, 8 December). **Approved 22 December** | `8430c32` |
| **S9-AD4** | The About portrait stacked: the column's whole width, was capped at 420 px; `sizes` of the portrait and the arc's images follow | `831ca56` |
| **About facts** | «اللغتان» and «الخبرة» left the facts row; three items, four columns each | `903c2c0` |

## 3. Verified

Built from source on 22 December; `master` was first rebuilt byte for byte (`diff -rq` empty) and served as the baseline.

- **test.js, full run, on `master` (the run CHANGES_v0.18.2 left to do):** every part on the baseline: static 3522 links, 0 broken, html-validate 0, prod build exit 0; sweep 0 everywhere; axe 0; brass 249 screens, 0 over one; media 0; kbd as before; cta 0 over one, 0 unexplained.
- **test.js, full run, on v0.18.3:** the same results (cta scans 1738 screens, was 1739: the home page is shorter on phones).
- **The arc, both languages, 15 sizes:** equal side margins on every phone from 320 × 568 to 650 × 900 (24 / 24, and 36 / 36 at 650), the bar against the design, 36 from bar to campaign line, parts 44 tall, no sideways scroll. Numbers still shown at 667 × 375, 844 × 390, 768 × 1024, 1366 × 657 and 1536 × 730. Accessible names read «01 التشويق» to «05 التتويج», and a tap on a part opens its stage.
- The built CSS differs from `master` only in the S3-AD5 lines.
- `adobe-kit-check.html` was run with stand-in faces in place of the kit. With the real fonts it still needs one look on Ahmed's device.
