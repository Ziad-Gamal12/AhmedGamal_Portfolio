// Ahmed Gamal site · v0.13.4 build. One bilingual source page in, one static page per language out (C-017).
// node tools/build.mjs [--mode=review|prod] [--flavor=dist|preview] [--out=dir]
//   review: [[ناقص]] placeholders stay visible (review builds only)      prod: the build fails on any placeholder (C-001, C-075)
//   dist:   root-relative URLs, the deployable tree for Cloudflare Pages   preview: relative URLs, opens from disk or in claude.ai
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { parseHTML } from 'linkedom';
import sharp from 'sharp';
import { transformSync } from 'esbuild';
import { PAGES, bySrc, SITE, DEFAULT_ALT, SAME_AS, OLD } from './pages.mjs';

const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const MODE = args.mode || 'review';
const FLAVOR = args.flavor || 'dist';
const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = path.join(ROOT, 'src'), MST = path.join(ROOT, 'masters'), STATIC = path.join(ROOT, 'static');
const OUT = path.resolve(args.out || path.join(ROOT, FLAVOR === 'dist' ? 'dist' : 'preview'));
const CACHE = path.join(ROOT, 'tools', '.cache');
const LANGS = ['ar', 'en'];
const sha = (b, n = 8) => crypto.createHash('sha256').update(b).digest('hex').slice(0, n);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = s => esc(s).replace(/"/g, '&quot;');
const write = (rel, data) => { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); };
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(CACHE, { recursive: true });

/* ── URLs ── */
const pageUrl = (p, lang) => (lang === 'en' ? '/en/' : '/') + p.path;
const fileOf = u => (u.endsWith('/') ? u + 'index.html' : u);
function link(fromUrl, toUrl) {
  if (FLAVOR === 'dist') return toUrl;
  const i = toUrl.indexOf('#'), p = i < 0 ? toUrl : toUrl.slice(0, i), h = i < 0 ? '' : toUrl.slice(i);
  if (!p) return h;
  return path.posix.relative(path.posix.dirname(fileOf(fromUrl)), fileOf(p)) + h;
}
function mapHref(h, lang, fromUrl) {
  if (!h || /^(?:[a-z][a-z0-9+.-]*:|#|\/)/i.test(h)) return h;
  const [file, hash] = h.split('#');
  const p = bySrc[file];
  if (!p) throw new Error('unknown internal link ' + h);
  return link(fromUrl, pageUrl(p, lang) + (hash !== undefined ? '#' + hash : ''));
}

/* ── fingerprinted assets: fonts, one stylesheet, one script ── */
const A = {};
for (const f of fs.readdirSync(path.join(SRC, 'fonts')).filter(f => f.endsWith('.woff2'))) {
  const b = fs.readFileSync(path.join(SRC, 'fonts', f)), n = f.replace(/\.woff2$/, `.${sha(b)}.woff2`);
  write(`assets/fonts/${n}`, b); A[f] = `/assets/fonts/${n}`;
}
let css = fs.readFileSync(path.join(SRC, 'css/site.css'), 'utf8').replace(/url\(\.\.\/fonts\/([^)]+)\)/g, (m, f) => `url(fonts/${path.posix.basename(A[f])})`);
css = transformSync(css, { loader: 'css', minify: true }).code; // budget: CSS ≤ 15 KB compressed (Annex B §1)
A.css = `/assets/site.${sha(css)}.css`; write(A.css, css);
const js = transformSync(['base.js', 'site.js'].map(f => fs.readFileSync(path.join(SRC, 'js', f), 'utf8')).join('\n'), { loader: 'js', minify: true }).code;
A.js = `/assets/app.${sha(js)}.js`; write(A.js, js);
/* the inline head script: the js class and G-OD1, which must listen before the first frame (head.js, v0.16.1) */
const INLINE = transformSync(fs.readFileSync(path.join(SRC, 'js/head.js'), 'utf8'), { loader: 'js', minify: true }).code.trim();
const INLINE_HASH = crypto.createHash('sha256').update(INLINE).digest('base64');

/* ── images: AVIF + WebP from the highest-resolution master, never upscaled (C-053, Annex B §4) ── */
const masters = {};
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name);
  if (e.isDirectory()) walk(f); else masters[path.relative(MST, f).replace(/\\/g, '/').replace(/(-\d+)?\.(webp|jpg|png)$/, '')] = f; } })(MST);
