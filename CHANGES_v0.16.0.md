# CHANGES v0.16.0 · overdrive (then animate)

**Date:** 7 December 2026 (conversation 4, overdrive). **Base:** v0.15.1. **Status (8 Dec):** overdrive closed. Ahmed approved **G-OD1** and **S4-OD2**, and ignored **S4-OD1** (removed; the roll and `tools/test.js` are back to v0.15.1). S4-OD2 was approved after his real-font capture (Acumin at wdth 75 = 81.8% of the width, the same at 100% and 125% zoom). DESIGN.md (Motion) records both. animate follows in this version.

## What is in the work copy

| Code | Direction approved for prototyping | Files |
|---|---|---|
| **G-OD1** | One motion (640 ms): the clicked cover (home strip `.pc`, work gallery `.cv`) flies as one block into the project cover while the new page rises in the existing stair. Back returns it to its card when the card is on screen (page cache); without the page cache the cover fades in 200 ms and the stair runs alone | `site.css` block `[G-OD1]`; `site.js` block `[G-OD1]` |
| **S4-OD1** | The closing's brass ground climbs in five treads with the scroll, in reading order, from when its top is at 92% of the screen until its floor reaches the bottom of the screen; the words appear at the landing (hysteresis: hidden again under 90%); the rolling word waits for the landing. Reopens 17 Nov (the stair is functional only: Arc and transition) | `site.css` block `[S4-OD1]`; `site.js` block `[S4-OD1]` and the `ready()` lines in the roll; `tools/test.js` brass part counts the five treads as one moment |

## S4-OD2 (approved 8 Dec)

- **Direction approved for prototyping:** with the scroll. The footer signature enters at the end card's width (`--wdth-endcard`, wdth 75) and widens linearly with the scroll to its own width (100), at its fitted size, so nothing around it moves. It reaches the edge when its foot is at 70% of the screen (never past the end of the page). Reversible.
- **Files:** `site.css` block `[S4-OD2]`; `site.js` block `[S4-OD2]`, and `fit()` measures at the final width (`sd-m`) then resets the range.
- **Where it shows:** from 600 px wide only (the signature is hidden on phones in portrait). Footer of every page.
- **Fallback font:** the line starts at 77% of the width. The real Acumin is checked with `checks/s4-od2-signature-check.html` on Ahmed's Chrome.
- **Removing it:** delete the two `[S4-OD2]` blocks, and in `fit()` remove `sig.classList.add('sd-m')`, `sig.classList.remove('sd-m');if(sdRange)sdRange()` and the line `var sdRange=null;`.

## Checks done on the prototypes

- Static, sweep (13 sizes × 24 pages), axe, brass (247 screens, one moment each), media: all at the v0.15.1 baseline.
- Frame pacing at 390 × 844 with the CPU slowed 4× and 6×: the same as v0.15.1 for both (S4-OD1 holds 60 fps through the climb).
- Reduced motion: no tread layer, no cover name, the closing as it is.
- Arabic and English, desktop 1536 × 730, phone 390 × 844, landscape 844 × 390.
- G-OD1 runs inside the claude.ai artifact viewer (checked before the device copy was published).

## Removing one

- **Roll back G-OD1:** delete the `G-OD1` blocks in `site.css` and `site.js`.
- **Remove S4-OD1:** delete the `[S4-OD1]` blocks in `site.css` and `site.js`, restore the roll lines (the `ready()` function and the two `ag:landed`/`ag:unlanded` listeners, and the extra condition in `step()`), and remove the tread lines from the brass part of `tools/test.js`.

## Review files

- Before/after videos: `_review/overdrive/` (G-OD1 and S4-OD1, desktop and phone).
- Device test copy 1 (G-OD1 + S4-OD1): https://claude.ai/artifact/7YZ2XvoaWpoghBAcrj95s9 — Ahmed made it public; it was not republished, because changing a public page needs his yes.
- Device test copy 2 (private; G-OD1 + S4-OD2): https://claude.ai/artifact/P2BPWnJjPKNCeLhyDafTrN (home, work, the six projects, both languages; fallback fonts; links to services, about and brief do not work in it).

## Lines for 01_Decisions_Log (written to 01 at the end of conversation 4, with animate's lines)

