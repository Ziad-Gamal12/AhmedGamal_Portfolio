import sys
from PIL import Image
src,dst=sys.argv[1],sys.argv[2]; ch=int(sys.argv[3]) if len(sys.argv)>3 else 1700; scale=float(sys.argv[4]) if len(sys.argv)>4 else 1
im=Image.open(src).convert('RGB'); W,H=im.size
chunks=[im.crop((0,y,W,min(H,y+ch))) for y in range(0,H,ch)]
sheet=Image.new('RGB',(W*len(chunks)+10*(len(chunks)-1),ch),'white')
for i,c in enumerate(chunks): sheet.paste(c,(i*(W+10),0))
if scale!=1: sheet=sheet.resize((int(sheet.width*scale),int(sheet.height*scale)))
sheet.save(dst); print(sheet.size)