const KIND = { 1600: { w: [480, 800, 1200, 1600], fb: 800 }, 1080: { w: [360, 540, 720, 1080], fb: 720 }, 1400: { w: [420, 840, 1260], fb: 840 } };
/* OP4 (approved 8 Dec 2026, v0.17.0): the 2400 and 3200 covers Ahmed will export (Q4) get the whole ladder; without these lines a 3200 master
   produced one 3200 file, and every phone downloaded it */
KIND[2400] = { w: [480, 800, 1200, 1600, 2400], fb: 800 };
KIND[3200] = { w: [480, 800, 1200, 1600, 2400, 3200], fb: 800 };
const Q = { avif: { quality: 55, effort: 4 }, webp: { quality: 78, effort: 5 }, jpg: { quality: 80, mozjpeg: true } };
const imgDone = new Map();
async function variants(src) {
  const key = src.replace(/^images\//, '').replace(/(-\d+)?\.(webp|jpg|png)$/, '');
  if (imgDone.has(key)) return imgDone.get(key);
  const file = masters[key];
  if (!file) throw new Error('no master for ' + src);
  const buf = fs.readFileSync(file), meta = await sharp(buf).metadata();
  const k = KIND[meta.width] || { w: [meta.width], fb: meta.width };
  const fmts = file.endsWith('.jpg') ? ['avif', 'webp', 'jpg'] : ['avif', 'webp'];
  const out = { w: meta.width, h: meta.height, files: {}, fb: null };
  for (const fmt of fmts) {
    out.files[fmt] = [];
    for (const w of k.w.filter(w => w <= meta.width)) {
      const h8 = sha(Buffer.concat([buf, Buffer.from(`${w}|${fmt}|${JSON.stringify(Q[fmt])}`)]));
      const name = `img/${key}-${w}.${h8}.${fmt}`, cf = path.join(CACHE, name);
      if (!fs.existsSync(cf)) {
        fs.mkdirSync(path.dirname(cf), { recursive: true });
        let data;
        if (w === meta.width && fmt === 'webp' && file.endsWith('.webp')) data = buf; // the master itself: no second generation loss
        else { let s = sharp(buf).resize({ width: w, withoutEnlargement: true });
          s = fmt === 'avif' ? s.avif(Q.avif) : fmt === 'webp' ? s.webp(Q.webp) : s.jpeg(Q.jpg); data = await s.toBuffer(); }
        fs.writeFileSync(cf, data);
      }
      write(name, fs.readFileSync(cf));
      out.files[fmt].push(['/' + name, w]);
      if (w === k.fb) out.fb = out.fb || {};
    }
  }
  const last = fmts[fmts.length - 1];
  out.fbUrl = (out.files[last].find(([, w]) => w === k.fb) || out.files[last][out.files[last].length - 1])[0];
  out.fmts = fmts;
  imgDone.set(key, out);
  return out;
}

/* ── head (Annex C2 §3) ── */
function head(p, lang, url, coverAlt) {
  const L = s => link(url, s);
  const t = p.title[lang], d = p.desc && p.desc[lang], self = SITE + url;
  const og = p.key === 'project' ? `/og/${p.slug}-${lang}.png` : `/og/default-${lang}.png`;
  /* a project's share image is its cover, so its alt is the cover's alt on the page (T6-SE-015, PC-15) */
  const ogAlt = p.ogAlt ? p.ogAlt[lang] : (p.key === 'project' && coverAlt) ? coverAlt : DEFAULT_ALT[lang];
  const h = [
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${esc(t)}</title>`,
    '<link rel="preconnect" href="https://use.typekit.net" crossorigin>',
    '<link rel="preconnect" href="https://p.typekit.net" crossorigin>',
    // OP2 (approved 8 Dec 2026, v0.17.0): the Adobe kit no longer holds the first paint. It is fetched at once and applied by head.js;
    // the calibrated stand-ins paint first and the kit swaps in (font-display swap), as it already does when it is slow.
    '<link rel="preload" href="https://use.typekit.net/yix6bdk.css" as="style" id="kit">',
    '<noscript><link rel="stylesheet" href="https://use.typekit.net/yix6bdk.css"></noscript>',
    `<link rel="stylesheet" href="${L(A.css)}">`, // the stylesheet first: on slow links the fonts must not take its bandwidth
    // S1-F5: Arabic pages carry Latin words, so they preload both stand-ins; English pages show one Arabic word (the language link)
    // and preload only the Latin one. The Arabic stand-in still loads there on demand, through its unicode-range.
    `<link rel="preload" href="${L(A[lang === 'ar' ? 'vazirmatn-arabic-var.woff2' : 'archivo-var.woff2'])}" as="font" type="font/woff2" crossorigin>`,
    ...(lang === 'ar' ? [`<link rel="preload" href="${L(A['archivo-var.woff2'])}" as="font" type="font/woff2" crossorigin>`] : []),
    `<script>${INLINE}</script>`,
    `<script src="${L(A.js)}" defer></script>`,
  ];
  if (p.noindex) h.push('<meta name="robots" content="noindex">');
  else h.push(
    `<meta name="description" content="${attr(d)}">`,
    `<link rel="canonical" href="${self}">`,
    `<link rel="alternate" hreflang="ar" href="${SITE + pageUrl(p, 'ar')}">`,
    `<link rel="alternate" hreflang="en" href="${SITE + pageUrl(p, 'en')}">`,
    `<link rel="alternate" hreflang="x-default" href="${SITE + pageUrl(p, 'ar')}">`);
  h.push('<meta name="color-scheme" content="only light">', /* G-PL6 (v0.18.1): the home page opens on ink on phones (S1-HV3), so Android's bar is ink there up to 599 and paper from 600 */
    ...(p.key === 'home' ? ['<meta name="theme-color" content="#0B0A09" media="(max-width:599px)">', '<meta name="theme-color" content="#EDE7D8" media="(min-width:600px)">'] : [`<meta name="theme-color" content="${p.theme}">`]),
    `<link rel="icon" href="${L('/favicon.ico')}" sizes="32x32">`, `<link rel="icon" href="${L('/favicon.svg')}" type="image/svg+xml">`,
    `<link rel="apple-touch-icon" href="${L('/apple-touch-icon.png')}">`);
  if (!p.noindex) {
    h.push(`<link rel="manifest" href="${L('/site.webmanifest')}">`,
      '<meta property="og:type" content="website">',
      `<meta property="og:site_name" content="${lang === 'ar' ? 'أحمد جمال' : 'Ahmed Gamal'}">`,
      `<meta property="og:locale" content="${lang === 'ar' ? 'ar_AR' : 'en_US'}">`,
      `<meta property="og:locale:alternate" content="${lang === 'ar' ? 'en_US' : 'ar_AR'}">`,
      `<meta property="og:title" content="${attr(t)}">`, `<meta property="og:description" content="${attr(d)}">`,
      `<meta property="og:url" content="${self}">`, `<meta property="og:image" content="${SITE + og}">`,
      '<meta property="og:image:type" content="image/png">', '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">',
      `<meta property="og:image:alt" content="${attr(ogAlt)}">`, '<meta name="twitter:card" content="summary_large_image">',
      `<meta name="twitter:image:alt" content="${attr(ogAlt)}">`);
    const ld = jsonld(p, lang, url, og);
    if (ld) h.push(`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`);
    for (const f of p.prefetch || []) h.push(`<link rel="prefetch" href="${link(url, pageUrl(bySrc[f], lang))}">`);
  }
  return '\n' + h.join('\n') + '\n';
}
function jsonld(p, lang, url, og) {
  const person = { '@type': 'Person', '@id': SITE + '/#person', name: lang === 'ar' ? 'أحمد جمال' : 'Ahmed Gamal', alternateName: lang === 'ar' ? 'Ahmed Gamal' : 'أحمد جمال',
    jobTitle: lang === 'ar' ? 'مصمم بصري للرياضات الإلكترونية' : 'Esports Visual Designer', url: SITE + pageUrl(p, lang), sameAs: SAME_AS };
  const website = { '@type': 'WebSite', '@id': SITE + '/#website', url: SITE + '/', name: 'Ahmed Gamal', alternateName: ['أحمد جمال', 'gamaldirects'], inLanguage: ['ar', 'en'], publisher: { '@id': SITE + '/#person' } };
  if (p.key === 'home') return { '@context': 'https://schema.org', '@graph': [person, website] };
  if (p.key !== 'project') return null;
  return { '@context': 'https://schema.org', '@type': 'CreativeWork', '@id': SITE + pageUrl(p, 'ar') + '#work', name: p.name, url: SITE + url, inLanguage: lang,
    description: p.desc[lang], genre: p.genre[lang], creditText: p.credit[lang], dateCreated: p.year, creator: { '@id': SITE + '/#person' },
    isPartOf: { '@id': SITE + '/#website' }, image: SITE + og };
}

/* ── body ── */
const partial = n => fs.readFileSync(path.join(SRC, 'partials', n + '.html'), 'utf8').trim();
const ARROWS = /[←→↗]/;
function hideArrows(doc) { // C-094: a link's or button's name never includes an arrow glyph
  for (const el of doc.querySelectorAll('a, button')) {
    const walk = n => { for (const c of [...n.childNodes]) {
      if (c.nodeType === 3 && ARROWS.test(c.textContent) && !(c.parentNode.closest && c.parentNode.closest('[aria-hidden="true"]'))) {
        const parts = c.textContent.split(/([←→↗])/); const frag = doc.createDocumentFragment();
        for (const s of parts) { if (!s) continue; if (ARROWS.test(s)) { const sp = doc.createElement('span'); sp.setAttribute('aria-hidden', 'true'); sp.textContent = s; frag.appendChild(sp); } else frag.appendChild(doc.createTextNode(s)); }
        c.parentNode.replaceChild(frag, c);
      } else if (c.nodeType === 1) walk(c); } };
    walk(el);
  }
}
/* [OP5] (v0.21.1) the site draws its own ← and →, as it already draws ↗ (svg.ne). In the source they stay characters; here each one becomes
   an svg.aw, so no arrow waits for a font, and the Adobe web project does not need a character set that carries them. site.js draws the
   viewer's two the same way. The word beside an arrow is untouched, and a screen reader never read the arrow (C-094). */
const AW = { '←': 'M829 400H105M453 50 103 400 453 750', '→': 'M47 400H771M423 50 773 400 423 750' };
const awSvg = c => `<svg class="aw" viewBox="0 0 876 800" aria-hidden="true"><path d="${AW[c]}"/></svg>`;
function drawArrows(doc) {
  const walk = n => { for (const c of [...n.childNodes]) {
    if (c.nodeType === 1) { if (!/^(script|style|svg)$/i.test(c.tagName)) walk(c); continue; }
    if (c.nodeType !== 3 || !/[←→]/.test(c.textContent)) continue;
    const box = doc.createElement('span'); box.innerHTML = c.textContent.split(/([←→])/).map(s => AW[s] ? awSvg(s) : s.replace(/&/g, '&amp;').replace(/</g, '&lt;')).join('');
    for (const k of [...box.childNodes]) c.parentNode.insertBefore(k, c); c.parentNode.removeChild(c);
  } };
  walk(doc.querySelector('body'));
}
/* [T-FT1] (v0.21.1) the Adobe web project serves Acumin with a lighter character set. Every character below was seen in that set on the real
   face (23 December 2026). A page that prints anything else would show it in another font with no error, so the build names it:
   a warning in review, a stop in prod. A new character is fine once it is checked on checks/adobe-kit-check.html and added here.
   CoFo Sans Pro Arabic is served with All Characters and stays so: Arabic is checked only against what the site has printed so far. */
const KIT_LATIN = new Set('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789&(),-./:;@©«·»’“”…!?+_#%*="\'–—‘€£éüñç×');
const KIT_ARABIC = new Set('ءآأؤإئابةتثجحخدذرزسشصضطظعغـفقكلمنهوىيًٌٍَُِّْ،؛؟٠١٢٣٤٥٦٧٨٩٪');
const kitMiss = text => [...new Set(text.replace(/[\s\u00a0\u200b-\u200f\u2060\u2066-\u2069\ufeff]/g, ''))].filter(c => !KIT_LATIN.has(c) && !KIT_ARABIC.has(c));
function printed(doc) { // what a page can show: its text, and the attributes that become text
  let t = ''; const walk = n => { for (const c of n.childNodes) { if (c.nodeType === 3) t += c.textContent; else if (c.nodeType === 1 && !/^(script|style|svg|noscript)$/i.test(c.tagName)) {
    for (const a of ['placeholder', 'value', 'data-cur']) t += c.getAttribute(a) || ''; walk(c); } } };
  walk(doc.querySelector('body')); return t;
}
/* S1-T2: «الرياضات الإلكترونية» never breaks across lines. The term, with a short preposition right before it and the punctuation
   right after it, is wrapped in a phrase lock (.lk) wherever it appears in the body, so new pages inherit the rule. */
const TERM = /((?:(?:في|من|إلى|على|عن|مع)\s+)?(?:ال|لل)رياضات\s+الإلكترونية[،.:؛]?)/g;
/* S2-T1: official names break only at their seams. Each unit below stays on one line, so a long title breaks between units:
   «Saudi eLeague / X PUBG MOBILE» (the X leads the partner), «PRIME eLEAGUE / 2026», «FIFAe World Cup / Riyadh 2024»,
   «Saudi National / Esports Team 2026». Before: «Saudi eLeague X / PUBG MOBILE», «…PUBG / MOBILE», «PRIME / eLEAGUE 2026». */
const NAMES = /(X PUBG MOBILE|PRIME eLEAGUE|FIFAe World Cup|Riyadh 2024|Saudi eLeague|Saudi National|Saudi Esports|Esports Team|Bright Future)/g;
/* S4-T2: Arabic official names keep their two words together: «الدوري السعودي»، «المنتخب السعودي»، «الاتحاد السعودي»
   (with any attached prefix), so «…في الدوري / السعودي للرياضات الإلكترونية» can no longer happen. */
const AR_NAMES = /(\S*(?:دوري|منتخب|اتحاد)\s+السعودي)/g;
/* S4-T3: meta lines built from parts joined by « · » (credit lines, kinds, captions, the footer's fine print). Each part becomes
   a flex item and the dot is drawn in the gap before it, so when a line breaks at a dot the dot is clipped instead of being left
   at the end of a line (CSS .sepx, the same device as the hero's title line, S1-T3). The text itself is unchanged. */
function sepLines(doc) {
  for (const host of doc.querySelectorAll('.credit, .arc-cap, .fine, .kind')) {
    const targets = [host, ...host.querySelectorAll('span, a')].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.includes(' · ')));
    for (const e of targets) {
      const parts = e.innerHTML.split(' · ');
      if (parts.length < 2 || parts.some(x => /<[^>]*$/.test(x))) continue;   // never split inside a tag
      if (parts.length > 2) parts.splice(-2, 2, `<span class="nw">${parts.at(-2)} · ${parts.at(-1)}</span>`);   // the last two parts travel together: no year alone on a line
      e.innerHTML = parts.map(x => `<span>${x}</span>`).join(' ');
      e.setAttribute('class', ((e.getAttribute('class') || '') + ' sepx').trim());
    }
  }
}
function lockTerms(doc, TERM) {
  const skip = n => n.closest && n.closest('script, style, title, .lk, .nw');
  const walk = n => { for (const c of [...n.childNodes]) {
    if (c.nodeType === 3) {
      TERM.lastIndex = 0; if (!TERM.test(c.textContent) || skip(c.parentNode)) continue;
      const frag = doc.createDocumentFragment();
      c.textContent.split(TERM).forEach((s, i) => { if (!s) return;   // split keeps the captured term at odd indices
        if (i % 2) { const sp = doc.createElement('span'); sp.setAttribute('class', 'lk'); sp.textContent = s; frag.appendChild(sp); }
        else frag.appendChild(doc.createTextNode(s)); });
      c.parentNode.replaceChild(frag, c);
    } else if (c.nodeType === 1) walk(c); } };
  walk(doc.body);
}
const problems = [];
async function buildPage(p, lang) {
  const url = pageUrl(p, lang), other = lang === 'ar' ? 'en' : 'ar';
  let src = fs.readFileSync(path.join(SRC, p.src), 'utf8');
  const counter = p.key === 'project' ? `<span class="cnt-f"><bdi dir="ltr">0${p.n} / 06</bdi></span>` : '';
  for (const n of ['skip', 'header', 'menu', 'close', 'footer']) src = src.replace(`<!--@${n}-->`, partial(n));
  src = src.replace('<!--@counter-->', counter).replace('<!--@head-->', '');
  const { document: doc } = parseHTML(src);
  const html = doc.documentElement;
  html.setAttribute('lang', lang); html.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  for (const el of [...doc.querySelectorAll('.' + other)]) el.remove();
  for (const el of doc.querySelectorAll('[data-i18n]')) {
    for (const a of el.getAttribute('data-i18n').split(/\s+/)) el.setAttribute(a, el.getAttribute('data-' + lang));
    el.removeAttribute('data-i18n'); el.removeAttribute('data-ar'); el.removeAttribute('data-en');
  }
  for (const el of doc.querySelectorAll('[data-cur-ar]')) { el.setAttribute('data-cur', el.getAttribute('data-cur-' + lang)); el.removeAttribute('data-cur-ar'); el.removeAttribute('data-cur-en'); }
  /* G-PL2 (v0.18.0): a project page is inside Work, not the Work page itself, so its Work link says «current» (true), not «current page».
     S10-PL1 (v0.18.0): on the brief page the header's and the menu's brief buttons are the page itself (aria-current=page). Styles key on the
     attribute's presence in the header nav and the menu list only, so nothing visible changes */
  for (const el of doc.querySelectorAll('[data-nav]')) { if (el.getAttribute('data-nav') === p.nav) el.setAttribute('aria-current', p.key === 'project' ? 'true' : 'page'); el.removeAttribute('data-nav'); }
  if (p.key === 'home') for (const el of doc.querySelectorAll('.hd .disc')) el.remove(); // the hero eyebrow carries the descriptor on home (C-041)
  const counterpart = p.key === '404' ? pageUrl(bySrc['index.html'], other) : pageUrl(p, other);
  for (const el of doc.querySelectorAll('[data-lang-switch]')) {
    el.removeAttribute('data-lang-switch');
    el.setAttribute('href', link(url, counterpart)); el.setAttribute('hreflang', other); el.setAttribute('lang', other);
    el.textContent = other === 'en' ? 'English' : 'العربية';
  }
  for (const el of doc.querySelectorAll('[data-to-lang]')) { const l2 = el.getAttribute('data-to-lang'); el.removeAttribute('data-to-lang');
    const [f, hsh] = el.getAttribute('href').split('#'); el.setAttribute('href', link(url, pageUrl(bySrc[f], l2) + (hsh ? '#' + hsh : ''))); el.setAttribute('hreflang', l2); }
  for (const a of doc.querySelectorAll('a[href]:not([hreflang])')) a.setAttribute('href', mapHref(a.getAttribute('href'), lang, url)); // language links are already mapped above
  for (const f of doc.querySelectorAll('form[action]')) f.setAttribute('action', mapHref(f.getAttribute('action'), lang, url));
  /* images → <picture> with AVIF and WebP */
  for (const img of [...doc.querySelectorAll('img[src^="images/"]')]) {
    const v = await variants(img.getAttribute('src'));
    const sizes = img.getAttribute('sizes') || '100vw';
    const set = fmt => v.files[fmt].map(([u, w]) => `${link(url, u)} ${w}w`).join(', ');
    const pic = doc.createElement('picture');
    /* S1-F5: where the image is hidden (data-skip-media), a 1×1 stand-in answers first, so it can load eagerly where it shows */
    const skip = img.getAttribute('data-skip-media');
    if (skip) { const s0 = doc.createElement('source'); s0.setAttribute('media', skip); s0.setAttribute('srcset', 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'); pic.appendChild(s0); img.removeAttribute('data-skip-media'); }
    for (const fmt of v.fmts.slice(0, -1)) { const s = doc.createElement('source'); s.setAttribute('type', `image/${fmt}`); s.setAttribute('srcset', set(fmt)); s.setAttribute('sizes', sizes); pic.appendChild(s); }
    const last = v.fmts[v.fmts.length - 1];
    img.setAttribute('src', link(url, v.fbUrl)); img.setAttribute('srcset', set(last)); img.setAttribute('sizes', sizes);
    img.setAttribute('width', String(v.w)); img.setAttribute('height', String(v.h));
    img.parentNode.replaceChild(pic, img); pic.appendChild(img);
  }
  hideArrows(doc);
  drawArrows(doc);
  lockTerms(doc, TERM);
  lockTerms(doc, NAMES);
  lockTerms(doc, AR_NAMES);
  sepLines(doc);
  /* S7-T1: the next-project arrow never wraps alone onto its own line: the space before it becomes a no-break space */
  for (const a of doc.querySelectorAll('.next .n')) for (const c of [...a.childNodes]) if (c.nodeType === 3 && !c.textContent.trim()) c.textContent = '\u00a0';
  /* the page address, printed under the title (C-128) */
  const main = doc.querySelector('main');
  if (main) { const pu = doc.createElement('p'); pu.setAttribute('class', 'purl'); pu.setAttribute('aria-hidden', 'true'); pu.setAttribute('dir', 'ltr'); pu.setAttribute('lang', 'en'); pu.textContent = SITE + url; main.insertBefore(pu, main.firstChild); }
  const off = kitMiss(printed(doc)); // T-FT1
  if (off.length) { const msg = `${url}: not in the fonts' character set: ${off.join(' ')}`; if (MODE === 'prod') problems.push(msg); else console.warn('T-FT1 ' + msg); }
  const cov = doc.querySelector('.pj-cover img');
  doc.querySelector('head').innerHTML = head(p, lang, url, cov && cov.getAttribute('alt'));
  let out = '<!DOCTYPE html>\n' + html.outerHTML.replace(/<!--(?!\[)[\s\S]*?-->/g, '') + '\n';
  const hits = out.match(/\[\[[^\]]*\]\]|ناقص/g);
  if (hits) (MODE === 'prod' ? problems : []).push(`${url}: ${hits.length} placeholder(s), e.g. ${hits[0]}`);
  write(fileOf(url).slice(1), out);
  return { url, placeholders: hits ? hits.length : 0 };
}

const report = [];
for (const p of PAGES) for (const lang of LANGS) report.push(await buildPage(p, lang));
if (problems.length) { console.error('PROD BUILD FAILED: placeholders remain, or a character the fonts do not carry (T-FT1)\n' + problems.join('\n')); process.exit(1); }

/* ── site files ── */
const idx = PAGES.filter(p => !p.noindex);
const alt = p => ['ar', 'en', 'x-default'].map(l => `    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE + pageUrl(p, l === 'en' ? 'en' : 'ar')}"/>`).join('\n');
write('sitemap.xml', ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ...idx.flatMap(p => LANGS.map(l => `  <url>\n    <loc>${SITE + pageUrl(p, l)}</loc>\n${alt(p)}\n  </url>`)), '</urlset>', ''].join('\n'));
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
write('site.webmanifest', JSON.stringify({ name: 'Ahmed Gamal', short_name: 'Ahmed Gamal', lang: 'ar', dir: 'rtl', start_url: '/', display: 'browser',
  background_color: '#0B0A09', theme_color: '#0B0A09', icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
  { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }, null, 1) + '\n');
if (fs.existsSync(STATIC)) fs.cpSync(STATIC, OUT, { recursive: true });
if (FLAVOR === 'dist') {
  const csp = `default-src 'self'; script-src 'self' 'sha256-${INLINE_HASH}'; style-src 'self' https://use.typekit.net https://p.typekit.net; style-src-attr 'unsafe-inline'; font-src 'self' https://use.typekit.net; img-src 'self' data: https://p.typekit.net; connect-src 'self' https://api.emailjs.com; form-action 'self' mailto:; frame-ancestors 'none'; base-uri 'self'; object-src 'none'; upgrade-insecure-requests`;
  write('_headers', ['/*', '  Strict-Transport-Security: max-age=31536000; includeSubDomains', '  Referrer-Policy: strict-origin-when-cross-origin',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()', '  X-Content-Type-Options: nosniff',
    '  X-Frame-Options: DENY', '  Cross-Origin-Opener-Policy: same-origin', `  Content-Security-Policy: ${csp}`, '',
    '/assets/*', '  Cache-Control: public, max-age=31536000, immutable', '', '/img/*', '  Cache-Control: public, max-age=31536000, immutable', '',
    '/og/*', '  Cache-Control: public, max-age=86400', ''].join('\n'));
  write('_redirects', OLD.map(([f, p]) => `/${f} /${p} 301`).concat(OLD.map(([f, p]) => `/en/${f} /en/${p} 301`)).join('\n') + '\n');
}
fs.writeFileSync(path.join(ROOT, `build-${FLAVOR}.json`), JSON.stringify({ mode: MODE, flavor: FLAVOR, built: new Date().toISOString(), assets: A, inlineScriptSha256: INLINE_HASH, pages: report }, null, 1));
console.log(`built ${report.length} pages → ${OUT} (${MODE}/${FLAVOR}); images ${imgDone.size}; placeholders on ${report.filter(r => r.placeholders).length} pages`);
