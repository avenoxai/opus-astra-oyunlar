import {duzen} from '../oyna/duzen.js'
import {Akis} from '../oyna/akis.js'
import {rast,kis,kar} from '../oyna/matematik.js'

// Noktaları eşit mesafeyle örnekler. Sadece sınıfın açık işlemlerini kullanır.
function yol(...n){
  let l=[0]
  for(let j=1;j<n.length;j++)l.push(l.at(-1)+Math.hypot(n[j].x-n[j-1].x,n[j].y-n[j-1].y))
  return u=>{
    const p=kis(u)*l.at(-1)
    let j=1
    while(j<l.length-1&&l[j]<p)j++
    const v=(p-l[j-1])/(l[j]-l[j-1]||1)
    return {x:kar(n[j-1].x,n[j].x,v),y:kar(n[j-1].y,n[j].y,v)}
  }
}
const ters=f=>t=>f(1-t)
const ote=(p,x=0,y=0)=>({x:p.x+x,y:p.y+y})
function bicimler(d) {
  const {i,kaynak:k,ay:m,es:e,akis:q,kapi:g,kilavuz:f,ikinci:h,W}=d
  let [a,b,c]=d.yildizlar
  const alt=f(0),son=f(1)
  const p={ok:h?[f,h]:[f]}
  p.okTersten=p.ok.map(ters)
  p.dogrudan=[yol(k,m)]
  if(i===0){
    p.tebesir=[yol(alt,m)]
    for(const z of [0.25,0.4,0.5,0.6,0.75,1]){
      const uc=ote(alt,d.dik?-63*z:104*z,d.dik?-44*z:-52*z)
      p['tebesir'+z]=[yol(uc,m)]
    }
    p.aydan=[yol(m,k)]
  }else if(i===1||i===2||i===5){
    p.yildizlar=[yol(k,a,b,c,m)]
    p.aktan=[yol(alt,a,b,c,m)]
    p.aydan=[yol(m,c,b,a,k)]
    p.aydanDuz=[yol(m,k)]
  }else if(i===3){
    p.nefese=[yol(k,q)]
    p.nefesYildizi=[yol(k,a,b)]
    p.nefesAlt=[yol(k,a,b,q)]
    p.yildizlar=[yol(k,a,b,c,m)]
    p.altUst=[yol(alt,a,b),yol(b,c,m)]
    p.aktan=[yol(alt,a,b)]
    p.yatay=[yol({x:W*.107,y:540},a,b)]
    p.aydan=[yol(m,c,b,a,k)]
  }else if(i===4){
    const [u,v]=g
    p.kapidan=[yol(k,u),yol(v,m)]
    p.yildizlar=[yol(k,a,u),yol(v,b,c,m)]
    p.yildizlarTersten=[yol(u,a,k),yol(m,c,b,v)]
    p.aktan=[yol(alt,a,u),yol(h(0),b,c,m)]
    p.ikinciMerkez=[f,yol(v,b,c,m)]
    p.ilkMerkez=[yol(k,a,u),h]
    p.tersSira=[h,f]
    p.tek=[yol(k,a,u,v,b,c,m)]
  }else if(i===6){
    p.ikiKaynak=[yol(k,m),yol(k,e)]
    p.ikiYildiz=[yol(k,a,m),yol(k,c,e)]
    p.ikiTepe=[yol(b,a,m),yol(b,c,e)]
    p.ikiTepeTers=[yol(b,c,e),yol(b,a,m)]
    p.tekKaynak=[yol(m,k,e)]
    p.tekTepe=[yol(m,b,e)]
    p.yildizlar=[yol(m,a,b,c,e)]
    p.tersAylar=[yol(e,c,b,a,m)]
    p.ikiOk=[t=>f(.51-.51*t),t=>f(.49+.51*t)]
    p.ikiAydan=[yol(m,a,b),yol(e,c,b)]
    p.solKanat=[yol(b,a,m)]
    p.sagKanat=[yol(b,c,e)]
  }
  return p
}
const yon={0:0,1:9,2:19,3:29,4:39,5:48,6:57}
function oyna(W,i,ad,opt={}){
  const {basla=1.8,bekle=10,sure=1.2,ara=.6,saat=yon[i],kurtar='',tohum=0,hata=0,merkez=0}=opt
  const d=duzen(W,i),a=new Akis(d)
  const R=rast(tohum+88128)
  const cizgiler=bicimler(d)[ad]
  const hz=60,ilk= Math.round(basla*hz)
  let kare=0
  const bitis=()=>!!a.doldu
  let ipucu=false, ilkip=-1
  function ilerle(t){
    while(kare<t&&!bitis()){
      a.ilerle(1/hz)
      const etkisiz=a.t-Math.max(a.sonCizgi,a.sonBasari,a.sonSil)
      const yarim=(d.kapi&&a.t-a.sonKapi<.36)||(d.es&&((a.oran(0)>.99)!==(a.oran(1)>.99)))
      const esik=yarim?4.15:6.0
      if(etkisiz>=esik&&a.izler.length>0&&!ipucu){ipucu=true;ilkip=a.t}
      if(d.akis){
        d.akis.x=(.515+.009*Math.cos((saat+a.t)*.72))*W
        d.akis.y=628+9*Math.sin((saat+a.t)*1.47)
      }
      kare++
    }
  }
  function ciz(f,z,j,yan=0) {
    const adet=Math.ceil(z*hz)
    const sap=()=>2*R()-1, x0=sap()*.022*W, x1=sap()*.022*W
    const y0=sap()*30,y1=sap()*22,kiv=sap()*26,dal=6.28*R()
    for(let s=0;s<=adet&&!bitis();s++){
      const v=s/adet,u=v*v*(3-2*v),p=f(u)
      const x=p.x+yan*(kar(x0,x1,u)+Math.sin(dal+14*u)*W*.0025)+merkez*W*Math.sin(Math.PI*u)
      const y=p.y+yan*(kar(y0,y1,u)+kiv*Math.sin(u*Math.PI)+Math.sin(dal+13*u)*5)
      if(s===0)a.basla(x,y)
      else a.uzat(x,y)
      ilerle(kare+1)
    }
  }
  ilerle(ilk)
  let iz=0
  for(const f of cizgiler){
    if(iz)ilerle(kare+Math.round(ara*hz))
    ciz(f,sure,iz++,hata)
  }
  const son=kare
  ipucu=false
  ilkip=-1
  ilerle(kare+Math.round(bekle*hz))
  const yuzde=()=>Math.round(100*a.doluluk)
  const yarim=[yuzde(),a.pay.slice(),a.puan,a.kapidan,a.sicrayan]
  if(kurtar&&!bitis()){
    if(kurtar==='sil'||kurtar==='geri'){
      if(kurtar==='geri')a.geri()
      else while(a.izler.length)a.geri()
      ilerle(kare+100)
    }
    if(d.es&&(a.oran(0)>.99)!==(a.oran(1)>.99)){
      ciz(a.oran(0)>.99?u=>d.kilavuz(.49+.51*u):u=>d.kilavuz(.51-.51*u),1.2,iz++)
    }else{
      if(!d.kapi||a.t-a.sonKapi>=.36)ciz(d.kilavuz,1.2,iz++)
      if(d.kapi){ilerle(kare+36);ciz(d.ikinci,1.2,iz++)}
    }
    ilerle(kare+600)
  }
  return {ad,i,W,gec:bitis(),bekleme:(kare-son)/hz,ilk:a.ilkAy>0?+(a.ilkAy-son/hz).toFixed(1):null,puan:a.puan,yildiz:a.yildiz.map(p=>p.t?'*':'_').join(''),yuzde:yuzde(),aylar:a.pay.slice(),kapi:a.kapidan,nefes:a.sicrayan,yut:a.yutulan,son:a.t-a.sonBasari,yarim,ipucu:ipucu?+(ilkip-son/hz).toFixed(1):null}
}
function yaz(r){
  console.log([r.i+1,r.W,r.ad,r.gec?'+'+r.bekleme.toFixed(1)+'sn':r.yuzde+'%',r.yildiz||'.',r.aylar.join('/'),r.kapi||r.nefes||'-',r.gec?'':'son:'+r.son.toFixed(1)].join(' '))
}
const [tur='ilk',bolum='3456',en='1778,462',n='8']=process.argv.slice(2)
for(const i of Array.from(bolum,Number))for(const W of en.split(',').map(Number)){
  const p=bicimler(duzen(W,i))
  if(tur==='sizinti'){
    const d=duzen(W,i),a=new Akis(d)
    let ilk=0,ikinci=0,kucuk=0,buyuk=0,don=0,onceK=0,sum=false
    for(let j=0;j<Number(n)*60;j++){
      a.ilerle(1/60)
      if(j%60===59){
        const buK=a.kapidan-onceK
        onceK=a.kapidan
        if(!j||j<=59||buK<kucuk)kucuk=buK
        if(buK>buyuk)buyuk=buK
      }
      if(j<6*60)continue
      if(a.t-a.sonKapi<.36)ikinci++
      else ilk++
      if(sum!==(a.t-a.sonKapi<.36))don++
      sum=a.t-a.sonKapi<.36
    }
    console.log('boş',W,'kapıdaki toplam',a.kapidan,'saniyede',kucuk,buyuk,'ilk ok',ilk,'ikinci ok',ikinci,'oran',Math.round(100*ikinci/(ilk+ikinci)),'değişim',don,'ay',a.toplam,'yıldız',a.puan)
  }
  if(tur==='ilk')for(const ad of Object.keys(p))yaz(oyna(W,i,ad))
  if(tur==='duzelt')for(const ad of Object.keys(p)){
    const r=oyna(W,i,ad,{kurtar:'ekle',bekle:7})
    if(r.yarim[0]>=100)continue
    const s=oyna(W,i,ad,{kurtar:'sil',bekle:7})
    console.log(i+1,W,ad,r.yarim[0]+'%',r.yarim[1].join('/'),'ekle',r.yuzde+'%',r.aylar.join('/'),'sil',s.yuzde+'%')
  }
  if(tur==='titreme')for(const ad of ['ok','yildizlar',...(i===4?['kapidan','aktan']:i===6?['ikiTepe','ikiKaynak','ikiYildiz']:i===3?['nefesYildizi','aktan']:i===5?['aktan','aydan','dogrudan']:[])]){
    if(!p[ad])continue
    let t=[]
    for(let j=0;j<Number(n);j++)t.push(oyna(W,i,ad,{tohum:j,hata:1,sure:.65+.135*(j%7),basla:.44+(j*31%100)*.03,saat:yon[i]+j*1.68}))
    const g=t.filter(x=>x.gec)
    console.log(i+1,W,ad,'tam',g.length+'/'+n,'üç yıldız',g.filter(x=>x.puan===3).length,'ortanca',g.sort((a,b)=>a.bekleme-b.bekleme)[Math.floor(g.length/2)]?.bekleme.toFixed(1),'kalan',t.map((x,j)=>x.gec?null:j+':'+x.aylar.join('/')+(x.ipucu===null?'?':'')).filter(Boolean).join(' '))
  }
  if(tur==='tepe')for(const ad of ['ok','yildizlar'])for(const m of [-.065,-.04,-.022,0,.022,.04,.065]){
    const r=oyna(W,i,ad,{merkez:m})
    console.log('tepe',W,ad,m,r.gec,r.aylar.join('/'),r.yildiz)
  }
  if(tur==='onar'){
    const ad=i===6?'ikiYildiz':i===4?'aktan':i===0?'tebesir0.5':'dogrudan'
    let kalan=0,yardim=0,duz=[0,0,0],ipuclar=[0,0,0],ayri=[0,0,0]
    for(let j=0;j<Number(n);j++){
      const opt={tohum:j,hata:1,sure:.65+.135*(j%7),basla:.44+(j*31%100)*.03,saat:yon[i]+j*1.68}
      const r=oyna(W,i,ad,opt)
      if(r.gec)continue
      if(r.ipucu!==null)yardim++
      kalan++
      const sonuclar=['ekle','geri','sil'].map((kurtar,k)=>{
        const s=oyna(W,i,ad,{...opt,kurtar})
        if(s.gec){
          duz[k]++
          if(r.ipucu!==null)ipuclar[k]++
        }
        if(s.puan===3&&s.gec)ayri[k]++
        return s.yuzde
      })
      console.log(i+1,W,j,r.aylar.join('/'),r.ipucu??'yok',sonuclar.join('/'))
    }
    console.log(i+1,W,ad,'toplam',n,'takılan',kalan,'yardım',yardim,'ekleme/tek geri/hepsi geri',duz.join('/'),'ipucuna erişip çözen',ipuclar.join('/'),'üç yıldızla düzelen',ayri.join('/'))
  }
}
