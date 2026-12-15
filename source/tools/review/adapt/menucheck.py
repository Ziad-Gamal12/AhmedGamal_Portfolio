import sys
from playwright.sync_api import sync_playwright
BASE=sys.argv[1]
S=[(320,568),(360,640),(375,667),(390,844),(414,896),(600,960),(768,1024),(834,1194),(899,1000),(600,360),(667,375),(740,360),(800,360),(844,390),(851,393),(896,414),(320,256),(568,320)]
JS="""()=>{const m=document.querySelector('.menu');const as=[...m.querySelectorAll('ol a')];
const one=as.every(a=>{const lh=parseFloat(getComputedStyle(a).lineHeight)||parseFloat(getComputedStyle(a).fontSize)*1.2;const r=a.querySelector('.ar,.t,span:last-child')||a;return r.getBoundingClientRect().height<lh*1.6});
const b=m.querySelector('.menu-f .btn').getBoundingClientRect();
return {v:m.scrollHeight-m.clientHeight,h:m.scrollWidth-m.clientWidth,one,btnIn:b.bottom<=innerHeight+1,fs:getComputedStyle(as[0]).fontSize}}"""
bad=0
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for lang,pre in (('ar',''),('en','/en')):
        for w,h in S:
            c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,reduced_motion='reduce'); c.route('**/*typekit*',lambda r:r.abort())
            pg=c.new_page(); pg.goto(BASE+pre+'/',wait_until='load'); pg.evaluate('document.fonts.ready'); pg.click('#menu-btn'); pg.wait_for_timeout(400)
            r=pg.evaluate(JS); exp_scroll_ok = h<=500 and w<600
            flag='' if (r['h']<=0 and r['one'] and (r['v']<=1 or exp_scroll_ok)) else '  <-- CHECK'
            if flag: bad+=1
            print(lang,f'{w}x{h}',r,flag); c.close()
    b.close()
print('flags',bad)
