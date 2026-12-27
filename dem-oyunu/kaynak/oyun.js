// Oyunun kendisi. Tek kural: büyük olan küçüğü yutar, kendi geçmişin dahil.
// Zamanı geri sarınca şehir geri gelir, sen büyük kalırsın, az önceki halin
// yankı olarak aynı yolu yeniden yürür. Burada DOM yok, Node içinde de koşar.
import {ilkBahce,begonvilKur,bahceAdim} from './begonvil.js'
import {ucurtmaKur,ilkUcurtma,ucurtmaAdim} from './ucurtma.js'
import {sebekeyiKur} from './kesinti.js'
import {uzayKur,ucusAdim,uzayAlanlari} from './uzay.js'
import {koruAdim} from './koru.js'
import {kirp,kaydir,yumusak,tohumlu} from './bicim.js'
import {caddeKur,caddeAdim} from './cadde.js'
import {ilkPati,patiAdim} from './pati.js'
import {uzakKur} from './uzak.js'
import {yanalKur} from './yan.js'
import {verici} from './verici.js'
import {kentKur,kentGuncelle} from './kent.js'
import {yukseklik,deniz} from './harita.js'
import {sofra,sofraAdim,bardakKonumu} from './sofra.js'
import {AYAR,OLCEK,GUCLER} from './ayar.js'
const BEREKET=OLCEK.map(a=>a.bereket)
import {ekYemek} from './yemek.js'
import {avKur,avAdim} from './av.js'
import {kameraAdim,kameraKur} from './kamera.js'

const {hypot,min,max,sqrt,exp,sin,cos,atan2,abs,PI}=Math
export const dt=1/60
const tur={cam:1,ahsap:2,tas:3,celik:4,su:5,kagit:6,yesil:7,toz:8,uzay:9}
// Zaman geri aktığında dünyayla birlikte geri dönen alanlar. Oyuncunun
// kendi alanları bu listede yok: büyüklüğün, yerin ve puanın sende kalır.
const dunyaAlanlari=['t','kacis','yaklas','zil','tramz','kiyi','sinyal','catladi','kutup','bitirdi',...Object.keys(ilkBahce),...Object.keys(ilkUcurtma),...Object.keys(ilkPati)]

export function dunyaKur(motor){
  const liste=[]
  function koy(ad,x,y,z,boy,esik,kazanc,madde,opt={}){
    const n={es:false,id:liste.length+1,ad,x,y,z,boy,esik,kazanc,madde,m:tur[madde]||0,a:0,s:1,cek:0,sure:.75,bas:Infinity,
      ger:0,gerT:-9,catlak:0,g:0,...opt}
    liste.push(n)
    return n
  }
  const kur={koy}
  sofra(motor,kur)
  begonvilKur(motor,kur,liste)
  caddeKur(motor,kur)
  uzakKur(motor)
  yanalKur(motor,kur)
  kentKur(motor,kur)
  uzayKur(motor,kur)
  motor.ekle('verici',verici())
  const tx=7919,tz=-206
  kur.verici=koy('verici',tx,yukseklik(tx,tz)-17,tz,366,171,128,'celik',{cek:.16,sure:2.61,kiyi:true})
  ucurtmaKur(motor,kur)
  ekYemek(motor,kur,liste)
  avKur(motor,kur,liste)
  const masalar=liste.filter(o=>o.ad==='masa')
  for(const o of liste)if(o.y>=.76&&o.y<.77)
    o.alti=masalar.find(a=>hypot(o.x-a.x,o.z-a.z)<.41)
  const temel=liste.filter(o=>!o.eski)
  for(const a of kur.adalar){
    let buyuk=0
    for(const o of a.nesneler)buyuk=max(buyuk,o.boy)
    a.buyuk=buyuk
  }
  for(const o of liste){
    o.x0=o.x;o.y0=o.y;o.z0=o.z;o.a0=o.a
    o.g=o.besin||AYAR.besin(o)
    if(o.ad==='sandalye')o.esik=min(o.esik,.265)
    // Simitçi bahçenin sonu değil son basamağı olsun: yenince sokağa taşırır.
    if(o.ad==='tezgah')o.esik*=.78
  }
  // Her ölçeğin göze kestirilecek bir büyüğü var. Adalardakiler de sayılır.
  kur.hedefler=OLCEK.map(O=>!O.hedef?[]:O.hedef==='ay'?[kur.ay]:liste.filter(o=>o.ad===O.hedef&&(o.ana||O.hedef==='tezgah'||O.hedef==='vapur')))
  kur.devler=new Set(kur.hedefler.slice(0,6).flat())
  return {kur,liste,temel}
}

