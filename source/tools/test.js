// v0.13 automated checks (change prompt §10 and Annex E), against the built site served at --base (default :8013).
// node tools/test.js [--part=static,sweep,axe,brass,media,kbd,cta] [--out=dir]
// Writes <out>/test-results.json and prints a summary. Typekit is aborted (blocked in the cloud), so fallback faces are measured.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), DIST = path.join(ROOT, 'dist');
const arg = k => (process.argv.find(a => a.startsWith('--' + k + '=')) || '').split('=')[1];
const BASE = arg('base') || 'http://localhost:8013';
const PARTS = (arg('part') || 'static,sweep,axe,brass,media,kbd,cta').split(',');
const OUT = arg('out') || path.join(ROOT, 'test-out'); fs.mkdirSync(OUT, { recursive: true });
const R = {}; const log = (...a) => console.log(...a);

/* every built page: /, /work/, …, /404.html, and the /en/ twins */
function pages() {
  const out = [];
  (function walk(d, rel) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f), r = rel + f;
    if (fs.statSync(p).isDirectory()) { if (!['assets', 'img', 'og'].includes(f)) walk(p, r + '/'); }
    else if (f === 'index.html') out.push('/' + rel); else if (f === '404.html') out.push('/' + r); } })(DIST, '');
  return out.sort();
}
const PAGES = pages();

async function open(b, url, w, h, o = {}) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: o.dpr || 1, hasTouch: w < 900, isMobile: !!o.mobile, reducedMotion: o.motion || 'reduce' });
  await ctx.route(/typekit\.net/, r => r.abort());
  const p = await ctx.newPage(); p.errs = []; p.bad = [];
  p.on('console', m => { if (m.type() === 'error' && !/typekit|net::ERR_FAILED/.test(m.text())) p.errs.push(m.text()); });
  p.on('pageerror', e => p.errs.push('PAGEERROR ' + e.message));
  p.on('response', r => { if (r.status() >= 400 && !/typekit/.test(r.url()) && !/404\.html$|\/nope/.test(url)) p.bad.push(r.status() + ' ' + r.url()); });
  p.on('requestfailed', r => { if (!/typekit/.test(r.url())) p.bad.push('FAILED ' + r.url()); });
  await p.goto(BASE + url, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
  return { ctx, p };
}
async function prime(p) {
  await p.evaluate(async () => { const vh = innerHeight, H = document.documentElement.scrollHeight;
    for (let y = 0; y <= H; y += Math.round(vh * .6)) { scrollTo(0, y); await new Promise(r => setTimeout(r, 70)); }
    document.querySelectorAll('img').forEach(i => { try { i.loading = 'eager' } catch (e) {} });
    await Promise.all([...document.images].map(i => i.complete ? 1 : new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 4000) })));
    document.querySelectorAll('.rv,.arc').forEach(e => e.classList.add('in')); scrollTo(0, 0); });
  await p.waitForTimeout(300);
}

