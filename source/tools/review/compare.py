"""Every element of two builds, before and after. python3 compare.py <before dist> <after dist> [WxH ...]
Prints what moved, grew or changed colour or type, by page and size. Nothing printed under a size = no difference."""
import http.server,threading,sys,os,collections
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
    def handle(s):
        try: super().handle()
        except (BrokenPipeError,ConnectionResetError): pass
def serve(d):
    h=type('H',(Q,),{'__init__':lambda s,*a,**k:http.server.SimpleHTTPRequestHandler.__init__(s,*a,directory=os.path.abspath(d),**k)}); v=http.server.ThreadingHTTPServer(('127.0.0.1',0),h); threading.Thread(target=v.serve_forever,daemon=True).start(); return v.server_address[1]
A,B=serve(sys.argv[1]),serve(sys.argv[2]); SZ=[tuple(map(int,s.split('x'))) for s in sys.argv[3:]] or [(280,560),(320,568),(360,640),(393,722),(430,932),(599,900),(600,900),(844,390),(768,1024),(834,1112),(1024,768),(1100,1366),(1366,657),(1536,730),(1920,1080),(2560,1440)]
W='work/'; PG=['',W,'services/','about/','brief/','404.html']+[W+s+'/' for s in ('fifae-world-cup-riyadh-2024','saudi-esports-awards-2025','saudi-national-esports-team-2026','bright-future','prime-eleague-2026','saudi-eleague-pubg-mobile')]
J="""()=>[...document.querySelectorAll('body *')].filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e),h=v=>Math.round(v*2)/2;return [e.tagName.toLowerCase()+'.'+(e.getAttribute('class')||''),h(r.left),h(r.top+scrollY),h(r.width),h(r.height),c.color,c.backgroundColor,c.fontSize,c.fontWeight]})"""
with sync_playwright() as p:
    ch='/usr/bin/google-chrome'; b=p.chromium.launch(**({'executable_path':ch} if os.path.exists(ch) else {})); n=t=0
    for w,h in SZ:
        cs=[b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce') for _ in 'ab']
        for c in cs: c.route('**/*typekit.net/**',lambda r:r.abort())
        gs=[c.new_page() for c in cs]
        for l in ('','en/'):
            for q in PG:
                for ms in (200,700,1500): # a late font or image reads as a difference: it counts only if it is still there on the third look
                    o=[]
                    for g,u in zip(gs,(A,B)):
                        g.goto(f'http://127.0.0.1:{u}/{l}{q}'); g.evaluate('()=>document.fonts.ready'); g.wait_for_timeout(ms); o.append(g.evaluate(J))
                    if o[0]==o[1]: break
                for g,u in zip(gs,(A,B)):
                    if g.evaluate('document.documentElement.scrollWidth>innerWidth'): print('SIDEWAYS SCROLL','before' if u==A else 'after',f'{w}x{h}',l+q)
                n+=1
                if len(o[0])!=len(o[1]): print(f'{w}x{h}',l+q or '/','elements',len(o[0]),'->',len(o[1])); t+=1; continue
                d=collections.Counter(z[0][:50] for a,z in zip(*o) if a!=z)
                if d: t+=sum(d.values()); print(f'{w}x{h}',l+q or '/',sum(d.values()),'differ:',', '.join(f'{k} x{v}' for k,v in d.most_common(5)))
        for c in cs: c.close()
    print('compared',n,'pages; differences',t); b.close()
