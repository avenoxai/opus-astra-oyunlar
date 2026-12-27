# tıklama arama: 14 kHz üstü enerjide 1 ms'lik sıçramalar + örnekler arası kopukluk; an listesi yazar
import sys,numpy as np; from scipy.signal import butter,sosfilt; sys.path.insert(0,'kaynak/ses'); from spektro import oku
for p in sys.argv[1:]:
    x=oku(p); s=sosfilt(butter(4,15000,'hp',fs=48000,output='sos'),x); n=48; e=np.abs(s[:len(s)//n*n]).reshape(-1,n).max(1); md=np.array([np.median(e[max(0,i-40):i+40]) for i in range(len(e))])+2e-5; r=e/md; w=np.where((r>14)&(e>.0006))[0]; g=[]
    for i in w:
        if not g or i-g[-1][0]>30: g.append((i,e[i]))
    print(p.split('/')[-1], 'tepe %.3f'%np.abs(x).max(), 'dc %.5f'%x.mean(), len(g), [f'{i/1000:.2f}:{v:.4f}' for i,v in g[:30]])
