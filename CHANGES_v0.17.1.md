# CHANGES v0.17.1 · inputs: the six covers and the campaign designs (conversation 5b)

**Date:** 9 December 2026. **Base:** v0.17.0. **Status:** done to Ahmed's written instructions in the chat (9 Dec). The new image descriptions (alt text, table at the end) are Claude's and open to Ahmed's review. Nothing else changed: copy, motion, colour and layout outside the grids below are v0.17.0.

Inputs: Ahmed's folder «المدخلات للموقع/تحديث» (`أغلفة/` and `صور داخلية للحملات/`). Every file was checked: covers 3200 × 2000, RGB 8-bit, sRGB embedded, true colour (220 k – 1.3 M colours); designs sRGB or untagged, alpha fully opaque.

## Site-wide

| Code | What changed | Files | Roll back |
|---|---|---|---|
| **IN1** | The six covers are Ahmed's 3200 × 2000 PNG-24 exports (Q4): `masters/<slug>-3200.png` replaces `<slug>-1600.webp`. The build makes AVIF and WebP at 480, 800, 1200, 1600, 2400 and 3200 (OP4). Compositions identical to the approved covers (checked side by side), so every cover alt stays. Same widths weigh the same as before (e.g. Bright Future 1600 AVIF 137 → 135 KB); Retina and wide screens now get 2400/3200 instead of a stretched 1600 | `masters/*-3200.png`, `src/images/*-800.webp` (preview copies) | put the six `-1600.webp` back from v0.17.0 and delete the PNGs |
| **IN2** | «Other designs» grids are five a row, in the arc's five columns, wherever the arc has five (desktop, and landscape tablets from 900). Three a row where the arc leaves five columns (600–899, upright tablets to 1100, landscape phones), two on phones, as before. Replaces F4's «eight designs make two rows of four» | `site.css` (`.grid-d`, the 600–1100 rule, the F4 block), grid `sizes` on the project pages | `repeat(auto-fill,minmax(min(100%,240px),1fr))`, the old 600–1100 rule and the F4 `:has()` line |
| **IN3** | A stage frame takes its design's ratio when the page gives one (`style="--ar:…"` on `.frame`). Used by the Asian Games arc (3:4), so the five designs fill their frames with nothing at the sides. Every other frame stays 4:5 | `site.css` (`.frame`), `work-saudi-national-esports-team-2026.html` | `aspect-ratio:4/5`, remove the five `--ar` |
| **IN4** | **OVERWATCH** in capitals wherever the Saudi National Esports Team names that chapter: the chapter title, the kind line (home strip, work page, project page), the role line, and the page's meta description | `work-saudi-national-esports-team-2026.html`, `index.html`, `work.html`, `tools/pages.mjs` | back to «Overwatch» (5 places) |
| tech | `make_assets.js` (share images) read `masters/<slug>-1600.webp` by name, which no longer exists: it now finds the cover master at any width. Run once on a copy: the share images it makes match the shipped ones (mean pixel difference under 2/255), so `static/og/` is unchanged | `tools/make_assets.js` | — |

## By project

