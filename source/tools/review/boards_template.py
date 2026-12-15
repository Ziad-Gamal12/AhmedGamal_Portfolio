"""Before/after boards for every typeset change: v0.13.4 (before) vs v0.13.6 (after), same page, size and element.
Usage: python3 -I boards.py <before_url> <after_url> <out_dir>"""
import sys, os
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFont

BEFORE, AFTER, OUT = sys.argv[1].rstrip('/'), sys.argv[2].rstrip('/'), sys.argv[3]
ONLY = sys.argv[4].split(',') if len(sys.argv) > 4 else None
os.makedirs(OUT + '/parts', exist_ok=True)
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)

# change id → (title, [(label, path, (w, h), selector, index, action)])
CH = {
 'S1-T1': ('Hero claim breaks between phrases', [
    ('AR 1440', '/', (1440, 900), '.hero h1', 0, None), ('EN 1440', '/en/', (1440, 900), '.hero h1', 0, None),
    ('AR 390', '/', (390, 844), '.hero h1', 0, None), ('EN 390', '/en/', (390, 844), '.hero h1', 0, None)]),
 'S1-T2': ('The esports term never splits (site-wide)', [
    ('AR 1440 · I work with', '/', (1440, 900), '.hero-t .hero-facts', 0, None), ('AR 1440 · About lead', '/about/', (1440, 900), 'main .lead', 0, None)]),
 'S1-T3': ('Title line breaks at its dot on phones', [
    ('AR 390', '/', (390, 844), '.hero .eyebrow', 0, None), ('EN 360', '/en/', (360, 780), '.hero .eyebrow', 0, None)]),
 'S1-T4': ('Wordmark tracking on the Arabic page', [('AR 1440 header', '/', (1440, 900), '.hd .nm', 0, None)]),
 'S2-T1': ('Official names break only at their seams', [
    ('AR 1440 · project title', '/work/saudi-eleague-pubg-mobile/', (1440, 900), '.pj-t h1', 0, None),
    ('AR 390 · work list', '/work/', (390, 844), '.prow-h', 5, None),
    ('AR 360 · work list', '/work/', (360, 780), '.prow-h', 4, None)]),
 'S3-T1': ('Campaign arc sentences break at phrases', [
    ('EN 1440 · section line', '/en/', (1440, 900), '.arc-hd .lead', 0, None), ('EN 1440 · stage line', '/en/', (1440, 900), '.arc-p .lead', 0, None),
    ('AR 390 · stage line', '/', (390, 844), '.arc-p .lead', 0, None)]),
 'S4-T1': ('Result heading, paragraph and closing line break at phrases', [
    ('EN 1440 · result', '/en/', (1440, 900), '.res-t', 0, None), ('AR 360 · result heading', '/', (360, 780), '.res h2', 0, None),
    ('EN 360 · closing line', '/en/', (360, 780), '.close .cta-l', 0, None)]),
 'S4-T2': ('Arabic official names keep their two words', [('AR 1440 · role line', '/', (1440, 900), '.res .role', 0, None)]),
 'S4-T3': ('A dot never ends a meta line', [
    ('AR 360 · credit', '/', (360, 780), '.res .credit', 0, None), ('EN 390 · footer', '/en/', (390, 844), '.foot .fine', 0, None)]),
 'S5-T1': ('Arabic language link in the English menu at the Arabic floor', [('EN 390 · menu', '/en/about/', (390, 844), '.menu-f', 0, 'menu')]),
 'S6-T1': ('Work page intro breaks at phrases', [('AR 390', '/work/', (390, 844), '.ph-h .lead', 0, None), ('EN 390', '/en/work/', (390, 844), '.ph-h .lead', 0, None)]),
 'S7-T1': ('Next-project arrow never alone', [('AR 360 · next project', '/work/bright-future/', (360, 780), '.next', 0, None)]),
 'S8-T1': ('Service descriptions at body size', [('AR 1440', '/services/', (1440, 900), '.svd', 0, None), ('EN 1440', '/en/services/', (1440, 900), '.svd', 0, None)]),
 'S8-T2': ('Services intro and belief break at phrases', [
    ('AR 1440 · intro', '/services/', (1440, 900), '.ph-h .lead', 0, None), ('EN 1440 · intro', '/en/services/', (1440, 900), '.ph-h .lead', 0, None),
    ('AR 1440 · belief', '/services/', (1440, 900), '.belief', 0, None)]),
 'S9-T1': ('About traits at body size', [('AR 1440', '/about/', (1440, 900), '.traits', 0, None), ('EN 1440', '/en/about/', (1440, 900), '.traits', 0, None)]),
 'S9-T2': ('About quote, statements and market line', [
    ('AR 1440 · quote', '/about/', (1440, 900), 'blockquote', 0, None), ('EN 1440 · quote', '/en/about/', (1440, 900), 'blockquote', 0, None),
    ('EN 1440 · market', '/en/about/', (1440, 900), '.facts > div', 1, None)]),
 'S10-T1': ('Latin caps inside the Arabic label', [('AR 1440 · brief label', '/brief/', (1440, 900), '.lab', 0, None)]),
 'S10-T2': ('Brief hint keeps «ولمن هي،» together', [('AR 1440', '/brief/', (1440, 900), '.hint', 0, None), ('AR 390', '/brief/', (390, 844), '.hint', 0, None)]),
 'S10-T3': ('404 line breaks at phrases', [('AR 390', '/404.html', (390, 844), '.nf .lead, main .lead', 0, None)]),
}

