# CHANGES v0.16.2 · the mobile round

**Date:** 8 December 2026 (after conversation 4). **Base:** v0.16.1 (Ahmed confirmed the desktop and G-OD1 on his Chrome). **Status:** approved by Ahmed, all codes below except S8-DS1 (rejected, not in the build). Desktop and tablets are unchanged: every rule here is scoped to phones (≤599, the arc ≤700) or to landscape phones.

Reported by Ahmed on Android (393×722 inside the claude.ai viewer, private test copy 2), then tested on private test copy 3: https://claude.ai/artifact/BuVqoATdDhtizDMiV7wN6W

## Round 1 · adapt (his five phone issues)

| Code | Change | Files |
|---|---|---|
| **S3-AD3** | Campaign Arc on phones: the stage name and line sit above the design, out from under the swiping thumb; heading, stage, design and index share one screen (checked at 393×722, 390×664, 360×560). The design takes the height left (`--mwp` from `100svh`, the header and the measured `--arc-top`/`--arc-idx`), 4:5, whole, at least 192 px wide. The index stands under the design at its width. The campaign line (attribution) moves under the index and **stays** (identity rule; Q6 elv8). The tournament notes (`.sys`) leave the phone, as on landscape phones (S3-AD2). The stage text sits at the bottom of its reserved cell, so it is always 24 px above the design | `site.css` `[S3-AD3]`; `site.js` fitArc (`phMQ`) |
| **G-AD4** | Phones: 48 above and 48 below each section (was the header's 60 + 24/36 on top and up to ~230 px between the arc and the result). Page heads, the first section of each page, the closing and the footer keep theirs | `site.css` `[G-AD4]` |
| **S4-AD1** | Phones: the win/loss pair keeps the page margins, side by side (**replaces D-15 b**, edge to edge) | `site.css` `[S4-AD1]` |
| **S4-AD2** | Phones: the footer carries Behance, Instagram, X and LinkedIn as text links with ↗ in two columns, no icons. The email still hides under a closing (S4-F3) and shows on the brief page | `footer.html`; `site.css` `[S4-AD2]` |
| **S9-AD3** | Landscape phones: the About portrait is sticky beside its text, under the header when the header shows | `site.css` `[S9-AD3]` |

## Round 2 · distill (fewer words on the phone home page)

| Code | Change |
|---|---|
| **S4-DS1** | Result: the lead and the role line leave on phones; eyebrow, heading, credit and the two designs stay |
| **S9-DS1** | Home «من أنا» on phones: the paragraph leaves (it is on the About page); portrait, heading, name block and «المزيد عني» stay |
| ~~S8-DS1~~ | Rejected by Ahmed: the home services list is identical to v0.16.1 |

Nothing was rewritten: lines are left out on phones only.

## Round 3 · the mobile opening

| Code | Change | Files |
|---|---|---|
| **S1-HV3** (option C without the design) | Phones: the opening is on Ink (the hero takes the Ink roles), and «حتى التتويج:» / «to the trophy:» are brass, the screen's one brass moment (brass on Ink, 7.24:1). The header is Ink above it. Copy unchanged, no design added. **Replaces S1-HV0 on phones only**; desktop and tablets keep S1-HV0 | `index.html` (class `tw` on the two phrases); `site.css` `[S1-HV3]`; `site.js` paint() (`phHero`) |

## Removing one
Each code is one marked block at the end of `site.css`; delete it. S3-AD3 also: the `phMQ` lines in fitArc. S4-AD2: the Instagram and X anchors in `.foot-mr`. S1-HV3: the `phHero` line and its condition in paint(), and the `tw` class.

## Checks (v0.16.2 as delivered)
- Static: 2896 links, 0 broken; html-validate 0. Sweep (13 sizes × 24 pages): 0 in every item. axe 0. Brass: 244 screens (the phone pages are shorter), 0 with more than one moment. Media: 0 crop, 0 stretch, srcset 0. kbd: the same 8 informational lines. Prod build fails on purpose (`[[ناقص]]`).
- Detector: only the known "monotonous spacing" note.
- Not verifiable here (Ahmed's phone): the swipe on the arc design and the sticky portrait while scrolling in landscape.

## Review files
`_review/mobile/`: `Mobile_round_before_after.png` (round 1), `Mobile_opening_options.png` (A, B, C), `S1-HV3_opening.png` (the chosen opening, AR/EN, 393×722 and 390×664).

## Lines for 01 (to be written at the start of conversation 5, with the 11 lines in 23 §1)
1. Mobile round (8 Dec): Ahmed's five phone issues on Android, the distill pass on the phone home page, three opening options. v0.16.1 (G-OD1 fix) confirmed on his Chrome.
2. S3-AD3 (replaces: the stage under the design on phones, and the tournament notes on phones).
3. G-AD4 (replaces: the header's clearance on top of every phone section).
4. S4-AD1 (replaces D-15 b).
5. S4-AD2 (replaces: two links in the phone footer).
6. S9-AD3 (closes the optional S9-AD2 item).
7. S4-DS1 and S9-DS1 (lines left out on phones, not rewritten).
8. S8-DS1 rejected.
9. S1-HV3 (replaces S1-HV0 on phones only).
10. v0.16.2 delivered; nothing published.
