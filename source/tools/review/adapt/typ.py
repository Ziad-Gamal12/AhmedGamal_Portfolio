import sys,json
from playwright.sync_api import sync_playwright
BASE=sys.argv[1]; PATH=sys.argv[2]; SELS=sys.argv[3].split('|')
SZ=[(320,568,1),(390,844,1),(844,390,1),(932,430,1),(768,1024,1),(834,1194,1),(1024,1366,1),(1180,820,1),(1366,1024,1),(1280,600,0),(1536,730,0),(1440,900,0),(1920,1080,0),(2560,1440,0),(3440,1440,0)]
JS="""(sels)=>sels.map(s=>{const e=[...document.querySelectorAll(s)].find(e=>e.getClientRects().length); if(!e) return s+': -';
const cs=getComputedStyle(e), r=e.getBoundingClientRect(); const lh=parseFloat(cs.lineHeight)||parseFloat(cs.fontSize)*1.2;
return s+': '+parseFloat(cs.fontSize).toFixed(1)+'px w'+Math.round(r.width)+' h'+Math.round(r.height)+' ~'+Math.round(r.height/lh)+'L'})"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for lang,pre in (('ar',''),('en','/en')):
      for w,h,t in SZ:
        c=b.new_context(viewport={'width':w,'height':h},has_touch=bool(t),is_mobile=bool(t),reduced_motion='reduce'); c.route('**/*typekit*',lambda r:r.abort())
        pg=c.new_page(); pg.goto(BASE+pre+PATH,wait_until='load'); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(200)
        print(lang,f'{w}x{h}',' | '.join(pg.evaluate(JS,SELS))); c.close()
    b.close()
