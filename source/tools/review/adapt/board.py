"""Before/after boards: base build (before) vs work build (after), same size, same scroll.
python3 -I board.py spec.json out_dir
spec item: {"id":"S3-AD2_1","path":"/","w":844,"h":390,"t":1,"lang":"ar","sel":"#arc"|"TOP"|"MENU","full":0,"css":"", "scale":1}"""
import json, sys, os
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFont

SPEC, OUT = json.load(open(sys.argv[1])), sys.argv[2]
B, A = 'http://localhost:8014', 'http://localhost:8013'
os.makedirs(OUT, exist_ok=True)
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
SCROLL = """(sel) => { const e = [...document.querySelectorAll(sel)].find(e => e.getClientRects().length); if (!e) return -1;
  scrollTo(0, Math.max(0, e.getBoundingClientRect().top + scrollY)); return 1; }"""

def shot(b, base, it, f):
    c = b.new_context(viewport={'width': it['w'], 'height': it['h']}, has_touch=bool(it.get('t')), is_mobile=bool(it.get('t')), reduced_motion='reduce')
    c.route('**/*typekit*', lambda r: r.abort())
    pg = c.new_page(); pg.goto(base + ('' if it.get('lang', 'ar') == 'ar' else '/en') + it['path'], wait_until='load')
    pg.evaluate('document.fonts.ready')
    pg.add_style_tag(content='.tick-r{animation:none!important}*{scroll-behavior:auto!important}' + it.get('css', ''))
    if it.get('full'):
        H = pg.evaluate('document.documentElement.scrollHeight')
        for y in range(0, H, 600): pg.evaluate(f'scrollTo(0,{y})'); pg.wait_for_timeout(30)
        pg.evaluate('scrollTo(0,0)')
    pg.wait_for_timeout(500)
    sel = it.get('sel', 'TOP')
    if sel == 'MENU':
        pg.click('#menu-btn'); pg.wait_for_timeout(500)
    elif sel != 'TOP':
        pg.evaluate(SCROLL, sel); pg.wait_for_timeout(500)
    if it.get('js'): pg.evaluate(it['js']); pg.wait_for_timeout(300)
    pg.screenshot(path=f, full_page=bool(it.get('full')))
    c.close()

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for it in SPEC:
        fb, fa = f'/tmp/b_{it["id"]}.png', f'/tmp/a_{it["id"]}.png'
        shot(b, B, it, fb); shot(b, A, it, fa)
        ims = [Image.open(fb).convert('RGB'), Image.open(fa).convert('RGB')]
        sc = it.get('scale', 1)
        if sc != 1: ims = [i.resize((int(i.width * sc), int(i.height * sc))) for i in ims]
        lab = f'{it["w"]}×{it["h"]} CSS px · {it.get("lang","ar").upper()}' + (' · touch' if it.get('t') else '')
        W = sum(i.width for i in ims) + 24; H = max(i.height for i in ims) + 40
        bd = Image.new('RGB', (W, H), (11, 10, 9)); d = ImageDraw.Draw(bd); x = 0
        for i, name in zip(ims, ('BEFORE · ' + sys.argv[3] if len(sys.argv) > 3 else 'BEFORE', 'AFTER · ' + it['id'].split('_')[0])):
            bd.paste(i, (x, 40)); d.text((x + 6, 10), name + '   ' + lab, fill=(237, 231, 216), font=F); x += i.width + 24
        bd.save(f'{OUT}/{it["id"]}.jpg', quality=82)
        print(it['id'], bd.size)
    b.close()