/* ── static: links, html-validate, flat and square, production placeholder gate ── */
async function partStatic() {
  const files = PAGES.map(u => path.join(DIST, u.endsWith('.html') ? u : u + 'index.html'));
  const ids = {}; const html = {};
  for (const f of files) { html[f] = fs.readFileSync(f, 'utf8'); ids[f] = new Set([...html[f].matchAll(/\sid="([^"]+)"/g)].map(m => m[1])); }
  const broken = []; let n = 0;
  for (const f of files) {
    const urlDir = '/' + path.relative(DIST, path.dirname(f)).replace(/\\/g, '/') + '/';
    const refs = [...html[f].matchAll(/\s(?:href|src)="([^"]+)"/g)].map(m => m[1])
      .concat([...html[f].matchAll(/\ssrcset="([^"]+)"/g)].flatMap(m => m[1].split(/,\s+/).map(s => s.trim().split(/\s+/)[0]))); // candidates split on comma + space: a data: URL keeps its own comma
    for (const r of refs) {
      if (/^(https?:|mailto:|tel:|data:|javascript:)/.test(r)) continue; n++;
      const [p0, frag] = r.split('#'); const abs = p0 === '' ? urlDir : (p0.startsWith('/') ? p0 : path.posix.normalize(urlDir + p0));
      let t = path.join(DIST, decodeURI(abs)); if (abs.endsWith('/')) t = path.join(t, 'index.html');
      if (!fs.existsSync(t)) { broken.push(`${path.relative(DIST, f)} → ${r}`); continue; }
      if (frag && t.endsWith('.html')) { const set = ids[t] || new Set([...fs.readFileSync(t, 'utf8').matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
        /* on the brief page the hash names the chosen format (data-names on #fmt), read by base.js, not an element */
        const fmt = (fs.readFileSync(t, 'utf8').match(/data-names="([^"]+)"/) || [])[1] || '';
        if (!set.has(frag) && !fmt.replace(/&quot;/g, '"').includes('"' + frag + '"')) broken.push(`${path.relative(DIST, f)} → ${r} (no #${frag})`); }
    }
  }
  R.links = { checked: n, broken }; log('links', n, 'broken', broken.length, broken.slice(0, 5));
  // html-validate, standard preset
  const { HtmlValidate } = require('html-validate');
  const hv = new HtmlValidate({ extends: ['html-validate:standard'] }); const hvErr = [];
  for (const f of files) { const rep = await hv.validateString(html[f], f); for (const r of rep.results) for (const m of r.messages) if (m.severity === 2) hvErr.push(`${path.relative(DIST, f)}:${m.line} ${m.ruleId} ${m.message}`); }
  R.htmlValidate = { files: files.length, errors: hvErr }; log('html-validate errors', hvErr.length, hvErr.slice(0, 8));
  // flat and square (T3-VD-022)
  const src = ['src/css/site.css', 'src/js/site.js', 'src/js/base.js'].map(f => [f, fs.readFileSync(path.join(ROOT, f), 'utf8')]);
  const flat = [];
  for (const [f, s] of src) for (const m of s.matchAll(/border-radius\s*:\s*([^;}]+)|box-shadow|text-shadow|gradient\(|blur\(|backdrop-filter|(?<![-\w])filter\s*:/g)) {
    if (m[1] !== undefined && /^0(px)?\s*$/.test(m[1].trim())) continue; flat.push(`${f}: ${m[0]}`); }
  R.flat = flat; log('flat/square hits', flat.length, flat.slice(0, 5));
  // production gate: must fail while placeholders remain (C-001, C-075)
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'ag-prod-'));
  const res = cp.spawnSync('node', [path.join(ROOT, 'tools/build.mjs'), '--mode=prod', '--out=' + tmp], { encoding: 'utf8' });
  R.prodGate = { exit: res.status, firstLines: (res.stderr || '').split('\n').slice(0, 3) }; fs.rmSync(tmp, { recursive: true, force: true });
  log('prod build exit', res.status, R.prodGate.firstLines[0]);
}

/* ── sweep: overflow, console, failed requests, Arabic tracking, header collisions, h1 count ── */
const SWEEP = ['320x568', '360x800', '390x844', '430x932', '844x390', '768x1024', '820x1180', '1024x768', '1180x820', '1366x768', '1440x900', '1920x1080', '2560x1440'];
async function partSweep(b) {
  const rows = [];
  for (const vp of SWEEP) { const [w, h] = vp.split('x').map(Number);
    for (const u of PAGES) { const { ctx, p } = await open(b, u, w, h);
      const m = await p.evaluate(() => {
        const AR = /[؀-ۿ]/, track = [];
        for (const el of document.querySelectorAll('body *')) { const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
          if (!own || !AR.test(own)) continue; const cs = getComputedStyle(el); if (cs.display === 'none') continue;
          if (cs.letterSpacing !== 'normal' && parseFloat(cs.letterSpacing) !== 0) track.push(el.tagName + '.' + el.className + ' ' + cs.letterSpacing); }
        const hd = document.querySelector('.hd'), kids = hd ? [...hd.children].filter(e => getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0) : [];
        const hit = []; for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) { const a = kids[i].getBoundingClientRect(), c = kids[j].getBoundingClientRect();
          if (a.left < c.right - 1 && c.left < a.right - 1) hit.push(kids[i].className + '×' + kids[j].className); }
        const cut = kids.filter(e => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > innerWidth + 1 || e.getBoundingClientRect().left < -1).map(e => e.className);
        /* the wordmark: its text against its box, in fractions of a pixel. scrollWidth and clientWidth are whole pixels (109 = 109), yet a
           0.2 px shortfall already draws the ellipsis («...MED GAMAL» at 360, HD-NM1); 1/64 px is one layout unit */
        const nm = document.querySelector('.hd .nm b'); if (nm) { const nr = document.createRange(); nr.selectNodeContents(nm);
          const over = nr.getBoundingClientRect().width - nm.getBoundingClientRect().width; if (over > 1 / 64) cut.push('name truncated by ' + over.toFixed(2) + 'px'); }
        const small = kids.flatMap(e => e.matches('a,button') ? [e] : [...e.querySelectorAll('a,button')]).filter(e => { const r = e.getBoundingClientRect(); const min = innerWidth <= 900 ? 44 : 24; /* phone header controls 44 (T2-MB-015); desktop links 2.5.8 */ return r.width > 0 && (r.width < min || r.height < min) }).map(e => (e.className || e.textContent.trim().slice(0, 12)) + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height));
        const h1 = [...document.querySelectorAll('h1')].filter(e => getComputedStyle(e).display !== 'none').length;
        /* S1-T2: the term never breaks across lines (from 360 up; below that a display-size lock lets go by design) */
        const split = [], TERM = /(?:ال|لل)رياضات\s+الإلكترونية/g, rg = document.createRange();
        if (innerWidth >= 360) { const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let t;
          while ((t = tw.nextNode())) { const el = t.parentElement; if (!el || !el.getClientRects().length || el.closest('[aria-hidden="true"]')) continue;
            for (const mm of t.textContent.matchAll(TERM)) { rg.setStart(t, mm.index); rg.setEnd(t, mm.index + mm[0].length);
              const tops = [...rg.getClientRects()].map(r => r.top); if (tops.length && Math.max(...tops) - Math.min(...tops) > 4) split.push(el.tagName + '.' + el.className + ' ' + t.textContent.trim().slice(0, 40)); } } }
        return { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, track, hit, cut, small, h1, split };
      });
      rows.push({ vp, u, overflow: m.sw > m.cw, track: m.track, hit: m.hit, cut: m.cut, small: m.small, h1: m.h1, split: m.split, errs: p.errs, bad: p.bad });
      await ctx.close(); }
    log('sweep', vp, 'done'); }
  const f = k => rows.filter(r => Array.isArray(r[k]) ? r[k].length : r[k]);
  R.sweep = { loads: rows.length, overflow: f('overflow').map(r => r.vp + ' ' + r.u), consoleErrors: f('errs').map(r => r.vp + ' ' + r.u + ' ' + r.errs[0]),
    failedRequests: f('bad').map(r => r.vp + ' ' + r.u + ' ' + r.bad[0]), arTracking: f('track').map(r => r.vp + ' ' + r.u + ' ' + r.track[0]),
    headerCollisions: f('hit').map(r => r.vp + ' ' + r.u + ' ' + r.hit[0]), headerCut: f('cut').map(r => r.vp + ' ' + r.u + ' ' + r.cut[0]),
    headerSmallTargets: f('small').map(r => r.vp + ' ' + r.u + ' ' + r.small[0]), h1NotOne: rows.filter(r => r.h1 !== 1).map(r => r.vp + ' ' + r.u + ' h1=' + r.h1),
    termSplit: f('split').map(r => r.vp + ' ' + r.u + ' ' + r.split[0]) };
  for (const [k, v] of Object.entries(R.sweep)) if (Array.isArray(v)) log('sweep', k, v.length, v.slice(0, 4));
}

/* ── axe: wcag2a/aa + 2.1/2.2 aa on every page at 390 and 1366 ── */
async function partAxe(b) {
  const axe = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'); const out = [];
  for (const [w, h] of [[390, 844], [1366, 768]]) for (const u of PAGES) { const { ctx, p } = await open(b, u, w, h); await prime(p);
    await p.addScriptTag({ content: axe });
    const r = await p.evaluate(async () => { const res = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
      return res.violations.map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length, t: v.nodes[0].target.join(' '), s: (v.nodes[0].failureSummary || '').slice(0, 160) })); });
    r.forEach(v => out.push({ vp: w + 'x' + h, u, ...v })); await ctx.close(); }
  R.axe = out; log('axe violations', out.length, out.slice(0, 6).map(v => `${v.vp} ${v.u} ${v.id} ${v.t}`));
}

