# Kıyı çizimindeki kapalı ve aydınlık pencere boşluklarını bul.
from PIL import Image,ImageDraw
import numpy as np
from scipy.ndimage import label,find_objects,binary_closing
from pathlib import Path
import json
img=Image.open('gelistir/varlik/kiyi.webp').convert('L')
i=np.asarray(img)
w,h=img.size
p=[]
for m,lit in [(binary_closing(i>63,iterations=1)==0,0),(i>135,1)]:
    etiket,n=label(m)
    for yx in find_objects(etiket):
        y,x=yx
        H,W=y.stop-y.start,x.stop-x.start
        if W<4 or H<6 or W>22 or H>29 or W/H>1.29 or W/H<.38:continue
        if m[yx].sum()<.62*H*W:continue
        if y.start>h*.903:continue
        cx=(x.start+x.stop)*.5; cy=(y.start+y.stop)*.5
        if abs(cx/w-.514)<.051:continue
        if any(abs(cx-a[0])<W and abs(cy-a[1])<H for a in p): continue
        p.append([cx,cy,W,H,lit])
a=img.convert('RGB')
c=ImageDraw.Draw(a)
for x,y,W,H,k in p:
    c.rectangle((x-W*.5,y-H*.5,x+W*.5,y+H*.5), fill=(255,190 if k else 110,22))
print(w,h,len(p))
Path('gelistir/bakis').mkdir(exist_ok=True)
a.resize((1500,round(h*1500/w))).save('gelistir/bakis/pencere.png')
Path('gelistir/varlik/pencere.json').write_text(json.dumps([[round(x/w,5),round(y/h,5),round(W/w,5),round(H/h,5),k] for x,y,W,H,k in p],separators=(',',':')))
