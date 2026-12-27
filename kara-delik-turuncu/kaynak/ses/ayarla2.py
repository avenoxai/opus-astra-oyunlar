# İkinci düzey tablosu (bina, köprü, canlılar, düdük, Ay, tınk): python3 kaynak/ses/ayarla2.py
import re,subprocess,json,sys
p='kaynak/ses/malzeme.js'; s=open(p).read()
def d(a,b,n=1):
    global s
    assert a in s, a[:60]; s=s.replace(a,b,n)
open(p,'w').write(s)
subprocess.run(['node','kaynak/ses/duzey2.mjs'],check=True); sys.path.insert(0,'kaynak/ses'); from analiz import oku,olc
H={'cam-konma':-14,'bina-kirik':-8.5,'kopru-kirik':-8.5,'kedi-darbe':-17,'kedi-titre':-26,'guvercin-darbe':-19,'marti-darbe':-20,'duduk-darbe':-14,'korna-darbe':-18,'can-darbe':-19,'ayyuzu-kirik':-10,'son-darbe':-12,'aygel-darbe':-19,'ayyuzu-darbe':-13}
K={}
for l in json.load(open('deneme/gecici/ses/yeni/liste.json')):
    t,ti,b=l['ad'].rsplit('-',2); r=olc(oku(f"deneme/gecici/ses/yeni/{l['ad']}.wav")); K.setdefault(t+'-'+ti,[]).append((float(b),10**((H[t+'-'+ti]-r[2])/20),r[3]))
print({k:[(b,round(g,2),round(c)) for b,g,c in v] for k,v in K.items()})
g=lambda k:[round(float(__import__('numpy').interp(x,[b for b,_,_ in K[k]],[y for _,y,_ in K[k]])),3) for x in (.1,1,10,100)]
ek={'bina':{'kirik':g('bina-kirik')},'kopru':{'kirik':g('kopru-kirik')},'kedi':{'darbe':g('kedi-darbe'),'titre':g('kedi-titre')},'guvercin':{'darbe':g('guvercin-darbe')},'marti':{'darbe':g('marti-darbe')},'duduk':{'darbe':g('duduk-darbe')},'korna':{'darbe':g('korna-darbe')},'can':{'darbe':g('can-darbe')},'ayyuzu':{'kirik':g('ayyuzu-kirik'),'darbe':g('ayyuzu-darbe')},'aygel':{'darbe':g('aygel-darbe')},'son':{'darbe':g('son-darbe')}}
js='  Object.assign(DUZEY.cam, { konma: %s }); Object.assign(DUZEY, %s); DUZEY.bina.darbe = DUZEY.tas.darbe; DUZEY.bina.titre = DUZEY.tas.titre; DUZEY.kopru.titre = DUZEY.celik.titre;\n'%(json.dumps(g('cam-konma')),json.dumps(ek).replace('"',''))
s=open(p).read(); s=re.sub(r"  Object\.assign\(DUZEY\.cam.*\n",'',s); s=s.replace("  function kur(v, o, tohum) {",js+"  function kur(v, o, tohum) {",1); open(p,'w').write(s)
