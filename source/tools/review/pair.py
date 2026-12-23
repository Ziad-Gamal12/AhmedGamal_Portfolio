"""One before/after picture. python3 pair.py <before dist> <after dist> <out.jpg> <code> <page> <WxH> [css selector or y]
Example: python3 pair.py /tmp/before/dist source/dist L03.jpg L03 en/work/bright-future/ 834x1112 ".arc5" """
import http.server,threading,sys,os,io
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFont
A,B,OUT,CODE,PAGE,SIZE=sys.argv[1:7]; AT=sys.argv[7] if len(sys.argv)>7 else '0'; W,H=map(int,SIZE.split('x')); D=2 if W<900 else 1
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
def serve(d):
    h=type('H',(Q,),{'__init__':lambda s,*a,**k:http.server.SimpleHTTPRequestHandler.__init__(s,*a,directory=os.path.abspath(d),**k)}); v=http.server.ThreadingHTTPServer(('127.0.0.1',0),h); threading.Thread(target=v.serve_forever,daemon=True).start(); return v.server_address[1]
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26); im=[]
with sync_playwright() as p:
    ch='/usr/bin/google-chrome'; b=p.chromium.launch(**({'executable_path':ch} if os.path.exists(ch) else {}))
    for d in (A,B):
        c=b.new_context(viewport={'width':W,'height':H},device_scale_factor=D,reduced_motion='reduce',is_mobile=W<900,has_touch=W<900); c.route('**/*typekit.net/**',lambda r:r.abort()); g=c.new_page()
        g.goto(f'http://127.0.0.1:{serve(d)}/{PAGE}'); g.evaluate("async()=>{await document.fonts.ready;for(const i of document.images){i.loading='eager';i.decoding='sync';try{await i.decode()}catch(e){}}}")
        g.evaluate("a=>scrollTo({top:/^[0-9]+$/.test(a)?+a:document.querySelector(a).getBoundingClientRect().top+scrollY-90,behavior:'instant'})",AT); g.wait_for_timeout(500)
        im.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB')); c.close()
    b.close()
w,h=im[0].size; o=Image.new('RGB',(w*2+90,h+110),(96,96,96)); t=ImageDraw.Draw(o)
for i,(n,c) in enumerate((('BEFORE',(255,255,255)),('AFTER',(255,214,120)))): x=30+i*(w+30); t.text((x,22),f'{CODE} | {n}',font=F,fill=c); o.paste(im[i],(x,80))
t.text((30,54),f'/{PAGE}  {SIZE}',font=ImageFont.truetype(F.path,18),fill=(225,225,225)); o.save(OUT,quality=90); print(OUT,o.size,'same' if im[0].tobytes()==im[1].tobytes() else 'different')