export function oyunKur(motor,ses,ayar={}){
  const A={...AYAR,...ayar}
  const {kur,liste,temel}=dunyaKur(motor)
  const akis=[]            // yutulanlar, zaman sırasıyla
  const catlaklar=[]       // çatlatmalar, zaman sırasıyla
  const kayit=[]           // dünya alanları, döngü başından beri adım adım
  const iz=[]              // oyuncunun izi: x,z,y,alan,cek
  let izOlay=[]            // oyuncunun döngüdeki yutma ve çatlatmaları
  const gelen=[]           // yolda olan kütle
  const yol=[]             // turun seyrek izi: bütün yolculuğu geri sarmak için
  // Son yutulan gösterişli şeyler: yaprağı, köpüğü ya da ışıkları deliğin çevresinde döner.
  const girdaplar=[]
  const yaprakli=/^agac/,cicekli=/^(saksi|avSaksi|ciceklik|avElArabasi|korkuluk)/,denizde=/^(avSandal|avYelkenli|avSamandira|avRomorkor|avKoster|avMavna|avTanker|avFeribot|avYuzerVinc|taka|balikci|vapur|yukGemisi)/,isikli=/^(ev|yan|semt|yali|kule|galata|kiz|ayasofya|sultanahmet|ortakoy|kopru|avLimanVinc)/
  function girdap(o,d){
    if(o.boy<d*.34)return
    const g=yaprakli.test(o.ad)?{tur:0,renk:[.34,.56,.09]}:cicekli.test(o.ad)?{tur:0,renk:[.92,.09,.16]}:denizde.test(o.ad)?{tur:1,renk:[.74,.92,1.05]}:isikli.test(o.ad)&&o.boy>d*.5?{tur:2,renk:[2.3,1.25,.42]}:null
    if(!g)return
    g.o=o;girdaplar.push(g)
    if(girdaplar.length>7)girdaplar.shift()
  }
  let basamak=0,kalan=0,donguBas=0,bekGeri=false,bekYeni=false,bekCek=false,donguZirve=0,dalgaEski,ogren=ayar.ogren??true,basGuc=null,acikGuc=ayar.acikGuc??6
  let ras=tohumlu(1)
  const s={}
  const olaylar=s.olaylar=[]
  const sebekeler=s.sebeke=sebekeyiKur()
  const olay=(ad,x={})=>olaylar.push({ad,...x})

  function ilk(tohum){
    ras=tohumlu(tohum*7919+13)
    girdaplar.length=0
    while(akis.length)geriAl(akis.pop())
    while(catlaklar.length)catlaklar.pop().o.catlak=0
    koruAdim({t:-1},kur,true)
    for(const o of liste){o.ger=0;o.gerT=-9;o.catlak=0;o.vurT=-9;o.iki=0;o.asil=0;if(!o.oynar){o.x=o.x0;o.y=o.y0;o.z=o.z0;o.a=o.a0}}
    basamak=0;kalan=0;donguBas=0;donguZirve=0
    bekGeri=bekYeni=bekCek=false
    kayit.length=iz.length=gelen.length=olaylar.length=yol.length=0;izOlay=[]
    const O=OLCEK[0]
    Object.assign(s,ilkUcurtma,ilkBahce,ilkPati,{
      tohum,t:0,x:-.104,y:.795,z:.063,cap:O.d0,alan:O.d0*O.d0,vx:0,vz:0,hiz:0,
      // Tur
      evre:'oyun',sure:0,olcek:0,d0:O.d0,d1:O.d1,basladi:false,ilk:-1,bitti:null,
      aclik:0,tok:1,cekim:0,dolum:0,atilma:0,atX:0,atZ:0,basili:false,yonX:0,yonZ:-1,girdi:0,
      zincir:0,zincirS:-9,enZincir:0,puan:0,skor:0,yutulan:0,enBuyuk:O.d0,birlesme:0,sarmaSay:0,kilpayi:0,
      guc:{},gucler:[],tanitim:null,nefes:null,nefesKul:false,cekTut:0,basSure:0,basOnce:false,secim:null,secimT:0,secimGel:false,artciT:-9,esVurT:-9,riskT:-9,kalkan:0,donma:0,yavas:1,
      tramBas:undefined,tramHiz:0,rakipSay:0,rakipYut:0,ikiEl:0,enIyiPay:0,denkT:-9,tehlike:0,
      // Geri sarma ve yankı
      sarma:null,dolu:0,esVar:false,esX:0,esY:0,esZ:0,esCap:0,esAlan:0,esCek:0,esAtim:0,esSu:0,esBas:-1,esI:0,esN:0,esIz:null,esOlay:null,esO:0,
      hedef:null,rakip:null,rakipT:0,esTon:0,ezikT:-9,dokunmaz:0,
      esVx:0,esVz:0,esYenen:0,esPay:new Set(),calinan:0,olcekSure:0,esYas:0,esKovala:0,esBuyuk:false,gectiT:-9,asili:0,tutundu:false,hazirSar:false,sarRisk:0,ders:null,dersBitti:false,devT:-9,devSay:0,yardP:0,yardX:0,yardZ:0,nisanP:0,nisanX:0,nisanZ:0,esPuan:0,esZirve:0,yakin:0,cagriT:-9,
      // Büyüme vuruşu
      buyume:null,buyumeYas:9,gucGec:0,buyukSar:null,dondu:false,supur:null,tutulan:0,geriyor:0,dalgaT:undefined,kam:null,L:O.d0*O.uzak,
      // Eski görüntü katmanlarının okuduğu alanlar
      bakis:0,catladi:0,kutup:0,sinyal:0,tramYani:1,darbe:0,ters:0,kuleOdak:1,vapurBak:0,galataBak:0,kopruBak:0,
      dem:0,kor:0,celik:0,tas:0,askida:0,ux:0,uz:0,kx:0,kz:0,kacis:-1,yaklas:-1,zil:0,tramz:-42,dusus:0,agir:0,
      kiyi:-1,rota:0,kot:0,su:0,donme:0,acim:0,isi:0,egri:0,bitirdi:0,don:0,kadraj:O.d0,asma:0,gerilim:0,tramBak:0,
      tutus:-1,dalga:-1,dalgaYasi:-1,yorunge:0,aciC:0,vurusX:0,vurusZ:0,sonCap:0,sonEsCap:0,kayip:0,sarsinti:0,vurus:0,kaymaX:0,kaymaZ:0,yUzay:0
    })
    kameraKur(s)
    kur.tram.z=s.tramz
    kentGuncelle(s,kur)
    turKaristir()
    kaydet()
    kameraAdim(s,kur,0,1.77,true)
    goruntuAlanlari()
  }

  // Her tur eşyaların yeri biraz oynar, aralara başka sürprizler düşer.
  function turKaristir(){
    if(kur.karistir)kur.karistir(s,ras,kur,liste)
  }
  function geriAl(o){
    if(o.bas!==Infinity)sebekeler.degistir(o,-1)
    o.bas=Infinity;o.es=false
  }
  function kaydet(){
    const i=basamak-donguBas
    let a=kayit[i]
    if(!a)a=kayit[i]=new Float64Array(dunyaAlanlari.length)
    for(let k=0;k<dunyaAlanlari.length;k++)a[k]=s[dunyaAlanlari[k]]
    iz[i]=[s.x,s.z,s.y,s.alan,s.cekim,s.vx,s.vz]
    if(s.alan>donguZirve)donguZirve=s.alan
  }
  // Döngü en çok pencere kadar uzar. Eskiyen baştan düşer.
  function pencereKaydir(){
    const n=basamak-donguBas,en=Math.round((A.pencere+(s.guc.kurma?6:0))*60)
    if(n<=en+30)return
    // Son lokma hep döngünün içinde kalır: aç kalan da geri sarabilsin.
    let at=n-en
    if(izOlay.length)at=min(at,Math.floor(izOlay.at(-1).t*60)-3-donguBas)
    if(at<=0)return
    kayit.splice(0,at);iz.splice(0,at);donguBas+=at
    const t0=donguBas*dt
    while(izOlay.length&&izOlay[0].t<t0)izOlay.shift()
    donguZirve=0;for(const p of iz)if(p[3]>donguZirve)donguZirve=p[3]
  }
  function donguBaslat(){
    donguBas=basamak;donguZirve=0
    kayit.length=iz.length=0;izOlay=[]
    kaydet()
  }
  function yolYaz(){
    while(yol.length&&yol.at(-1)[0]>=s.t)yol.pop()
    if(!yol.length||s.t-yol.at(-1)[0]>=.099)yol.push([s.t,s.x,s.z,s.y,s.cap,s.d0,s.olcek,s.d1])
  }
  // Ay da yutulunca oyuncu son kez geri sarar: bütün şehir birkaç saniyede
  // yerine döner, delik küçüle küçüle masaya, hala sıcak çaya iner.
  let geriPay=null
  function buyukSar(){
    if(s.buyukSar||s.dondu||s.bitti?.sonuc!=='kazandi'||yol.length<9)return false
    // Boyun hızla değiştiği yerler, en çok da Ay'dan şehre iniş, daha uzun sürer.
    geriPay=new Float64Array(yol.length)
    for(let i=1;i<yol.length;i++)geriPay[i]=geriPay[i-1]+1+A.geriBoy*yol.length*min(1,Math.abs(Math.log(yol[i][4]/yol[i-1][4])))
    s.buyukSar={u:0,n:yol.length-1,sure:A.buyukSarSure}
    s.ters=1;s.rakip=null;s.esVar=false;s.esCap=0;s.supur=null
    olay('buyukSar',{})
    return true
  }
  function buyukSarAdim(){
    const b=s.buyukSar
    b.u=min(1,b.u+dt/b.sure)
    // Önce ağır kalkar, şehirde hızlanır, masaya yaklaşırken yavaşlar.
    const e=b.u<1?1-Math.pow(1-yumusak(-.12,1.02,b.u),1.6):1
    const q=(1-e)*geriPay[b.n]
    let i=b.i??b.n-1
    while(i>0&&geriPay[i]>q)i--
    b.i=i
    const f=kirp((q-geriPay[i])/(geriPay[i+1]-geriPay[i])),a=yol[i],c=yol[i+1]
    const kar=j=>kaydir(a[j],c[j],f),lg=j=>exp(kaydir(Math.log(a[j]),Math.log(c[j]),f))
    const once=s.t
    s.t=max(0,kar(0));s.cap=lg(4);s.alan=s.cap*s.cap;s.d0=lg(5);s.d1=a[7];s.olcek=a[6]
    s.x=kar(1);s.z=kar(2);s.y=kar(3);s.yUzay=s.y
    while(akis.length&&akis.at(-1).bas>s.t+1e-9)geriAl(akis.pop())
    while(catlaklar.length&&catlaklar.at(-1).t>s.t+1e-9){const k=catlaklar.pop();k.o.catlak=k.once}
    // Dünyanın kendi hareketleri: kediler, martılar, tramvay da başa döner.
    if(s.kiyi>s.t)s.kiyi=-1
    if(s.yaklas>s.t)s.yaklas=-1
    if(s.kacis>s.t)s.kacis=-1
    for(const k of Object.keys(ilkBahce))if(s[k]>s.t)s[k]=-1
    if(s.ucKop>s.t)Object.assign(s,ilkUcurtma)
    s.dusus=kur.masa.bas===Infinity?0:1
    koruAdim(s,kur,true);kentGuncelle(s,kur);avAdim(s,kur);tramCiz()
    s.vx=s.vz=0;s.ters=1;s.darbe*=.95;s.donme-=dt*2.2
    s.hizT=(once-s.t)/dt
    if(b.u<1)return
    s.buyukSar=null;s.dondu=true;s.ters=0;basamak=0;s.t=0;s.basladi=false;s.kapandi=0
    olay('dondu',{})
  }
  const donguSure=()=>(basamak-donguBas)*dt

  // ---- Yutma ----
  const zincirPayi=()=>s.zincir>=3&&s.sure-s.zincirS<A.zincirSure*(s.guc.zincirci?1.6:1)?max(0,.5-.5*(s.zincir-3)/A.zincirTok):1
  const esikOran=o=>o.esik*(1-o.catlak)
  const agizCap=()=>s.cap*(s.guc.agiz?1.22:1)
  function yut(o,es,dalga=false){
    if(o.bas!==Infinity)return
    o.bas=s.t;o.es=es
    akis.push(o)
    sebekeler.degistir(o,1)
    girdap(o,es?s.esCap:s.cap)
    if(o===kur.masa)for(const n of temel)if(n.alti===o&&n.bas===Infinity)yut(n,es,dalga)
    // Kırıntı ile gerçek av ayrı: zinciri ve tadı yalnız gözle seçilen av kurar.
    const b=(ayar.bereket||BEREKET)[s.olcek]
    const kim=es?s.esCap:s.cap,kirinti=o.boy<kim*A.kirinti&&!o.ana
    // Şehirde mahalle mahalle ev yutmak da doyurur: uzun zincir boya yansısın.
    const ev=o.eski&&s.olcek>3?A.evPay[s.olcek-4]:kirinti?A.kirintiPay:1
    const kazanc=min((o.ana?.9:.4)*(es?s.esAlan:s.alan),o.g*b*(1+.6*o.catlak)*ev)
    if(es){
      const e=kazanc*(A.yankiIstah[s.olcek]??1)*(s.guc.besle?1.5:1)
      s.esAlan+=e;s.esYenen+=e
      s.esAtim=kirp(s.esAtim+.5*o.boy/max(s.esCap,.01))
      s.esPuan++
      olay('esYut',{boy:o.boy/s.esCap,x:o.x,z:o.z,madde:o.madde})
      return
    }
    const oran=o.boy/s.cap
    if(dalga){
      // Dalganın getirdiği neredeyse yalnız gösteri: turun ekonomisini bozmasın.
      izOlay.push({t:s.t,o,tip:0})
      gelen.push({m:kazanc*A.dalgaPay,sure:.3,gec:.1})
      s.yutulan++;s.skor+=5*(1+s.olcek)
      olay('kirinti',{o,boy:oran,x:o.x,y:o.y,z:o.z,madde:o.madde,dalga:true})
      return
    }
    // Yankının sofrasından kapılan yarım eder ama onu aç bırakır.
    const calinti=s.esVar&&s.esPay.has(o)
    if(calinti){s.esPay.delete(o);s.calinan++;if(!kirinti)olay('calindi',{x:o.x,y:o.y,z:o.z})}
    izOlay.push({t:s.t,o,tip:0})
    if(kirinti){
      gelen.push({m:kazanc*(calinti?A.calintiPay:1),sure:.18,gec:.06})
      s.skor+=1+s.olcek
      olay('kirinti',{o,boy:oran,x:o.x,y:o.y,z:o.z,madde:o.madde})
      return
    }
    const pencere=A.zincirSure*(s.guc.zincirci?1.6:1)
    s.zincir=s.sure-s.zincirS<pencere?s.zincir+1:1
    s.zincirS=s.sure
    s.enZincir=max(s.enZincir,s.zincir)
    const carpan=1+min(A.zincirEn,.12*(s.zincir-1))
    let m=kazanc*(1+A.zincirKazanc*(carpan-1))*(calinti?A.calintiPay:1)
    // Yerin büyüğü: turun hatırlanacak lokması. Zaman ağırlaşır, dalga yayılır, sen bir anda irileşirsin.
    if(kur.devler.has(o)&&(kur.hedefler[s.olcek].includes(o)||o.ad==='vapur'&&s.olcek===4)){
      m=max(m,(s.devSay++?.3:.55)*s.alan)
      // Yerin asıl hedefi seni bir sonraki yere taşır: zafer eşiğin üç metre altında kalmasın.
      const kal=(s.d1*1.05)**2-s.alan
      if(o.ad===OLCEK[s.olcek].hedef&&kal<A.zaferPayi[s.olcek]*s.alan)m=max(m,kal)
      s.devT=s.sure;s.vurus=1;s.darbe=1;s.donma=max(s.donma,.1)
      s.vurusX=o.x;s.vurusZ=o.z;s.dalgaT=s.sure
      olay('dev',{o,x:o.x,y:o.y,z:o.z,kaz:m/s.alan})
      gelen.push({m,sure:.5,gec:.12})
    }else if(o.sure>1.2||o.ana)gelen.push({m,sure:o.sure*.8,gec:o.sure*.25})
    else gelen.push({m,sure:.18,gec:.06})
    s.yutulan++
    const puan=Math.max(1,Math.round(100*kirp(oran,.05,1.4)*(1+s.olcek*.8)*carpan*(o.ana?8:1)))
    s.skor+=puan
    const guc=kirp(oran,.11,1)
    const tip=o.tur==='cay'||o.ad==='dem'?'dem':o.m===2||o.m===7||o.m===6?'kor':o.m===3||o.m===9?'tas':'celik'
    s[tip]=min(1,s[tip]+guc*(o.ana?.92:.397))
    s.darbe=min(1,s.darbe+guc*.34)
    s.egri=kirp(s.egri+guc*kirp((o.x-s.x)/s.cap,-1,1)*.28,-1,1)
    if(s.guc.artci&&oran>.7&&!s.supur&&s.sure-(s.artciT??-9)>.5){
      s.artciT=s.sure;s.supur={r:s.cap*.5,son:s.cap*2.3,agiz:.5}
      s.vurusX=s.x;s.vurusZ=s.z;s.dalgaT=s.sure
      olay('artci',{x:s.x,z:s.z})
    }
    if(o.ana||oran>.62){
      s.vurus=max(s.vurus,kirp(oran,.4,1))
      if(o.ana||oran>.8)s.donma=max(s.donma,o.ana?.09:.045)
    }
    olay('yut',{o,boy:oran,x:o.x,y:o.y,z:o.z,zincir:s.zincir,puan,madde:o.madde,ana:!!o.ana,ad2:o.ad,kaz:m/s.alan})
  }
  function catlat(o,guc,es){
    const once=o.catlak
    o.catlak=min(.72,o.catlak+guc)
    catlaklar.push({t:s.t,o,once})
    if(!es)izOlay.push({t:s.t,o,tip:1,guc})
    olay('catlat',{o,x:o.x,y:o.y,z:o.z,boy:o.boy,guc,es:!!es,kir:esikOran(o)<=(es?s.esCap:agizCap())})
  }

  // Deliğin çevresindeki yutulabilir her şeye bak.
  function tara(f){
    const d=s.cap
    for(let i=0;i<temel.length;i++){
      const o=temel[i]
      if(o.bas<Infinity||o.sabit||o.ucus)continue
      f(o)
    }
    if(d<3)return
    const erim=(d*4+200)**2
    for(const ada of kur.adalar){
      if((ada.x-s.x)**2+(ada.z-s.z)**2>erim)continue
      const e=ada.nesneler
      for(let i=0;i<e.length;i++)if(e[i].bas===Infinity)f(e[i])
    }
  }
  function mesafe(o,x,z){
    const dx=o.x-x,dz=o.z-z
    return o===kur.tram?hypot(dx,max(0,abs(dz)-2.7)):o.kat?hypot(max(.1,abs(dx)-4.12),dz):
      o.ad==='vapur'?hypot(max(0,abs(dx*sin(o.a)+dz*cos(o.a))-18),dx*cos(o.a)-dz*sin(o.a)):hypot(dx,dz)
  }
  // Bu ölçekte sırada bekleyen büyük av: en yakın olanı.
  function hedefBul(){
    let b=null,en=1e99
    for(const o of kur.hedefler[s.olcek]){
      if(o.bas!==Infinity)continue
      const u=mesafe(o,s.x,s.z);if(u<en){en=u;b=o}
    }
    // Yakınındakine geç, ama iki vapur arasında kararsız kalma.
    const h=s.hedef
    if(b&&h&&h!==b&&h.bas===Infinity&&kur.hedefler[s.olcek].includes(h)&&en>.62*mesafe(h,s.x,s.z))return
    s.hedef=b
  }
  function avlan(cekim){
    const d=s.cap,a=agizCap(),kol=A.kol*(s.guc.kol?1.5:1)*min(d,s.d0*3.2)
    const mik=s.guc.miknatis?.5:0
    const en=d*.5+max(cekim,mik)*kol+d*.6
    let tutulan=0,enBuyukGer=0,tutundu=false
    // Yön yardımı: gidilen yöne en yakın lokma. Yanından geçilen yem boşa gitmesin.
    const yb=hypot(s.yonX,s.yonZ)||1,yx=s.yonX/yb,yz=s.yonZ/yb,ye=d*2.6+s.d0*1.2,ae=s.d0*9
    let yP=0,yX=0,yZ=0,aP=0,aX=0,aZ=0
    // Çekim gücü tutulanlar arasında paylaşılır: kalabalığı sökmek zaman ister.
    const pay=1/(1+A.cekPay*max(0,(s.tutulan||0)-1))
    tara(o=>{
      const dx=o.x-s.x,dz=o.z-s.z,u2=dx*dx+dz*dz
      if(u2<ae*ae&&o.boy>d*.2&&!o.kat&&o!==kur.tram){
        const u=sqrt(u2)||1,c=(dx*yx+dz*yz)/u
        if(c>.76&&u>d*.4){
          const q=esikOran(o)/a,buy=min(1,.3+.8*o.boy/d)
          if(q<=1&&u<ye){const p=(c-.76)/.24*kirp(1.2-u/ye)*buy;if(p>yP){yP=p;yX=dx/u;yZ=dz/u}}
          if(q<1.9&&c>.9){const p=(c-.9)/.1*kirp(1.15-u/ae)*buy*(q>1?1.25:1);if(p>aP){aP=p;aX=dx/u;aZ=dz/u}}
        }
      }
      const yar=en+o.boy*.6
      if(!o.kat&&o!==kur.tram&&u2>yar*yar)return
      const l=mesafe(o,s.x,s.z)
      const e=esikOran(o),q=e/a
      const temas=.5*d+.3*min(d,o.boy)+(o.ana?.12*d:0)
      if(q<=1){
        if(l<temas){
          const zor=q>.72&&s.atilma<=0?(q-.72)/.28*.34:0
          if(!zor){yut(o,false);return}
          o.ger=(s.t-o.gerT>.2?0:o.ger)+dt/zor;o.gerT=s.t
          if(o.ger>=1)yut(o,false)
          return
        }
        const ck=q<.5?max(cekim,mik):cekim,uz=temas+ck*kol
        if(ck>.05&&l<uz){
          const yakin=1-(l-temas)/(uz-temas)
          o.ger=(s.t-o.gerT>.25?0:o.ger)+dt*ck*(1.35-q*.75)*(1.1+3.6*yakin)*pay
          o.gerT=s.t;tutulan++
          if(o.ger>=1)yut(o,false)
        }
        return
      }
      // Henüz ağzına sığmayanlar: çekince gerilir, fırlayıp çarpınca çatlar.
      if(q>A.enBuyukKat)return
      const deg=.5*d+.36*min(o.boy,1.6*d)
      if(s.atilma>0&&l<deg&&!(o.vurT>s.sure-.35)){
        o.vurT=s.sure
        const guc=(s.guc.kirici?.5:.3)*(.55+.45*s.atilma)
        catlat(o,guc,false)
        s.vurus=1;s.donma=max(s.donma,.07);s.darbe=1
        const l2=hypot(dx,dz)||1,vn=(s.vx*dx+s.vz*dz)/l2
        if(esikOran(o)<=a){yut(o,false);olay('kir',{o,x:o.x,z:o.z,boy:o.boy})}
        else if(vn>0){s.vx-=1.7*vn*dx/l2;s.vz-=1.7*vn*dz/l2;s.atilma*=.3}
        return
      }
      if(l<deg*.9&&!o.gecis){
        // Büyük gövdelerin içinden geçilmez, çevresinden savrulursun.
        const l2=hypot(dx,dz)||1,it=(deg*.9-l)/d
        s.vx-=dx/l2*it*s.d0*14*dt*6;s.vz-=dz/l2*it*s.d0*14*dt*6
      }
      if(cekim>.3&&l<deg+cekim*kol*.8){
        const sinirli=.62
        if(s.t-o.gerT>.25)o.asil=0
        o.ger=min(sinirli,(s.t-o.gerT>.25?o.ger*.9:o.ger)+dt*cekim*.9);o.gerT=s.t
        enBuyukGer=max(enBuyukGer,o.ger)
        // Bahçe boyundayken tramvay sürüklemez: seni yiyecek bir şeyin olmadığı sokağa götürürdü.
        if(o===kur.tram&&s.olcek>1)tutundu=true
        if(o.ger>=sinirli-1e-6&&q<2.4){
          o.asil=(o.asil||0)+dt
          if(o.asil>=A.asilSure){
            o.asil=0;catlat(o,A.asilGuc,false);s.vurus=max(s.vurus,.45)
            if(esikOran(o)<=a){yut(o,false);olay('kir',{o,x:o.x,z:o.z,boy:o.boy});return}
          }
        }
        // Aynı şeyi yankın da çekiyorsa ikinizin arasında kopar.
        if(s.esVar&&s.esCek>.3&&mesafe(o,s.esX,s.esZ)<.5*s.esCap+.36*min(o.boy,1.6*s.esCap)+s.esCek*A.kol*min(s.esCap,s.d0*3.2)*.9){
          o.iki=(o.iki||0)+dt*1.1
          if(o.iki>=1){o.iki=0;olay('ikiEl',{o,x:o.x,z:o.z,boy:o.boy});s.ikiEl=(s.ikiEl||0)+1;o.catlak=max(o.catlak,1-a/o.esik+.01);yut(o,false)}
        }
      }
    })
    if(s.olcek===6)ayCek(cekim)
    // Yankı ve yabancı delik de nişan alınır: fırlayış onlara da oturur.
    for(const r of [s.esVar?s:null,s.rakip]){
      if(!r)continue
      const dx=(r===s?s.esX:r.x)-s.x,dz=(r===s?s.esZ:r.z)-s.z,u=hypot(dx,dz)||1,c=(dx*yx+dz*yz)/u
      if(c>.82&&u<ae){const p=(c-.82)/.18*2*kirp(1.25-u/ae);if(p>aP){aP=p;aX=dx/u;aZ=dz/u}}
    }
    s.yardP=kirp(yP*1.5);s.yardX=yX;s.yardZ=yZ;s.nisanP=kirp(aP*1.6);s.nisanX=aX;s.nisanZ=aZ
    // Tramvaya asılan onunla gider: önüne çıkanı süpürür, kendini ezdirmez.
    s.asili=tutundu&&kur.tram.bas===Infinity?min(1,(s.asili||0)+dt*5):max(0,(s.asili||0)-dt*6)
    if(tutundu&&!s.tutundu)olay('tutun',{x:s.x,z:s.z})
    s.tutundu=tutundu
    if(s.asili>0){
      const yan=(s.x<0?-1:1)*(1.15+.42*s.cap),k=1-exp(-dt*9*s.asili)
      s.vz=kaydir(s.vz,s.tramHiz+(kur.tram.z-s.z)*.9*(abs(kur.tram.z-s.z)>2.2?1:0),k)
      s.vx=kaydir(s.vx,(yan-s.x)*3,k*.5)
    }
    hedefBul()
    s.tutulan=tutulan;s.geriyor=enBuyukGer
  }

  // Ay kimseye tek başına kopmaz: bir yandan sen, öteki yandan geçmişin.
  function ayCek(cekim){
    const o=kur.ay
    if(o.bas!==Infinity)return
    const R=o.boy*.5,uz=(x,z)=>hypot(o.x-x,o.z-z)-R
    const kol=s.d0*A.ayKol
    const ben=cekim>.35&&uz(s.x,s.z)<.5*s.cap+kol
    const es=s.esVar&&s.esCek>.35&&uz(s.esX,s.esZ)<.5*s.esCap+kol
    const n=(ben?1:0)+(es?1:0),once=o.ger
    if(ben||es)o.gerT=s.t
    if(n===2){o.ger+=dt*A.ayCift;s.vurus=max(s.vurus,.35)}
    else if(n===1)o.ger=o.ger>A.ayTek?max(A.ayTek,o.ger-dt*.1):min(A.ayTek,o.ger+dt*.45)
    else o.ger=max(0,o.ger-dt*.12)
    s.ayEl=n
    if(n===1&&once<A.ayTek&&o.ger>=A.ayTek)olay('tekElYetmez',{o,x:o.x,z:o.z})
    if(o.ger>=1){s.ikiEl++;olay('ikiEl',{o,x:o.x,z:o.z,boy:o.boy});s.vurus=1;s.donma=.14;o.kutle=0;yut(o,false)}
    // Ay'ın içinden geçilmez.
    const dx=s.x-o.x,dz=s.z-o.z,l=hypot(dx,dz)||1,en=R+.46*s.cap
    if(l<en){s.x=o.x+dx/l*en;s.z=o.z+dz/l*en;const vn=(s.vx*dx+s.vz*dz)/l;if(vn<0){s.vx-=vn*dx/l;s.vz-=vn*dz/l}}
  }

  // ---- Zaman ----
  function sarilabilir(){
    return !s.esVar&&!s.sarma&&!s.buyume&&!s.bitti&&donguSure()>=A.enAzDongu&&izOlay.length>0
  }
  function geriSar(zorla=false){
    if(!zorla){
      if(!sarilabilir())return false
      // Küçülmüşken sarmak kendinden büyük bir geçmiş doğurur: ilk basış uyarır, ikincisi sarar.
      if(s.sarRisk>1.02&&s.sure-s.riskT>2.4){s.riskT=s.sure;olay('riskli',{});return false}
    }
    s.olcekSure*=.5
    for(const g of gelen)s.alan+=g.m
    gelen.length=0
    s.sarma={u:0,bas:basamak,son:donguBas,sure:A.sarmaSure}
    if(s.rakip){olay('rakipSilindi',{x:s.rakip.x,z:s.rakip.z});s.rakip=null}
    s.rakipT=0
    s.sarmaSay++
    s.cekim=0;s.basili=false
    olay('sar',{adet:izOlay.length})
    return true
  }
  function dunyaAl(i){
    const a=kayit[i]
    if(!a)return
    for(let k=0;k<dunyaAlanlari.length;k++)s[dunyaAlanlari[k]]=a[k]
    kur.tram.z=s.tramz
    while(akis.length&&akis.at(-1).bas>s.t+1e-9)geriAl(akis.pop())
    while(catlaklar.length&&catlaklar.at(-1).t>s.t+1e-9){const c=catlaklar.pop();c.o.catlak=c.once}
    koruAdim(s,kur,true)
    kentGuncelle(s,kur)
    avAdim(s,kur)
  }
  function sarmaAdim(){
    const r=s.sarma
    r.u=min(1,r.u+dt/r.sure)
    const e=r.u*r.u*(3-2*r.u)
    const hedef=Math.round(kaydir(r.bas,r.son,e))
    if(hedef<basamak){basamak=hedef;dunyaAl(basamak-donguBas)}
    s.ters=1
    s.cap=kaydir(s.cap,sqrt(s.alan),.07)
    if(r.u<1)return
    // Şehir yerinde. Az önceki halin başladığı yerden yola çıkar.
    s.esIz=iz.slice();s.esOlay=izOlay
    s.esPay=new Set(izOlay.filter(e=>e.tip===0).map(e=>e.o));s.esYenen=0
    s.esVar=true;s.esBuyuk=false;s.esI=0;s.esN=s.esIz.length;s.esO=0;s.esYas=0;s.esKovala=0;s.esPuan=0
    const a=s.esIz[0]
    s.esX=a[0];s.esZ=a[1];s.esY=a[2];s.esAlan=a[3];s.esCap=sqrt(a[3]);s.esBas=s.t
    s.esZirve=0;for(const p of s.esIz)s.esZirve=max(s.esZirve,sqrt(p[3]))
    s.sarma=null
    for(const o of liste){o.iki=0;o.ger=0;o.asil=0}
    donguBaslat()
    olay('yankiDogdu',{x:s.esX,z:s.esZ})
  }
  const erime=d=>{
    const u=s.d0/d
    return (A.erime+A.erimeKucuk*u*u)*(ayar.erimeler?.[s.olcek]??OLCEK[s.olcek].erime)*(1+(s.olcekSure/(OLCEK[s.olcek].dayan||A.odaSure))**2)
  }
  function yankiAdim(){
    if(!s.esVar)return
    s.esYas+=dt
    s.esAlan*=1-erime(s.esCap)*A.yankiErime*dt
    const kovalar=s.esI>=s.esN-1
    if(!kovalar){
      const a=s.esIz[++s.esI]
      s.esVx=a[5];s.esVz=a[6]
      s.esX=a[0];s.esZ=a[1];s.esY=a[2];s.esCek=a[4]
      while(s.esO<s.esOlay.length){
        const e=s.esOlay[s.esO]
        if(e.t>s.t+1e-9)break
        s.esO++
        if(e.o.bas!==Infinity)continue
        if(e.tip===1)catlat(e.o,e.guc,true)
        else if(esikOran(e.o)<=s.esCap*1.3)yut(e.o,true)
      }
    }else{
      // Kaydı bitti, şimdiye yetişti. Hesap kapanana kadar peşinde.
      if(!s.esKovala){s.esKovala=1e-6;olay('yetisti',{buyuk:s.esCap>s.cap})}
      s.esKovala+=dt
      s.esCek=0
      const dx=s.x-s.esX,dz=s.z-s.esZ,l=hypot(dx,dz)||1
      const h=azamiHiz(s.esCap)*(s.esCap>s.cap?min(A.kovalaHiz,.5+.24*s.esKovala):min(3,.6+1.6*s.esKovala))
      s.esVx=kaydir(s.esVx,dx/l*h,.07);s.esVz=kaydir(s.esVz,dz/l*h,.07)
      s.esX+=s.esVx*dt;s.esZ+=s.esVz*dt
      s.esY=kaydir(s.esY,s.y,.05)
      if(s.esKovala<A.kovalaSure)s.esAlan*=1+A.yankiSis*dt
      else s.esAlan*=1-.075*dt*s.esKovala
    }
    s.esAtim*=.95
    s.esCap=kaydir(s.esCap,sqrt(s.esAlan),.12)
    const uz=hypot(s.x-s.esX,s.z-s.esZ),top=.5*(s.cap+s.esCap)
    s.yakin=kirp(1-(uz-top)/(4*top))
    if(s.esYas<A.yankiKoruma||s.buyume)return
    const pay=s.esCap/s.cap
    if(pay>1+A.denk){
      if(!s.esBuyuk){s.esBuyuk=true;s.gectiT=s.sure;olay('gecti',{x:s.esX,z:s.esZ,pay})}
    }else if(pay<1)s.esBuyuk=false
    if(yankiVur(uz,top))return
    const yeniGecti=s.esBuyuk&&s.sure-s.gectiT<A.gecSure
    if((pay>1-A.denk&&pay<1+A.denk||yeniGecti)&&uz<top*.8){
      // Denk olanlar birbirini yutamaz, savrulur.
      if(!(s.denkT>s.sure-.6)){
        const n=uz||1,h=azamiHiz(s.cap)*2.1
        s.denkT=s.sure;s.vx=(s.x-s.esX)/n*h;s.vz=(s.z-s.esZ)/n*h
        s.vurus=1;s.donma=.06;olay('denk',{x:(s.x+s.esX)/2,z:(s.z+s.esZ)/2})
      }
    }else if(pay<1){
      if(uz<top*.86)birles()
    }else{
      if(uz<top*.62&&!(s.dokunmaz>s.sure))return ol('yanki')
      if(uz<top*1.05)s.tehlike=s.sure
      else if(s.tehlike&&s.sure-s.tehlike<.5&&uz>top*1.35){s.tehlike=0;s.kilpayi++;olay('kilpayi',{});s.skor+=250*(1+s.olcek)}
    }
    if(s.esVar&&s.esCap<s.d0*.3){s.esVar=false;s.esCap=0;donguBaslat();olay('yankiSondu',{})}
  }
  function yankiVur(uz,top){
    if(s.esCap<s.cap*.97||s.atilma<.25||uz>top*.98||s.sure-(s.esVurT??-9)<.55)return false
    s.esVurT=s.sure
    const pay=A.yankiKopar*(.6+.5*s.atilma)*(s.guc.kirici?1.3:1),m=s.esAlan*pay
    s.esAlan-=m;s.esCap=sqrt(s.esAlan);s.esYenen*=1-pay
    gelen.push({m:min(m*.7,s.alan*.4),sure:.25,gec:.03})
    const n=uz||1,h=azamiHiz(s.cap)
    s.vx=(s.x-s.esX)/n*h*1.4;s.vz=(s.z-s.esZ)/n*h*1.4
    s.atilma=0;s.donma=.09;s.vurus=1;s.darbe=1;s.dokunmaz=s.sure+.6
    s.zincir++;s.zincirS=s.sure;s.skor+=300*(1+s.olcek)
    olay('kopar',{x:(s.x+s.esX)/2,z:(s.z+s.esZ)/2,pay,yanki:true,av:s.esCap<s.cap,kaz:min(m*.7,s.alan*.4)/s.alan})
    return true
  }
  function birles(){
    const pay=s.esCap/s.cap
    s.sonCap=s.cap;s.sonEsCap=s.esCap
    // Yankı yediği kadar eder. Kaydının sonuna yaklaştıkça kıvama gelir.
    const olgun=kirp(s.esI/max(1,s.esN-1))
    const kazanc=s.esYenen*(1+A.olgunluk*olgun*olgun)*A.yankiVerim+s.esAlan*.06
    gelen.push({m:kazanc,sure:.42,gec:.05})
    s.esVar=false
    s.vurusX=s.x;s.vurusZ=s.z;s.dalgaT=s.sure
    s.birlesme++
    s.donma=max(s.donma,.1);s.vurus=1;s.darbe=1;s.isi=1
    s.zincir++;s.zincirS=s.sure
    const puan=Math.round(2600*pay*(.3+olgun)*(1+s.olcek))
    s.skor+=puan
    s.enIyiPay=max(s.enIyiPay||0,pay)
    olay('birles',{pay,olgun,kazanc:kazanc/s.alan,puan,x:s.esX,z:s.esZ})
    s.esCapSon=s.esCap;s.esCap=0
    donguBaslat()
  }
  function ol(neden){
    if(s.bitti||s.nefes||A.olumsuz)return
    if(!s.nefesKul&&!s.esVar&&!s.sarma&&izOlay.length&&donguSure()>2){
      s.nefesKul=true;s.nefes={neden,t:0,bas:s.basOnce}
      s.vurus=1;s.cekim=0;s.basili=false
      olay('nefes',{neden})
      return
    }
    const r=s.rakip
    s.bitti={sonuc:'oldu',neden,t:s.sure,sen:s.cap,yanki:neden==='rakip'?r.cap:s.esCap,tip:r?.tip}
    s.evre='son';s.kayip=neden==='yanki'||neden==='rakip'?1:0
    s.vurus=1;s.olumT=s.sure
    if(s.kayip){s.sonCap=s.cap;s.sonEsCap=s.bitti.yanki;s.vurusX=s.x;s.vurusZ=s.z}
    olay('ol',{neden})
  }

  function nefesAdim(bas,yeni,geri){
    const n=s.nefes
    n.t+=dt;s.ters=min(.6,s.ters+dt*2)
    // Yazıyı beklemeden basan da duyulur; ölürken zaten basılı olan sayılmaz.
    if(geri||n.t>.15&&(yeni||bas&&!n.bas))n.iste=true
    if(n.t>.3&&n.iste){
      // Şehir döner, sen de soluklanırsın: başlangıçtaki halinden bir parmak büyük.
      s.nefes=null
      s.alan=max(s.alan,(s.d0*.95)**2,iz[0][3]*1.25)
      s.basOnce=true;s.cekTut=0
      geriSar(true)
    }else if(n.t>A.nefesSure){const k=n.neden;s.nefes=null;ol(k)}
    n.bas=bas
    sonra()
  }

  // ---- Açılış: kimse dokunmazken masa kendi kendine nasıl oynandığını gösterir ----
  // Hayalet imleç basar, eşya akar; bırakır, delik fırlar; sonra zaman başa sarar.
  function tanitimHedef(T,ilk){
    let en=0,b=null
    for(const o of temel){
      if(o.bas!==Infinity||o.esik>s.cap||o.y<.7||o.y>1||hypot(o.x,o.z)>.33)continue
      const l=hypot(o.x-s.x,o.z-s.z)
      if(l<.09)continue
      let p=0
      for(const q of temel)if(q.bas===Infinity&&q.esik<=s.cap&&q.y>.7&&q.y<1&&hypot(q.x-o.x,q.z-o.z)<.075)p++
      p/=(l+(ilk?.12:.3))
      if(p>en){en=p;b=o}
    }
    if(b){T.hx=b.x;T.hz=b.z}
  }
  function tanitimGiris(){
    const T=s.tanitim||(s.tanitim={t:0,x:s.x+.16,z:s.z+.12,hx:s.x,hz:s.z,bas:false,faz:0})
    T.t+=dt
    const t=T.t,b=T.faz
    if(b===0&&t>.7){T.faz=1;tanitimHedef(T,true)}
    if(b===1&&t>2.9){T.faz=2;tanitimHedef(T,false)}
    T.x=kaydir(T.x,T.hx,.09);T.z=kaydir(T.z,T.hz,.09)
    T.bas=t>1.35&&t<2.75||t>3.75&&t<4.9
    const dx=T.x-s.x,dz=T.z-s.z,l=hypot(dx,dz)||1,h=t<.8?0:min(1,l/.09)*.8
    if(t>5.7){T.geri=0;T.son=basamak}
    return {x:dx/l*h,z:dz/l*h,bas:T.bas}
  }
  function tanitimGeri(){
    const T=s.tanitim
    T.geri=min(1,T.geri+dt/1.25);T.bas=false
    const h=Math.round(kaydir(T.son,donguBas,yumusak(0,1,T.geri)))
    if(h<basamak){basamak=h;dunyaAl(h-donguBas)}
    const a=iz[h-donguBas]
    s.x=a[0];s.z=a[1];s.alan=a[3];s.cap=sqrt(a[3]);s.vx=s.vz=0;s.cekim=0;s.atilma=0
    s.sarma={u:T.geri,tanitim:true};s.ters=1
    if(T.geri>=1){
      s.sarma=null;s.tanitim=null;gelen.length=0;izOlay=[];s.zincir=0
      for(const o of liste){o.ger=0;o.asil=0;o.vurT=-9}
    }
    sonra()
  }

  // ---- Rakip: huyu olan yabancı bir delik ----
  // Döngüyü uzatana gelir. Zamanı geri sarınca hiç doğmamış olur.
  function rakipAdim(){
    if(s.esVar||s.sarma||s.buyume||!s.basladi)return
    const r=s.rakip,R=A.rakip
    if(!r){
      const ilk=OLCEK[s.olcek].rakip
      if(!ilk)return
      s.rakipT+=dt
      if(s.rakipT<R.gel+(s.rakipSay?0:R.ilkEk))return
      const tip=ilk[Math.floor(ras()*ilk.length)],H=R[tip]
      // Kadrajın hemen dışından, önden ya da yandan girer.
      const u=s.kam.L*.92,[x0,x1,z0,z1]=OLCEK[s.olcek].oda
      let x,z,en=-1
      // Duvar dibindeyken öteki yandan gelir, üstüne doğmaz.
      for(let k=0;k<7&&en<u*.6;k++){
        const a=(k<3?-PI/2:PI/2)+(ras()-.5)*2.4,X=kirp(s.x+cos(a)*u,x0,x1),Z=kirp(s.z+sin(a)*u,z0,z1),l=hypot(X-s.x,Z-s.z)
        if(l>en){en=l;x=X;z=Z}
      }
      const c=s.cap*H.boy
      s.rakip={tip,x,z,vx:0,vz:0,alan:c*c,cap:.01,yas:0,hx:x,hz:z,hT:0,y:s.y,bas:s.t}
      s.rakipSay=(s.rakipSay||0)+1
      olay('rakip',{tip,x,z})
      return
    }
    r.yas+=dt
    const H=R[r.tip],dx=s.x-r.x,dz=s.z-r.z,uz=hypot(dx,dz)||1,buyuk=r.cap>s.cap*1.03,top=.5*(r.cap+s.cap)
    if(r.yas>r.hT){
      // Yarım saniyede bir yeniden düşünür: kovala, kaç ya da ye.
      r.hT=r.yas+.4
      let en=-1,hx=r.x,hz=r.z
      const bak=r.cap*4.5+s.d0*2
      tara(o=>{
        if(o.esik>r.cap||o.boy<r.cap*.12)return
        const lx=o.x-r.x,lz=o.z-r.z
        if(abs(lx)>bak||abs(lz)>bak)return
        const l=hypot(lx,lz)
        let p=o.g/(l+r.cap)
        if(r.tip==='hirsiz')p*=1/(1+hypot(o.x-s.x,o.z-s.z)/s.cap)
        if(p>en){en=p;hx=o.x;hz=o.z}
      })
      if(buyuk&&r.tip!=='obur'&&uz<s.kam.L*1.2)r.hedef=1
      else if(!buyuk&&uz<top*H.urk)r.hedef=-1
      else{r.hedef=0;r.hx=hx;r.hz=hz}
    }
    let ix,iz
    if(r.hedef>0){ix=dx/uz;iz=dz/uz}
    else if(r.hedef<0){ix=-dx/uz;iz=-dz/uz}
    else{const lx=r.hx-r.x,lz=r.hz-r.z,l=hypot(lx,lz)||1;ix=lx/l;iz=lz/l}
    const v=azamiHiz(r.cap)*H.hiz*(r.hedef>0?min(1,.6+.08*r.yas):1)
    if(r.tip==='avci')avciAtil(r,dx/uz,dz/uz,uz,top,buyuk)
    if(r.faz===1){r.vx*=.9;r.vz*=.9}
    else if(r.faz===2){const h=azamiHiz(r.cap)*A.rakip.atilHiz;r.vx=r.ax*h;r.vz=r.az*h}
    else if(r.faz===3){r.vx*=.93;r.vz*=.93}
    else{r.vx=kaydir(r.vx,ix*v,.045);r.vz=kaydir(r.vz,iz*v,.045)}
    r.x+=r.vx*dt;r.z+=r.vz*dt
    if(s.olcek>0){const [x0,x1,z0,z1]=OLCEK[s.olcek].oda;r.x=kirp(r.x,x0,x1);r.z=kirp(r.z,z0,z1)}
    r.y=kaydir(r.y,s.y-.46*s.cap+.46*r.cap,.1)
    r.alan*=1-erime(max(r.cap,s.d0*.6))*.7*dt
    // Yolundakini yer, senin sofrandan.
    tara(o=>{
      if(o.esik>r.cap)return
      const lx=o.x-r.x,lz=o.z-r.z,R2=.5*r.cap+.3*min(r.cap,o.boy)
      if(lx*lx+lz*lz>R2*R2||o.kat)return
      o.bas=s.t;o.es=true;akis.push(o);sebekeler.degistir(o,1)
      r.alan+=min(.25*r.alan,o.g*(ayar.bereket||BEREKET)[s.olcek]*(o.boy<r.cap*A.kirinti?A.kirintiPay:1))*H.istah
      s.esAtim=kirp(s.esAtim+.3)
    })
    r.cap=kaydir(r.cap,sqrt(r.alan),.08)
    if(r.yas<1)return
    if(rakipVur(r,uz,top))return
    if(r.cap>s.cap*1.03){
      if(uz<top*.6&&!(s.dokunmaz>s.sure))return ol('rakip')
      if(uz<top*1.05)r.tehlike=s.sure
      else if(r.tehlike&&s.sure-r.tehlike<.5&&uz>top*1.35){r.tehlike=0;s.kilpayi++;olay('kilpayi',{});s.skor+=250*(1+s.olcek)}
    }else if(r.cap<s.cap*.97&&uz<top*.86){
      gelen.push({m:min(r.alan*H.deger,s.alan*.8),sure:.42,gec:.05})
      const puan=Math.round(1500*(r.cap/s.cap)*(1+s.olcek))
      s.skor+=puan;s.donma=.1;s.vurus=1;s.darbe=1;s.isi=1;s.zincir++;s.zincirS=s.sure
      s.vurusX=s.x;s.vurusZ=s.z;s.dalgaT=s.sure;s.rakipYut=(s.rakipYut||0)+1
      olay('rakipYut',{tip:r.tip,puan,x:r.x,z:r.z,pay:r.cap/s.cap})
      s.rakip=null;s.rakipT=0
    }
  }
  // Avcı atılmadan önce kurulur, yönü son anda kilitlenir. Yana çıkan
  // kurtulur, soluklanırken ona fırlayan parça koparır.
  function avciAtil(r,nx,nz,uz,top,buyuk){
    r.fazT=(r.fazT||0)+dt
    if(!r.faz){
      if(buyuk&&r.yas>2&&r.fazT>1.6&&uz<top+s.d0*5.2){r.faz=1;r.fazT=0;olay('kurul',{x:r.x,z:r.z})}
    }else if(r.faz===1){
      if(r.fazT<.5){r.ax=nx;r.az=nz}
      if(r.fazT>.78){r.faz=2;r.fazT=0;olay('atil',{x:r.x,z:r.z})}
    }else if(r.faz===2){
      if(r.fazT>.46){r.faz=3;r.fazT=0}
    }else if(r.fazT>1.15){r.faz=0;r.fazT=0}
  }
  // Fırlayıp rakibe çarpan ondan parça koparır.
  function rakipVur(r,uz,top){
    if(s.atilma<.25||uz>top*.96||s.sure-(r.vurT??-9)<.7)return false
    r.vurT=s.sure
    const pay=A.rakip.kopar*(.6+.5*s.atilma)*(r.faz===3?1.35:1)
    const m=r.alan*pay;r.alan-=m;r.cap=sqrt(r.alan)
    gelen.push({m:min(m*.8,s.alan*.35),sure:.25,gec:.03})
    const n=uz||1,h=azamiHiz(s.cap)
    s.vx=(s.x-r.x)/n*h*1.3;s.vz=(s.z-r.z)/n*h*1.3;r.vx=-(s.x-r.x)/n*h*.8;r.vz=-(s.z-r.z)/n*h*.8
    s.atilma=0;r.faz=3;r.fazT=.2;s.donma=.09;s.vurus=1;s.darbe=1;s.dokunmaz=s.sure+.45
    s.zincir++;s.zincirS=s.sure
    olay('kopar',{x:(s.x+r.x)/2,z:(s.z+r.z)/2,pay,av:r.cap<s.cap,kaz:min(m*.8,s.alan*.35)/s.alan})
    return true
  }
  // ---- Tramvay: küçükken ezer, büyüyünce yem ----
  function tramCiz(){
    const o=kur.tram
    if(s.olcek<2||s.tramBas===undefined||s.t<s.tramBas){kur.tram.z=s.tramz;return}
    const T=A.tramTur,u=((min(s.t,o.bas)-s.tramBas+T*.34)%T)/T,k=u<.5?u*2:2-u*2,e=k*k*(3-2*k)
    o.z=s.tramz=-43.5+33.5*e
    s.tramHiz=(u<.5?1:-1)*33.5*6*k*(1-k)*2/T
  }
  function tramAdim(){
    if(s.olcek!==2)return
    const o=kur.tram
    if(s.tramBas===undefined||s.tramBas>s.t)s.tramBas=s.t
    if(o.bas!==Infinity)return
    // Rayın iki ucu arasında gidip gelir; konumu yalnız zamana bağlı.
    tramCiz()
    const dx=s.x,dz=s.z-o.z
    if(!s.zil&&abs(dz)<16&&abs(dx)<3){s.zil=1;ses.olay?.('zil',.81,kirp(-s.x/5,-1,1))}
    if(abs(dz)>24)s.zil=0
    if(esikOran(o)<=agizCap()||s.sure-s.ezikT<2.8||s.asili>.3||s.cekim>.3)return
    if(abs(dx)<1.25+.36*s.cap&&abs(dz)<3.5+.36*s.cap&&abs(s.tramHiz)>1){
      s.ezikT=s.sure
      s.alan*=1-A.ezik
      s.vx=(dx<0?-1:1)*azamiHiz(s.cap)*1.7;s.vz=Math.sign(s.tramHiz)*azamiHiz(s.cap)*1.2
      s.vurus=1;s.donma=.09;s.darbe=1;s.zincir=0
      olay('ezil',{x:s.x,z:s.z})
    }
  }

  // ---- Hareket ----
  const azamiHiz=d=>A.hiz*s.d0*Math.pow(d/s.d0,A.hizUs)*(OLCEK[s.olcek].hiz||1)*(s.guc.hizli?1.24:1)
  // cekG: telefonda parmak uzaklaştıkça çekim zayıflar, delik koşar. Farede hep 1.
  function hareket(ix,iz,bas,cekG=1){
    const h=min(1,hypot(ix,iz))
    s.girdi=h
    if(h>.08){const k=1/hypot(ix,iz);s.yonX=kaydir(s.yonX,ix*k,.3);s.yonZ=kaydir(s.yonZ,iz*k,.3)}
    if(h>.25&&s.yardP>0&&s.atilma<=0&&!(s.esVar&&s.yakin>.35)){
      const w=A.yardim*s.yardP,x=ix/h*(1-w)+s.yardX*w,z=iz/h*(1-w)+s.yardZ*w,l=hypot(x,z)||1
      ix=x/l*h;iz=z/l*h
    }
    // Basılı tut: çekim açılır. Bırak: plazma ile fırlarsın.
    if(bas&&!s.basOnce){s.cekTut=A.tikSure;s.basSure=0}
    s.basOnce=bas
    if(bas)s.basSure+=dt
    s.cekTut=max(0,s.cekTut-dt)
    if((bas||s.cekTut>0)&&!s.sarma){
      s.basili=true
      s.cekim=s.cekim<cekG?min(cekG,s.cekim+dt/A.cekimAc):max(cekG,s.cekim-dt/.3)
      s.dolum=min(1,s.dolum+dt/A.dolumSure)
    }else{
      if(s.basili){
        s.basili=false
        if(s.dolum>.12&&s.basSure>A.tikSure*.6)firlat(s.dolum)
      }
      s.dolum=0
      s.cekim=max(0,s.cekim-dt/.12)
    }
    s.atilma=max(0,s.atilma-dt/A.atilmaSure)
    const v=azamiHiz(s.cap)*(1-A.cekimAgir*s.cekim*(s.guc.kaya?.4:1))
    const tau=A.agirlik*(.75+.5*min(1.6,s.cap/s.d1))*(s.atilma>0?3.2:1)
    const k=1-exp(-dt/tau)
    s.vx=kaydir(s.vx,ix*v,k);s.vz=kaydir(s.vz,iz*v,k)
    s.x+=s.vx*dt;s.z+=s.vz*dt
    sinirla()
    s.hiz=kirp(hypot(s.vx,s.vz)/max(1e-6,v))
  }
  function firlat(dolum){
    // Fırlayış nişan aldığı şeye oturur.
    const n=hypot(s.yonX,s.yonZ)||1,w=A.nisan*(s.nisanP||0)
    s.yonX=s.yonX/n*(1-w)+(s.nisanX||0)*w;s.yonZ=s.yonZ/n*(1-w)+(s.nisanZ||0)*w
    const l=hypot(s.yonX,s.yonZ)||1
    const g=(.42+.58*dolum)*(s.guc.firlak?1.35:1)
    const v=A.firlat*s.d0*Math.pow(s.cap/s.d0,A.hizUs)*(OLCEK[s.olcek].hiz||1)*g
    s.vx=s.vx*.3+s.yonX/l*v;s.vz=s.vz*.3+s.yonZ/l*v
    s.atilma=g;s.atX=s.yonX/l;s.atZ=s.yonZ/l;s.firlaT=s.sure
    s.alan*=1-A.firlatBedel*dolum*(s.guc.firlak?.5:1)*(.35+.65*zincirPayi())
    s.darbe=max(s.darbe,.5*dolum)
    olay('firlat',{guc:g})
  }
  // Bahçenin parmaklığı, onu yiyecek kadar büyüyene dek duvardır.
  const acikOda=[-5,5,-13.5,3.2]
  // Kapıdan çıkan küçülse de içeri ışınlanmaz.
  const oda=()=>s.olcek===1&&(s.cap>.8||s.z<-7.31)?acikOda:OLCEK[s.olcek].oda
  function sinirla(){
    if(s.olcek===0&&kur.masa.bas===Infinity){
      const r=hypot(s.x,s.z),en=.375
      if(r>en){
        const nx=s.x/r,nz=s.z/r,vn=s.vx*nx+s.vz*nz
        s.x=nx*en;s.z=nz*en
        if(vn>0){s.vx-=1.4*vn*nx;s.vz-=1.4*vn*nz}
      }
      return
    }
    const [x0,x1,z0,z1]=oda()
    if(s.x<x0){s.x=x0;s.vx=abs(s.vx)*.4}
    if(s.x>x1){s.x=x1;s.vx=-abs(s.vx)*.4}
    if(s.z<z0){s.z=z0;s.vz=abs(s.vz)*.4}
    if(s.z>z1){s.z=z1;s.vz=-abs(s.vz)*.4}
  }

  // ---- Büyüme vuruşu ----
  function buyumeBaslat(){
    s.buyume={yas:0,atladi:false}
    s.cekim=0
    s.rakip=null;s.rakipT=0
    if(s.esVar){gelen.push({m:s.esYenen,sure:.2,gec:0});s.birlesme++;s.esVar=false;s.esCap=0}
    olay('buyumeBas',{olcek:s.olcek+1})
  }
  function buyumeAdim(){
    const b=s.buyume
    b.yas+=dt
    if(b.yas<A.buyumeDur){
      s.alan*=1+dt*1.1
      return
    }
    if(!b.atladi){
      b.atladi=true
      if(s.olcek===0&&kur.masa.bas===Infinity)yut(kur.masa,false)
      s.olcek++
      const O=OLCEK[s.olcek]
      if(O.ucus){ucusBaslat(b,O);return}
      s.d0=max(O.d0,s.cap*.96);s.d1=O.d1
      // Vapurların saati kıyıya varınca kurulur: geri sarınca aynı yerde dolanırlar.
      if(s.olcek===3&&s.kiyi<0)s.kiyi=s.t
      s.tramBas=undefined;s.olcekSure=0;s.devSay=0;s.buyumeYas=0;s.vurus=1;s.darbe=1;s.isi=1;s.donma=.06
      s.vurusX=s.x;s.vurusZ=s.z;s.dalgaT=s.sure
      olay('buyume',{olcek:s.olcek,isim:O.ad})
      // Az önce kaçtığın şeyler artık yem: dalga yakındaki küçükleri süpürür.
      s.supur={r:s.cap*.6,son:s.cap*A.supurme}
      donguBaslat()
      // Boğaz'da önce köprü görünür, yıldızlar göz sana dönünce açılır.
      if(s.olcek===5)s.gucGec=2.5;else gucSun()
    }
    if(b.ucus)return ucusSur(b)
    if(b.yas>A.buyumeDur+.35)s.buyume=null
  }
  // Son sıçrayış: şehir, bulutlar, yörünge birkaç saniyede altında kalır.
  function ucusBaslat(b,O){
    b.ucus={u:0,c0:s.cap,x0:s.x,y0:s.y,z0:s.z,O}
    s.d1=O.d1;s.olcekSure=0;s.rakip=null
    s.buyumeYas=0;s.vurus=1;s.darbe=1;s.isi=1
    olay('buyume',{olcek:s.olcek,isim:O.ad})
    yut(kur.istanbul,false)
  }
  function ucusSur(b){
    const f=b.ucus,O=f.O
    f.u=min(1,f.u+dt/A.ucusSure)
    const e=f.u*f.u*(3-2*f.u)
    s.cap=exp(kaydir(Math.log(f.c0),Math.log(O.d0*1.04),e));s.alan=s.cap*s.cap;s.d0=s.cap/1.04
    // Yol da büyüklükle aynı eğride açılır, hiçbir an durup beklemez.
    const p=(s.cap-f.c0)/(O.d0*1.04-f.c0),q=Math.pow(p,.85)
    s.x=kaydir(f.x0,O.bas[0],q)+s.kaymaX*s.cap;s.z=kaydir(f.z0,O.bas[2],q)+s.kaymaZ*s.cap;s.yUzay=kaydir(f.y0,O.bas[1],q)
    if(s.cap>kur.bulut.esik&&kur.bulut.bas===Infinity)yut(kur.bulut,false)
    if(s.cap>kur.kusak.esik&&kur.kusak.bas===Infinity)yut(kur.kusak,false)
    s.vx=s.vz=0;gelen.length=0
    if(f.u<1)return
    s.d0=O.d0;s.buyume=null;s.yUzay=O.bas[1]
    donguBaslat()
  }
  function supurAdim(){
    const w=s.supur
    if(!w)return
    w.r+=dt*s.cap*6
    tara(o=>{
      if(esikOran(o)>s.cap*(w.agiz||A.dalgaAgiz)||o.ana)return
      const l=mesafe(o,s.x,s.z)
      if(l<w.r)yut(o,false,true)
    })
    if(w.r>w.son)s.supur=null
  }

  // ---- Güçler: üç yıldız çevrende döner, birinin içinden geç ----
  function gucSun(){
    const adlar=Object.keys(GUCLER).slice(0,acikGuc).filter(a=>!s.guc[a]&&(!GUCLER[a].en||s.olcek>=GUCLER[a].en))
    const sec=[]
    while(sec.length<3&&adlar.length)sec.push(adlar.splice(Math.floor(ras()*adlar.length),1)[0])
    if(!sec.length)return
    s.secim=sec.map((ad,i)=>({ad,i}));s.secimT=-A.gucGec;s.secimGel=true
    s.secimX=s.x;s.secimZ=s.z
  }
  function gucAdim(){
    if(!s.secim)return
    s.secimT+=dt
    if(s.secimT<0){s.secimX=s.x;s.secimZ=s.z;return}
    const ay=hypot(s.secimX-s.x,s.secimZ-s.z)/(s.d0*A.gucUzak)
    if(ay>1.4)s.secimGel=true;else if(ay<.3)s.secimGel=false
    if(s.secimGel){s.secimX=kaydir(s.secimX,s.x+s.vx*.25,.09);s.secimZ=kaydir(s.secimZ,s.z+s.vz*.25,.09)}
    const R=s.d0*A.gucUzak*yumusak(.1,.7,s.secimT)
    for(const g of s.secim){
      // Dar ekranda yıldızlar yan yana sıkışır ki üçü de görünsün.
      const a=-PI/2+(g.i-1)*(s.oran<1?.62:.95)
      g.x=s.secimX+cos(a)*R;g.z=s.secimZ+sin(a)*R;g.y=s.y
      if(s.secimT>.86&&hypot(g.x-s.x,g.z-s.z)<.5*s.cap+.42*s.d0){
        s.guc[g.ad]=1;s.gucler.push(g.ad);s.secim=null
        olay('guc',{guc:g.ad,x:g.x,z:g.z});s.vurus=max(s.vurus,.6)
        return
      }
    }
    if(s.secimT>A.gucSure){s.secim=null;olay('gucKacti',{})}
  }

  // Kazandıktan sonra dünya saati Ay'ın son parçaları için yürümeyi sürdürür.
  function sonSaat(){
    if(s.t-kur.ay.bas>kur.ay.sure+1.05)return
    s.t=(++basamak)*dt;ses.an?.(s.t)
    ucusAdim(s,kur,ses)
    s.vx*=.95;s.vz*=.95;s.x+=s.vx*dt;s.z+=s.vz*dt
    yolYaz();sonra()
  }
  // ---- Bir adım ----
  function ileri(ix,iz_,bas,geri,yeni,cekG=1){
    if(!s.basladi&&!s.dondu){
      if(yeni||bas){basla();kalan=dt;ix=iz_=0;bas=geri=false}
      else if(s.tanitim?.geri!==undefined){tanitimGeri();return}
      else{const g=tanitimGiris();ix=g.x;iz_=g.z;bas=g.bas;geri=false}
    }
    if(s.basladi)s.sure+=dt
    if(s.buyukSar){buyukSarAdim();return}
    if(s.dondu){
      // Delik doğduğu noktaya kapanır. Masa, kedi ve buğu yaşamayı sürdürür.
      s.t=(++basamak)*dt;s.cap=max(.0015,s.cap*(1-dt*2.6));s.alan=s.cap*s.cap;s.donme+=dt;s.sarsinti=0
      return
    }
    if(s.bitti){if(s.bitti.sonuc==='kazandi'&&!s.dondu)sonSaat();return}
    if(s.sarma){
      hareket(ix*.6,iz_*.6,false)
      sarmaAdim()
      sonra()
      return
    }
    if(s.nefes){nefesAdim(bas,yeni,geri);return}
    s.ters=max(0,s.ters-dt*3)
    if(geri){
      const r=s.riskT
      if(geriSar()){sonra();return}
      if(s.riskT===r)olay('sarYok',{})
    }
    s.t=(++basamak)*dt
    ses.an?.(s.t)
    caddeAdim(s,kur,ses)
    patiAdim(s,kur,A,olay)
    avAdim(s,kur,ses)
    bahceAdim(s,kur)
    kentGuncelle(s,kur,ses)
    if(s.buyume?.ucus){s.kaymaX=kaydir(s.kaymaX,ix*1.6,.06);s.kaymaZ=kaydir(s.kaymaZ,iz_*1.6,.06)}
    else hareket(ix,iz_,bas,cekG)
    ucusAdim(s,kur,ses)
    if(s.basladi&&!s.buyume&&s.sure-s.devT>(s.olcek>3?6:2.4)){
      s.olcekSure+=dt
      // Arka arkaya yiyen erimez: uzun zincir açlığı büsbütün durdurur.
      let e=erime(s.cap)*(1+(A.cekimYakar-1)*s.cekim*(s.guc.kaya?.45:1))*(s.guc.sabirli?.62:1)*zincirPayi()
      // Kapının önünde simitçi ararken acele ettirme.
      if(s.olcek===1&&s.z<-7.31)e*=.45
      s.erime=e
      s.alan*=1-e*dt
    }
    for(let i=gelen.length-1;i>=0;i--){
      const g=gelen[i]
      if(g.gec>0){g.gec-=dt;continue}
      const p=min(g.sure,dt)
      s.alan+=g.m*p/g.sure
      g.m-=g.m*p/g.sure;g.sure-=p
      if(g.sure<=1e-6){s.alan+=g.m;gelen.splice(i,1)}
    }
    if(!s.basladi)s.alan=min(s.alan,(s.d1*.62)**2)
    if(!s.buyume)avlan(s.cekim)
    supurAdim()
    tramAdim()
    yankiAdim()
    rakipAdim()
    gucAdim()
    s.cap=kaydir(s.cap,sqrt(s.alan),.13)
    s.enBuyuk=max(s.enBuyuk,s.cap)
    if(s.zincir&&s.sure-s.zincirS>A.zincirSure*(s.guc.zincirci?1.6:1)){olay('zincirBitti',{zincir:s.zincir});s.zincir=0}
    s.aclik=kirp(1-(s.cap/s.d0-A.olum)/(1-A.olum))
    if(!s.buyume&&s.cap<s.d0*A.olum)return ol('aclik')
    // Masayı erken koparan da büyür: altında masa kalmayan delik bahçededir.
    const masaGitti=s.olcek===0&&s.basladi&&kur.masa.bas!==Infinity&&s.t-kur.masa.bas>.25
    if(s.buyume)buyumeAdim()
    else if(s.cap>=s.d1||masaGitti){
      if(s.olcek<OLCEK.length-1)buyumeBaslat()
      else s.alan=min(s.alan,s.d1*s.d1)
    }
    // Ay'ın son parçası da içeri düşünce tur kazanılır.
    if(kur.ay.bas<Infinity&&s.t-kur.ay.bas>kur.ay.sure*.86&&!s.bitti){s.bitti={sonuc:'kazandi',t:s.sure,sen:s.cap,yanki:0};s.evre='son';olay('kazandi',{})}
    s.dolu=kirp(donguSure()/A.enAzDongu)
    s.hazirSar=sarilabilir()
    // Şimdi sarsan geçmişin doğarken senden büyük mü olur?
    // Geçmişin aynı yolu yeniden yer: bu döngüde vardığın en büyük boya o da yaklaşır.
    s.sarRisk=s.hazirSar?max(sqrt(iz[0]?.[3]||0),.95*sqrt(donguZirve))/s.cap:0
    // İlk kez büyümüşken saat dolunca zaman ağırlaşır: oyunun asıl numarası burada öğrenilir.
    if(ogren&&s.basladi&&!s.ders&&!s.dersBitti&&s.olcek<2&&s.hazirSar&&s.sarRisk<(donguSure()>9?.9:.76)&&!s.rakip&&s.atilma<=0&&!s.buyume&&s.sure-s.zincirS>.75){s.ders={t:0};olay('ders',{})}
    kaydet()
    pencereKaydir()
    yolYaz()
    sonra()
  }
  // Fizikten sonra: göstergelerin ve gölgelendiricilerin okuduğu yavaş alanlar.
  function sonra(){
    s.buyumeYas+=dt
    if(s.gucGec>0&&(s.gucGec-=dt)<=0&&!s.bitti)gucSun()
    s.darbe*=.929;s.dem*=.989;s.kor*=.983;s.celik*=.981;s.tas*=.985;s.vurus*=.88
    s.isi=kaydir(s.isi,kirp(.61*s.darbe+.5*s.cekim+.4*s.atilma),.056)
    s.donme+=dt*(.87+s.isi*.73+s.hiz*.22+1.6*s.cekim)*(s.sarma?-2.4:1)
    s.egri*=.968
    s.acim=kaydir(s.acim,kirp(s.vx/max(1e-6,azamiHiz(s.cap))*.29+s.egri,-1,1),.067)
    const masada=kur.masa.bas===Infinity
    if(masada)s.dusus=0
    else s.dusus=kirp(s.dusus+dt/1.05)
    if(s.cap>4){
      const alti=max(deniz,yukseklik(s.x,s.z))
      s.kot=kaydir(s.kot,alti*(1-yumusak(192,850,s.cap)),.13)
    }else s.kot=kaydir(s.kot,0,.1)
    s.y=.76*(1-yumusak(0,1,s.dusus))+(.46+.427*s.su)*s.cap+s.kot
    if(s.olcek===6)s.y=s.yUzay
    s.kx=kaydir(s.kx,s.vx/s.cap,.041);s.kz=kaydir(s.kz,s.vz/s.cap,.041)
    if(!s.sarma){sofraAdim(s,kur,ses);koruAdim(s,kur,false);ucurtmaAdim(s,kur,ses)}
    else s.askida*=.9
  }
  function goruntuAlanlari(){
    const d=s.cap
    s.gece=.44*yumusak(6,37,s.d0*1.6)+.26*yumusak(30,99,d)+.28*yumusak(87,333,d)
    bardakKonumu(s,kur.bardak)
    s.cay=1-yumusak(.036,.604,s.t-kur.bardak.bas)
    s.tabak=1-yumusak(.036,.271,s.t-kur.tabak.bas)
    s.solTabak=1-yumusak(.036,.271,s.t-kur.solTabak.bas)
    s.sagTabak=1-yumusak(.036,.271,s.t-kur.sagTabak.bas)
    s.solCay=1-yumusak(.018,.254,s.t-kur.solBardak.bas)
    s.sagCay=1-yumusak(.018,.254,s.t-kur.sagBardak.bas)
    s.simit=1-yumusak(.064,.336,s.t-kur.simit.bas)
    s.vapurYas=max(-1,s.t-kur.vapur.bas)
    s.tramYas=max(-1,s.t-kur.tram.bas)
    s.gecenGemiler=kur.yukGemileri
    uzayAlanlari(s,kur)
    const dy=s.dalgaT===undefined?-1:s.sure-s.dalgaT
    // Ak parlama yalnız büyümenin ve birleşmenin imzası, koca lokmada altın halkalar yeter.
    if(s.dalgaT!==dalgaEski){dalgaEski=s.dalgaT;s.dalgaS=max(s.cap,s.d0)/260;s.dalgaAk=s.dalgaT===s.devT||s.dalgaT===s.artciT?0:1}
    s.dalgaYasi=dy>=0&&dy<1.5?dy*1.4:-1
    // İkinci mercek: yankı yoksa rakip orada görünür.
    if(!s.esVar){
      const r=s.rakip
      if(r){s.esX=r.x;s.esY=r.y;s.esZ=r.z;s.esCap=r.cap;if(s.esBas!==r.bas)s.esBas=r.bas}
      else s.esCap=0
    }
    // Yutunca disk bir an yeniden canlanır.
    const ac=s.basladi&&!s.buyukSar&&!s.dondu&&s.bitti?.sonuc!=='kazandi'?kirp((s.aclik-.06)/.94)*(1-.55*kirp(s.darbe*1.4)):0
    s.acGor=kaydir(s.acGor||0,s.bitti?1:ac,.08)
    // Geçmişin hep mavi ailede kalır, yabancı delik hep pembe: ikisi karışmasın.
    const ton=s.esVar?(s.esCap>s.cap?.24:0):s.rakip?1:0
    s.esTon=kaydir(s.esTon,ton,s.esCap>0?.2:1)
  }
  // Çizim karesi başına bir kez. Donma ve ağır çekim zamanı burada kırpılır.
  function adim(delta,g,oran){
    olaylar.length=0
    let d=min(.1,delta)
    s.oran=oran||1.77
    // Vuruş anında zaman donarken basılan tuş kaybolmaz, ilk adıma kalır.
    if(g.geri)bekGeri=true
    if(g.yeni)bekYeni=true
    if(g.cek)bekCek=true
    if(!s.basladi&&!s.dondu&&(bekYeni||g.cek)){s.donma=0;kalan=0;d=dt}
    if(s.donma>0){const y=min(d,s.donma);s.donma-=y;d-=y*.92}
    if(s.buyume&&s.buyume.yas<A.buyumeDur)d*=.55
    if(s.ders){
      s.ders.t+=delta
      if(bekGeri||s.sarma||s.nefes||s.bitti||s.buyume||s.ders.t>A.dersSure){s.ders=null;s.dersBitti=true}
      else d*=.2
    }
    else if(s.sure-s.devT<.3&&!s.bitti)d*=.3
    // Yıldızlar açılırken zaman ağırlaşır: seçmeye vakit kalsın.
    else if(s.secim&&s.secimT>.25&&s.secimT<.85&&!s.bitti)d*=.42
    kalan+=d
    let n=0
    while(kalan>=dt-1e-10){
      ileri(g.x||0,g.z||0,!!g.cek||bekCek,bekGeri,bekYeni,g.cekG??1)
      bekGeri=bekYeni=bekCek=false
      kalan-=dt;n++
    }
    kameraAdim(s,kur,delta,oran)
    goruntuAlanlari()
    return s
  }
  // Tur ilk hareketle başlar. Dünya saati de o anda sıfırdan yürür.
  function basla(){
    if(s.basladi)return
    // Açılışta geçen süre turu etkilemesin: bekleyen de hemen başlayan da aynı turu oynar.
    ilk(s.tohum)
    s.basladi=true;s.ilk=0
    olay('basla',{})
    // Dönen oyuncu her tura başka bir yıldızla başlar.
    if(basGuc&&GUCLER[basGuc]){s.guc[basGuc]=1;s.gucler.push(basGuc);olay('guc',{guc:basGuc,x:s.x,z:s.z,bas:true})}
  }
  // Yalnız denemeler için: istenen ölçeğin başına koyar.
  function atla(olcek){
    const O=OLCEK[olcek],yer=[[-.104,.063],[.4,.6],[0,-7],[0,-78],[40,-330],[600,-1500],[4.1e6,1.4e6]][olcek]
    if(olcek){
      s.t=3;basamak=180
      for(const n of temel)if(!n.sabit&&(n===kur.masa||n.alti===kur.masa||n.esik<O.d0*.5&&!n.uzayda)){n.bas=.01;akis.push(n)}
      s.dusus=1
    }
    s.olcek=olcek;s.d0=O.d0;s.d1=O.d1;s.cap=O.d0*1.04;s.alan=s.cap*s.cap;s.x=yer[0];s.z=yer[1];s.basladi=true
    if(olcek>2)s.kiyi=0
    if(olcek===6){for(const o of [kur.istanbul,kur.bulut,kur.kusak]){o.bas=.02;akis.push(o)};s.yUzay=O.bas[1]}
    s.kam.x=s.x;s.kam.z=s.z;s.kam.L=O.d0*O.uzak
    donguBaslat()
  }
  ilk(1)
  return {girdaplar,atla,basla,buyukSar,gucAc(n){acikGuc=n},ogret(b){ogren=!!b},ilkGuc(ad){basGuc=ad},adim,oda,s,kur,liste,temel,akis,ilk,sarilabilir,donguSure,esikOran,agizCap,mesafe,tara,izOlay:()=>izOlay,A}
}
