import {duzen} from '../oyna/duzen.js'
import {Akis} from '../oyna/akis.js'
import {ipucu} from '../oyna/yardim.js'
import {rast,kis,kar} from '../oyna/matematik.js'

// Oyuncunun gördüğü nesnelerin üzerinden çizilen kırık çizgiler.
const hat=(...v)=>{
  const boy=[0]
  for(let i=1;i<v.length;i++)boy.push(boy.at(-1)+Math.hypot(v[i].x-v[i-1].x,v[i].y-v[i-1].y))
  return t=>{
    let j=1,l=kis(t)*boy.at(-1)
    while(j<boy.length-1&&boy[j]<l)j++
    const u=(l-boy[j-1])/(boy[j]-boy[j-1]||1)
    return {x:kar(v[j-1].x,v[j].x,u),y:kar(v[j-1].y,v[j].y,u)}
  }
}
const ters=f=>t=>f(1-t)
const kay=(p,x=0,y=0)=>({x:p.x+x,y:p.y+y})
const kavis=(f,y=0,x=0)=>t=>kay(f(t),x*Math.sin(t*Math.PI),y*Math.sin(t*Math.PI))
function formlar(d){
  const {W,olcek:s,kaynak:k,ay:m,es:e,akis:q,kilavuz:f,ikinci:h,i}=d
  const [a,b,c]=d.yildizlar,[u,v]=d.kapi||[]
  const t=f(0),z=f(1),alt=kay(k,0,80*d.yon),cikis=v&&kay(v,0,95*d.yon)
  const p={ok:h?[f,h]:[f],duz:[hat(k,m)],bos:[]}
  p.ters=p.ok.map(ters)
  if(i===0){
    const oran=Math.min(1,W*.00155)
    const govde=kay(t,-88*oran,-62*oran)
    Object.assign(p,{uctan:[hat(t,m)],uclar:[hat(t,z)],govde:[hat(govde,m)],govdeYari:[hat(hat(govde,t)(.5),m)],alttan:[hat(alt,m)],yukari:[kavis(hat(t,m),-54*s)],asagi:[kavis(hat(t,m),54*s)],duzAsagi:[kavis(hat(k,m),54*s)],aydan:[hat(m,k)]})
    for(const katsayi of [.55,.65,.75,.85,.95])p['tut'+katsayi]=[hat(hat(t,govde)(katsayi),m)]
  }else if(i===1){
    Object.assign(p,{cati:[hat(m,a,b,c,e)],catiTers:[hat(e,c,b,a,m)],ikiKol:[hat(k,a,m),hat(k,c,e)],ikiTepe:[hat(b,a,m),hat(b,c,e)],tekTepe:[hat(m,b,e)],ucVurus:[hat(k,b),hat(b,a,m),hat(b,c,e)]})
  }else if(i===2||i===5){
    Object.assign(p,{yildiz:[hat(k,a,b,c,m)],aydan:[hat(m,c,b,a,k)],alttan:[hat(alt,a,b,c,m)],kisa:[hat(alt,a,b,c,z)],yukari:[kavis(hat(k,a,b,c,m),-36*s)],asagi:[kavis(hat(k,a,b,c,m),36*s)],ortadan:[hat(k,b,m)],sonradan:[hat(a,b,c,m)],ikiVurus:[hat(k,a,b),hat(b,c,m)]})
  }else if(i===3||i===4){
    const hedef=i===3?q:m,ilk=hat(k,a,u),son=i===3?hat(v,b,q):hat(v,b,c,m),bit=i===3?[b,q]:[b,c,m]
    Object.assign(p,{yildiz:[ilk,son],alttan:[hat(alt,a,u),hat(cikis,...bit)],kapi:[hat(k,u),hat(v,hedef)],cikisOnce:[son,ilk],tersten:[ters(ilk),ters(son)],tek:[hat(k,a,u,v,...bit)],ilkOk:[f,son],sonOk:[ilk,h]})
    if(i===3)p.tepeden=[ilk,hat(v,b,kay(q,0,-70))]
    p.kacinci=[kavis(hat(k,u),0,54*s),son]
    p.icten=[kavis(hat(k,u),0,-54*s),son]
    p.ikinciDuz=[ilk,hat(v,hedef)]
    p.bas=[ilk]
    p.giris=[f]
    p.cikis=[h]
  }else{
    const ilk=hat(k,a,u),sol=hat(v,b,m),sag=hat(v,c,e),tepe={x:W*.5,y:214}
    Object.assign(p,{ucVurus:[ilk,sol,sag],sagOnce:[ilk,sag,sol],cikisOnce:[sol,sag,ilk],tersUc:[ters(ilk),ters(sol),ters(sag)],merkezCati:[ilk,hat(m,b,v,c,e)],altCati:[ilk,hat(m,b,tepe,c,e)],alttan:[hat(alt,a,u),hat(cikis,b,m),hat(cikis,c,e)],duzKollar:[hat(k,u),hat(v,m),hat(v,e)],ikiTepe:[ilk,hat(tepe,b,m),hat(tepe,c,e)],ilkOk:[f,sol,sag],sonOk:[ilk,h],alttanOk:[f,hat(tepe,b,m),hat(tepe,c,e)],kisa:[ilk,hat(v,b),hat(v,c)],sol:[ilk,sol],sag:[ilk,sag],eksik:[hat(k,u),sol,sag],catiTers:[ilk,hat(e,c,v,b,m)]})
    for(const katsayi of [-64,-32,0,32,64]){
      p['giris'+katsayi]=[kavis(hat(k,u),katsayi*s),hat(m,b,v,c,e)]
      p['girisOk'+katsayi]=[kavis(hat(k,u),katsayi*s),h]
      p['sag'+katsayi]=[ilk,sol,kavis(hat(v,e),katsayi*s)]
      p['tepe'+katsayi]=[ilk,hat(m,b,kay(tepe,katsayi*s),c,e)]
    }
    p.tek=[hat(k,a,u,v,b,m),sag]
    p.son=[sag]
    p.bas=[ilk]
    p.giris=[f]
    p.cikis=[h]
    p.bitir=[h]
    p.solBitir=[sol]
    p.sagBitir=[sag]
    p.basSol=[ilk,sol]
  }
  return p
}

