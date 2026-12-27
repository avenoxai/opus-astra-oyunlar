# python3 kaynak/arac/gosteri.py <bot.json> <cikti.json> <sarBas> <sarSon> [sure] : bot yolunu oynar, sarBas'ta geri sarar, sarSon'da bırakır, baştan yeniden başlar
import json,sys
kay,cik,a,b=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]); sure=float(sys.argv[5]) if len(sys.argv)>5 else 60
g=json.load(open(kay)); G=g['girdi'] if isinstance(g,dict) else g; F=[x for x in G if 'fare' in x]
L=[x for x in F if x['t']<a]+[{'t':a,'bas':'KeyR'},{'t':b,'birak':'KeyR'}]+[{'t':round(x['t']+b+.5,2),'fare':x['fare']} for x in F if x['t']+b+.5<sure]
L=[{'t':.08,'fare':[.5,.84]},{'t':.35,'basili':True},{'t':.5,'basili':False}]+[x for x in L if x['t']>.5]
L.sort(key=lambda x:x['t']); json.dump({'sure':sure,'girdi':L},open(cik,'w')); print(cik,len(L),'girdi')
