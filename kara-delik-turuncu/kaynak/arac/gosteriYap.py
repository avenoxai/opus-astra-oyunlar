# Gösteri girdisi: ileri oyun (0..a), geri sarma (a..b), sonra aynı girdiyle yeniden ileri. python3 gosteriYap.py kaynak.json cikti.json a b sure
import json,sys
g=json.load(open(sys.argv[1]))['girdi']; a,b,sure=map(float,sys.argv[3:6]); f=[x for x in g if 'fare' in x]
L=[x for x in f if x['t']<a]+[{'t':a,'bas':'KeyR'},{'t':b,'birak':'KeyR'}]
L+=[{'t':round(x['t']+b+.4,2),'fare':x['fare']} for x in f if x['t']+b+.4<sure-.1]
json.dump({'sure':sure,'girdi':L},open(sys.argv[2],'w'),separators=(',',':')); print(len(L),'girdi')
