# CHANGES v0.22.1 · every field of the brief arrives (N01)

**Date:** 24 December 2026. **Base:** v0.22.0 (`7fab8d2`). **Branch:** `claude/full-review`. Not merged.

## 1. The cause

The EmailJS template printed names the site stopped sending in v0.17.0. EmailJS leaves an unknown name empty and still answers 200, so the site said «وصلني» for a brief with no name and no email.

| In the email | The template asked for | The site sends |
|---|---|---|
| Name, From Name | `from_name` | `name` |
| Email | `from_email` | `email` |
| Reply To | `from_email` | `reply_to` |
| Kind of organization | `org_type` | `from` |

## 2. The template, changed in the EmailJS account

`template_uk0tnuc`, changed on 24 December with Ahmed signed in. The layout is the same as before.

| Field | Value |
|---|---|
| To Email | `ahmedgeemmii@gmail.com` |
| From Name | `{{name}}` |
| Reply To | `{{reply_to}}` |
| Subject | `{{subject}}` |
| Content | `{{name}}` `{{email}}` `{{org}}` `{{from}}` `{{format}}` `{{lang}}` `{{goal}}` `{{page}}` |

**The rule:** these ten names (with `subject` and `reply_to`) are a contract. Change `params()` in `source/src/js/base.js`, `TPL` in `source/tools/review/form.js` and the template together.

This replaces section 1 of `CHANGES_v0.22.0.md`, which asked for `{{message}}`.

## 3. In the code

- **The text travels once, in `goal`.** `message` repeated the whole brief and the template does not print it: it is gone. One message now holds about 23,000 Arabic letters at any time, and longer briefs are split in `goal`, numbered (1/3).
- **v0.22.0 and this template do not fit for a very long brief:** past about 11,000 Arabic letters v0.22.0 sends `goal` empty. Use v0.22.1.
- `format` says «لم تُحدَّد» / "Not chosen" when none was chosen, and `lang` is a word, not `ar`. Only Ahmed reads these, in the email.
- No change to anything a visitor sees.

## 4. Checked

- `form.js`: 97 of 97. New: the names sent are exactly the names the template prints, none empty, each with its own answer.
- 72 page and size pairs against v0.22.0: 0 visible differences. Links, HTML, keyboard and axe: 0 errors.
- **One real message** through the new template arrived in Gmail whole: subject, sender name, Reply-To, every field, Arabic, line breaks. Its fields were captured from the v0.22.1 form, and it was sent from the EmailJS dashboard page, not from the site's own page.
- **Not tested:** a real send from v0.22.1 on a published address, Safari and Firefox.

## 5. Way back

`git revert` the N01 commit returns the code to v0.22.0. The template is outside Git: the names in the table of section 1 are its old ones.
