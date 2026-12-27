# python3 kaynak/arac/gosteri2.py <bot.json> <cikti.json> <ileriBas> <sarBas> [sure] : ileriBas'a dek kayıtlı yol, sonra imleç hep ileride (durak yardımı yolu bulur), sarBas'ta R basılı kalır
import json,sys,math
kay,cik,a,b=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]); sure=float(sys.argv[5]) if len(sys.argv)>5 else 60
g=json.load(open(kay)); G=g['girdi'] if isinstance(g,dict) else g; F=[x for x in G if 'fare' in x and x['t']<a]
L=F[:]; x0,y0=F[-1]['fare'] if F else (.5,.4); t=a
while t<b: w=min(1,(t-a)/.8); L.append({'t':round(t,2),'fare':[round(x0+(.5+.05*math.sin(t*.8)-x0)*w,3),round(y0+(.24+.03*math.sin(t*1.3)-y0)*w,3)]}); t+=.2
L.append({'t':b,'bas':'KeyR'}); L.sort(key=lambda x:x['t']); json.dump({'sure':sure,'girdi':L},open(cik,'w')); print(cik,len(L),'girdi')