| Date | Decision | Replaces | Details |
|---|---|---|---|
| 7–8 Dec 2026 | **overdrive (conversation 4):** the ten screens scanned for one exceptional moment; four candidates (G-OD1, S3-OD1, S4-OD1, S4-OD2). Out: the opening (S1-HV0), services, about. The menu opening went to animate, the brief success moment to harden. Ahmed tried two prototypes, then S4-OD2 | — | CHANGES_v0.16.0, `_review/overdrive/` |
| 8 Dec 2026 | **G-OD1, the design opens its story:** the cover pressed in the Selected work strip or the work page flies as one whole block into the project page cover while the new page rises in the same stair, one motion (640 ms). Back returns it to its card when the card is on screen; otherwise it fades in 200 ms and the stair runs alone. Same 16:10, no crop. Unsupported (Firefox) or reduced motion: the stair alone | the stair alone when a project is opened from its cover (15 Nov), on these links only | CHANGES_v0.16.0, DESIGN.md |
| 8 Dec 2026 | **S4-OD1 declined** (the closing's ground climbing in treads with the scroll): 17 Nov "the stair on the site is functional only: the Arc and the transition" stands | — | CHANGES_v0.16.0 |
| 8 Dec 2026 | **S4-OD2, the signature is engineered:** the footer signature enters at the end card's width (wdth 75) and widens linearly with the scroll to its own width (100), reaching the edge when the line is in full view (its foot at 70% of the screen); back up, it narrows. Fixed size, nothing around it moves. From 600 px wide (hidden below), in every footer. With the real Acumin it starts at 81.8% of the width. Unsupported or reduced motion: static | the static signature | CHANGES_v0.16.0, DESIGN.md |

## animate (8 Dec, applied)

Ahmed approved every recommendation and declined S5-AN1 (the menu stays instant; `base.js` is v0.15.1).

| Code | What changed | Files | Roll back |
|---|---|---|---|
| **G-AN1** | Timing on the tokens, and exits faster than entrances: new `--in` curve; reveal 480/600 (was 500/800); cursor label 200 (was 220/160); the closing word in `--t-stage` `--out` (was 780 custom) and out in `--t-fast` `--in` (was 360); Arc text fade linear (was `ease`); hover nudges (`.svl`, `.svd`, `.pc-all`) enter in 480 and leave in 200 | `site.css` (the token line, `.rv.in`, `.cur>span`, `.roll`, `.arc-p.in`, the hover rules, and the hover block in the animate section) | restore the values in the left column of this row |
| **G-AN2** | `-webkit-tap-highlight-color:transparent`; on touch (`hover:none`) `:active` shows the hover state on titles, buttons, arrows (`--hl`), links and the ticker; never on a client design | `site.css` animate section | delete the G-AN2 block |
| **G-AN3** | Reduced motion: 200 ms cross-fade on a page change and an Arc stage (was instant); no movement | `site.css` animate section | delete the G-AN3 block |
| **S4-AN1** | The closing word plays once per view and rests on «التتويج.» (was a loop while in view). Reopens 15 Nov | `site.js` roll `step()` and its `visibilitychange` line | `timer=setTimeout(step,k===0?3000:1500)` in `step()`, and drop `&&i!==0` |
| **S7-AN1** | The design viewer opens out of the pressed design and closes back into it (same-document view transition, 480 `--ease`); the ground cross-fades in 200, never the stair; Esc and Close take the same way back | `site.js` viewer (`vt`, `open`, `shut`, `cancel`), `site.css` (`::view-transition-*(vw)`, `html.vw-vt`) | restore `open()` and `vx.addEventListener('click',function(){dlg.close()})`, delete the `vw` rules |
| S5-AN1 | declined | — | — |
| S8 | dropped before review: the service mark moves nothing (measured) | — | — |

**No change:** S1 (S1-HV0), the ticker and strips, the Arc entrance and autoplay, the stair transition, S4-OD2, S6, S8, S9, S10.

**Checks after applying:** see the section below.

### Lines for 01 (animate)

| Date | Decision | Replaces | Details |
|---|---|---|---|
| 8 Dec 2026 | **animate (conversation 4):** every motion on the site inventoried (23); timing on three curves (`--ease`, `--out`, new `--in`) and three durations (200, 480, 600; the page transition 640 stays, D-12 a). Exits faster than entrances: hover nudges leave in 200 (G-AN1) | the raw durations and curves in the code | CHANGES_v0.16.0, DESIGN.md |
| 8 Dec 2026 | **G-AN2:** no browser tap flash; on touch a press shows the hover state (titles, buttons, arrows, links), never on a client design | the browser's default tap highlight | CHANGES_v0.16.0, DESIGN.md |
| 8 Dec 2026 | **G-AN3:** reduced motion keeps a 200 ms cross-fade on a page change and an Arc stage; nothing moves | "reduced motion stops everything" (DESIGN.md) | CHANGES_v0.16.0, DESIGN.md |
| 8 Dec 2026 | **S4-AN1:** the closing word plays once each time the closing comes into view, then rests on «التتويج.» (WCAG 2.2.2) | "rests three seconds and repeats" (15 Nov) | CHANGES_v0.16.0, DESIGN.md |
| 8 Dec 2026 | **S7-AN1:** the design viewer opens out of the pressed design and closes back into it, as one whole block (480); the ground cross-fades, never the stair. A motion added beyond Q1-B by Ahmed's approval, in the language of G-OD1 | the instant viewer (C-033) | CHANGES_v0.16.0, DESIGN.md |
| 8 Dec 2026 | **S5-AN1 declined:** the phone menu stays instant | — | CHANGES_v0.16.0 |
| 8 Dec 2026 | **v0.16.0 delivered** (`AG_Site_v0.16.0.zip`): overdrive (G-OD1, S4-OD2) and animate. Nothing published | v0.15.1 | CHANGES_v0.16.0, claude/23 |

## Checks (8 Dec, v0.16.0 as delivered)

- Full `node tools/test.js` (348 s): static 2896 links, 0 broken, html-validate 0; sweep 13 sizes × 24 pages, 0 in every item; axe 0; brass 247 screens, one moment each, forbidden pairs 0; media crop/stretch 0, srcset 0; kbd: the 8 known informational lines (strip 3, ticker 3, wheel 2). Same baseline as v0.15.1.
- `prod` build fails on purpose (14 pages still hold `[[ناقص]]`).
- impeccable detector on `site.css` and `site.js`: nothing.
- Frame pacing with the CPU slowed 4× and 6× (390 × 844 and 844 × 390): G-OD1 and S4-OD2 equal to v0.15.1.
- Reduced motion: no tread or cover names, the signature static, 200 ms fades on a page change and an Arc stage (measured).
- Not measurable in the cloud: the pressed state of G-AN2 (`:active` under emulated touch). Checked on Ahmed's phone later.
