# CHANGES v0.21.0 · phones: services, about and the brief

**Date:** 23 December 2026. **Base:** v0.20.0. **Scope:** up to 599 px wide. **Approved by Ahmed on 23 December,** all ten proposals. No line is rewritten: a line leaves the phone only where the same words are said elsewhere, or where the design says it. Landscape phones, tablets and desktop keep everything.

## 1. Applied

| Code | What changed | Files | Roll back |
|---|---|---|---|
| **S8-DS2** | Services, the head: one sentence. «أعمل مع: …» leaves (it is on the home and About pages). «الخدمات الأربع» repeated «خدماتي» above it, so only a screen reader reads it | `source/src/services.html` (`ph-x`, `sv-h`); `source/src/css/site.css` `[S8-DS2]` | delete `.sv-h` and `.ph-x` rules |
| **S8-DS3** | A service is its design, name, one sentence and the projects that show it. The number and the list of parts leave (on phones the list also ended its first line with a stray «/») | `site.css` `[S8-DS3]` | delete the block |
| **S8-DS4** | The formats lose «أعمل مباشرة مع العملاء…» (it opens the Work page). The way of work is a row a step, 44 px tall, without the English name under the Arabic one; a tap still opens a step | `services.html` (`ph-x`); `site.css` `[S8-DS4]` | delete the block; remove `ph-x` |
| **S9-DS2** | About: the same text in two paragraphs. «أصمّم الحملة…» leaves (it opens the services page), and so does the name block (the text opens with the name and the title). The home page keeps its name block | `source/src/about.html` (`ph-p`); `site.css` `[S9-DS2]` | delete the block |
| **S10-DS1** | The brief: no line above the title, the form starts on the first screen, the send button takes the column's width, and the direct email follows it. The footer does not repeat the email on this page | `site.css` `[S10-DS1]` | delete the block |

These replace, on phones only: the small heading above the brief's title (5 December), the English step names in the Arabic page (v0.14.1), and the email above the form.

## 2. Length at 393 × 722 (Arabic), v0.20.0 → v0.21.0

Services 5461 → 4576 · About 3364 → 3226 · Brief 1706 → 1635.

## 3. Verified

- **test.js, full run:** every part on the baseline (static 3522 links, 0 broken, html-validate 0, prod build exit 0; sweep 0 everywhere; axe 0; media 0; kbd 0 hidden, 0 without a ring; brass 253 screens and cta 1762, 0 over one in both: the counts follow the pages' length).
- **Phones:** the three pages in both languages at eight sizes from 280 × 560 to 599 × 900: no sideways scroll. At 393 × 722 a step's row is 44 tall and opens on a tap, the brief's first question is whole on the first screen, and the email stands after the send button.
- **From 600 up,** every element on the three pages and the home page, both languages, at eight sizes from 600 × 900 to 1920 × 1080: 0 differences from v0.20.0. The words of every page are the same in the source.
