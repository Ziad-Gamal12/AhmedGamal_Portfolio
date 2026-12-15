"""Full-page capture of one page at given contexts (touch flag), scaled into one sheet.
python3 -I fp.py base path lang out.jpg WxHxT,... [scale]"""
import sys
from playwright.sync_api import sync_playwright
from PIL import Image
BASE,PATH,LANG,OUT,SZ=sys.argv[1:6]; SC=float(sys.argv[6]) if len(sys.argv)>6 else .35
pre='' if LANG=='ar' else '/en'; ims=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for s in SZ.split(','):
        w,h,t=map(int,s.split('x'))
        c=b.new_context(viewport={'width':w,'height':h},has_touch=bool(t),is_mobile=bool(t),reduced_motion='reduce'); c.route('**/*typekit*',lambda r:r.abort())
        pg=c.new_page(); pg.goto(BASE+pre+PATH,wait_until='load'); pg.evaluate('document.fonts.ready')
        pg.add_style_tag(content='.tick-r{animation:none!important}*{scroll-behavior:auto!important}')
        H=pg.evaluate('document.documentElement.scrollHeight')
        for y in range(0,H,500): pg.evaluate(f'scrollTo(0,{y})'); pg.wait_for_timeout(40)
        pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(300)
        f=f'/tmp/fp_{w}x{h}.png'; pg.screenshot(path=f,full_page=True); c.close()
        im=Image.open(f).convert('RGB'); im=im.resize((int(im.width*SC),int(im.height*SC))); ims.append(im)
    b.close()
W=sum(i.width+16 for i in ims); H=max(i.height for i in ims)
s=Image.new('RGB',(W,H),(120,120,120)); x=0
for i in ims: s.paste(i,(x,0)); x+=i.width+16
s.save(OUT,quality=75); print(s.size)
