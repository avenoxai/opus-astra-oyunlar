# python3 kaynak/ses/analiz.py <klasor>  -> tablo; tepe/RMS dBFS, agirlik merkezi, -20/-60 dB sonum, kirpma, tiklama
import sys, json, numpy as np
def oku(p):
    b=open(p,'rb').read(); return np.frombuffer(b[44:],dtype='<f4').reshape(-1,2).astype(float)
def olc(x,fs=48000):
    m=x.mean(1); tp=np.abs(x).max(); k=int(fs*.01); n=len(m)//k; e=np.sqrt((m[:n*k].reshape(n,k)**2).mean(1)+1e-20); i=e.argmax(); ed=20*np.log10(e/e[i])
    def son(d):
        w=np.where(ed[i:]>d)[0]; return (w[-1]+1)*.01
    S=np.abs(np.fft.rfft(m*1.0))**2; f=np.fft.rfftfreq(len(m),1/fs); c=(S*f).sum()/S.sum(); cs=np.cumsum(S)/S.sum(); lo=f[np.searchsorted(cs,.1)]; hi=f[np.searchsorted(cs,.9)]
    ak=m[e.repeat(k).shape[0]*0:]; akt=e[e>e[i]*.1]; rms=20*np.log10(np.sqrt((akt**2).mean()))
    # K-agirligina yakin: 100 Hz alti ve ustu ayrimi
    W=S*(f>90)*np.where(f>2000,1.6,1); kw=10*np.log10(W.sum()/len(m)/(len(m)/2)/ (max(len(akt)*k,1)/len(m))+1e-20)
    return tp,rms,kw,c,lo,hi,son(-20),son(-60)
if __name__=='__main__':
    kok=sys.argv[1]; print(f"{'ses':24}{'tepe':>7}{'rms':>7}{'K':>7}{'merkez':>8}{'%10':>7}{'%90':>7}{'t20':>6}{'t60':>6}{'ms':>7}")
    for l in json.load(open(kok+'/liste.json')):
        x=oku(f"{kok}/{l['ad']}.wav"); tp,rms,kw,c,lo,hi,a,b=olc(x); print(f"{l['ad']:24}{20*np.log10(tp+1e-9):7.1f}{rms:7.1f}{kw:7.1f}{c:8.0f}{lo:7.0f}{hi:7.0f}{a:6.2f}{b:6.2f}{l['ms']:7.1f}")
