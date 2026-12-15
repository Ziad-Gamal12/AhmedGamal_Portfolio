"""Full-page capture at one size, both languages. Usage: python3 -I fullpage.py <base> <path> <W> <out_prefix>"""
import sys
from playwright.sync_api import sync_playwright
BASE, PATH, W, OUT = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for pre in ('', '/en'):
        pg = b.new_page(viewport={'width': W, 'height': 900}); pg.route('**/*typekit*', lambda r: r.abort())
        pg.goto(BASE + pre + PATH, wait_until='load'); pg.evaluate('document.fonts.ready')
        pg.add_style_tag(content='*{animation:none!important;transition:none!important} .tick-r{animation:none!important}')
        # reveal lazy images
        h = pg.evaluate('document.documentElement.scrollHeight')
        for y in range(0, h, 700): pg.evaluate(f'scrollTo(0,{y})'); pg.wait_for_timeout(60)
        pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(300)
        pg.screenshot(path=f'{OUT}_{pre.strip("/") or "ar"}.png', full_page=True); pg.close()
    b.close()
