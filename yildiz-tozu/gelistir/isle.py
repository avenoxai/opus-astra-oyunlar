from pathlib import Path
from PIL import Image, ImageOps
import numpy as np
cikti=Path('gelistir/varlik')
cikti.mkdir(exist_ok=True)
def kaynak(n):
    return Image.open(f'uretim/{n:03d}/0.png').convert('L')
def maske(i,ad,w=768):
    a=np.asarray(i,dtype='float32')
    a=np.clip((a-7)*1.065,0,255).astype('uint8')
    im=Image.fromarray(a)
    if im.width>w: im=im.resize((w,round(im.height*w/im.width)),Image.Resampling.LANCZOS)
    im.save(cikti/(ad+'.webp'),quality=93,method=6)
def kes(i,x,y,w,h):
    return i.crop(tuple(round(a*s) for a,s in zip((x,y,x+w,y+h),(i.width,i.height,i.width,i.height))))
maske(kes(kaynak(1),0,.4,1,.6),'kiyi',2636)
for k,(x,y,w,h) in enumerate([(.04,.09,.45,.34),(.545,.065,.39,.39),(.03,.54,.48,.38),(.53,.535,.425,.403)]):
    maske(kes(kaynak(2),x,y,w,h),'bulut'+str(k),824)
maske(kaynak(3),'ay',880)
for k,(x,y,w,h) in enumerate([(.046,.046,.44,.44),(.562,.046,.348,.44),(.042,.521,.446,.433),(.51,.52,.43,.44)]):
    maske(kes(kaynak(4),x,y,w,h),'yildiz'+str(k),512)
maske(kaynak(5).crop((272,274,1776,1778)),'dolunay',1280)