| # | Project | What changed |
|---|---|---|
| 1 | FIFAe World Cup Riyadh 2024 | Arc 04 Result: the new final-score design (was empty). Other designs: + the standings after day one (4 designs) |
| 2 | Saudi Esports Awards 2025 | New «More from the campaign» row under the arc: Feed3, Feed5, Second-Option, in that order (none before) |
| 3 | Saudi National Esports Team 2026 | Asian Games arc: frames at 3:4 (IN3); the tournament schedule moved from «other designs» to 01 Teaser (was empty); other designs keep 3. **OVERWATCH** (IN4): no arc, no stage captions, no counter: one grid of 8, five then three, the build-up first, then the match: teaser (the 2023 globe), «المستحيل يخضع», the qualified roster, the captain's card, the jersey with the names · match start, match end 3–0, thank you. General designs: 1–5 on the first row (from the right in Arabic, from the left in English), then the two existing designs and TRK-Support1 |
| 4 | Bright Future | Arc: the five new designs in their named stages (05 Trophy was empty: now QUALIFIED). Other designs: all removed, the 15 new ones in Ahmed's order, folder 1 then 2 then 3, each numbered 1–5 from the right in Arabic. The home page Result pair (Overwatch win and loss) is untouched; it no longer appears on the project page |
| 5 | PRIME eLEAGUE 2026 | Arc: the five new designs in their named stages (03 and 04 are the same designs, re-exported). Other designs: all removed, the five new ones in order |
| 6 | Saudi eLeague X PUBG MOBILE | Arc 01 Teaser: the talent design (was empty). «More from the campaign» removed with its design (the earlier version of the same talent design) |
| — | Work page | Each row is still the cover then the campaign stages, so the rows follow the arcs: FIFAe + Result, the national team + the schedule (Overwatch's four designs stay in the row), Bright Future and PRIME the new five, PUBG + Teaser |

Every arc is now complete: five stages with a design in each, on all six projects. Masters: new work designs are 1080-wide WebP (q82) from Ahmed's files, the site's convention (2160 and 1400 sources downscaled; 1080 × 1341 designs kept at their ratio, never cropped). Removed masters: Bright Future `loss-02` and the old `system-01…05` (now the new 15), PRIME's old three, PUBG `system-01`; `ag_system-03` is now `ag_teaser-01`. No master is unused, none is missing.

## For Ahmed to confirm (rules in 01 these inputs touch)
1. **FIFAe, 04 Result:** the design reads «صوّر الشاشة وشاركنا توقعك», a prediction prompt, with England 0 – 2 Saudi Arabia. The 17 Nov rule: no result design unless it matches the announced result. Confirm the 2–0 was the real score and that this is the version that was published.
2. **FIFAe, the standings:** every team shows 00 points. The 17 Nov rule: no templates with empty numbers. Recommended: the published version with the real points, or drop it.
3. **SEF, Second-Option:** the file name suggests the second design option. The 17 Nov rule: of two versions, show only the one the client published. Confirm it was published.
4. **OVERWATCH:** done as asked; Blizzard writes «Overwatch» in running text (rule: official names as their owners write them). One-line revert if wanted.

## Checks (v0.17.1 as delivered)
- Full `node tools/test.js` (359 s): static **3522** links (more image sizes: the 3200 ladders and 42 new design files), 0 broken, html-validate 0; sweep 13 sizes × 24 pages, 0 in every item; axe 0; brass **247** screens (pages are longer), one moment each, forbidden pairs 0; media crop/stretch 0, srcset 0; kbd: the same 8 informational lines (strip 3, ticker 3, wheel 2).
- Campaign arc (home, `probe.py`): one screen at 1280 × 600, 1366 × 657, 1536 × 730, 1920 × 969 and at 844, 851, 915, 932 landscape; 800 × 360 +12, as before.
- Menu (`menucheck.py`): flags 0.
- `prod` build fails on purpose (14 pages still hold `[[ناقص]]`).
- Looked at: the six arc sections at 1536 × 730 (Arabic), the national team in English at 1536, at 1024 × 768 landscape (five a row), 834 upright (three a row) and 393 × 722 (two a row); the home strip and the work row of the national team before and after.
- First build in a new conversation: about 12 minutes now (the six 3200 ladders); then seconds.

## New image descriptions (alt), for review
| Image | Arabic | English |
|---|---|---|
| `bright-future/teaser-01` | تصميم «THE HOME OF WOMEN’S ESPORTS»: أجهزة تلفاز قديمة مكدسة تعرض شعار الفريق وشعار الدوري للسيدات، ولاعبة وشخصيات من الألعاب. | “THE HOME OF WOMEN’S ESPORTS”: stacked vintage TVs showing the team’s logo, the women’s league logo, a player and game characters. |
| `bright-future/reveal-01` | تصميم «WE ARE READY» لفريق VALORANT: أسماء اللاعبات الست، وشخصيات اللعبة على أرضية حمراء. | “WE ARE READY” for the VALORANT team: the six players’ names, with the game’s agents on a red ground. |
| `bright-future/matchday-01` | إعلان يوم المباراة لفريق VALORANT: شخصية من اللعبة على أرضية صفراء، مع شعاري الفريقين وموعد المباراة. | Game-day post for the VALORANT team: a game agent on a yellow ground, with both teams’ logos and the match time. |
| `bright-future/result-01` | تصميم الفوز لفريق VALORANT: لاعبة بقميص الفريق، وكلمة VICTORY والنتيجة 2–0. | Win design for the VALORANT team: a player in the team jersey, with VICTORY and the score, 2–0. |
| `bright-future/trophy-01` | إعلان التأهل لفريق VALORANT: لاعبتان بقميص الفريق وشخصية من اللعبة أمام برق أحمر، وكلمة QUALIFIED وأسماء اللاعبات. | Qualification post for the VALORANT team: two players in the team jersey and a game agent before red lightning, with QUALIFIED and the players’ names. |
| `bright-future/system-01` | ترحيب بمدربَي فريق Overwatch: صورتاهما على أرضية صفراء، واسماهما وكلمة WELCOME. | Welcome post for the Overwatch coaches: their portraits on a yellow ground, with their names and WELCOME. |
| `bright-future/system-02` | إعلان لاعب جديد: اللاعب بقميص الفريق، واسمه بالطول بخط ذهبي، وعبارة A NEW POWER RISES. | New player post: the player in the team jersey, his name running vertically in gold, with A NEW POWER RISES. |
| `bright-future/system-05` | تصميم «HERE WE ARE.» لفريق Overwatch: شخصيات اللعبة تحت أضواء وردية، وأسماء اللاعبات. | “HERE WE ARE.” for the Overwatch team: the game’s heroes under pink light, with the players’ names. |
| `bright-future/system-06` | إعلان يوم المباراة لفريق PUBG MOBILE: لاعب يؤدي التحية بقميص الفريق، وخوذة اللعبة. | Game-day post for the PUBG MOBILE team: a player saluting in the team jersey, with the game’s helmet. |
| `bright-future/system-08` | إعلان يوم المباراة لفريق PUBG MOBILE: لاعب آخر مبتسم وذراعاه معقودتان. | Game-day post for the PUBG MOBILE team: another player, smiling with his arms crossed. |
| `bright-future/system-09` | منشور شكر لفريق PUBG MOBILE: اللاعبون بقميص الفريق على أرضية داكنة، وعبارة THANK YOU. | Thank-you post for the PUBG MOBILE team: the players in the team jersey on a dark ground, with THANK YOU. |
| `bright-future/system-10` | إعلان الأبطال لفريق PUBG MOBILE: اللاعبون بقميص الفريق وشخصية من اللعبة، وكلمة CHAMPIONS. | Champions post for the PUBG MOBILE team: the players in the team jersey with a game character, and CHAMPIONS. |
| `bright-future/system-11` | إعلان يوم المباراة لفريق EA SPORTS FC: مواجهات اللاعبات بالأسماء على أرضية وردية. | Match-day post for the EA SPORTS FC team: the players’ match-ups by name on a pink ground. |
| `bright-future/system-12` | نتائج مباريات فريق EA SPORTS FC: جدول بأسماء اللاعبات ونتائجهن، ولاعبة من اللعبة. | Match results for the EA SPORTS FC team: a table of the players’ names and results, with a footballer from the game. |
| `bright-future/system-13` | إعلان التأهل لفريق EA SPORTS FC: أسماء اللاعبات فوق ملعب بإضاءة وردية، وكلمة QUALIFIED. | Qualification post for the EA SPORTS FC team: the players’ names above a pink-lit stadium, with QUALIFIED. |
| `bright-future/system-14` | متصدرتا المجموعة في EA SPORTS FC: اسماهما فوق ملعب بإضاءة وردية، وعبارة TOP OF THE GROUP. | Group leaders in EA SPORTS FC: their names above a pink-lit stadium, with TOP OF THE GROUP. |
| `bright-future/system-15` | تصميم «ALL EYES ON US» لفريق EA SPORTS FC: قميص الفريق معلّق على حاجز في مدرج مظلم. | “ALL EYES ON US” for the EA SPORTS FC team: the team jersey hanging on a rail in a dark stand. |
| `fifae-world-cup-riyadh-2024/result-01` | النتيجة النهائية بين إنجلترا والسعودية: علما المنتخبين، والنتيجة 0–2 للسعودية، ودعوة لتصوير الشاشة ومشاركة التوقع. | Final score, England v Saudi Arabia: both flags, 0–2 to Saudi Arabia, and a call to screenshot it and share a prediction. |
| `fifae-world-cup-riyadh-2024/system-04` | ترتيب المنتخبات بعد اليوم الأول: ثمانية منتخبات بأعلامها ونقاطها، بجانب كأس البطولة. | Team standings after day one: eight national teams with their flags and points, beside the trophy. |
| `prime-eleague-2026/teaser-01` | إعلان التسجيل في بطولة Overwatch: شخصيات اللعبة في قاعة حمراء، وعبارة «سجل الآن». | Registration post for Overwatch: the game’s heroes in a red hall, with “Register now”. |
| `prime-eleague-2026/system-01` | إعلان التسجيل في بطولة APEX LEGENDS: شخصية من اللعبة بجانب اسم اللعبة بخط أزرق عريض. | Registration post for APEX LEGENDS: a game character beside the game’s name in bold blue type. |
| `prime-eleague-2026/system-02` | إعلان بطولة APEX LEGENDS: شخصية من اللعبة وغراب في غابة، وعبارة «سجّل الآن». | APEX LEGENDS tournament post: a game character and a raven in a forest, with “Register now”. |
| `prime-eleague-2026/system-03` | إعلان البطولة الخامسة: شعار PRIME مسلّط في سماء الرياض ليلًا، وعبارة «سجل الآن». | Fifth-tournament post: the PRIME logo projected into the Riyadh night sky, with “Register now”. |
| `saudi-esports-awards-2025/system-01` | يوم يُكرَّم فيه الإنجاز ويوثَّق فيه التاريخ: الجائزة على حافة سطح يطل على الرياض ليلًا. | A day achievement is honored and history recorded: the trophy on a rooftop ledge above Riyadh at night. |
| `saudi-esports-awards-2025/system-02` | تصميم يوم الحفل: يدا امرأة تحملان الجائزة، وعنوان يعلن أن الأبطال يُكرَّمون اليوم. | Event-day design: a woman’s hands holding the trophy, with a headline announcing that the champions are honored today. |
| `saudi-esports-awards-2025/system-03` | ملصق فائز: لاعب بقميص فريقه بين أشعة ذهبية، وكلمة Winner واسمه NWPO، والجائزة أسفل التصميم. | Winner poster: a player in his team jersey between golden rays, with “Winner”, his name NWPO and the trophy below. |
| `saudi-national-esports-team-2026/system-03` | لوحة على باب ثلاجة خضراء: صورة الفريق، ورسم طفل لعائلة تشاهد التلفاز، ومغناطيس نمر عربي، وعبارة «الأبطال منا وفينا». | A green fridge door: a team photo, a child’s drawing of a family watching TV, an Arabian leopard magnet, and “Champions, one of us”. |
| `saudi-national-esports-team-2026/system-04` | هاتف على طاولة خشبية يعرض مقطعًا لاحتفال الفريق، بجانب فنجان قهوة وتمر ومسبحة، وعبارة «الأبطال منا وفينا». | A phone on a wooden table playing the team’s celebration, beside a coffee cup, dates and prayer beads, with “Champions, one of us”. |
| `saudi-national-esports-team-2026/system-05` | ميدالية معلقة داخل مشكاة فوق كنبة خضراء، وعبارة «الأبطال منا وفينا». | A medal hanging in an arched niche above a green sofa, with “Champions, one of us”. |
| `saudi-national-esports-team-2026/system-06` | صورة الفريق بالعلم السعودي في إطار على جدار فوق كنبة خضراء، وعبارة «الأبطال منا وفينا». | A framed photo of the team with the Saudi flag on a wall above a green sofa, with “Champions, one of us”. |
| `saudi-national-esports-team-2026/system-07` | ثلاث ميداليات معلقة على لوحة بيضاء محفورة فيها خريطة آسيا، وعبارة «الأبطال منا وفينا». | Three medals hung on a white carved panel with a map of Asia, with “Champions, one of us”. |
| `saudi-national-esports-team-2026/system-08` | لاعب المنتخب يحمل الكأس مبتسمًا وميدالية FIFAe في عنقه، وأيادي الجمهور تحيط به. | A national team player smiling with the trophy, a FIFAe medal around his neck, fans’ hands reaching around him. |

Reused unchanged from v0.17.0 (same designs): the schedule (now 01 Teaser), CoD WELCOME, the Overwatch women's team welcome and the PUBG MOBILE roster (Bright Future), PRIME's ambassador, LIVE NOW, Stars of the week, Fortnite champions, PUBG MOBILE registration and the rooftop, and PUBG's talent design.
