# CHANGES v0.17.2 · project stories and «Currently playing» (the copy conversation)

**Date:** 10 December 2026. **Base:** v0.17.1. **Status:** every text below was approved by Ahmed in the copy conversation (claude/26), slot by slot, then the unified edit and the English as a whole. Scope by Ahmed's decision: the copy only, and the removal of the «Result» row he decided before. Nothing else changed: layout, colour, motion, images and alt text are v0.17.1.

**Ahmed's rule for site copy (10 Dec):** the look comes first; any Arabic or English sentence may be shortened to keep its slot to its lines.

## What changed

| Code | What changed | Files | Roll back |
|---|---|---|---|
| **CP1** | The four story slots (The idea, The brief, What was built, The team) on the six project pages, Arabic and English: the `[[ناقص]]` / `[[…]]` placeholders replaced by the approved copy, class `miss` removed. Latin words inside Arabic in `bdi.lt`, numbers in `span.lt`, as elsewhere | `src/work-*.html` (6) | the `<dl class="story">` of each page from v0.17.1 |
| **CP2** | The «Result» row (`النتيجة` / `The result`) removed from the six stories: no result figures on project pages (Ahmed, 10 Dec). Each story is four rows | `src/work-*.html` (6) | the fifth `<div>` of each `<dl class="story">` from v0.17.1 |
| **CP3** | The OVERWATCH role line, in its two places (the page head after «OVERWATCH:», and `p.role.chap-r` under the chapter title): «قدت التوجه البصري وصممت تغطية الحملة.» / "I led the visual direction and designed the campaign coverage." Closes open item 24 | `src/work-saudi-national-esports-team-2026.html` | the two `miss` spans from v0.17.1 |
| **CP4** | About, «ألعب حاليًا» / CURRENTLY PLAYING: Rocket League, PUBG MOBILE, EA SPORTS FC. Joined with «و» in Arabic and commas in English, not « · »: the column is about 330 px, the line takes two lines everywhere, and `sepLines` does not cover this list. No-break spaces inside each game name | `src/about.html` | the `miss` spans from v0.17.1 |
| tech | No-break spaces between a number and its noun (`18 لاعبًا`, `16 فريقًا`, `18 players`, `16 qualified`), so a number never ends a line on phones (seen on 393 × 722 before the fix) | the two pages above | plain spaces |

The approved text, in a table by project and language: claude/27 (the draft of the site section for 02) and claude/26 section 9.

## Checks
- Full `node tools/test.js` (371 s): static **3522** links, 0 broken, html-validate 0; sweep 13 sizes × 24 pages, 0 in every item; axe 0; brass **249** screens (247 in v0.17.1: the screen count follows page length), one moment each, forbidden pairs 0; media crop/stretch 0, srcset 0; kbd: the same 8 informational lines (strip 3, ticker 3, wheel 2).
- **Production build:** `node tools/build.mjs --mode=prod` now **succeeds** (exit 0): 0 pages with `[[ناقص]]`. It failed on purpose until v0.17.1.
- Line length, measured on the built pages with the calibrated fallback fonts: every story slot is two lines or fewer at 1280 × 600, 1366 × 657, 1536 × 730 and 1920 × 969, both languages. On phones two to five lines, as expected (the two-line limit is for desktop, claude/26 §4).
- Looked at: the story section of the six pages and the About facts at 1536 × 730 and 393 × 722, Arabic and English; the OVERWATCH role line in the head and under the chapter title at 1536 × 730.
- Not re-run (nothing they measure changed): `probe.py` (home campaign arc) and `menucheck.py` (menu).

## Closed by Ahmed (10 Dec), not for the next conversation
Every open item in 01 is closed for good (01 version 2.25). Stays exactly as it is and is not raised again in polish or audit: the OVERWATCH role line where it sits in the national team head, the England 0–2 design in FIFAe's Result stage, the team standings, and NWPO in the Awards' «More from the campaign».
