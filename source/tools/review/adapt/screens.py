"""Per-screen capture across the adapt contexts, then one contact sheet per screen.
Usage: python3 -I screens.py <base_url> <out_dir> <lang ar|en> [ctx_csv|all] [screen_csv|all]"""
import sys, os
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFont

BASE, OUT, LANG = sys.argv[1].rstrip('/'), sys.argv[2], sys.argv[3]
PRE = '' if LANG == 'ar' else '/en'
CTX = {
    'P320 320x568':   dict(w=320,  h=568,  t=1),
    'ML844 844x390':  dict(w=844,  h=390,  t=1),
    'ML932 932x430':  dict(w=932,  h=430,  t=1),
    'TP768 768x1024': dict(w=768,  h=1024, t=1),
    'TP834 834x1194': dict(w=834,  h=1194, t=1),
    'TP1024 1024x1366': dict(w=1024, h=1366, t=1),
    'TL1180 1180x820': dict(w=1180, h=820, t=1),
    'TL1366 1366x1024': dict(w=1366, h=1024, t=1),
    'Z150 1280x600':  dict(w=1280, h=600,  t=0),
    'Z125 1536x730':  dict(w=1536, h=730,  t=0),
    'XL2560 2560x1440': dict(w=2560, h=1440, t=0),
    'XL3440 3440x1440': dict(w=3440, h=1440, t=0),
    'Z400 320x256':   dict(w=320,  h=256,  t=0),
}
SCREENS = {
    'S1': [('/', '.hero')],
    'S2': [('/', '#work')],
    'S3': [('/', '#arc')],
    'S4': [('/', '.res'), ('/', 'main > section.md.fs:not(#arc)'), ('/', 'main > section.ed.fs:not(#work)'), ('/', '.close'), ('/', 'footer.foot')],
    'S5': [('/', 'MENU')],
    'S6': [('/work/', 'TOP')],
    'S7': [('/work/prime-eleague-2026/', 'TOP'), ('/work/prime-eleague-2026/', 'main > section:nth-of-type(2)')],
    'S8': [('/services/', 'TOP'), ('/services/', 'main > section:nth-of-type(2)'), ('/services/', 'main > section:nth-of-type(3)')],
    'S9': [('/about/', 'TOP'), ('/about/', 'main > section:nth-of-type(2)')],
    'S10': [('/brief/', 'TOP'), ('/404.html', 'TOP')],
}
cnames = list(CTX) if len(sys.argv) < 5 or sys.argv[4] == 'all' else [k for k in CTX if k.split()[0] in sys.argv[4].split(',')]
snames = list(SCREENS) if len(sys.argv) < 6 or sys.argv[5] == 'all' else sys.argv[5].split(',')
os.makedirs(OUT, exist_ok=True)
SCROLL = """(sel) => { const e = [...document.querySelectorAll(sel)].find(e => e.getClientRects().length); if (!e) return -1;
  const y = e.getBoundingClientRect().top + scrollY; scrollTo(0, Math.max(0, y)); return Math.round(e.getBoundingClientRect().height); }"""

shots = {}  # screen -> list of (ctxname, idx, path, h)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for cn in cnames:
        c = CTX[cn]
        ctx = b.new_context(viewport={'width': c['w'], 'height': c['h']}, has_touch=bool(c['t']), is_mobile=bool(c['t']), reduced_motion='reduce')
        ctx.route('**/*typekit*', lambda r: r.abort())
        pages = {}
        for sn in snames:
            for i, (path, sel) in enumerate(SCREENS[sn]):
                if path not in pages:
                    pg = ctx.new_page(); pg.goto(BASE + PRE + path, wait_until='load'); pg.evaluate('document.fonts.ready')
                    pg.add_style_tag(content='.tick-r{animation:none!important}*{scroll-behavior:auto!important}')
                    pg.wait_for_timeout(400); pages[path] = pg
                pg = pages[path]
                hh = 0
                if sel == 'TOP': pg.evaluate('scrollTo(0,0)')
                elif sel == 'MENU':
                    pg.evaluate('scrollTo(0,0)')
                    if pg.is_visible('#menu-btn'): pg.click('#menu-btn'); pg.wait_for_timeout(500)
                else: hh = pg.evaluate(SCROLL, sel)
                pg.wait_for_timeout(350)
                f = f'{OUT}/{sn}_{i}_{cn.split()[0]}_{LANG}.png'
                pg.screenshot(path=f)
                if sel == 'MENU' and pg.is_visible('#menu-btn') and pg.get_attribute('#menu-btn', 'aria-expanded') == 'true':
                    pg.click('#menu-btn'); pg.wait_for_timeout(300)
                shots.setdefault(sn, []).append((cn, i, f, hh))
        for pg in pages.values(): pg.close()
        ctx.close()
    b.close()

try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
except Exception: font = ImageFont.load_default()
TH = 300
for sn, lst in shots.items():
    for i in sorted(set(x[1] for x in lst)):
        tiles = []
        for cn, j, f, hh in lst:
            if j != i: continue
            im = Image.open(f).convert('RGB'); s = TH / im.height
            im = im.resize((max(1, int(im.width * s)), TH))
            lab = cn + (f'  sec {hh}px' if hh else '')
            t = Image.new('RGB', (im.width, TH + 24), 'white'); t.paste(im, (0, 24)); d = ImageDraw.Draw(t); d.text((4, 4), lab, fill=(200, 0, 0), font=font)
            tiles.append(t)
        # pack into rows up to 2400 px wide
        rows, row, wsum = [], [], 0
        for t in tiles:
            if row and wsum + t.width > 2400: rows.append(row); row, wsum = [], 0
            row.append(t); wsum += t.width + 12
        if row: rows.append(row)
        W = max(sum(t.width + 12 for t in r) for r in rows); H = len(rows) * (TH + 36)
        sheet = Image.new('RGB', (W, H), (128, 128, 128)); y = 0
        for r in rows:
            x = 0
            for t in r: sheet.paste(t, (x, y)); x += t.width + 12
            y += TH + 36
        sheet.save(f'{OUT}/SHEET_{sn}_{i}_{LANG}.jpg', quality=78)
print('sheets', len(shots))
