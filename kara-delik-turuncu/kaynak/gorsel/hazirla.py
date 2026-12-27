# Başlangıç ve bitiş ekranının üç görselini oyuna hazırlar: renk düzeni, amblem ve yazı temizliği, martının gölgesi.
# python3 kaynak/gorsel/hazirla.py [arka1|arka2|karakter ...]
import sys
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage as nd
K=__file__.rsplit('/kaynak/',1)[0]+'/'; Y=K+'fragman/yanit/'; C=K+'kaynak/gorsel/'; is_=sys.argv[1:] or ['arka1','arka2','karakter']
lin=lambda a:(a/255.0)**2.2
def yaz(l): return Image.fromarray((np.clip(l,0,1)**(1/2.2)*255).astype(np.uint8))
def serit(a,x0,y0,x1,y1):                                   # küçük yazıyı solundaki ve sağındaki boyanın rengiyle kapatır
    u=np.median(a[y0:y1,x0-5:x0],1)[:,None,:]; d=np.median(a[y0:y1,x1:x1+5],1)[:,None,:]; t=np.linspace(0,1,x1-x0)[None,:,None]; a[y0:y1,x0:x1]=u*(1-t)+d*t
if 'arka1' in is_:                                          # çay masası ve İstanbul: oyunun ikindi ışığına çekilir
    a=np.asarray(Image.open(Y+'1.png').convert('RGB')).astype(np.float32).copy()
    for b in [(294,880,348,902),(288,911,360,928),(535,873,555,890),(532,901,560,917),(88,913,108,931),(85,886,107,898),(1252,678,1294,692)]: serit(a,*b)
    p=Image.fromarray(a.astype(np.uint8)); m=Image.new('L',p.size,0); ImageDraw.Draw(m).ellipse((969,598,1003,632),fill=255); p.paste(Image.new('RGB',p.size,tuple(int(v) for v in np.median(a[600:630,960:968].reshape(-1,3),0))),(0,0),m.filter(ImageFilter.GaussianBlur(3)))
    p=p.resize((2560,1440),Image.LANCZOS); W,H=p.size; l=lin(np.asarray(p).astype(np.float32))*.80; Yy=(l/.80*[.2126,.7152,.0722]).sum(-1,keepdims=True); yy,xx=np.mgrid[0:H,0:W]/np.array([H,W])[:,None,None]
    t=np.clip((Yy-.06)/.5,0,1); l=l*(np.array([.72,.88,1.22])*(1-t)+np.array([1.18,1.0,.74])*t); s=l**1.16*1.12
    s=s+np.exp(-(((xx-.02)/.5)**2+((yy-.30)/.42)**2))[...,None]*np.array([.34,.19,.06])*.55
    s=s*(1-.42*np.clip(((xx-.5)**2/.36+(yy-.52)**2/.42)-.35,0,1)[...,None]); g=(s*[.2126,.7152,.0722]).sum(-1,keepdims=True); s=g+(s-g)*1.22; s=s/(1+.22*s)*1.12
    yaz(s).save(C+'arka-1.webp',quality=86,method=5)
if 'karakter' in is_:                                       # martı: gövde, uçuşan tüy ve susam, mermere düşen gölge
    a=np.asarray(Image.open(Y+'3.png').convert('RGBA')).astype(np.float32).copy(); al=a[...,3]; al[al<14]=0; lab,n=nd.label(al>40); boy=nd.sum(np.ones_like(al),lab,range(1,n+1)); tut=np.isin(lab,[i+1 for i in range(n) if boy[i]>60]); tut=nd.binary_dilation(tut,iterations=4); al=np.where(tut,al,0); a[...,3]=al
    x0,x1,y0,y1=120,1690,440,2190; q=a[y0:y1,x0:x1]; H,W=q.shape[:2]; yy,xx=np.mgrid[0:H,0:W]; sol=np.clip(1-xx/W*1.25,0,1)[...,None]
    c=lin(q[...,:3]); c=c*(np.array([.80,.80,.86])*(1-sol)+np.array([1.12,.94,.70])*sol)*.92; c=np.clip(c,0,1)**1.10
    G=np.zeros((H,W),np.float32); im=Image.new('L',(W,H),0); d=ImageDraw.Draw(im)                                   # ayak altı ve sağa uzanan gölge
    d.ellipse((560,1560,900,1665),fill=210); d.ellipse((985,1470,1290,1560),fill=210); G=np.asarray(im.filter(ImageFilter.GaussianBlur(16))).astype(np.float32); im2=Image.new('L',(W,H),0); ImageDraw.Draw(im2).polygon([(640,1640),(1010,1500),(1400,1545),(1555,1610),(1200,1690),(800,1700)],fill=120); G=np.maximum(G,np.asarray(im2.filter(ImageFilter.GaussianBlur(34))).astype(np.float32))*.80
    ga=G/255; fa=q[...,3]/255; oa=fa+ga*(1-fa); renk=(np.clip(c,0,1)**(1/2.2)*255*fa[...,None]+np.array([34,40,74])*(ga*(1-fa))[...,None])/np.maximum(oa,1e-4)[...,None]
    o=Image.fromarray(np.dstack([renk,oa*255]).clip(0,255).astype(np.uint8)); o=o.resize((int(W*1200/H),1200),Image.LANCZOS); o.save(C+'karakter.webp',quality=88,alpha_quality=92,method=5); print('karakter',o.size)
if 'arka2' in is_:                                          # yutulan şehir: son hâline ilk hâlin çay bardağı ve semaveri geri konur, bacadaki amblem silinir
    p=Image.open(Y+'5.png').convert('RGB'); q=Image.open(Y+'2.png').convert('RGB'); k=2720/1900
    for cok in ([(536,452),(600,462),(612,540),(604,600),(566,674),(470,664),(462,610),(484,520)],[(676,632),(742,628),(764,700),(752,742),(700,744),(690,690)]):
        m=Image.new('L',p.size,0); ImageDraw.Draw(m).polygon([(x*k,y*k) for x,y in cok],fill=255); p.paste(q,(0,0),m.filter(ImageFilter.GaussianBlur(9)))
    m=Image.new('L',p.size,0); ImageDraw.Draw(m).ellipse((1892,799,1909,826),fill=255); kay=Image.new('RGB',p.size); kay.paste(p.crop((1860,780,1900,850)),(1876,777)); p.paste(kay,(0,0),m.filter(ImageFilter.GaussianBlur(1.2)))
    p=p.resize((2560,1440),Image.LANCZOS); p.save(C+'arka-2.webp',quality=86,method=5); p.crop((560,560,1120,1040)).save(K+'deneme/gecici/fragman/yama2.png'); p.crop((1500,620,2000,1080)).save(K+'deneme/gecici/fragman/yama3.png')
