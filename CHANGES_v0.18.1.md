# CHANGES v0.18.1 · the polish board, approved

**Date:** 13 December 2026. **Base:** v0.18.0. **Who decided what:** Ahmed answered the polish board (conversation 7): «S7-PL1: A / S10-PL2: A / G-PL4: A / S8-PL1: A / G-PL5: A / G-PL6: A». All six are applied here, each as option A on the board, and nothing else. No copy changed; every open item in 01 stays closed (01 version 2.25); the OVERWATCH role line, the England 0–2 design in FIFAe, the team standings and NWPO are untouched.

## 1. Applied (approved 13 December 2026)

| Code | What changed | Files | Roll back |
|---|---|---|---|
| **S7-PL1** | Project head, screens ≥ 900 wide and ≥ 501 tall: the three rules above kind, credit and role now sit on one line. The row had inherited `align-items:baseline` from the phone layout, so the kind (body size) and the credit and role (label size) sat 4 px apart (5 px in English). Now `align-items:start`. The head is 4–5 px shorter; nothing else on the page moves except by those 4–5 px | `src/css/site.css` (`.pj-t .meta` inside `@media (min-width:900px) and (min-height:501px)`, marked `[S7-PL1]`) | delete `;align-items:start` from that line |
| **S10-PL2** | Brief page: the header's brief button (which links to the page itself, `aria-current="page"` since S10-PL1) is hidden there, its place kept, with or without JavaScript, the same way it already steps aside wherever another brief button is on screen. The menu's brief button is unchanged | `src/css/site.css` (the S1-F2 block: `.hd .cta[aria-current]` added to the hidden rule, `:not([aria-current])` on the two visible rules) | remove `,.hd .cta[aria-current]` and the two `:not([aria-current])` |
| **G-PL4** | The hover line under the large titles (the work rows, the next project, the all-work card) is 4 px (`--rule-4`, the hover rule of DESIGN.md), was 3 px. On touch, a press on the work-row titles and the next project shows the same line as hover, 4 px at offset 8 (was 2 px at offset 6). The project-card press (`.pc:active h3`, 2 px at 6) is unchanged | `src/css/site.css` (`.pc-all:hover b`, `.prow-h h2 a:hover`, `.next .n:hover`, and the `@media (hover:none)` block, marked `[G-PL4]`) | `var(--rule-4)` → `3px` in the three hover rules; in `hover:none` merge the two lines back into `.pc:active h3,.prow-h h2 a:active,.next .n:active{…var(--rule-2)…6px}` |
| **S8-PL1** | Services: the card a link lands on is marked by a 4 px top line (`--rule-4`) for 2.6 s, was 6 px | `src/css/site.css` (`.svd.hl`) | `var(--rule-4)` → `6px` |
| **G-PL5** | Selected text is in the palette, never the browser's blue: the ground's text colour as the block and the ground's colour as the text (Ink on Paper, Paper on Ink), Paper text on an Ink block on Brass, and the inverse inside a solid block: the buttons, the header button, the ticker's pause button, a chosen chip in the brief form, and the two fixed Ink blocks (the skip link and the all-work card). Written with the grounds' roles (`--fg`, `--bg`), not per ground, so the phone's Ink opening (S1-HV3) and the viewer follow on their own | `src/css/site.css` (the lines marked `[G-PL5]` before `.skip`) | delete those lines |
| **G-PL6** | Home only: `theme-color` is Ink up to 599 px (the phone opening is Ink, S1-HV3) and Paper from 600; every other page keeps its single colour (`pages.mjs`) | `tools/build.mjs` (the `theme-color` line, marked `G-PL6`) | replace the `...(p.key === 'home' ? … : …)` with `` `<meta name="theme-color" content="${p.theme}">` `` |

**How G-PL5 differs from the board's prototype:** the board's prototype wrote one rule per ground. The shipped version uses the roles the grounds already define, which gives the same colours on Paper, Ink and Brass and also covers the Ink opening on phones and any ground added later. Checked in Chrome: Paper → Ink block, Paper text; Ink → Paper block, Ink text; Brass → Ink block, Paper text; buttons and the header button → the inverse of the button; the phone hero (Ink) → Paper block, Ink text. A sweep of every text element on the 24 pages at 1536 × 730 and 393 × 722 (4,699 elements) first found 58 places where the selection block would have been the colour of the block under it (the skip link, the ticker's pause button, the all-work card): the solid-block line was widened to them before shipping, and the sweep now finds 0. A chosen chip, the pressed pause button and the viewer were checked by hand: visible.

## 2. Proof that only the approved changes moved

`rectdiff.py` (outside the package), v0.18.0 against v0.18.1, every element's box, colour, background, size, top border, visibility and opacity on 24 pages at 320×568, 393×722, 844×390, 834×1194, 1024×1366, 1280×600, 1536×730, 1920×969 and 2560×1440:

- the brief pages (AR and EN) at every size: the header button `visibility: hidden, opacity: 0` (S10-PL2), nothing else;
- the 12 project pages at ≥ 900 × ≥ 501: the meta row and everything below it 4–5 px higher (S7-PL1);
- 844×390 (under 501 tall) and the phone sizes: no project page changes;
- every other page at every size: 0 differences.

States the static comparison cannot see were checked one by one in Chrome (hover, press, the services mark, selection, `theme-color`): see `AUDIT_v0.18.1.md` §2.

## 3. Checks

See `AUDIT_v0.18.1.md`.
