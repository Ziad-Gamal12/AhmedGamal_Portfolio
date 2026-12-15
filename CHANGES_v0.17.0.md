# CHANGES v0.17.0 · harden and optimize (conversation 5)

**Date:** 8 December 2026. **Base:** v0.16.2. **Status:** approved by Ahmed. Every code took option A except **S10-HD2, where he chose B** (the current privacy line stays). Review board, a private artifact: https://claude.ai/artifact/5h24xQmMufgnuNABMTfTRX

Nothing visible changes when the site loads normally. The changes show only when something fails (the script, an image, the network, Adobe), when printing, or when the brief is sent.

## harden

| Code | What changed | Files | Roll back |
|---|---|---|---|
| **G-HD1** | If `app.js` never runs (blocked, failed, or a browser that can't parse it), head.js takes the `js` class off at `load`, so nothing stays hidden. Before: the result pair (home), the three formats and their links (services) and the four traits (about) stayed invisible, and the phone menu button did nothing. With no script, the controls only script can drive are hidden: the ticker pause, the strip arrows and the counters | `head.js` (the `load` line), `site.js` (`window.agReady=true` at the end), `site.css` `[G-HD1]` | delete the three |
| **G-HD2** | Print: the closing prints its approved line («إلى التتويج.» / TO TROPHY.), whatever word the roll was on | `site.css` `[G-HD2]` | delete the print block |
| **G-HD3** | A design that fails to load no longer widens its cell: the project page scrolled sideways to 1281 px at 390. No change when images load | `site.css` `[G-HD3]` | delete the two rules |
| **G-HD4** | `_headers`: the policy is enforced (`Content-Security-Policy`, was `-Report-Only` with no report address, so it protected nothing). `connect-src` adds `https://api.emailjs.com` | `build.mjs` (the CSP line and the header name) | `Content-Security-Policy-Report-Only`, and drop the EmailJS host |
| G-HD5 | No change: below 320 px (Android text at 150% or more ≈ 262 px) 26 px sideways scroll on home, project, services, about. Under the WCAG 1.4.10 floor; to polish | — | — |
| **S10-HD1** | The brief sends through EmailJS REST (no SDK, no third-party script): `data-endpoint`, `data-service="service_iafx89s"`, `data-template="template_uk0tnuc"`, `data-key="rvNF6puk8ZTzjztC6"` on the form. Params: `subject`, `name`, `email`, `reply_to`, `org`, `from`, `format`, `goal`, `message` (the whole brief as text), `lang`, `page`. A long address in the thank-you wraps (was 191 px sideways at 390). After a failed send, focus goes to the first action (was lost to the top of the page) | `brief.html` (form attributes), `base.js` (`params`, `post`), `site.css` `[S10-HD1]` | remove the four `data-*` attributes: the form falls back to the compose-and-email panel |
| S10-HD2 | **B: no change.** «تُستخدم بياناتك للرد على موجزك فقط.» stays | — | — |
| **S10-HD3** | A hidden field (off-screen, `tabindex=-1`, `aria-hidden`). If filled, the bot sees the thank-you and nothing is sent. Plus EmailJS's own limits; no reCAPTCHA | `brief.html` (`.hp`), `base.js`, `site.css` `.hp` | delete the field and its CSS line |
| **S10-HD4** | The failure says why: **again** (network, timeout 15 s, 429, 5xx; the existing line; Try again leads), **off** (no connection; new line; no request), **stop** (EmailJS refused it: 400/403/412, quota, a disconnected Gmail, or a brief over 48 KB; new line; Email it leads, no Try again). The existing "too long for an email link" note shows when the mail link would exceed 2000 characters. The failure is its own block under the form, on a 2 px rule | `brief.html` (`data-f` lines, `#brief-flong`), `base.js` (`done(ok,why)`), `site.css` `[S10-HD4]` | keep only the `data-f="again"` line |
| S10-HD5 | A: no brass on the thank-you (the brief is STEP 01; brass means the trophy, G-CZ1) | — | — |
| S10-HD6 | A: no auto-reply | — | — |

**New copy (approved, S10-HD4):**
- off · «لا يوجد اتصال بالإنترنت الآن، وما كتبته محفوظ. أرسله حين يعود الاتصال، أو انسخه.» / "You’re offline right now. Nothing you wrote is lost: send it when you’re back online, or copy it."
- stop · «تعذّر الإرسال من هنا الآن، وما كتبته محفوظ. أرسله بالبريد أو انسخه.» / "The form can’t send right now. Nothing you wrote is lost: email it or copy it instead."

## optimize

Lab, first visit, cache off, median of 3–5 runs. Phone: Lighthouse applied Slow 4G (562.5 ms, 1.47 Mbps), CPU ×4, 390 × 844 at DPR 3. Desktop: 10 Mbps, 1440 × 900. Text served with brotli. Adobe is blocked in the cloud, so it was measured without it and with a model of its sizes; Ahmed's DevTools gave the real sizes afterwards.

**Baseline (phone, no Adobe):** FCP 1.64–1.74 s; LCP 1.64–2.08 s on 6 of 7 pages; **services 4.14 s**; CLS 0; TBT 99–187 ms; 159–709 KB. Desktop: FCP ≤ 0.46 s, LCP ≤ 0.64 s.

**Adobe, real (Ahmed's Chrome, 8 Dec, `preview/` from disk, cache off):** Arabic home: three fonts 89.4 + 930 + 94.6 kB = **1.11 MB of 1.5 MB**; English home: 930 + 89.4 kB = 1.02 MB of 1.4 MB. Acumin alone is 930 kB. Adobe's tracking stylesheet `p.css` (an `@import` inside the kit) took 1.32 s on the Arabic home.

| Code | What changed | Before → after | Files | Roll back |
|---|---|---|---|---|
| **OP1** | Services: the first service image loads at once with high priority (was `loading="lazy"` while in the first phone screen) | phone LCP AR 4.15 → 3.75 s, EN 4.34 → 3.54 s; desktop 0.64 → 0.42 s (5 runs) | `services.html` | `loading="lazy"` back, drop `fetchpriority` |
| **OP2** | The Adobe kit no longer holds the first paint: `<link rel="preload" as="style" id="kit">`, applied by head.js, and the plain link in `<noscript>`. The calibrated stand-ins paint first and the kit swaps in | kit delayed 6 s: phone FCP 6.82 → 1.75 s, desktop 6.2 → 0.16–0.46 s. Normal: phone FCP/LCP 1.76/2.00 → 1.75/2.03 s, desktop FCP 0.41 → 0.43 s (noise) | `build.mjs` (head), `head.js` (`kit.rel`) | restore `<link rel="stylesheet" href="https://use.typekit.net/yix6bdk.css">`, delete the head.js line and the noscript |
| OP3 | No code. Ahmed deletes the unused weights in the Adobe project (agreed 6 Dec). All Characters stays (Q5). Model: with All Characters the real type arrives at 13.6 s on slow 4G (desktop 1.4 s); with a Latin-only Acumin (~150 KB estimate) 8.1 s and −757 KB | — | — | — |
| **OP4** | The build knows 2400 and 3200 masters (Q4): they get the full ladder. Before, a 3200 master produced one 3200 file for every device | test cover at 3200 (upscaled for the test): phone 3200w 113 KB → 1200w 43 KB; desktop → 1600w 60 KB; Retina keeps 3200w | `build.mjs` (`KIND[2400]`, `KIND[3200]`) | delete the two lines |

**Measured, no change:** JS 10 KB and CSS 14 KB (brotli), HTML 4–11 KB; script time ≈ 150 ms at CPU ×4 (the rest of TBT is layout, paint and decoding); AVIF with correct `srcset`; the phone hero image downloads nothing; tap latency 56–104 ms at CPU ×4; `/assets` and `/img` immutable, HTML revalidates; the prefetch of /work/ and /brief/ costs ≈ 10 KB each.

**When the 3200 covers arrive:** each new file replaces its `-1600.webp` in `masters/` (both together confuse the build: they map to one key).

## Tested (harden)
No script: 6 pages × 2 sizes × 2 languages. Script failure: 6 × 2, before and after (hidden elements 4/9/8 → 0). Image failure: 6 × 2. Narrow widths: 3 scales × 7 pages. Print: 3 pages. 404 at nested paths (Cloudflare Pages serves the nearest `404.html`): 4 × 2. Section links: 4 × 2. The brief: 12 states × 2 languages × 2 sizes with EmailJS mocked (six fast clicks = one request; timeout 16.3 s → again; offline → no request; honeypot → no request; 48 KB → stop). Enforced CSP on a local server: 10 pages including a mocked send, 0 violations. The closing roll: rests on «التتويج.» 5.4 s after entering, and after leaving and returning (Ahmed's screenshot of «يوم المباراة» was mid-roll).

Not testable here: a real send (`api.emailjs.com` is blocked in the cloud), the real Adobe swap on a phone, print in a real print dialog (headless Chrome clips the Arabic page on the left when printing from a 1440 window; it prints whole from 718).

## Checks (v0.17.0 as delivered)
- Full `node tools/test.js` (345 s): static 2896 links, 0 broken, html-validate 0; sweep 13 sizes × 24 pages, 0 in every item; axe 0; brass 244 screens, one moment each, forbidden pairs 0; media crop/stretch 0, srcset 0; kbd: the same 8 informational lines (strip 3, ticker 3, wheel 2). Same baseline as v0.16.2.
- `prod` build fails on purpose (14 pages still hold `[[ناقص]]`).
- Enforced CSP served from `dist/_headers` on a local server: 10 pages including a mocked send, 0 violations; `js` stays on and `agReady` is set on every page.
- The brief on the final build (EmailJS mocked): success, stop, offline, both languages at 390: as designed, no sideways scroll.
- impeccable detector on the live brief and services pages: nothing.
- The closing roll rests on «التتويج.» after 5.4 s, and again after leaving and returning.

## EmailJS setup (Ahmed's brother, once)
Template `template_uk0tnuc`: To `ahmedgeemmii@gmail.com`, Subject `{{subject}}`, Reply To `{{reply_to}}`, From Name `{{name}}`, Content `{{message}}` (or the fields one by one). Service `service_iafx89s` stays connected to Gmail: if Gmail disconnects, the form shows "stop" and points to email. Send a test brief once a month. The Free plan adds an EmailJS footer to the email Ahmed receives.

## Lines for 01
Written to 01 directly (version 2.19), after Ahmed's approval.