const yuz=x=>Math.round(100*x)
export function oyna(W,i,ad,opt={}){
  const {basla=1.45,bekle=12,sure=1.14,ara=.57,saat=35,tohum=0,hata=0,kurtar='',oran=1,ozel}=opt
  const d=duzen(W,i,true)
  d.sinir*=oran
  const a=new Akis(d),R=rast(tohum+88128),p=formlar(d)
  const cizgiler=ozel?ozel(d,p,{hat,kavis,kay}):p[ad],hz=60
  let kare=0,kirpik=0
  const gecit=[0]
  const ileri=t=>{
    const bit=kare+Math.round(hz*t)
    while(kare<bit&&!a.doldu){
      a.ilerle(1/hz)
      gecit.push(a.kapidan)
      if(d.akis){
        d.akis.x=(.515+.009*Math.cos((saat+a.t)*.72))*W
        d.akis.y=628+9*Math.sin((saat+a.t)*1.47)
      }
      kare++
    }
  }
  function ciz(f,yan=0){
    const adet=Math.ceil(sure*hz),sap=()=>2*R()-1
    const x0=sap()*.014*W,x1=sap()*.014*W,y0=sap()*19,y1=sap()*17,kiv=sap()*16,dal=6.28*R()
    for(let s=0;s<=adet&&!a.doldu;s++){
      const v=s/adet,u=v*v*(3-2*v),q=f(u)
      const x=q.x+yan*(kar(x0,x1,u)+Math.sin(dal+14*u)*W*.0025)
      const y=q.y+yan*(kar(y0,y1,u)+kiv*Math.sin(u*Math.PI)+Math.sin(dal+13*u)*4)
      if(!s){if(!a.basla(x,y))return}
      else a.uzat(x,y)
      ileri(1/hz)
    }
  }
  const say=()=>{
    const {ikinci,tekAy,geri}=ipucu(a)
    return {
      tam:!!a.doldu,zaman:+a.t.toFixed(2),
      yildiz:a.yildiz.map(z=>z.t?'*':'_').join(''),
      ay:d.aylar.map((_,j)=>yuz(a.oran(j))).join('/'),pay:a.pay.slice(),
      kalan:yuz(a.tebesir),tuken:!a.tebesir,
      kapi:a.kapidan,nefes:a.sicrayan,yut:a.yutulan,
      cizgi:a.izler.length,son:a.izler.at(-1)?.noktalar.at(-1),
      ikinci,tek:tekAy,geri,
      saniye:+(a.t-Math.max(a.sonCizgi,a.sonBasari,a.sonSil)).toFixed(2)
    }
  }
  ileri(basla)
  for(const f of cizgiler){
    if(kirpik++)ileri(ara)
    ciz(f,hata)
  }
  const ilk=say()
  ileri(bekle)
  const once=say(),adim=[],oneriler=[]
  once.sonGecen=gecit.at(-1)-(gecit.at(-32)||0)
  if(kurtar&&!a.doldu){
    for(const komut of kurtar.split(',')){
      if(a.doldu)break
      if(komut==='yardim'){
        for(let j=0;j<6&&!a.doldu;j++){
          const hazir=ipucu(a)
          const bek=hazir.geri?4.2:a.sonSil>=a.sonCizgi?6.2:hazir.ikinci||hazir.tekAy?9.5:11.4
          ileri(Math.max(0,bek-say().saniye))
          if(a.doldu)break
          const {f,geri,ikinci,tekAy}=ipucu(a)
          const isim=geri?'geri':tekAy?f(1).x>W*.5?'sağ':'sol':ikinci?'çıkış':'giriş'
          oneriler.push(isim)
          if(geri)a.geri()
          else ciz(f)
          ileri(ara)
          adim.push(say())
        }
        continue
      }
      if(komut==='geri')a.geri()
      else if(komut==='hepsi')while(a.izler.length)a.geri()
      else if(komut==='bekle')ileri(bekle)
      else if(komut==='ipucu'){
        const {f,geri}=ipucu(a)
        if(geri)a.geri()
        else ciz(f)
      }else for(const f of p[komut]){ileri(ara);ciz(f)}
      ileri(ara);adim.push(say())
    }
    ileri(bekle)
  }
  return {W,i,ad,ilk,once,adim,oneriler,...say()}
}
function oz(r){
  const sonuc=r.tam?'+'+r.zaman.toFixed(1)+(r.tuken?'!':''):[r.ay,r.yildiz,r.kalan].join(':')
  return r.oneriler.length?sonuc+'('+r.oneriler.join(',')+')':sonuc
}
// Sırasıyla sıfırdan başlayan bölüm dizinleri, ekran enleri, çizim adları ve seçenekler.
// node gelistir/sinama/oyuncu-gece.mjs 6 462,750,1150 sol,sag,tepe32 '{"kurtar":"yardim"}'
if(process.argv[1]?.endsWith('oyuncu-gece.mjs')){
  const [num='0,5,6',gen='462,562,750,1000,1080,1150,1333,1778',sec='ok,duz',ayar='{}']=process.argv.slice(2)
  const opt=JSON.parse(ayar)
  const W=gen.split(',').map(Number)
  for(const i of num.split(',').map(Number)){
    console.log(i+1,...W)
    for(const ad of (sec==='*'?Object.keys(formlar(duzen(W[0],i,true))):sec.split(','))){
      let sat=[]
      for(const w of W){
        const r=oyna(w,i,ad,opt)
        if(opt.ayrinti)console.log(JSON.stringify(r))
        sat.push(oz(r))
      }
      console.log(ad,...sat)
    }
  }
}
