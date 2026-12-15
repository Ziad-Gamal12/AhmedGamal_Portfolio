"""Shots + type roles + line breaks for one screen (a section of a page), Arabic and English.
Usage: python3 -I screen.py <base_url> <out_dir> <name> <path> <section_selector> [sizes]
sizes default: 1440x900,390x844. Writes <out>/<name>_<lang>_<WxH>.png and prints a role/line report."""
import json, sys, os
from playwright.sync_api import sync_playwright

BASE, OUT, NAME, PATH, SEL = sys.argv[1].rstrip('/'), sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5]
SIZES = [tuple(map(int, s.split('x'))) for s in (sys.argv[6] if len(sys.argv) > 6 else '1440x900,390x844').split(',')]
os.makedirs(OUT, exist_ok=True)

REPORT = r"""
(sel) => {
  const root = [...document.querySelectorAll(sel)].find(e => e.getClientRects().length);
  if (!root) return {err: 'no section'};
  const lines = (el) => { const r = document.createRange(), words = [];
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { if (!n.parentElement.getClientRects().length || n.parentElement.closest('[aria-hidden="true"]')) continue;
      for (const m of n.textContent.matchAll(/\S+/g)) { r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
        const rc = r.getClientRects(); if (rc.length) words.push({w: m[0], y: Math.round(rc[0].top + rc[0].height / 2)}); } }
    const ls = []; let cur = null;
    for (const x of words) { if (!cur || Math.abs(x.y - cur.y) > 6) { cur = {y: x.y, t: []}; ls.push(cur); } cur.t.push(x.w); }
    return ls.map(l => l.t.join(' ')); };
  const roles = {}, multi = [], latinSplit = [];
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let tn; const seenBlock = new Set();
  while ((tn = tw.nextNode())) {
    const el = tn.parentElement; if (!tn.textContent.trim() || !el.getClientRects().length || el.closest('[aria-hidden="true"]')) continue;
    const blk = el.closest('h1,h2,h3,h4,p,dt,dd,li,figcaption,blockquote,a,button,label,legend,b,i') || el;
    const cls = e => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).join('.') : '');
    const key = cls(blk) + (blk !== el ? ' > ' + cls(el) : '');
    const cs = getComputedStyle(el);
    if (!roles[key]) roles[key] = {size: +parseFloat(cs.fontSize).toFixed(1), w: cs.fontWeight, lh: (parseFloat(cs.lineHeight) / parseFloat(cs.fontSize)).toFixed(2),
      ls: cs.letterSpacing, ff: cs.fontFamily.split(',')[0].replace(/"/g, ''), vs: cs.fontVariationSettings, color: cs.color, tt: cs.textTransform,
      sample: tn.textContent.trim().slice(0, 40), width: Math.round(el.getBoundingClientRect().width)};
    if (!seenBlock.has(blk) && /^(H1|H2|H3|H4|P|DD|LI|FIGCAPTION|DT|LEGEND|LABEL|BLOCKQUOTE)$/.test(blk.tagName)) { seenBlock.add(blk); const L = lines(blk);
      if (L.length > 1) multi.push({key: cls(blk), size: +parseFloat(getComputedStyle(blk).fontSize).toFixed(1), lines: L, chars: Math.max(...L.map(s => s.length))}); }
  }
  // Latin runs (bdi / lang=en) split across lines inside an Arabic page, and names on English pages
  const r = document.createRange();
  for (const el of root.querySelectorAll('bdi, [lang=en], h3, .nm')) { if (!el.getClientRects().length || el.closest('[aria-hidden="true"]')) continue;
    r.selectNodeContents(el); const tops = [...new Set([...r.getClientRects()].map(x => Math.round(x.top + x.height / 2)))];
    const spread = tops.length ? Math.max(...tops) - Math.min(...tops) : 0;
    if (spread > parseFloat(getComputedStyle(el).fontSize) * .6 && el.textContent.trim().split(/\s+/).length > 1 && el.textContent.length < 60) latinSplit.push(el.tagName + ' ' + el.textContent.trim()); }
  return {roles, multi, latinSplit: [...new Set(latinSplit)]};
}
"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    out = {}
    for lang, pre in (('ar', ''), ('en', '/en')):
        for w, h in SIZES:
            pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1)
            pg.route('**/*typekit*', lambda r: r.abort())
            pg.goto(BASE + pre + PATH, wait_until='load'); pg.evaluate('document.fonts.ready')
            pg.add_style_tag(content='.tick-r{animation:none!important} *{scroll-behavior:auto!important}')
            pg.evaluate("""(sel) => { const e = [...document.querySelectorAll(sel)].find(e => e.getClientRects().length); if (e) { const y = e.getBoundingClientRect().top + scrollY; scrollTo(0, Math.max(0, y)); } }""", SEL)
            pg.wait_for_timeout(700)
            pg.screenshot(path=f'{OUT}/{NAME}_{lang}_{w}x{h}.png')
            if h < 1000 and w < 600:  # phone: also the whole section
                hh = pg.evaluate("(sel) => Math.ceil([...document.querySelectorAll(sel)].find(e => e.getClientRects().length).getBoundingClientRect().height)", SEL)
                if hh > h: pg.set_viewport_size({'width': w, 'height': min(hh + 60, 3000)}); pg.wait_for_timeout(300); pg.screenshot(path=f'{OUT}/{NAME}_{lang}_{w}xfull.png')
            out[f'{lang}@{w}x{h}'] = pg.evaluate(REPORT, SEL)
            pg.close()
    b.close()
for k, v in out.items():
    print('=====', k)
    if 'err' in v: print(v); continue
    for rk, rv in v['roles'].items(): print(f"  {rk[:48]:48} {rv['size']:>6} w{rv['w']} lh{rv['lh']} ls{rv['ls']} {rv['ff'][:10]} {rv['color']} {rv['tt'] if rv['tt']!='none' else ''} | {rv['sample']}")
    for m in v['multi']: print(f"  ¶ {m['key'][:30]} {m['size']} max{m['chars']}ch :: " + ' / '.join(m['lines']))
    if v['latinSplit']: print('  !! split names:', v['latinSplit'])
