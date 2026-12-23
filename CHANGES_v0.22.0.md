# CHANGES v0.22.0 · links and the brief

**Date:** 23 December 2026. **Base:** v0.21.1 (`master` at `b16dff6`). **Branch:** `claude/full-review`, conversation 1 of 9 (claude/30). **Decided by Ahmed:** N02 to N07 approved as proposed; N08, N10, N12 and N13 left to Claude; N09 changed; N11 refused. Not merged.

## 1. Needed outside the code (N01, S1)

The EmailJS template `template_uk0tnuc` waits for other variable names than the ones the site sends. The test briefs of 8 and 13 December reached Gmail with no name, no email and no Reply-To; those of 2 December, from the older site, were whole. **No launch before this is fixed.**

| Field | Value |
|---|---|
| To Email | `ahmedgeemmii@gmail.com` |
| From Name | `{{name}}` |
| Reply To | `{{reply_to}}` |
| Subject | `{{subject}}` |

```html
<div dir="auto" style="font-family:Tahoma,Arial,sans-serif;font-size:15px;line-height:1.8;white-space:pre-line">{{message}}</div>
<p dir="ltr" style="font-family:Tahoma,Arial,sans-serif;font-size:12px;color:#777">{{page}}</p>
```

The content must be `{{message}}`, not `{{goal}}`: a very long brief sends `goal` empty (N09).

## 2. Applied, one commit a code

To go back on one: `git revert <commit>`, then build and copy `dist/` and `preview/`. The built files are in one commit at the end, so a revert touches the source only.

| Code | What changed | Commit |
|---|---|---|
| **N02** | A filled hidden field never shows "received": the failure with the email button, and a second press sends. The field is `ag-hp`, a name password tools do not fill. **Replaces the bot thank-you of S10-HD3** | `878a6eb` |
| **N03** | The fields empty on success and no draft is saved after it, so Back never brings a sent brief | `117897c` |
| **N04** | Try again passes the same checks as Send | `e9869c3` |
| **N05** | 30 s instead of 15; no answer has its own line (`data-f="late"`); the next send is marked in its subject; `keepalive`, so leaving the page does not cut the request. Closes R-01 | `d5aa3b7` |
| **N06** | The address loses direction marks, `mailto:`, angle brackets and a last comma or full stop; a double dot or a comma inside is flagged | `27a0963` |
| **N07** | The language link keeps the section, and the format that came with a link | `b3d1761` |
| **N08** | The page title is whole above the thank-you. Closes R-03 | `8c209af` |
| **N09** | A brief of any length goes from the form. The text travelled twice, so about 11,000 Arabic letters was the limit. Past 50 KB (EmailJS's limit) it travels once, about 23,000 letters; past that in messages numbered (1/3), one every 1.2 s. Over 5 messages, some 40 pages, it still offers email | `ae511c2` |
| **N10** | A refresh on a section stays on it | `6777e83` |
| **N12** | The second failure in a row leads with email, in the existing line | `702750c` |
| **N13** | Without JavaScript the browser checks the fields; the address in that line is a link | `9d47a19` |

**New text (approved 23 December):** «لم يصلني تأكيد الإرسال، وما كتبته محفوظ. حاول مرة أخرى، ولا بأس إن وصلني مرتين.» / "I couldn’t confirm that your brief was sent. Nothing you wrote is lost: try again, it’s fine if it reaches me twice." In the subject of the second message only: «إعادة إرسال:» / "Sent again:".

**Not applied:** N11 (no limit on any field, by Ahmed). The shorter email link first proposed under N09: email is only the way out when sending fails, and stays as it was. The national team page keeps its link to the Behance profile until the project is published there (R-04). Closing the tab still clears the draft, for privacy.

## 3. Tools (`source/tools/review/`)

`boards.py`, `compare.py`, `pair.py` (claude/33); `form.js` (every state of the form, mocked) and `links.js` (every visible link, clicked); `baseline_v0.21.1/`. `compare.py` now measures again before it reports: a late font in the header read as a difference, even with a build against itself.

## 4. Verified

- **form.js:** 96 of 96, under the real CSP in the Cloudflare Pages emulator, both languages, 393 and 1440, the thank-you on 28 screens. The old build fails it.
- **test.js, full run:** every number as in the v0.21.1 baseline.
- **links.js:** 324 clicks at 393 and 372 at 1440, all right.
- **compare.py, 24 pages, 16 sizes:** the one lasting difference is the hidden field, off screen.
- **Not tested here:** Safari and Firefox, the real EmailJS, a real Cloudflare address.
