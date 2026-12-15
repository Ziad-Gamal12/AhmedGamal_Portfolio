import sys
from playwright.sync_api import sync_playwright
BASE,PATH,W,H,T,JS=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),sys.argv[6]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    c=b.new_context(viewport={'width':W,'height':H},has_touch=bool(T),is_mobile=bool(T),reduced_motion='reduce'); c.route('**/*typekit*',lambda r:r.abort())
    pg=c.new_page(); pg.goto(BASE+PATH,wait_until='load'); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(600)
    print(pg.evaluate(JS)); b.close()
