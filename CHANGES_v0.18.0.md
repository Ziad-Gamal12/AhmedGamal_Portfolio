# CHANGES v0.18.0 · polish (conversation 6), then the audit certificate

**Date:** 10 December 2026. **Base:** v0.17.2. **Who decided what:** Ahmed was away and asked for one pass without waiting (conversation 6 prompt): apply every fix that has one right answer (a defect, a breach of DESIGN.md or 01, accessibility, an inconsistency between pages), and put anything that changes the look, the motion or the copy, or needs a shot with the real fonts, on one board for his approval. Every open item in 01 stays closed (01 version 2.25): the OVERWATCH role line, the England 0–2 design in FIFAe, the team standings and NWPO are untouched, and nothing here proposes a change to them.

**The test used to sort the findings:** a fix is applied only if every element's box, colour, background, size and border is identical to v0.17.2 at every supported width (320 to 2560), or if what it changes is a defect (the page scrolling sideways) and the fix has one right answer. Anything that moves a pixel on a screen that already works went to the board, however small.

## 1. Applied (no visible change from 320 px up)

| Code | What changed | Files | Roll back |
|---|---|---|---|
| **G-PL1** | **Closes G-HD5 (harden, deferred to polish by Ahmed).** Under 312 px wide (Android text at 150% or more makes a 393 phone about 262 px) the eleven 24 px gutters of every 12-column grid (264 px) were wider than the column, so 18 of 24 pages scrolled 8–10 px sideways at 280 (26 px at 262 in harden). The column gap is now `min(var(--gut), 100% / 11)` through a new token `--cgap`: the gutter itself whenever eleven gutters fit, which is always from 312 px. Row gaps keep `--gut`. The address `ahmedgeemmii@gmail.com` (one 230 px word) may wrap inside its link where a line is narrower than it (`.lnk[href^="mailto:"]`, and the brief page's `.a-mail` column), instead of pushing the page. Result: 0 px sideways on all 24 pages at 280 and 262; the Arabic pages are clean down to 196. Two English display words remain wider than the line below 240 px (see §3) | `src/css/site.css` (`--cgap` in `:root`; 15 grids; the two address lines under `.lnk:hover`) | in `site.css` replace `var(--cgap)` with `var(--gut)` (and `gap:var(--gut) var(--cgap)` with `gap:var(--gut)` in `.traits` and `.facts`), and delete the `--cgap` line and the three lines marked `[G-PL1]` after `.lnk:hover` |
| **G-PL2** | On a project page, the «الأعمال / Work» link in the header and the menu said **current page** to screen readers (`aria-current="page"`), but the page is a project inside Work, not the Work page. It now says **current** (`aria-current="true"`). The styles key on the attribute's presence, so the underline is unchanged | `tools/build.mjs` (the `data-nav` line) | `p.key === 'project' ? 'true' : 'page'` → `'page'` |
| **S10-PL1** | On the brief page, the header's brief button and the menu's brief button link to the page they are on, and said nothing about it. They now carry `aria-current="page"` (no style matches them: the current-page styles are for the header nav and the menu list only) | `src/partials/header.html` and `src/partials/menu.html` (`data-nav="brief"`), `tools/build.mjs` | delete `data-nav="brief"` from the two partials |
| **T-PL1** (tool, not the site) | `checks/adobe-kit-check.html` was named in 01 and claude/22–23 as the check to run before and after the Adobe weight clean-up and Language Subsetting, but it was never in any package. Written now: it loads kit yix6bdk and, for every character the site prints (the 42 Arabic letters and marks, Arabic punctuation, Latin, digits, « » · … ’ “ ” and the arrows ← → ↗), asks the real face whether it has it, at every weight the site uses (CoFo 500 and 700; Acumin 360, 400, 500, 650, 700). A 1 kB probe face built for the page (every character drawn as nothing) sits behind the real one, so a dropped character draws nothing and is listed; marks are tested on «ب». It also checks the condition 01 sets on 8 December, that Arabic stays joined: four words must measure narrower than their letters drawn apart, at 500 and 700. Plus the kit's files and times as far as the browser shows them. Tested here with the stand-in faces in place of the kit (it finds Archivo's missing arrows) and with the kit blocked (it says the kit did not load) | `checks/adobe-kit-check.html` (new) | delete the file |
| **G-PL3** | Clean-up: rules for elements no page has any more were removed (`.prow-h .yr` ×3, the year in the work rows; `.belief b`; `.a-step`; `.opt`; `.hd .opt-hide`), and a stale comment fixed («Acumin at 90%» → 100%, as the code and The Twin Weight Rule say). The system's own roles (`.yr`, `.num`, `.ar-i`, `.note`) stay | `src/css/site.css` | restore the lines from v0.17.2's `site.css` |

