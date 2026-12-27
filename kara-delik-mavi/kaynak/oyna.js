import {ilkBahce,begonvilKur,bahceAdim,bahceCiz} from './begonvil.js'
import {ucurtmaKur,ilkUcurtma,ucurtmaAdim,ucurtmaCiz} from './ucurtma.js'
import {sebekeyiKur} from './kesinti.js'
import {ilkIkiz,ikizKur,ikizAdim,ikizCiz,serbestlik,ikizBak,yutulur,esYon} from './ikiz.js'
import {masadaBak,caddedeBak,kiyidaBak,sinirla,kiyiAdim,kiyiAci} from './kadraj.js'
import {uzayKur,ucusHizi,ucusYon,ucusYukseklik,ucusAdim,ucusBak,uzayCiz} from './uzay.js'
import {koruAdim} from './koru.js'
import {semtSec} from './semt.js'
import {saatCiz} from './saat.js'
import {kirp,kaydir,yumusak} from './bicim.js'
import {caddeKur,caddeAdim,caddeCiz} from './cadde.js'
import {uzakKur,secim} from './uzak.js'
import {yanalKur} from './yan.js'
import {verici} from './verici.js'
import {kentKur,kentGuncelle,kentCiz} from './kent.js'
import {yukseklik,deniz} from './harita.js'
import {hedefSec,yolAdim,isaret} from './yon.js'
import {dokunulan} from './fare.js'
import {sofra,sofraAdim,bardakKonumu} from './sofra.js'
import {ilkSkor,puanla,sonuclariPuanla,kazanc} from './skor.js'
const tur={cam:1,ahsap:2,tas:3,celik:4,su:5,kagit:6,yesil:7,toz:8,uzay:9}
const dt=1/60
function kopruYakin(s,k,d){
  if(d<=132||d>2094)return 0
  return yumusak(132,242,d)*yumusak(2529,998,Math.hypot(s.x-k.x,s.z-k.z))*(1-yumusak(1.36,2.43,s.t-k.bas))
}
export function geriHizi(s){
  // Birleşmeyi okurken biraz yavaşla. İki hedef arasındaki yolda
  // hızlan. Zamanın geçtiği tüm 1/60 adımlar aynı sırayla geri alınır.
  const cift=s.tutus<0?0:s.dalga<0?.683:.791*(1-yumusak(.54,1.12,s.t-s.dalga))
  const bak=Math.max(cift,s.vurgu,.37*s.vapurBak,.37*s.galataBak,.37*s.kopruBak,.37*s.tramBak)
  if(!s.basladi)return 4.85
  const hiz=1.55+(6.84-5.10*bak)*yumusak(.123,.463,s.cap)
  // Zaferden sonra uzun basış bütün yolculuğu geri sarabilir.
  // İlk dokunuşta ve bardağa yaklaşırken ince denetimi koru.
  const uzun=yumusak(.32,1.15,s.tamDonus||0)*yumusak(.127,.514,s.cap)
  return Math.min(10.45,hiz*(1+.46*uzun))
}
export function oyunKur(motor,ses){
  const liste=[],akis=[],anlar=[]
  function koy(ad,x,y,z,boy,esik,kazanc,madde,opt={}){
    const nesne={es:false,id:liste.length+1,ad,x,y,z,boy,esik,kazanc,madde,m:tur[madde]||0,a:0,s:1,cek:0,sure:.75,bas:Infinity,kutle:kazanc*kazanc,...opt}
    liste.push(nesne)
    return nesne
  }
  const kur={koy}
  sofra(motor,kur)
  begonvilKur(motor,kur,liste)
  const masalar=liste.filter(o=>o.ad==='masa')
  for(const o of liste)if(o.y>=.76&&o.y<.77)
    o.alti=masalar.find(a=>Math.hypot(o.x-a.x,o.z-a.z)<.41)
  caddeKur(motor,kur)
  uzakKur(motor)
  yanalKur(motor,kur)
  kentKur(motor,kur)
  uzayKur(motor,kur)
  // Karşı sırtın yükselti haritasındaki tepeye dikili radyo kulesi.
  motor.ekle('verici',verici())
  const tx=7919,tz=-206
  kur.verici=koy('verici',tx,yukseklik(tx,tz)-17,tz,366,171,128,'celik',
    {cek:.16,sure:2.61,kiyi:true})
  ikizKur(kur,liste)
  ucurtmaKur(motor,kur)
  const temel=liste.filter(o=>!o.eski)
  for(const a of kur.adalar){
    let buyuk=0
    for(const o of a.nesneler)buyuk=Math.max(buyuk,o.boy)
    a.buyuk=buyuk
  }
  // Önce sabit listedeki hareketli nesneler, sonra yakın adaların
  // içindeki aynı sırada duran evler. Her adımda kopya liste kurma.
  const onPlan=[{nesneler:temel}]
  const adalar=onPlan.concat(kur.adalar)
  const ucus=[{nesneler:kur.gokCisimleri}]
  const vurgular=[kur.masa,kur.tram,kur.vapur,kur.galata,kur.kopru,kur.ay]
  // Açık kırılmaları güncellerken geometriye gitmeden sırayla oku.
  // Geri sarma kuyruğu kısaltır. Yeni hareketler kalan kısmın üzerine yazılır.
  const birikim=new Float64Array(liste.length*8)
  const s={
    ...ilkIkiz,...ilkUcurtma,...ilkBahce,...ilkSkor,
    t:0,bakis:0,x:-.104,y:.795,z:.063,cap:.075,vx:0,vz:0,hiz:0,catladi:0,kutup:0,sinyal:0,tramYani:1,
    darbe:0,ters:0,alan:.075*.075,puan:0,basladi:false,kuleOdak:1,kuleAci:0,vapurAci:0,
    vapurBak:0,galataBak:0,kopruBak:0,kiyiDon:0,bakisHizi:0,ayKotu:0,donus:0,teget:0,donusHizi:1,kuleRota:0,vapurRota:0,vurgu:0,
    dem:0,kor:0,celik:0,tas:0,askida:0,ux:0,uz:0,
    kx:0,kz:0,kacis:-1,yaklas:-1,zil:0,tramz:-42,dusus:0,serbest:0,agir:0,ilk:-1,kenar:0,kadraj:.075,tramBak:0,don:0,gerilim:0,kiyi:-1,rota:0,kot:0,su:0,hedefId:0,kilavuz:0,sapma:0,ara:0,cekimX:0,cekimZ:0,donme:0,acim:0,isi:0,egri:0,bitirdi:0
  }
  const adlar=Object.keys(s)
  const sebekeler=s.sebeke=sebekeyiKur()
  let oran=1.77,kalan=0,basamak=0,sakin=0
  // Oyuncu dokunana kadar yalnız zaman ve diskin fazı değişir.
  // Başlangıç ile bekleme durumunu sakla, dakikalar süren bir
  // bekleyişi geri alırken aynı fazı doğrudan adımdan hesapla.
  function kayit(){
    if(basamak&&!s.basladi){
      sakin=basamak
      if(anlar[1])return
    }
    const indis=basamak===0?0:basamak-sakin+1
    let a=anlar[indis]
    if(!a)a=anlar[indis]=new Float64Array(adlar.length)
    for(let i=0;i<adlar.length;i++)a[i]=s[adlar[i]]
  }
  kayit()
  function hatirla(hedef){
    basamak=hedef
    if(basamak<sakin)sakin=basamak
    const a=anlar[basamak===0?0:basamak-sakin+1]
    for(let i=0;i<adlar.length;i++)s[adlar[i]]=a[i]
    if(basamak===sakin){s.t=basamak*dt;s.donme=.87*s.t}
    kur.tram.z=s.tramz
    koruAdim(s,kur,true)
    while(akis.length&&akis.at(-1).bas>s.t){const o=akis.pop();sebekeler.degistir(o,-1);o.bas=Infinity;o.es=false}
  }
  function sifirla(){
    kalan=0
    hatirla(0)
    anlar.length=1
    ses.sifirla()
    adim(0,0,0,false,oran)
  }
  function yut(o,es=false){
    if(o.bas!==Infinity)return
    o.bas=s.t;o.es=es
    if(o===kur.galata){
      s.kuleOdak=kur.kopru.bas===Infinity?yumusak(223.,176.,s.cap):0
      s.kuleAci=Math.atan2(s.x-o.x,s.z-o.z)
    }
    if(o===kur.vapur)s.vapurAci=Math.atan2(s.x-o.x,s.z-o.z)
    if(o===kur.galata)s.kuleRota=s.rota
    if(o===kur.vapur)s.vapurRota=s.rota
    if(o===kur.ay)s.ayKotu=s.y
    const i=akis.length*8
    birikim[i]=s.t
    birikim[i+1]=o.sure
    birikim[i+2]=es?-o.kutle:o.kutle
    birikim[i+3]=o.boy
    birikim[i+4]=o===kur.ay?.577:o===kur.kopru?.557:o===kur.vapur?.499:.23+o.cek*.78
    birikim[i+5]=o===kur.ay?.959:o===kur.kopru?.976:.86+o.cek*.23
    birikim[i+6]=o.ana?.96:.41
    birikim[i+7]=Math.max(s.t+o.sure+dt,i?birikim[i-1]:0)
    akis.push(o)
    sebekeler.degistir(o,1)
    if(es){
      s.esPuan++;s.esAtim=kirp(s.esAtim+.53*o.boy/s.esCap)
      if(o.boy>130&&Math.abs(s.esX-s.x)<3200)ses.yut(o.madde,o.boy,.59,.36)
      return
    }
    const guc=kirp(o.boy/s.cap,.11,1)
    const tip=o.tur==='cay'||o.ad==='dem'?'dem':
      o.m===2||o.m===7||o.m===6?'kor':o.m===3||o.m===9?'tas':'celik'
    s[tip]=Math.min(1.,s[tip]+guc*(o.ana?.92:.397))
    s.darbe=Math.min(1,s.darbe+guc*.43)
    s.agir=Math.max(s.agir,guc*o.cek)
    const yan=(o.x-s.x)*Math.cos(s.don)-(o.z-s.z)*Math.sin(s.don)
    s.egri=kirp(s.egri+guc*kirp(yan/s.cap,-1,1)*.28,-1,1)
    s.puan++
    puanla(s,o)
    const sag=o===kur.ay?.31:o===kur.galata?-.49:o===kur.vapur?.51:yan/(s.cap*1.66)
    ses.yut(o.madde,o.boy,kirp(sag,-1,1),guc,o.tur||'')
    if(o===kur.kusak)ses.olay('panel',.96,.71)
  }
  function ileri(ix,iz){
    s.t=(++basamak)*dt
    ses.an?.(s.t)
    if(s.kayip){
      // Artık merkezde yalnız karşı delik var. Şehirde son dalga
      // ilerlesin, yenilmiş oyuncuya yeni cisim ve puan yazılmasın.
      s.donme+=dt*1.37
      s.darbe*=.929
      s.isi*=.973
      s.esAtim*=.942
      s.hiz=0
      kayit()
      return
    }
    caddeAdim(s,kur,ses)
    bahceAdim(s,kur)
    kentGuncelle(s,kur,ses)
    ucusAdim(s,kur,ses)
    if(!s.basladi&&Math.hypot(ix,iz)<=.04)ix=iz=0
    const ileriPay=-iz
    if(s.rota!==0){
      const a=ix,c=Math.cos(s.rota),b=Math.sin(s.rota)
      ix=c*a+b*iz;iz=c*iz-b*a
    }
    const d=s.cap, input=Math.min(1,Math.hypot(ix,iz))
    if(input>.04&&!s.basladi){s.basladi=true;s.ilk=s.t;ses.olay('basla',.8,0)}
    const kanca=yolAdim(s,kur,ix,iz,ileriPay)
    ix=kaydir(ix,s.cekimX,kanca);iz=kaydir(iz,s.cekimZ,kanca)
    s.darbe*=.929
    s.agir*=.94
    s.dem*=.989;s.kor*=.983;s.celik*=.981;s.tas*=.985
    let alanToplam=s.alan,yukToplam=s.agir
    for(let j=(akis.length-1)*8;j>=0;j-=8){
      if(s.t>birikim[j+7]+1e-7)break
      const yas=s.t-birikim[j],sure=birikim[j+1]
      if(yas>sure+dt)continue
      const a=birikim[j+4],b=birikim[j+5],u=yas/sure
      const pay=birikim[j+2]*(yumusak(a,b,u)-yumusak(a,b,(yas-dt)/sure))
      if(birikim[j+2]<0){
        if(s.dalga<0)s.esAlan-=pay;else alanToplam-=pay
        continue
      }
      alanToplam+=pay
      const yuk=birikim[j+6]*kirp(birikim[j+3]/d)*yumusak(.95,.38,u)
      yukToplam=Math.max(yukToplam,yuk)
    }
    s.alan=alanToplam;s.agir=yukToplam
    let fx=0,fz=0,en=Infinity
    const masada=kur.masa.bas===Infinity
    const tam=masada&&Math.hypot(s.x,s.z)>.316
    if(tam&&s.kenar<.02&&s.x*ix+s.z*iz>.015){
      s.kenar=1
      ses.olay('direnc',.37,s.x*2)
    }
    s.kenar=Math.max(0,s.kenar-dt*.407)
    if(s.basladi){
      const alan=d>13300?ucus:d<3.4?onPlan:adalar
      const erim=(d*3+182)**2,ic=(d*3.2+5)**2
      for(let j=0;j<alan.length;j++){
        const ada=alan[j]
        if(j&&((ada.x-s.x)**2+(ada.z-s.z)**2>erim))continue
        const esya=ada.nesneler
        for(let i=0;i<esya.length;i++){
          const o=esya[i]
          if(o.bas<Infinity||o.sabit||o.esik>d*1.018||o.ucus&&!yutulur(s,o,kur))continue
          const dx=o.x-s.x,dz=o.z-s.z
          const rr=dx*dx+dz*dz
          if(j){
            const r=1.48*(d+.66*Math.min(d,o.boy))
            if(rr>r*r)continue
          }else if(!masada&&rr>ic)continue
          const l=o===kur.tram?Math.hypot(dx,Math.max(0,Math.abs(dz)-2.7)):o.kat?Math.hypot(Math.max(.1,Math.abs(dx)-4.12),dz):Math.hypot(dx,dz)
          const itme=o===kur.ay?2.72:o===kur.galata?2.16:o===kur.vapur?2.01:o===kur.tram?1.62:o.ana?1.29:.94
          const etki=(.632*d+.43*Math.min(d,o.boy))*itme
          const dustu=o.alti&&s.t-o.alti.bas>=.125+.241*Math.min(1,l/o.alti.boy)
          if(l<etki||dustu||(o===kur.masa&&l<.455)){
            yut(o)
            continue
          }
          const dog=-(ix*dx+iz*dz)/(l||1)
          const mesafe=l/(d+Math.min(d,o.boy)*.66)
          const agir=o===kur.bardak?.17:o.ana?.43:1
          const maliyet=agir*(mesafe+dog*.45)
          if(maliyet<en&&((mesafe<1.48&&dog<.46)||(masada&&s.kenar>.02&&l<.75&&o.ad!=='sandalye'))){
            fx=dx/Math.hypot(dx,dz);fz=dz/Math.hypot(dx,dz);en=maliyet
          }
        }
      }
    }
    const tut=input*(en<Infinity?(masada?.56+.36*yumusak(.1,.34,s.kenar):.24):0)
    const sarsinti=s.t-kur.galata.bas
    const kuleTut=sarsinti<0?0:s.kuleOdak*(1-yumusak(1.06,1.94,sarsinti))
    const gemiTut=s.t<kur.vapur.bas?0:1-yumusak(.65,1.43,s.t-kur.vapur.bas)
    const hiz=serbestlik(s,kur)*s.donusHizi*(1-.962*kuleTut)*(1-.63*gemiTut)*(masada?1.1+1.67*s.kenar:ucusHizi(s,kur))*d*(1-.84*s.agir)
    const mx=kaydir(ix,fx,tut),mz=kaydir(iz,fz,tut)
    const dolaniyor=s.tutus>=0&&s.dalga<0
    if(!dolaniyor){
      s.vx=kaydir(s.vx,mx*hiz,.154)
      s.vz=kaydir(s.vz,mz*hiz,.154)
    }
    const eskiX=s.x,eskiZ=s.z
    if(!dolaniyor){s.x+=s.vx*dt;s.z+=s.vz*dt}
    if(masada){
      if(s.kenar>.3&&Math.hypot(s.x,s.z)<.082)s.kenar=.26
      const r=Math.hypot(s.x,s.z)
      if(r>.38){s.x*=.38/r;s.z*=.38/r}
    }
    if(!masada){
      s.dusus=kirp((s.t-kur.masa.bas-.18)/1.25)
      const alan=yumusak(5.8,11.7,d)
      const on=69.5+yumusak(6,12,d)*51.5+yumusak(9.9,18,d)*994+yumusak(16,48,d)*996+yumusak(80,121,d)*7360
      const yan=6+alan*18+yumusak(10,48,d)*425+yumusak(34,90,d)*1724+yumusak(70,215,d)*7300
      const uzay=Math.max(0,d-915)*12
      const x=kirp(s.x,-yan-uzay,yan+uzay),z=kirp(s.z,-on-uzay,4+alan*72+yumusak(16,84,d)*2752+uzay)
      if(s.x!==x){s.vx=(x-eskiX)/dt;s.x=x}
      if(s.z!==z){s.vz=(z-eskiZ)/dt;s.z=z}
    }
    s.hiz=kirp(Math.hypot(s.vx,s.vz)/Math.max(.001*d,hiz))
    s.isi=kaydir(s.isi,kirp(.61*s.darbe+.86*s.agir),.056)
    if(s.basladi)s.donme+=dt*(.87+s.isi*.73+s.hiz*.22)
    else s.donme=s.t*.87
    s.egri*=.968
    const yanHiz=(s.vx*Math.cos(s.don)-s.vz*Math.sin(s.don))/d
    s.acim=kaydir(s.acim,kirp(yanHiz*.29+s.egri,-1,1),.067)
    s.cap=kaydir(s.cap,Math.sqrt(s.alan),.096)
    const oran=Math.max(.70,s.kadraj/s.cap)
    s.kadraj=kaydir(oran*s.cap,s.cap,.079)
    const yakin=yumusak(26,12.5,Math.abs(s.tramz-s.z))*yumusak(1.71,2.64,s.cap)
    const tren=yakin*(1-yumusak(.58,1.72,s.t-kur.tram.bas))
    s.tramBak=kaydir(s.tramBak,tren,.044)
    if(kur.tram.bas===Infinity&&Math.abs(s.x)>.23){
      s.tramYani=kaydir(s.tramYani,Math.sign(s.x),.054)
    }
    const darbe=yumusak(.0,.46,s.t-kur.masa.bas)*(1-yumusak(.44,1.5,s.t-kur.masa.bas))
    s.gerilim=kaydir(s.gerilim,darbe,.094)
    if((s.t-kur.galata.bas>1.36||s.t-kur.kopru.bas>1.36)&&!dolaniyor&&(s.dalga<0||s.t-s.dalga>1.45||kur.istanbul.bas<Infinity)){
      ucusYon(s,kur)
    }
    s.don=kaydir(s.don,.105*s.tramBak+.062*s.kx+s.rota,.042)
    if(d>4){
      const alti=Math.max(deniz,yukseklik(s.x,s.z))
      s.kot=kaydir(s.kot,alti*(1-yumusak(192,850,d)),.13)
    }
    // İki kule arasında suyun üstüne yüksel. Geçişi uzaklığa bağla,
    // böylece köprüye sokulmadan geriye dönülürse aynı yolu izler.
    const asma=kopruYakin(s,kur.kopru,d)
    s.y=.76*(1-yumusak(0,1,s.dusus))+(.46+.427*s.su+.58*asma+(d>890?ucusYukseklik(s):0))*s.cap+s.kot
    if(kur.ay.bas<=s.t)s.y=kaydir(s.ayKotu,s.y,yumusak(3.11,5.42,s.t-kur.ay.bas))
    ikizAdim(s,kur,ses,yut,ix,iz)
    sonuclariPuanla(s,kur.ay)
    s.kx=kaydir(s.kx,s.vx/s.cap,.041)
    s.kz=kaydir(s.kz,s.vz/s.cap,.041)
    sofraAdim(s,kur,ses)
    if(s.basladi&&s.cap<.47){
      const n=kur.bardak
      const uzak=Math.hypot(s.x-n.x,s.z-n.z)
      const aski=s.t>=n.bas?1:yumusak(.185,.114,uzak)*yumusak(0,.65,s.t-s.ilk)
      const bak=aski*(1-yumusak(.342,1.143,s.t-n.bas))*yumusak(.236,.105,s.cap)
      s.bakis=kaydir(s.bakis,bak,.167)
    }else s.bakis=0
    koruAdim(s,kur,false)
    kiyiAdim(s,kur)
    esYon(s,kur)
    ucurtmaAdim(s,kur,ses)
    s.vurgu=0
    for(const o of vurgular){
      if(o===kur.galata&&s.kuleOdak<.14)continue
      const u=(s.t-o.bas)/o.sure
      if(u<=0||u>=1.11)continue
      const w=yumusak(.0,.144,u)*(1-yumusak(.736,1.11,u))
      s.vurgu=Math.max(s.vurgu,w*(o===kur.ay?.826:1))
    }
    kayit()
  }
  function adim(delta,ix,iz,ters,aspect){
    oran=aspect
    const h=Math.hypot(ix,iz)
    if(h>1){ix/=h;iz/=h}
    // Son kayanın ardından zaman yavaşlayıp durur. Uzun süre bekleyen
    // oyuncu boş bir geçmişi sarmadan doğrudan son ana dönebilir.
    const son=s.t-kur.ay.bas
    const donus=ters&&(s.tamDonus||s.ayKopu===1)
    const durdu=()=>s.kayip?s.t-s.dalga>=1.65-1e-7:s.t-kur.ay.bas>=6.21
    const akisHizi=durdu()?0:1-.91*yumusak(5.71,6.21,son)
    kalan+=Math.min(.15,delta)*(ters?geriHizi(s):akisHizi)
    while(kalan>=dt-1e-10){
      if(ters){if(basamak)hatirla(basamak-1)}
      else if(!durdu())ileri(ix,iz)
      kalan-=dt
    }
    if(ters&&basamak)s.ters=1;else s.ters=Math.max(0,s.ters-delta*3)
    s.tamDonus=donus?(s.tamDonus||0)+delta:0
    const d=s.cap
    const ilkyakin=1-yumusak(.076,.235,d)
    const k=1-ilkyakin
    const yukari=yumusak(.09,.75,d)
    const karsila=s.tramBak
    const nefes=.016*Math.sin(s.t*.86)
    const genislik=Math.max(0,(1.4/oran-1)*2.62)
    const salinim=.014*s.darbe*Math.sin(s.t*54.3)
    kentGuncelle(s,kur)
    s.gece=.44*yumusak(6,37,d)+.26*yumusak(30,99,d)+.28*yumusak(87,333,d)
    const gemi=s.vapurBak,kule=s.galataBak,gecit=s.kopruBak
    s.asma=kopruYakin(s,kur.kopru,d)
    const cevir=kiyiAci(s)
    const kayma=kirp(oran*.74)*(-.8*kule+.59*gemi+.69*gecit)
    const denizde=yumusak(7.,22.,d)*(1-yumusak(92.,226.,d))
    const egim=.392+.216*k+.129*yukari-.17*karsila-.109*s.gerilim+nefes*.37-.31*denizde-.18*kule-.126*gemi-.52*gecit
    const yatay=Math.sin(s.don),dikey=Math.cos(s.don)
    bardakKonumu(s,kur.bardak)
    s.cay=1-yumusak(.036,.604,s.t-kur.bardak.bas)
    s.tabak=1-yumusak(.036,.271,s.t-kur.tabak.bas)
    s.solTabak=1-yumusak(.036,.271,s.t-kur.solTabak.bas)
    s.sagTabak=1-yumusak(.036,.271,s.t-kur.sagTabak.bas)
    s.solCay=1-yumusak(.018,.254,s.t-kur.solBardak.bas)
    s.sagCay=1-yumusak(.018,.254,s.t-kur.sagBardak.bas)
    s.simit=1-yumusak(.064,.336,s.t-kur.simit.bas)
    s.kamera={
      uzak:(5.42+.52*k+genislik+nefes-.10*s.darbe-.41*karsila-.49*denizde-1.74*kule-1.53*gemi-1.47*gecit)*(.37+.63*s.kadraj/d),
      don:s.don+cevir+.017*Math.sin(s.t*.6)*ilkyakin,
      fov:42.5+4*k,
      egim,
      x:s.x+d*(.74*ilkyakin+.274*s.kx-.31*karsila+salinim-yatay*.37+Math.cos(s.don+cevir)*kayma),
      y:s.y+d*(.12+.13*karsila-.5*salinim),
      z:s.z+d*(-.55*ilkyakin-.37*k*dikey+.316*s.kz-.33*karsila-Math.sin(s.don+cevir)*kayma)
    }
    masadaBak(s,kur,oran)
    caddedeBak(s,kur,genislik,oran)
    kiyidaBak(s,kur,genislik,oran)
    if(d>9&&d<2300){
      const fark=s.kiyiDon-s.kamera.don
      s.kamera.don+=Math.atan2(Math.sin(fark),Math.cos(fark))*yumusak(9,19,d)*(1-yumusak(1660,2300,d))
    }
    ucusBak(s,kur,oran)
    sinirla(s,oran,kur)
    ikizBak(s,kur,oran)
    s.kazanc=kazanc(s)
    s.koprude=kur.kopru.bas<=s.t
    s.sonuc=s.kayip&&s.t-s.dalga>=1.12?-1:s.ayKopu>=1?1:0
    s.vapurYas=Math.max(-1,s.t-kur.vapur.bas)
    s.tramYas=Math.max(-1,s.t-kur.tram.bas)
    s.gecenGemiler=kur.yukGemileri
    s.hedef=s.tutus>=0&&(s.dalga<0||s.t-s.dalga<1.56)?null:isaret(s,kur)
    ses.adim(delta,s.t,s.cap,s.hiz,ters,s.darbe)
    return s
  }
  function scene(koy,toz){
    caddeCiz(s,kur,koy)
    bahceCiz(s,kur,koy)
    ucurtmaCiz(s,kur,koy,toz)
    if(s.cap<14400)kentCiz(s,kur,koy,toz)
    uzayCiz(s,kur,koy,toz)
    ikizCiz(s,toz)
    if(s.tramYas<1.35&&s.cap>1.54&&s.cap<10){
      const mes=Math.hypot(s.x,s.z-s.tramz)
      const yakin=yumusak(35.,17.,mes)*yumusak(1.54,2.16,s.cap)
      if(yakin>.001)toz(24,0,.022,s.tramz,6.7,37,s.tramYas,1,1,.77,.55,yakin)
    }
    toz(11,s.x,s.y,s.z,s.cap,74,s.t)
    const cay=kur.bardak
    if(s.cap<.62&&cay.bas>s.t-.38)toz(10,s.cx-.084*s.cevZ,s.cy+.084,s.cz+.084*s.cevX,.053,71,s.t,1,1,1,1,kirp(1-(s.t-cay.bas)/.38))
    if(s.cap<.27){
      const buhar=.39*yumusak(.23,.074,s.cap)
      if(buhar>.04){
        const sol=kur.solBardak,sag=kur.sagBardak
        if(s.solCay>.03)toz(10,sol.x,sol.y+.083,sol.z,.053,72,s.t,0,1,1,1,buhar*s.solCay)
        if(s.sagCay>.03)toz(10,sag.x,sag.y+.083,sag.z,.053,73,s.t,0,1,1,1,buhar*s.sagCay)
      }
    }
    if(s.cap<.65)toz(12,0,.82,0,.099,82,s.t)
    if(s.cap>13300)return
    const erim=Math.max(10.,s.cap*13.2)
    const derin=s.cap*29
    for(const o of temel){
      if(o.ucus)continue
      const t=(s.t-o.bas)/o.sure
      if(t>=1||(!o.sabit&&o.boy<s.cap*.013))continue
      const yar=(o===kur.verici?s.cap*123:o.kiyi?derin:erim)+o.boy
      const q=(s.x-o.x)**2+(s.z-o.z)**2
      if(!o.sabit&&t<0&&q>yar*yar)continue
      const uz=Math.sqrt(q)
      let a=kirp((t-o.cek)/(1-o.cek))
      const it=t>=0&&t<o.cek?t/o.cek:0
      if(a>0&&o.boy>s.cap*.039){
        const ton=o.m===2?[.48,.188,.046]:o.m===3?[.68,.52,.35]:[1,.86,.68]
        const x=o===cay?s.cx:o.x,y=o===cay?s.cy:o.y,z=o===cay?s.cz:o.z
        toz(o.m,x,y,z,o.boy,o.es?-o.id:o.id,a,o.tur==='cay'?1.21:.71,...ton)
        if(o.ad==='bardak'){
          // Saçılan damlaları gövdenin merkezinden ağzın eğimine kaydır.
          const h=o===cay?.083:0
          toz(17,x-h*s.cevZ,y,z+h*s.cevX,.087,o.id+2,a,1,.76,.16,.021,.98)
        }
      }
      if(o===kur.saat&&s.cap>.75)continue
      let ad=secim(o,t,uz,s.cap)
      if(ad==='galata'&&uz>385)ad='galataAz'
      if(ad==='vapur'&&(uz>305||s.cap>120))ad='vapurAz'
      if(ad==='kopru'&&uz>3480)ad='kopruAz'
      if(ad==='yukGemisi'&&(uz>930||s.cap>280))ad='yukGemisiAz'
      const meyil=o.ad==='vapur'?.009:o.ad==='taka'?.056:0
      const sakin=meyil*Math.cos(s.t*1.94+o.id)
      const args=[o.x,o.y,o.z,o.a,o.sx||o.s,o.sy||o.s,o.sz||o.s,a,o.es?-o.id:o.id,o.m,o.boy,it,sakin*.49,sakin,o.y]
      // Çay havalanınca masaya dökülmüş susamların da sayacı başlar.
      if(o===kur.simit)args[11]=-kirp((s.t-cay.bas)*.5)
      if(o===cay){
        args[0]=s.cx;args[1]=s.cy;args[2]=s.cz
        args[12]=s.cevX;args[13]=s.cevZ
        if(s.askida>.57&&a>.091&&a<.773){
          for(let i=15;i<38;i++)koy('zerre',s.cx,s.cy,s.cz,0,1,1,1,s.t-o.bas,i,5,o.boy,s.askida,s.cevX,s.cevZ)
        }
        if(s.askida>.57&&s.t-o.bas<.768){
          for(let i=0;i<(a>0&&a<.418?15:2);i++)koy(i<2?'dokulen':'zerre',s.cx,s.cy,s.cz,0,1,1,1,Math.max(0.,s.t-o.bas),i,5,o.boy,s.askida,s.cevX,s.cevZ)
        }
      }
      koy(ad,...args)
      if(o===kur.vapur&&t>0&&t<.90&&s.cap<112)koy('siglik',...args)
      if(o===kur.saat)saatCiz(o,s,koy,a,it)
      if(o.parcalar)for(const par of o.parcalar){if(par==="cay"){args[9]=5;args[7]=kirp(a*1.19)}koy(par,...args)}
    }
    if(s.cap>=3.4)evleriCiz(koy,toz,derin)
  }
  // Adalar görünürken seçilenleri doğrudan örnek tamponuna yaz.
  // Böylece fizik listesinin her karede on binlerce bina tutması gerekmez.
  function evleriCiz(koy,toz,derin){
    const m=s.kamera,kol=s.cap*m.uzak,ufuk=kol*Math.cos(m.egim)
    const cx=m.x+Math.sin(m.don)*ufuk,cy=m.y+Math.sin(m.egim)*kol,cz=m.z+Math.cos(m.don)*ufuk
    const d=s.cap,esik=d*.013,uzak=(derin+182)**2,etki=(d*3.8+220)**2
    const x=s.x,z=s.z
    for(const ada of kur.adalar){
      if(ada.buyuk<esik)continue
      const mes=(ada.x-x)**2+(ada.z-z)**2
      if(mes>uzak)continue
      if(motor.gorunur&&mes>etki&&!motor.gorunur(ada.x,ada.y,ada.z,ada.r))continue
      for(const o of ada.nesneler){
        if(o.boy<esik)continue
        let ad=o.ad
        if(d<35&&ad==='semt3')continue
        const q=(x-o.x)**2+(z-o.z)**2
        let a=0,it=0
        if(o.bas===Infinity){
          if(q>(derin+o.boy)**2)continue
        }else{
          const t=(s.t-o.bas)/o.sure
          if(t>=1)continue
          if(t<o.cek)it=t/o.cek
          else a=kirp((t-o.cek)/(1-o.cek))
          if(a>0&&o.boy>d*.039){
            if(o.m===2)toz(2,o.x,o.y,o.z,o.boy,o.es?-o.id:o.id,a,.71,.48,.188,.046)
            else toz(3,o.x,o.y,o.z,o.boy,o.es?-o.id:o.id,a,.71,.68,.52,.35)
          }
        }
        if(o.uzak)ad=secim(o,(s.t-o.bas)/o.sure,Math.sqrt(q),d)
        else if(d<=212&&ad!=='semt3'){
          const k=(cx-o.x)**2+(cy-o.y-o.sy)**2+(cz-o.z)**2
          if(k<498*498)ad=semtSec(o,Math.sqrt(k),d)
        }
        koy(ad,o.x,o.y,o.z,o.a,o.sx,o.sy,o.sz,a,o.es?-o.id:o.id,o.m,o.boy,it,0,0,o.y)
      }
    }
  }
  function dokun(u,v){
    return dokunulan(s,hedefSec(s,kur),motor,u,v,oran)||motor.yuzey(u,v,s.y,s.cap,s)
  }
  return {adim,scene,s,liste,akis,dokun,sifirla}
}
