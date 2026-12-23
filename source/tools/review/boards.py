"""Every page of a built site on labelled boards. python3 boards.py <dist folder> <out folder> [phone tablet desktop]"""
import http.server,threading,io,sys,os
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFont
ROOT,OUT=os.path.abspath(sys.argv[1]),sys.argv[2]; SETS=sys.argv[3:] or ['phone','tablet','desktop']; os.makedirs(OUT,exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=ROOT,**k)
    def log_message(s,*a): pass
    def handle(s):
        try: super().handle()
        except (BrokenPipeError,ConnectionResetError): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q); PORT=srv.server_address[1]; threading.Thread(target=srv.serve_forever,daemon=True).start()
W='work/'; P=[('01 Home',''),('02 Work',W),('03 FIFAe',W+'fifae-world-cup-riyadh-2024/'),('04 Awards',W+'saudi-esports-awards-2025/'),('05 National Team',W+'saudi-national-esports-team-2026/'),('06 Bright Future',W+'bright-future/'),('07 PRIME',W+'prime-eleague-2026/'),('08 PUBG MOBILE',W+'saudi-eleague-pubg-mobile/'),('09 Services','services/'),('10 About','about/'),('11 Brief','brief/'),('12 404','404.html')]
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',17); BAR,GAP,H=30,20,1960
CFG={'phone':(393,722,2,True,393,5),'tablet':(834,1112,1,True,467,4),'desktop':(1440,900,1,False,648,3)}
def shots(b,w,h,dpr,touch,lang):
    c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,reduced_motion='reduce',is_mobile=touch,has_touch=touch); c.route('**/*typekit.net/**',lambda r:r.abort()); g=c.new_page(); o=[]
    for n,u in P:
        g.goto(f'http://127.0.0.1:{PORT}/{lang}{u}'); g.evaluate('()=>document.fonts.ready')
        for y in range(0,g.evaluate('document.documentElement.scrollHeight'),h//2): g.evaluate(f'scrollTo(0,{y})'); g.wait_for_timeout(60)
        g.evaluate("async()=>{for(const i of document.images){i.loading='eager';i.decoding='sync';try{await i.decode()}catch(e){}}}"); g.wait_for_timeout(150); g.evaluate('scrollTo(0,0)'); g.wait_for_timeout(250)
        o.append((n,Image.open(io.BytesIO(g.screenshot(full_page=True))).convert('RGB')))
    c.close(); return o
def boards(items,cw,cols,title,lang):
    WD=cols*cw+(cols+1)*GAP; res=[]
    def new():
        im=Image.new('RGB',(WD,H+60),(96,96,96)); ImageDraw.Draw(im).text((GAP,12),title,font=F,fill=(255,255,255)); res.append(im); return im
    img,col,y=new(),0,44
    for n,im in items:
        im=im.resize((cw,round(im.height*cw/im.width)),Image.LANCZOS); off,part=0,1
        while off<im.height:
            room=H+44-y-BAR
            if room<340 and im.height-off>room:
                col,y=col+1,44
                if col==cols: img,col=new(),0
                room=H+44-y-BAR
            take=min(room,im.height-off); x=GAP+col*(cw+GAP); d=ImageDraw.Draw(img); d.rectangle([x,y,x+cw,y+BAR-2],fill=(20,20,20)); d.text((x+8,y+5),f'{n} {lang} p{part}',font=F,fill=(255,214,120)); img.paste(im.crop((0,off,cw,off+take)),(x,y+BAR)); y+=BAR+take+14; off+=take; part+=1
    return res
with sync_playwright() as p:
    ch='/usr/bin/google-chrome'; b=p.chromium.launch(**({'executable_path':ch} if os.path.exists(ch) else {}))
    for k in SETS:
        w,h,dpr,t,cw,cols=CFG[k]; i=0
        for L,l in (('AR',''),('EN','en/')):
            for im in boards(shots(b,w,h,dpr,t,l),cw,cols,f'{k.upper()} | {L} | {w} x {h} | columns left to right',L): i+=1; im.save(f'{OUT}/{k}_{i:02d}_{L}.jpg',quality=88)
        print(k,i,'boards')
    b.close()