/* ── brass: ≤ 1 brass moment per screen; no Brass/Paper text pairs; Ink on Brass (T3-VD-020, -021, T4-AX-028) ── */
async function partBrass(b) {
  const screens = [], pairs = [];
  for (const [w, h] of [[1440, 900], [390, 844]]) for (const u of PAGES) { const { ctx, p } = await open(b, u, w, h); await prime(p);
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0, k = 1; y < H; y += h, k++) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(260);
      const r = await p.evaluate(() => {
        const B = [186, 152, 76], P = [237, 231, 216], I = [11, 10, 9];
        const rgb = s => { const m = s && s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const q = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: q[0], g: q[1], b: q[2], a: q.length > 3 ? q[3] : 1 } };
        const near = (s, t, d = 40) => { const c = rgb(s); return !!c && c.a > .05 && Math.hypot(c.r - t[0], c.g - t[1], c.b - t[2]) <= d };
        const vis = el => { for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const c = getComputedStyle(e); if (c.display === 'none' || c.visibility === 'hidden' || parseFloat(c.opacity) < .05) return false } return true };
        const bgOf = el => { for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c && c.a > .5) return getComputedStyle(e).backgroundColor } return getComputedStyle(document.body).backgroundColor };
        const inView = r => r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && r.width > 0 && r.height > 0;
        const hits = [];
        for (const el of document.querySelectorAll('body *')) { if (el.closest('dialog:not([open]),[hidden]')) continue;
          const cs = getComputedStyle(el), r = el.getBoundingClientRect(); if (!inView(r) || !vis(el)) continue;
          const own = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
          const why = [];
          if (near(cs.backgroundColor, B)) why.push('bg');
          if (own && near(cs.color, B)) why.push('text');
          for (const s of ['Top', 'Bottom', 'Left', 'Right']) if (parseFloat(cs['border' + s + 'Width']) > 0 && cs['border' + s + 'Style'] !== 'none' && near(cs['border' + s + 'Color'], B)) { why.push('border'); break }
          if (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0 && near(cs.outlineColor, B)) why.push('outline');
          for (const ps of ['::before', '::after']) { const c = getComputedStyle(el, ps); if (c.content !== 'none' && c.display !== 'none' && (near(c.backgroundColor, B) || near(c.borderTopColor, B) && parseFloat(c.borderTopWidth) > 0)) why.push(ps) }
          if (why.length) hits.push({ el, why, sel: el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '') });
          if (own) { const fg = cs.color, bg = bgOf(el);
            if (near(fg, B) && near(bg, P, 30)) hits.bad = (hits.bad || []).concat('Brass text on Paper: ' + el.tagName + '.' + el.className);
            if (near(bg, B) && !near(fg, I, 30)) hits.bad = (hits.bad || []).concat('non-Ink text on Brass: ' + el.tagName + '.' + el.className + ' ' + fg); }
        }
        // a moment = a brass element not inside another brass element on this screen
        let tops = hits.filter(h => !hits.some(o => o !== h && o.el.contains(h.el)));
        /* the fixed header takes the ground of the section under it, so over the closing it is the same Brass ground, not a second moment */
        /* G-CZ1: the header's scroll rule (::after) is the brass thread and is frame, never a moment */
        tops.forEach(h => { if (h.el.matches('header.hd')) h.why = h.why.filter(x => x !== '::after') }); tops = tops.filter(h => h.why.length);
        if (tops.some(h => h.el.matches('section') && h.why.includes('bg'))) tops = tops.filter(h => !(h.el.matches('header.hd') && h.why.join() === 'bg'));
        return { moments: tops.map(h => h.sel + '[' + h.why.join('+') + ']'), bad: hits.bad || [] };
      });
      screens.push({ vp: w + 'x' + h, u, screen: k, n: r.moments.length, moments: r.moments }); r.bad.forEach(x => pairs.push(`${w}x${h} ${u} s${k} ${x}`)); }
    await ctx.close(); }
  const over = screens.filter(s => s.n > 1);
  R.brass = { screens: screens.length, overOne: over, forbiddenPairs: [...new Set(pairs)] };
  log('brass screens', screens.length, 'with >1 moment', over.length, over.slice(0, 6).map(s => `${s.vp} ${s.u} s${s.screen}: ${s.moments.join(', ')}`));
  log('forbidden pairs', R.brass.forbiddenPairs.length, R.brass.forbiddenPairs.slice(0, 5));
}

