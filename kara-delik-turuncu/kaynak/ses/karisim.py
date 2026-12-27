# Karışım denetimi: python3 kaynak/ses/karisim.py kayit.wav [olay.json]  -> yarım saniyelik düzey, bant dağılımı (küçük hoparlör payı), vuruş belirginliği (crest), olay-ses eşleşmesi
import sys,json,numpy as np; sys.path.insert(0,'kaynak/ses'); from spektro import oku
from scipy.signal import butter,sosfilt
x=oku(sys.argv[1]); fs=48000; n=fs//2; B=[(20,90),(90,250),(250,800),(800,2500),(2500,7000),(7000,16000)]
S=[sosfilt(butter(4,b,'bp',fs=fs,output='sos'),x) for b in B]; tot=np.array([10*np.log10((s**2).mean()+1e-12) for s in S]); print('bant dB', dict(zip([f'{a}-{b}' for a,b in B],tot.round(1))), ' pes payı %.0f%%'%(100*10**(tot[0]/10)/sum(10**(tot/10))))
e=np.array([10*np.log10((x[k:k+n]**2).mean()+1e-12) for k in range(0,len(x)-n,n)]); tp=np.array([20*np.log10(np.abs(x[k:k+n]).max()+1e-9) for k in range(0,len(x)-n,n)]); print('rms ',' '.join('%.0f'%v for v in e)); print('tepe-rms',' '.join('%.0f'%v for v in tp-e))
if len(sys.argv)>2:
    J=json.load(open(sys.argv[2])); t0=J['m'][0][0]; h=sosfilt(butter(2,400,'hp',fs=fs,output='sos'),x); w=240; env=np.sqrt(np.convolve(h**2,np.ones(w)/w,'same'))[::w]; ls=[]
    L=[(t-t0,m[1]) for t,m in J['m'] if m[0]=='o' and m[1]['tip'] in('kirik','konma')]
    for t,o in L:
        k=int(t*fs/w); a=env[max(0,k-8):k].mean()+1e-6 if k>8 else 1e-6; b=env[k:k+16]; ls.append((20*np.log10(b.max()/a),(np.argmax(b))*w/fs*1000,t,o['tur'],o['boy']))
    if ls: d=np.array([l[0] for l in ls]); print(len(ls),'kırılma; duyulur sıçrama (>4 dB): %d%%, ortanca %.1f dB, ortanca gecikme %.0f ms'%(100*(d>4).mean(),np.median(d),np.median([l[1] for l in ls])))
