# CHANGES v0.19.0 · phones: the work speaks first

**Date:** 22 December 2026. **Base:** v0.18.3 (branch `claude/arc-phone-index`). **Requested by Ahmed on 22 December,** three changes for the phone; he left the opening's second line to be chosen between two approved texts. **Scope:** up to 599 px wide. Landscape phones, tablets and desktop are unchanged.

**Goal:** on a phone the first screen says what he does and who he is, and already shows the first cover; every project is then a whole cover met by the page's own scroll.

## 1. Applied

| Code | What changed | Files | Roll back |
|---|---|---|---|
| **S1-DS1** | The opening: the line above the claim leaves and the claim stands right under the header. Its second sentence («توجه واحد، مصمم كنظام، وجاهز لكل نتيجة.») gives its place to the title, «مصمم بصري للرياضات الإلكترونية» / Esports Visual Designer, one line from 320 up. The colon only introduced that sentence, so on phones the claim ends with a full stop | `source/src/index.html` (`.hero-id`, `.pt-w`, `.pt-p`), `source/src/css/site.css` `[S1-DS1]` | delete the `[S1-DS1]` media rule (keep `.hero-id,.pt-p{display:none}`) |
| **S2-DS1** | «من أعمالي» on the home page: the six projects one under the other at the column's width, 48 apart. The arrows, the counter and the «All work» card leave. The kind under each title («حملة البطولة وتغطيتها») stays here (Ahmed, 22 December). `sizes` of the six covers follow | `site.css` `[S2-DS1]`; `index.html` (`sizes`) | delete the `[S2-DS1]` rule |
| **S6-DS1** | The Work page's rows: the kind, the credit and the role leave the list. The designs follow the title, and «تفاصيل المشروع» stands under them beside the counter and the arrows (under them below 360) | `site.css` `[S6-DS1]` | delete the `[S6-DS1]` rules |
| **test kbd** | The phone's strip check stepped through arrows that are no longer there. It now checks six projects in one column and no leftovers | `source/tools/test.js` (`partKbd`) | restore the old loop |

**Why the short title, not the long one** («…توجيه الحملات وأنظمة التغطية»): the claim right above it already says «أقود حملات», and the line it saves goes to the first cover.

## 2. Consequences to know

- **Credits:** on phones the client, the agency and the year are no longer in the Work page's list. They stay in the head of all six project pages, one tap away. «Bright Future» and «Saudi eLeague X PUBG MOBILE» carry no year in their titles, so their year is seen on their own pages only.
- **Length at 393 × 722 (Arabic):** the home page is 6104 px, was 4492; the Work page 3635, was 4569.
- **The Work page** is reached on phones from the menu.

## 3. Verified

- **test.js, full run:** every part on the baseline (static 3522 links, 0 broken, html-validate 0, prod build exit 0; sweep 0 everywhere; axe 0; media 0; brass 251 screens and cta 1748, 0 over one in both: the counts follow the pages' length). kbd on the phone reads «6 projects, one column=true, leftovers=0».
- **Unchanged from 600 up:** every element's box, colour, ground and size on the home and Work pages, both languages, at 600 × 900, 667 × 375, 768 × 1024, 844 × 390, 1024 × 768, 1366 × 657, 1536 × 730 and 1920 × 1080, against v0.18.3: 0 differences.
- **Phones, both languages, ten sizes from 280 × 560 to 599 × 900:** no sideways scroll, equal margins (24 / 24), the title on one line from 320, no overlap between the project link and the arrows. The part of the first cover seen on the first screen at 393 × 722: 80 % in Arabic, 99 % in English.
- The credit is visible in the head of all six project pages on phones.
- Measured with the stand-in faces. The title's line needs one look with the real fonts on a 360 px phone.