/* ── media: no crop or stretch of client work (T3-VD-023); srcset picks enough pixels without waste (C-108) ── */
async function partMedia(b) {
  const crop = [], res = [];
  for (const [w, h, dpr] of [[390, 844, 3], [820, 1180, 2], [1366, 768, 1], [1920, 1080, 1]]) for (const u of PAGES) {
    const { ctx, p } = await open(b, u, w, h, { dpr }); await prime(p);
    const r = await p.evaluate(dpr => { const out = [];
      for (const i of document.querySelectorAll('img')) { const rc = i.getBoundingClientRect(); if (rc.width < 20 || !i.naturalWidth) continue; const cs = getComputedStyle(i);
        if (cs.display === 'none' || i.closest('[hidden],dialog:not([open])')) continue;
        const ar = rc.width / rc.height, nr = i.naturalWidth / i.naturalHeight, d = Math.abs(ar / nr - 1);
        const fit = cs.objectFit; let issue = null;
        if (d > .02 && fit === 'cover') issue = 'crop ' + (d * 100).toFixed(1) + '%'; if (d > .02 && fit === 'fill') issue = 'stretch ' + (d * 100).toFixed(1) + '%';
        const set = (i.getAttribute('srcset') || '').split(',').map(s => parseInt(s.trim().split(/\s+/)[1])).filter(Boolean), max = Math.max(0, ...set);
        const need = rc.width * dpr, m = (i.currentSrc || '').match(/-(\d+)\.[0-9a-f]{8}\.\w+$/), got = m ? +m[1] : i.naturalWidth; // the chosen candidate's width (naturalWidth is density-corrected)
        out.push({ src: (i.currentSrc || i.src).split('/').pop(), w: Math.round(rc.width), need: Math.round(need), got, max, issue }); }
      return out; }, dpr);
    for (const x of r) { if (x.issue) crop.push(`${w}x${h} ${u} ${x.src} ${x.issue}`);
      if (x.got < x.need * .8 && x.got < x.max) res.push(`${w}x${h}@${dpr} ${u} ${x.src} shown ${x.w}px needs ${x.need} got ${x.got} (largest ${x.max})`);
      if (x.got > x.need * 2.2 && x.got > 400) res.push(`${w}x${h}@${dpr} ${u} ${x.src} oversized: needs ${x.need} got ${x.got}`); }
    await ctx.close(); }
  R.media = { cropOrStretch: [...new Set(crop)], srcset: [...new Set(res)] };
  log('crop/stretch', R.media.cropOrStretch.length, R.media.cropOrStretch.slice(0, 4)); log('srcset issues', R.media.srcset.length, R.media.srcset.slice(0, 6));
}