def grab(b, base, path, vp, sel, idx, action, f):
    pg = b.new_page(viewport={'width': vp[0], 'height': vp[1]}, device_scale_factor=2, reduced_motion='reduce')
    pg.route('**/*typekit*', lambda r: r.abort())
    pg.goto(base + path, wait_until='load'); pg.evaluate('document.fonts.ready')
    pg.add_style_tag(content='*{animation:none!important;transition:none!important}')
    if action == 'menu': pg.click('#menu-btn'); pg.wait_for_timeout(700)
    bb = pg.evaluate("""([s, i]) => { const els = [...document.querySelectorAll(s)].filter(e => e.getClientRects().length); const e = els[i] || els[0];
        e.scrollIntoView({block: 'center'}); const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }""", [sel, idx])
    pg.wait_for_timeout(250)
    bb = pg.evaluate("""([s, i]) => { const els = [...document.querySelectorAll(s)].filter(e => e.getClientRects().length); const e = els[i] || els[0];
        const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }""", [sel, idx])
    pad = 16; x = max(0, bb[0] - pad); y = max(0, bb[1] - pad)
    w = min(vp[0] - x, bb[2] + 2 * pad); h = min(vp[1] - y, bb[3] + 2 * pad)
    if vp[0] <= 430: x, w = 0, vp[0]          # phones: whole width, so the column edge shows
    pg.screenshot(path=f, clip=dict(x=x, y=y, width=w, height=h)); pg.close(); return f

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for cid, (title, shots) in [(k, v) for k, v in CH.items() if not ONLY or k in ONLY]:
        rows = []
        for k, (lab, path, vp, sel, idx, act) in enumerate(shots):
            fb = grab(b, BEFORE, path, vp, sel, idx, act, f'{OUT}/parts/{cid}_{k}_b.png')
            fa = grab(b, AFTER, path, vp, sel, idx, act, f'{OUT}/parts/{cid}_{k}_a.png')
            rows.append((lab, Image.open(fb).convert('RGB'), Image.open(fa).convert('RGB')))
        # layout: one row per shot, before | after; panels scaled to ≤ 1000 wide
        Wp = min(1000, max(max(a.width, c.width) for _, a, c in rows)); gap, lab_h = 32, 46
        def fit(im): return im if im.width <= Wp else im.resize((Wp, round(im.height * Wp / im.width)))
        rows = [(l, fit(a), fit(c)) for l, a, c in rows]
        H = 90 + sum(max(a.height, c.height) + lab_h + gap for _, a, c in rows)
        img = Image.new('RGB', (2 * Wp + gap, H), 'white'); d = ImageDraw.Draw(img)
        d.text((4, 16), f'{cid} · {title}', fill=(11, 10, 9), font=F(40)); y = 90
        for l, a, c in rows:
            d.text((4, y + 8), f'{l} · BEFORE (v0.13.4)', fill=(170, 30, 30), font=F(26))
            d.text((Wp + gap + 4, y + 8), f'{l} · AFTER', fill=(20, 110, 50), font=F(26))
            img.paste(a, (0, y + lab_h)); img.paste(c, (Wp + gap, y + lab_h)); y += max(a.height, c.height) + lab_h + gap
        img.save(f'{OUT}/{cid}.jpg', quality=85); print(cid, img.size)
    b.close()
