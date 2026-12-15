"""Device-check copy: a few preview pages, AVIF sources dropped (WebP stays), only the files they reference."""
import re, os, shutil, sys
SRC='/root/site/AG_Site_v0.15.0/source/preview'; OUT='/home/claude/work/devcopy/site'
PAGES=['index.html','en/index.html','about/index.html','en/about/index.html','work/prime-eleague-2026/index.html','en/work/prime-eleague-2026/index.html']
shutil.rmtree(OUT,ignore_errors=True); need=set()
for p in PAGES:
    h=open(os.path.join(SRC,p),encoding='utf8').read()
    h=re.sub(r'<source[^>]*type="image/avif"[^>]*>','',h)
    os.makedirs(os.path.dirname(os.path.join(OUT,p)) or OUT,exist_ok=True)
    open(os.path.join(OUT,p),'w',encoding='utf8').write(h)
    base=os.path.dirname(p)
    for m in re.findall(r'(?:src|href|srcset|content)="([^"]+)"',h):
        for part in m.split(','):
            u=part.strip().split(' ')[0]
            if not u or u.startswith(('http','#','mailto','data:','//')): continue
            f=os.path.normpath(os.path.join(base,u.split('#')[0].split('?')[0]))
            if os.path.isfile(os.path.join(SRC,f)) and not f.endswith('.html'): need.add(f)
# css/js referenced assets (fonts, images in css)
for f in list(need):
    if f.endswith('.css'):
        css=open(os.path.join(SRC,f),encoding='utf8').read()
        for u in re.findall(r'url\(([^)]+)\)',css):
            u=u.strip('\'"')
            if u.startswith('data:'): continue
            g=os.path.normpath(os.path.join(os.path.dirname(f),u))
            if os.path.isfile(os.path.join(SRC,g)): need.add(g)
for f in need:
    os.makedirs(os.path.dirname(os.path.join(OUT,f)) or OUT,exist_ok=True); shutil.copy(os.path.join(SRC,f),os.path.join(OUT,f))
tot=sum(os.path.getsize(os.path.join(dp,x)) for dp,_,fs in os.walk(OUT) for x in fs)
n=sum(len(fs) for _,_,fs in os.walk(OUT)); print(n,'files',round(tot/1e6,1),'MB'); print(sorted(set(os.path.splitext(f)[1] for f in need)))
