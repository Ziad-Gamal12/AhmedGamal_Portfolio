# AUDIT v0.18.1 · the certificate after the board (conversation 7)

**Date:** 13 December 2026. **Build audited:** v0.18.1 (`dist/`), 24 pages (12 Arabic, 12 English). **Base:** v0.18.0 and its audit (`AUDIT_v0.18.0.md`), which stays the full report; this file records what changed. **Fonts:** the calibrated stand-ins (Vazirmatn, Archivo); Adobe Fonts cannot be reached from the cloud, so anything that depends on the real faces stays on Ahmed's list in §6.

## 1. Score

| # | Dimension | v0.18.0 | v0.18.1 | Why |
|---|---|---|---|---|
| 1 | Accessibility | 4 | **4** | axe 0 on 24 pages × 2 sizes. The brief page no longer offers a header button to the page you are on (S10-PL2) |
| 2 | Performance | 3 | **3** | Unchanged: the Adobe kit (1.11 MB on the Arabic home, Acumin alone 930 kB) waits on Ahmed's weight clean-up (§6, step 2). The site's own code is unchanged in weight (CSS +0.4 kB) |
| 3 | Theming | 3 | **4** | Every line on the site is now 1, 2 or 4 px (the 3 px hover and the 6 px service mark are gone: G-PL4, S8-PL1; checked by listing every border, outline and underline width in `site.css`). Selected text is in the palette on every ground, block and button (G-PL5). The Android address bar follows the phone's ink opening (G-PL6) |
| 4 | Responsive design | 4 | **4** | 13 sizes × 24 pages: 0 overflow. Project heads ≥ 900 × 501: the three rules on one line (S7-PL1) |
| 5 | Implementation integrity | 4 | **4** | One token system; each new rule is written with the grounds' roles, not per page |
| | **Total** | 18 | **19 / 20** | **Excellent** |

The one point left is performance, and it is not in the code: it is the font kit, on Ahmed's Adobe account.

## 2. The six approved codes, checked one by one (Chrome, stand-in fonts)

| Code | Check | v0.18.0 | v0.18.1 |
|---|---|---|---|
| S7-PL1 | Project head at 1536 × 730: the credit and role rules against the kind's rule | 4–5 px lower | same line |
| S10-PL2 | Header button on the brief page, AR and EN, at 1536 and 393, with and without JavaScript | visible | hidden, place kept (`aria-current="page"` stays) |
| G-PL4 | Hover underline: work-row titles, next project, all-work card | 3 px | 4 px (offsets 8, 8, 10 unchanged) |
| G-PL4 | Press on touch: work-row titles, next project | 2 px at 6 | 4 px at 8 (the project-card press stays 2 px at 6) |
| S8-PL1 | Services, a link to `#direction`: the card's top line while marked | 6 px | 4 px, back to 2 after 2.6 s |
| G-PL5 | Selection: Paper / Ink / Brass grounds, buttons, header button, phone hero (Ink), a chosen chip, the pressed pause button, the viewer | browser blue | Ink block + Paper text / Paper block + Ink text / Ink block + Paper text / the inverse of the block |
| G-PL5 | Sweep: every text element on 24 pages at 1536 × 730 and 393 × 722 (4,699), selection block the same colour as what is under it | — | 0 (58 before the solid-block line was widened) |
| G-PL6 | `theme-color` on the home page at 393 | `#EDE7D8` | `#0B0A09` (≤ 599), `#EDE7D8` (≥ 600); other pages unchanged |

## 3. Proof that nothing else moved

`rectdiff.py`, v0.18.0 against v0.18.1, every element's box, colour, background, font size, top border, visibility and opacity, 24 pages × 9 sizes (320 × 568 to 2560 × 1440): the only differences are the header button on the two brief pages (S10-PL2) and, on the 12 project pages at ≥ 900 × ≥ 501, the meta row and everything under it 4–5 px higher (S7-PL1). 0 differences everywhere else, including 844 × 390 and every phone size.

## 4. Findings by severity

- **P0, P1, P2:** none.
- **P3 (known, no change):** under 240 px wide, two English display words exceed the line (CHANGES_v0.18.0 §3).
- **Not testable in the cloud (on Ahmed's list):** the real fonts, the press state on a real touch screen (Playwright's touch does not trigger `:active`), the Android address bar colour itself, Safari on iPhone.

## 5. Numbers (v0.18.1, 13 Dec 2026)

| Check | Result | v0.18.0 |
|---|---|---|
| static: links | 3522, broken 0 | 3522, 0 |
| html-validate (with the two `theme-color` lines on home) | 0 errors | 0 |
| flat / square | 0 | 0 |
| production build | exit 0 | exit 0 |
| sweep (13 sizes × 24 pages) | 0 in all 9 items | 0 |
| axe (24 pages × 390 and 1366) | 0 | 0 |
| brass | 249 screens, 0 over one moment, 0 forbidden pairs | 249, 0, 0 |
| media | crop/stretch 0, srcset 0 | 0, 0 |
| kbd | the same 8 informational lines | 8 |
| menucheck.py (18 sizes × 2) | 0 flags | 0 |
| detector (24 live pages) | the same 4 known notes (kicker on EN home and EN 404, approved; «monotonous spacing» on home × 2) | 4 known |
| rectdiff vs v0.18.0 (24 pages × 9 sizes) | only S10-PL2 and S7-PL1, as approved | — |
| selection sweep (24 pages × 2 sizes, 4,699 elements) | 0 invisible | — |

## 6. Before publishing (the list, in order)

The same list as `AUDIT_v0.18.0.md` §6, with step 1 done (the board) and the order Ahmed should follow. The step-by-step version, with what to send back after each step, is in claude/23 §9 and in the conversation.

**Ahmed, on his device or accounts:**
1. **Real fonts** (Chrome, 125%): `preview/index.html` and `checks/real-fonts-check.html`. Then three looks at 1536 × 730: a project head (the three rules on one line), the brief page (no header button), and a selected line on paper and on ink.
2. **Adobe Fonts** (project yix6bdk): `checks/adobe-kit-check.html` before; delete every weight except CoFo Sans Pro Arabic 500 and 700 and the upright Acumin Variable; try Language Subsetting (Arabic and English) with OpenType features on and swap; the check page again with the cache off (0 missing, Arabic joined, or back to All Characters); one Network shot from `preview/index.html`.
3. **iPhone:** Safari itself on the home page upright, and opening a project from its cover (G-OD1) on iOS 18.2 or later.
4. **claude.ai:** turn the first mobile check artifact (OD) back to private.
5. **Ahmed's brother:** the EmailJS template (01 backlog) before the first real brief.

**At deployment (Cloudflare Pages, `dist/` only, never `preview/`):**
6. The domain: `gamaldirects.com` registered in Ahmed's name and final. If the address differs, Claude changes `SITE` in `tools/pages.mjs` and rebuilds.
7. First deploy on the `pages.dev` address: console with the real fonts, 0 CSP violations; an unknown deep path in both languages (404 pages); one old v0.12 file name (301). From Android on that address: the home page's browser bar in Ink (G-PL6, not shown for a file opened from disk) and a press on a work title showing the 4 px line (G-PL4).
8. A test brief from the deployed site, and a reply from Gmail that goes to the sender.
9. Analytics, if Ahmed chooses one: its hosts go into the CSP in `build.mjs` first.
10. After the domain points: `sitemap.xml` in Google Search Console, and one project link shared in WhatsApp to see its image.
11. Launch day: `gamaldirects.com` becomes the link on the four profiles (01, 10 November).

**Recurring:** a test brief every month.