**Proof of «no visible change»:** `rectdiff.py` (outside the package) loads every page in both builds and compares every element's box, colour, background, font size and top border: **0 differences** on 24 pages at 320×568, 393×722, 844×390, 834×1194, 1024×1366, 1280×600, 1536×730, 1920×969 and 2560×1440. The same tool finds the intended change at 280 (scroll width 288 → 280 on 18 pages), so it does see changes.

## 2. On the board, not applied (Ahmed's approval)

The board: `_review/polish/index.html` (and the private artifact named in claude/23). Each code with before and after at the same size, the options and the recommendation.

| Code | What | Recommendation | New copy |
|---|---|---|---|
| S7-PL1 | Project head (≥ 900 wide): the three rules above kind, credit and role sit at two heights (4 px apart), because the row inherits `align-items:baseline` from the phone layout. A near-miss against The Twelve Rule | A: rules on one line (`align-items:start`) | no |
| S10-PL2 | Brief page: the header keeps its brief button, which links to the page itself, beside the form's own button | A: hide it there, its place kept, as it already does wherever another brief button shows | no |
| G-PL4 | Hover underline on the large titles (work rows, next project, the all-work card) is 3 px, outside the 1/2/4 line set, and a press on touch shows 2 px for the same link | A: 4 px (`--rule-4`, the hover state of DESIGN.md) for hover and press | no |
| S8-PL1 | Services: the card a link lands on is marked with a 6 px top line, outside the 1/2/4 set | A: 4 px | no |
| G-PL5 | Selected text uses the browser's blue | A: the ground's text colour as a block, the ground's colour as text (Ink on Paper, Paper on Ink, Ink with Paper text on Brass) | no |
| G-PL6 | Home on phones opens on Ink (S1-HV3), but the page asks Android for a Paper address bar | A: `theme-color` Ink up to 599 px, Paper from 600 | no |

## 3. Known, not a fix

- **Under 240 px wide** (Android text at about 170% or more) two English display words are still wider than the line: «Recommendations» in the services list (EN services and EN home) and the hero's locked phrases on EN home. Arabic pages are clean down to 196. Fixing it needs a type decision (hyphenation, or smaller display sizes on such screens); WCAG's floor is 320, where the site is clean. Recorded, no change recommended.
- **Touch targets:** text links are 25–30 px tall on phones (AA 24 px met), and since v0.13 a `::before` on `.lnk`, `.back`, `.next .n` and the work titles adds 8 px above and below on touch (C-080), so they answer across about 41–46 px. Not raised.

## 4. Checks (v0.18.0, after the fixes)

See §5 of `AUDIT_v0.18.0.md` for the numbers. In short: full `node tools/test.js`, `menucheck.py`, `probe.py`, the impeccable detector on live pages, and the polish probes listed there.

## 5. Working notes for the next conversation

- **The image cache in seconds:** the first build no longer needs 12 minutes. The built images in the package (`dist/img/`) have exactly the names of the cache files, so `cp -r dist/img source/tools/.cache/` before the first build makes it take about 2 seconds, byte-identical to the package (checked: `diff -rq source/dist dist` is empty).
- Scripts written in this conversation (outside the package, rewrite when needed): `rectdiff.py` (every element's box, base vs work, at nine sizes), `narrow.py` (sideways scroll under 320, with the culprit elements), `probe_polish.py` (text floor, Latin without `lang`, clipped text, targets, focus rings, lazy images), `motion_smoke.py` (motion on: viewer, menu, scroll, console), `langmix.py`, `copycheck.py` (stories against claude/27), `boardshots.py`.