/* ── cta: one route, one ink brief button at a time (PRODUCT "طريق التحويل الواحد", S1-F2, S4-F1, S9-F1, S10-PL2, §M) ──
   On every screen, count the solid brief buttons the visitor can actually see: the header's (.hd .cta) and the page's (a.btn to the brief).
   A page button tucked under the fixed header is not seen. overOne: more than one in sight. none: none in sight, off the brief page
   (below 320 the header button leaves by design, HD-NR1, was below 360 by C-070; a short window sends the header away on the way down, C-100: both are labelled).
   tucked: a page button scrolled just under the header, where the page still counts it "on screen". menu: with the menu open, its button
   alone. noHas: the same scan with :has() unknown to the browser (Safari < 15.4, Firefox < 121), by renaming it in the built CSS. */
const BRIEF_PROBE = () => {
  const vis = el => { if (el.closest('[hidden]')) return false;
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const c = getComputedStyle(e); if (c.display === 'none' || c.visibility === 'hidden' || parseFloat(c.opacity) < .05) return false } return true };
  window.__briefSeen = (sel = 'a.btn[href*="brief"],.hd .cta') => {
    const hd = document.querySelector('.hd'), hb = hd ? Math.max(0, hd.getBoundingClientRect().bottom) : 0;
    const seen = [...document.querySelectorAll(sel)].filter(el => { const r = el.getBoundingClientRect(), top = el.closest('.hd,.menu') ? 0 : hb;
      return vis(el) && r.width > 0 && r.bottom > top + 1 && r.top < innerHeight - 1 && r.right > 0 && r.left < innerWidth });
    return { n: seen.length, which: seen.map(e => e.closest('.hd') ? 'header' : e.closest('.menu') ? 'menu' : ((e.closest('section') || {}).className || 'main').split(' ')[0]),
      away: !!(hd && hd.classList.contains('away')), headerCta: !!(hd && hd.querySelector('.cta') && vis(hd.querySelector('.cta'))) };
  };
};
async function briefScan(p, vp, u, out) {
  const [w, h] = vp.split('x').map(Number), own = /\/brief\/$/.test(u); /* the brief page is the route itself: nothing to point at */
  await p.evaluate(BRIEF_PROBE); await p.waitForTimeout(150);
  const H = await p.evaluate(() => document.documentElement.scrollHeight); let screens = 0;
  for (let y = 0; y < H; y += Math.round(h / 2)) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(160);
    const c = await p.evaluate(() => __briefSeen()); screens++; const at = `${vp} ${u} y${y}`;
    if (c.n > 1) out.overOne.push(at + ' ' + c.which.join('+'));
    if (c.n === 0 && !own) out.none.push(at + (w < 320 ? ' [narrow <320, HD-NR1]' : c.away ? ' [header away, C-100]' : ''));
    if (own && c.headerCta) out.ownHeader.push(at); }
  return screens;
}
async function partCta(b) {
  const out = { overOne: [], none: [], ownHeader: [], tucked: [], menu: [] }; let screens = 0;
  for (const vp of ['320x568', '360x800', '390x844', '844x390', '1024x768', '1440x900']) { const [w, h] = vp.split('x').map(Number);
    for (const u of PAGES) { const { ctx, p } = await open(b, u, w, h);
      screens += await briefScan(p, vp, u, out);
      /* tucked: each page button scrolled down to sit 8 px inside the header's bottom edge, coming from above */
      const n = await p.evaluate(() => document.querySelectorAll('main a.btn[href*="brief"]').length);
      for (let i = 0; i < n; i++) {
        await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(120);
        await p.evaluate(i => { const el = document.querySelectorAll('main a.btn[href*="brief"]')[i], hd = document.querySelector('.hd');
          scrollTo(0, el.getBoundingClientRect().bottom - hd.offsetHeight + 8) }, i); await p.waitForTimeout(200);
        const c = await p.evaluate(() => __briefSeen());
        if (c.n === 0 && !(w < 320) && !c.away) out.tucked.push(`${vp} ${u} button ${i + 1} under the header at y${await p.evaluate(() => Math.round(scrollY))}: none in sight`); }
      /* the menu (under 901): its foot holds the one brief button, the header's steps aside */
      if (w <= 900) { await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(120); await p.click('#menu-btn'); await p.waitForTimeout(200);
        const m = await p.evaluate(() => __briefSeen('.menu a.btn[href*="brief"],.hd .cta'));
        if (m.n !== 1 || m.which[0] !== 'menu') out.menu.push(`${vp} ${u} menu open: ${m.n} in sight (${m.which.join('+') || 'none'})`); }
      await ctx.close(); }
    log('cta', vp, 'done'); }
  /* noHas: the built CSS with :has() renamed, as an older browser that drops any rule naming it would read it */
  const noHas = { overOne: [], none: [], ownHeader: [], tucked: [], menu: [] };
  for (const vp of ['390x844', '1366x768']) { const [w, h] = vp.split('x').map(Number);
    for (const u of PAGES.filter(u => /^\/(en\/)?(brief\/|about\/|services\/)?$/.test(u))) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 900, reducedMotion: 'reduce' });
      await ctx.route(/typekit\.net/, r => r.abort());
      await ctx.route(/\/assets\/site\.[0-9a-f]{8}\.css$/, async r => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()).replace(/:has\(/g, ':x-has(') }) });
      const p = await ctx.newPage(); await p.goto(BASE + u, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
      await briefScan(p, vp, u, noHas); await ctx.close(); } }
  R.cta = { screens, ...out, noHas: { overOne: noHas.overOne, ownHeader: noHas.ownHeader } };
  const known = out.none.filter(s => /\[/.test(s)), open_ = out.none.filter(s => !/\[/.test(s));
  log('cta screens', screens, 'over one', out.overOne.length, out.overOne.slice(0, 4));
  log('cta none in sight', open_.length, open_.slice(0, 4), '· by design', known.length, known.slice(0, 2));
  log('cta brief page shows header button', out.ownHeader.length, out.ownHeader.slice(0, 2));
  log('cta tucked under the header', out.tucked.length, out.tucked.slice(0, 4)); log('cta menu', out.menu.length, out.menu.slice(0, 4));
  log('cta without :has(): over one', noHas.overOne.length, noHas.overOne.slice(0, 4), '· brief page shows header button', noHas.ownHeader.length, noHas.ownHeader.slice(0, 2));
}

/* ── keyboard: skip link, focus under the header, ticker stop, strip arrows, wheel routing (T4-AX-023/024/026/033, C-023) ── */
async function partKbd(b) {
  const out = { skip: [], hidden: [], noRing: [], strip: [], ticker: [], wheel: [] };
  for (const [w, h] of [[1366, 768], [390, 844]]) for (const u of PAGES) { const { ctx, p } = await open(b, u, w, h);
    await p.keyboard.press('Tab');
    const s = await p.evaluate(() => { const a = document.activeElement, r = a.getBoundingClientRect(); return { cls: a.className, inView: r.top >= 0 && r.bottom <= innerHeight && r.width > 0 } });
    if (!/skip/.test(s.cls) || !s.inView) out.skip.push(`${w} ${u} ${s.cls}`);
    let prev = null;
    for (let i = 0; i < 70; i++) { await p.keyboard.press('Tab');
      const f = await p.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return null; const r = a.getBoundingClientRect(), hd = document.querySelector('.hd'), hr = hd ? hd.getBoundingClientRect() : { bottom: 0 };
        const cs = getComputedStyle(a); const ring = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none' || !!a.closest('.hd');
        const inHd = !!a.closest('.hd'), under = !inHd && hd && getComputedStyle(hd).transform === 'none' && r.top < hr.bottom - 1 && r.bottom > 0;
        return { k: a.tagName + '.' + a.className + ':' + (a.textContent || '').trim().slice(0, 16), under, ring, vis: r.width > 0 && r.height > 0 } });
      if (!f || f.k === prev) break; prev = f.k;
      if (f.under) out.hidden.push(`${w} ${u} ${f.k}`); if (!f.ring && f.vis) out.noRing.push(`${w} ${u} ${f.k}`); }
    await ctx.close(); }
  // home strip: Next ×5 reaches the last card, then Next is disabled; ticker stop with motion on; wheel over the strip moves the page
  for (const [u, w, h] of [['/', 1366, 768], ['/en/', 1366, 768], ['/', 390, 844]]) {
    const { ctx, p } = await open(b, u, w, h, { motion: 'no-preference' }); await p.waitForTimeout(600);
    /* [S2-DS1] (v0.19.0) phones: no strip to step through; the six projects stand one under the other at one width, with no arrows, counter or «All work» card */
    if (w < 600) { out.strip.push(`${w} ${u} stacked: ` + await p.evaluate(() => { const vis = e => !!e && e.getClientRects().length > 0, s = document.querySelector('#work .strip');
        const c = [...s.querySelectorAll('.pc')].filter(vis).map(e => e.getBoundingClientRect());
        const ok = c.every((r, i) => Math.abs(r.width - c[0].width) < 1 && (!i || r.top >= c[i - 1].bottom)) && s.scrollWidth <= s.clientWidth + 1;
        return `${c.length} projects, one column=${ok}, leftovers=${[...document.querySelectorAll('#work .strip-c,#work .pc-all')].filter(vis).length}`; })); await ctx.close(); continue; }
    const nx = p.locator('#work .arw-n'); await nx.scrollIntoViewIfNeeded();
    for (let i = 0; i < 5; i++) { await nx.click(); await p.waitForTimeout(450); }
    await p.waitForTimeout(400); const st = await p.evaluate(() => ({ cnt: (document.querySelector('#work .cnt-n') || {}).textContent, dis: document.querySelector('#work .arw-n').getAttribute('aria-disabled') }));
    out.strip.push(`${w} ${u} after Next×5: ${st.cnt} nextDisabled=${st.dis}`);
    const T = () => p.evaluate(() => document.querySelector('.tick-r').style.transform);
    await p.locator('.tick-stop').focus(); await p.keyboard.press('Enter'); await p.locator('#work .arw-n').focus(); await p.waitForTimeout(300); const t1 = await T(); await p.waitForTimeout(600);
    out.ticker.push(`${w} ${u} pressed=${await p.evaluate(() => document.querySelector('.tick-stop').getAttribute('aria-pressed'))} movingAfterStopAndBlur=${t1 !== await T()}`);
    if (w > 900) { await p.evaluate(() => scrollTo(0, 0)); const box = await p.locator('#work .strip').boundingBox(); await p.evaluate(y => scrollTo(0, y - 100), box.y + await p.evaluate(() => scrollY));
      const y0 = await p.evaluate(() => scrollY); const bx = await p.locator('#work .strip').boundingBox();
      await p.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); for (let i = 0; i < 6; i++) { await p.mouse.wheel(0, 120); await p.waitForTimeout(60); } await p.waitForTimeout(500);
      out.wheel.push(`${w} ${u} vertical wheel over the strip moved the page by ${Math.round(await p.evaluate(() => scrollY) - y0)} px`); }
    await ctx.close(); }
  R.kbd = out; for (const [k, v] of Object.entries(out)) log('kbd', k, v.length, v.slice(0, 4));
}

(async () => {
  const b = await chromium.launch(); const t0 = Date.now();
  if (PARTS.includes('static')) await partStatic();
  if (PARTS.includes('sweep')) await partSweep(b);
  if (PARTS.includes('axe')) await partAxe(b);
  if (PARTS.includes('brass')) await partBrass(b);
  if (PARTS.includes('media')) await partMedia(b);
  if (PARTS.includes('kbd')) await partKbd(b);
  if (PARTS.includes('cta')) await partCta(b);
  await b.close();
  const f = path.join(OUT, 'test-' + PARTS.join('-') + '.json'); fs.writeFileSync(f, JSON.stringify({ pages: PAGES, ran: new Date().toISOString(), secs: Math.round((Date.now() - t0) / 1000), ...R }, null, 1));
  log('wrote', f, Math.round((Date.now() - t0) / 1000) + 's');
})();
