"""Scope sweep for adapt (AD): every context in claude/22 step 3 x pages x ar/en.
Usage: python3 -I scope.py <base_url> <out_dir> <ctx_names_csv|all> [pages_csv]
Writes first-viewport PNGs and a JSON of measurements per load."""
import json, sys, os
from playwright.sync_api import sync_playwright

BASE, OUT = sys.argv[1].rstrip('/'), sys.argv[2]
CTX = {
    'TP768':  dict(w=768,  h=1024, touch=True,  mobile=True,  dpr=1),
    'TP834':  dict(w=834,  h=1194, touch=True,  mobile=True,  dpr=1),
    'TP1024': dict(w=1024, h=1366, touch=True,  mobile=True,  dpr=1),
    'TL1180': dict(w=1180, h=820,  touch=True,  mobile=True,  dpr=1),
    'TL1366': dict(w=1366, h=1024, touch=True,  mobile=True,  dpr=1),
    'ML844':  dict(w=844,  h=390,  touch=True,  mobile=True,  dpr=1),
    'ML932':  dict(w=932,  h=430,  touch=True,  mobile=True,  dpr=1),
    'XL2560': dict(w=2560, h=1440, touch=False, mobile=False, dpr=1),
    'XL3440': dict(w=3440, h=1440, touch=False, mobile=False, dpr=1),
    'Z125':   dict(w=1536, h=730,  touch=False, mobile=False, dpr=1),
    'Z150':   dict(w=1280, h=600,  touch=False, mobile=False, dpr=1),
    'P320':   dict(w=320,  h=568,  touch=True,  mobile=True,  dpr=1),
    'Z400':   dict(w=320,  h=256,  touch=False, mobile=False, dpr=1),
}
names = list(CTX) if sys.argv[3] == 'all' else sys.argv[3].split(',')
PAGES = (sys.argv[4].split(',') if len(sys.argv) > 4 else
         ['/', '/work/', '/work/prime-eleague-2026/', '/services/', '/about/', '/brief/', '/404.html'])
os.makedirs(OUT, exist_ok=True)

MEASURE = r"""
() => {
  const vis = e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && !e.closest('[aria-hidden="true"],[hidden],[inert]'); };
  const AR = /[؀-ۿ]/;
  const out = {mq: {hover: matchMedia('(hover:hover)').matches, fine: matchMedia('(pointer:fine)').matches, coarse: matchMedia('(pointer:coarse)').matches},
    sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, ih: innerHeight, docH: document.documentElement.scrollHeight};
  // sections
  out.sections = [...document.querySelectorAll('main > section, main > .tick, body > footer, main > div.tick')].filter(vis).map(s => {
    const r = s.getBoundingClientRect();
    return {cls: s.className.replace(/\s+/g, '.'), h: Math.round(r.height), over: Math.max(0, s.scrollHeight - s.clientHeight), fs: s.classList.contains('fs') || s.classList.contains('hero')}; });
  // small text
  const small = new Set();
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let t;
  while ((t = tw.nextNode())) { const el = t.parentElement; const s = t.textContent.trim(); if (!s || !el || !vis(el)) continue;
    const fs = parseFloat(getComputedStyle(el).fontSize); const ar = AR.test(s);
    if ((ar && fs < 14.5) || (!ar && fs < 13)) small.add(el.tagName + '.' + (el.className || '') + ' ' + fs + ' «' + s.slice(0, 24) + '»'); }
  out.small = [...small].slice(0, 12);
  // targets
  const tg = [];
  for (const e of document.querySelectorAll('a[href],button,input,select,textarea,summary,[role=tab],[tabindex="0"]')) { if (!vis(e)) continue;
    const r = e.getBoundingClientRect(); const inline = getComputedStyle(e).display === 'inline' && e.closest('p,li,dd');
    if ((r.width < 44 || r.height < 44) && !inline) tg.push((e.className || e.tagName) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' «' + (e.textContent || e.value || '').trim().slice(0, 16) + '»'); }
  out.targets = [...new Set(tg)].slice(0, 20); out.targetsN = tg.length;
  // anything poking out sideways
  const cut = [];
  for (const e of document.querySelectorAll('main *, header *, footer *')) { if (!vis(e)) continue; const r = e.getBoundingClientRect();
    if (r.right > innerWidth + 2 || r.left < -2) { if (e.closest('[data-scroller],.tick,.gal,.arc5,.pst,.str,[class*=strip],.tick-v')) continue; cut.push(e.tagName + '.' + e.className + ' ' + Math.round(r.left) + '..' + Math.round(r.right)); } }
  out.cut = cut.slice(0, 8); out.cutN = cut.length;
  const hd = document.querySelector('.hd'); out.header = hd ? Math.round(hd.getBoundingClientRect().height) : 0;
  return out;
}
"""

res = {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for n in names:
        c = CTX[n]
        ctx = b.new_context(viewport={'width': c['w'], 'height': c['h']}, device_scale_factor=c['dpr'], has_touch=c['touch'], is_mobile=c['mobile'], reduced_motion='reduce')
        ctx.route('**/*typekit*', lambda r: r.abort())
        for path in PAGES:
            for lang, pre in (('ar', ''), ('en', '/en')):
                pg = ctx.new_page()
                url = BASE + pre + path
                try:
                    pg.goto(url, wait_until='load', timeout=60000)
                except Exception as e:
                    res[f'{n}|{lang}|{path}'] = {'err': str(e)[:200]}; pg.close(); continue
                pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(500)
                slug = (path.strip('/').replace('/', '_').replace('.html', '') or 'home')
                pg.screenshot(path=f'{OUT}/{n}_{slug}_{lang}.png')
                try: res[f'{n}|{lang}|{path}'] = pg.evaluate(MEASURE)
                except Exception as e: res[f'{n}|{lang}|{path}'] = {'err': str(e)[:200]}
                pg.close()
        ctx.close()
    b.close()
json.dump(res, open(f'{OUT}/m_{"_".join(names) if len(names) < 4 else "batch" + str(abs(hash(tuple(names))) % 1000)}.json', 'w'), ensure_ascii=False, indent=1)
print('done', len(res))
