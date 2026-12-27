# Düzey tablosu: her tür/tip için boy 0.1,1,10,100 m'de K-ağırlıklı düzeyi hedefe getirir; malzeme.js içindeki DUZEY satırını yazar.
import sys,json,subprocess,re,numpy as np; sys.path.insert(0,'kaynak/ses'); from analiz import oku,olc
H=dict(darbe=-16,kirik=-10.5,yutul=-16,titre=-19); subprocess.run(['node','kaynak/ses/duzey.mjs','deneme/gecici/ses/duzey'],check=True); L=json.load(open('deneme/gecici/ses/duzey/liste.json')); D={}
for l in L:
    tur,tip,b=l['ad'].split('-'); k=olc(oku(f"deneme/gecici/ses/duzey/{l['ad']}.wav"))[2]; D.setdefault(tur,{}).setdefault(tip,[]).append(round(float(np.clip(10**((H[tip]+(3 if tur in('kasik','cam') and tip=='darbe' else 0)-k)/20),.1,5)),3))
s=open('kaynak/ses/malzeme.js').read(); s=re.sub(r'const DUZEY = .*;\n','const DUZEY = '+json.dumps(D,separators=(',',':')).replace('"','')+';\n',s,count=1); open('kaynak/ses/malzeme.js','w').write(s); print(json.dumps(D))
