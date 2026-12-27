# python3 kaynak/ses/spektro.py cikti.png sutun sure dosya.wav...   -> etiketli log-frekans spektrogram panosu
import sys, numpy as np; from PIL import Image, ImageDraw
from scipy.signal import stft
def oku(p):
    b=open(p,'rb').read(); i=b.find(b'data')+8; f32=b[20]==3; ch=b[22]; a=np.frombuffer(b[i:len(b)-(len(b)-i)%(4*ch if f32 else 2*ch)],dtype='<f4' if f32 else '<i2').astype(float); a=a if f32 else a/32768; return a.reshape(-1,ch).mean(1)
def pano(x,W,H,sure,fs=48000,alt=30,ust=18000,ref=None):
    n=int(sure*fs); x=np.pad(x[:n],(0,max(0,n-len(x)))); nn=4096 if sure>6 else 2048; f,t,Z=stft(x,fs,nperseg=nn,noverlap=max(nn//2,nn-max(1,int(n/W))),nfft=8192); P=20*np.log10(np.abs(Z)+1e-9); fy=np.geomspace(ust,alt,H); yi=np.clip((fy/(fs/8192)),0,len(f)-2); a=yi.astype(int); d=(yi-a)[:,None]; Q=P[a]*(1-d)+P[a+1]*d; xi=np.linspace(0,Q.shape[1]-1,W).astype(int); Q=Q[:,xi]; m=(Q.max() if ref is None else ref); v=np.clip((Q-m+78)/78,0,1)[...,None]
    c=np.array([[0,0,0],[40,10,90],[170,30,90],[250,130,30],[255,250,200]]); s=v*4; k=np.clip(s.astype(int),0,3)[...,0]; r=s-k[...,None]; return Image.fromarray((c[k]*(1-r)+c[k+1]*r).astype(np.uint8))
if __name__=='__main__':
    o,col,sure=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]); F=sys.argv[4:]; W,H=(1800//col,230) if col>1 else (1800,520); rows=(len(F)+col-1)//col; G=Image.new('RGB',((W+4)*col,(H+4)*rows)); d=ImageDraw.Draw(G)
    for i,p in enumerate(F):
        X,Y=(i%col)*(W+4),(i//col)*(H+4); G.paste(pano(oku(p),W,H,sure),(X,Y)); d.text((X+6,Y+5),p.split('/')[-1][:-4],fill=(255,255,255))
        for hz in (100,1000,10000):
            y=Y+H*np.log(18000/hz)/np.log(600); d.line((X,y,X+8,y),fill=(120,255,255)); d.text((X+10,y-6),str(hz),fill=(120,255,255))
        for s in np.arange(1 if sure<8 else 5,sure,1 if sure<8 else 5): d.line((X+W*s/sure,Y+H-6,X+W*s/sure,Y+H),fill=(120,255,255))
    G.save(o)
