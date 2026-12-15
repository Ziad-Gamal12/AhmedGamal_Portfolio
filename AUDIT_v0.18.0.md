# AUDIT v0.18.0 · the certificate (conversation 6, after polish)

**Date:** 10 December 2026. **Build audited:** v0.18.0 (`dist/`), 24 pages (12 Arabic, 12 English). **Fonts:** the calibrated stand-ins (Vazirmatn, Archivo); Adobe Fonts cannot be reached from the cloud, so anything that depends on the real faces is listed for Ahmed's device in §6.

## 1. Score

| # | Dimension | Score | Key finding |
|---|---|---|---|
| 1 | Accessibility | **4** | axe 0 on 24 pages × 2 sizes (WCAG 2.0, 2.1, 2.2 A and AA). Every focusable shows a ring (the fields use their designed 4 px line). Fixed here: the Work link's «current page» on project pages, and the brief buttons on the brief page (G-PL2, S10-PL1) |
| 2 | Performance | **3** | Unchanged since optimize (v0.17.0): mobile on slow 4G with a 4× slower CPU paints in 1.6–1.7 s, largest element 1.6–2.1 s on 6 of 7 pages, CLS 0, code 24 kB compressed. The real weight is the Adobe kit, 1.11 MB on the Arabic home (Acumin alone 930 kB), waiting on Ahmed's weight clean-up |
| 3 | Theming | **3** | No colour outside the tokens (0 hex, rgb or hsl values outside `:root`), three grounds drive every role. Two line widths sit outside the 1/2/4 set: 3 px hover underlines and the 6 px service mark (G-PL4, S8-PL1 on the board). 4 once they are approved. The browser's own selection colour is the last unthemed surface (G-PL5) |
| 4 | Responsive design | **4** | 13 sizes × 24 pages: 0 overflow, 0 clipped header, 0 small header targets. Menu one screen at 18 sizes × 2 languages. Campaign arc one screen at all 8 test screens. New: 0 sideways scroll at 280 and 262 (G-PL1, closes G-HD5) |
| 5 | Implementation integrity | **4** | The detector on all 24 live pages: 4 notes, all known and decided (the kicker above a sentence heading on EN home and EN 404, approved in the layout round; «monotonous spacing» on home ×2, an approximate measure). One token system, DESIGN.md mapped to the code |
| | **Total** | **18 / 20** | **Excellent** |

## 2. Integrity verdict

**Pass.** The site expresses one product-specific system: three colours on three grounds with one brass moment per screen (249 screens checked, 0 over, 0 forbidden pairs), the client's designs whole (0 crop, 0 stretch), the phrase locks and the Latin-inside-Arabic rule held everywhere (0 Latin runs without `lang`, 0 Arabic letter-spacing), the approved copy verbatim (the six stories against claude/27: 0 mismatches; the hero, the brief, the closing and both S10-HD4 lines: 0; no retired line or name anywhere).

## 3. Findings by severity

- **P0:** none. **P1:** none.
- **P2 (fixed in v0.18.0):** sideways scroll under 312 px (G-PL1); «current page» on the Work link inside a project (G-PL2).
- **P3 (fixed):** the brief buttons on the brief page (S10-PL1); dead rules and a stale comment (G-PL3).
- **P3 (on the board):** S7-PL1 (rules at two heights in the project head), S10-PL2 (the header's brief button on the brief page), G-PL4 and S8-PL1 (3 px and 6 px lines), G-PL5 (selection colour), G-PL6 (Android address bar on the phone home).
- **P3 (known, no change):** under 240 px, two English display words exceed the line (CHANGES §3).

## 4. What works and should stay

The build's gates (production placeholders, links, html-validate, flat and square), the brass counter, the media check and the keyboard walk catch every regression the earlier rounds fixed. Head script before first frame (G-OD1), the kit off the critical path (OP2), the no-script page (G-HD1), CSP enforced with hashes (G-HD4), and one EmailJS request with three failure states (S10-HD1/HD4).

## 5. Numbers (v0.18.0, 10 Dec 2026)

| Check | Result | Baseline v0.17.2 |
|---|---|---|
| static: links | 3522, broken 0 | 3522, 0 |
| html-validate | 0 errors | 0 |
| flat / square | 0 | 0 |
| production build | exit 0 | exit 0 |
| sweep (13 sizes × 24 pages = 312 loads) | 0 in all 9 items | 0 |
| axe (24 pages × 390 and 1366) | 0 | 0 |
| brass | 249 screens, 0 over one moment, 0 forbidden pairs | 249, 0, 0 |
| media | crop/stretch 0, srcset 0 | 0, 0 |
| kbd | the same 8 informational lines (strip 3, ticker 3, wheel 2) | 8 |
| menucheck.py (18 sizes × 2) | 0 flags | — |
| probe.py (arc, 8 screens × 2) | `#arc` = screen height on all 16 | same |
| detector (24 live pages) | 4 known notes | 2 known on home |
| rectdiff (24 pages × 9 sizes, 320–2560) | 0 differences vs v0.17.2 | — |
| narrow.py: sideways scroll | 280: 0 pages · 262: 0 · 240: 1 (EN services) · 196: 2 (EN home, EN services) | 280: 18 pages at 8–10 px |
| probe_polish (24 pages × 7 sizes) | text under the floor 0, Latin without `lang` 0, clipped text 0 (screen-reader text only), console errors 0 | same |
| motion_smoke (motion on, 24 pages × 2) | page errors 0; viewer opens, moves and returns focus; menu traps and returns focus | — |
| copycheck (stories vs claude/27) | 0 mismatches | 0 |

## 6. Before publishing (the list)

**Ahmed, on his device or accounts:**
1. Answer the board (approve / ignore / adjust each code). Approved codes go into v0.18.1 with a full test run.
2. Real fonts: `preview/index.html` and `checks/real-fonts-check.html` on Chrome at 125%; with S7-PL1 approved, one look at a project head at 1536 × 730.
3. Adobe Fonts: delete every weight except CoFo 500 and 700 and the Acumin variable face, try Language Subsetting (Arabic and English) with `checks/adobe-kit-check.html` before and after, then one Network shot.
4. iPhone: Safari itself (not Brave) on the home page upright, and G-OD1 (the cover flying to its page) on iOS 18.2 or later.
5. Turn the first mobile check artifact (OD) back to private on claude.ai.
6. Ahmed's brother: the EmailJS template (01 backlog) before the first real brief.
6b. `checks/adobe-kit-check.html` is new in this package (T-PL1): run it before and after the Adobe step in 3.

**At deployment (Cloudflare Pages, `dist/` only, never `preview/`):**
7. The domain: confirm `gamaldirects.com` is registered in Ahmed's name (the older README called it unregistered) and is the final address. `SITE` in `tools/pages.mjs` is `https://gamaldirects.com`; if the address differs, change it and rebuild (canonical, hreflang, og:url, sitemap, robots, JSON-LD all read it).
8. First deploy on the `pages.dev` address: open the console with the real fonts and confirm 0 CSP violations (G-HD4); open an unknown deep path in both languages (the 404 pages) and one old v0.12 file name (the 301s in `_redirects`).
9. Send a test brief from the deployed site and reply to it from Gmail: the reply must go to the sender (`reply_to`).
10. Cookieless analytics (22 §6 step 8): if Ahmed chooses one, its hosts go into the CSP in `build.mjs` first, or it is blocked silently.
11. After the domain points: submit `sitemap.xml` in Google Search Console, and share one project link in WhatsApp to see its share image.

**Recurring:** a test brief every month (the first arrived 8 Dec).
