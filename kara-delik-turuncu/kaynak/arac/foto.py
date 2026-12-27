import json,sys,subprocess,glob,os
ad,liste=sys.argv[1:3]; L=json.load(open(liste)); k=sys.argv[3] if len(sys.argv)>3 else sorted(glob.glob(f'test/*-foto-{ad}'))[-1]; d=f'deneme/yokla/foto-{ad}'; os.makedirs(d,exist_ok=True)
for f in glob.glob(d+'/*.jpg'): os.remove(f)
t=0; F=[]
for i,o in enumerate(L):
    s=o.get('sure',1.5); c=t+s-min(.42,s*.45); t+=s; f=f'{d}/{i:02d}.jpg'; subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{c:.2f}','-i',k+'/kayit.mp4','-frames:v','1','-q:v','2',f]); F.append(f)
F=[f for f in F if os.path.exists(f)]; subprocess.run([sys.executable,'deneme/yokla/kolaj.py',f'{d}/kolaj.jpg','960','2',*F]); o=json.load(open(k+'/olcum.json')); print(k, len(F),'kare |', o.get('yukleme_ms'),'ms |',sorted(set(x[:160] for x in o.get('konsol',[]))))
