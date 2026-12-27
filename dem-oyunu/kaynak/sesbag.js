// İki ses katmanını oyuna bağlar: dünyanın malzeme sesleri ve oyunun kendi vuruşları.
// Olaylar tek vuruşları çalar. Süren haller (nefes, asılma, büyük geri sarma) her karede
// durumdan okunur: olayı kaçan hal de sesini bulur.
import {sesKur} from './ses.js'
import {oyunSesKur,oyunSesHazirla} from './oyunses.js'
import {AYAR,GUCLER} from './ayar.js'
const kirp=(x,a,b)=>x<a?a:x>b?b:x
export function sesBagla(){
  const dunya=sesKur(),gucler=Object.keys(GUCLER)
  let oyun=null,sus=false,asilT=0,yol=false,masada=false,ayGer=0
  try{oyunSesHazirla()}catch(e){console.error(e.message)}
  function ac(){
    dunya.ac()
    if(!oyun&&dunya.baglam)try{oyun=oyunSesKur({ac:dunya.baglam,cikis:dunya.giris});oyun.sessiz(sus)}catch(e){console.error(e.message)}
  }
  const yon=(x,s)=>kirp((x-s.x)/(s.kam.L*.7),-1,1)
  const tram=o=>o.o?.ad==='tramvay'
  function olay(o,s){
    if(!oyun)return
    const pan=o.x===undefined?0:yon(o.x,s)
    switch(o.ad){
      case 'basla':oyun.basla();break
      case 'yut':
        oyun.yut(o.boy,o.zincir,o.madde,pan)
        if(o.ana||o.boy>.6||o.o.tur)dunya.yut(o.madde,o.o.boy,pan,kirp(o.boy*(o.ana?1:.62),.1,1),o.o.tur||'')
        if(tram(o)&&asilT>0)oyun.telKopar(pan)
        break
      case 'kirinti':oyun.yut(o.dalga?.1:.14,0,'',pan);break
      case 'esYut':{const u=Math.hypot(o.x-s.x,o.z-s.z)/(s.kam.L*.8);oyun.esYut(kirp(1.15-u,0,1)*kirp(.45+o.boy,0,1),pan);break}
      case 'calindi':oyun.calindi(pan);break
      // Yankının çatlattığı uzaktan, senin çatlattığın elden gelir.
      case 'catlat':if(!o.kir)oyun.catlat(o.es?o.guc*.35:tram(o)&&asilT>0?.75:.35+o.guc*1.6,pan);break
      case 'dev':
        oyun.kir(1,pan);oyun.artci();dunya.yut(o.o.madde,o.o.boy,pan,1,o.o.tur||'')
        if(o.o.ad==='vapur')dunya.olay('vapur',1,pan)
        else if(o.o.ad==='tramvay')dunya.olay('zil',1,pan)
        break
      case 'kir':oyun.kir(kirp(o.boy/s.cap*.5,.3,1),pan);break
      case 'tutun':oyun.tutun(yon(o.x+(o.x<0?2:-2),s));break
      case 'ikiEl':oyun.ikiEl(s.olcek===6);break
      case 'tekElYetmez':oyun.tekEl(pan);break
      case 'firlat':oyun.firlat(kirp(o.guc,0,1));break
      case 'sar':oyun.geriBasla();break
      case 'riskli':oyun.riskli();break
      case 'sarYok':oyun.sarYok();break
      case 'yankiDogdu':oyun.geriBit();break
      case 'yetisti':oyun.yetisti(o.buyuk);break
      case 'gecti':oyun.gecti(pan);break
      case 'denk':oyun.denk();break
      case 'kopar':oyun.kopar(pan,o.av);break
      case 'birles':oyun.yankiYut(o.pay);break
      case 'yankiSondu':oyun.yankiSondu();break
      case 'rakip':oyun.rakipGel(o.tip,pan);break
      case 'rakipYut':oyun.rakipYut(o.pay);break
      case 'rakipSilindi':oyun.rakipSilindi(pan);break
      case 'kurul':oyun.kurul(pan);break
      case 'atil':oyun.atil(pan);break
      case 'ezil':oyun.ezil(pan);break
      case 'artci':oyun.artci();break
      case 'patiKur':oyun.patiKur(pan);break
      case 'pati':oyun.pati(o.vurdu,o.yakin,pan);break
      case 'kilpayi':oyun.kilpayi(s.esCap>0?yon(s.esX,s):pan);break
      case 'zincirBitti':oyun.zincirBitti(o.zincir);break
      case 'buyumeBas':oyun.buyume(Math.min(5,o.olcek));break
      case 'guc':oyun.guc(gucler.indexOf(o.guc));break
      case 'gucKacti':oyun.gucKacti();break
      case 'ol':oyun.olum(o.neden);break
      case 'kazandi':oyun.kazandi();break
    }
  }
  function kare(dt,s){
    const son=!!s.bitti,kazandi=s.bitti?.sonuc==='kazandi',geri=!!(s.sarma||s.buyukSar)
    // Zaman donunca, Ay düşünce ve masaya dönünce dünyanın uğultusu da susar.
    dunya.sonuc(!!s.nefes||!!s.dondu||kazandi&&!s.buyukSar)
    dunya.adim(dt,s.t,s.cap,s.nefes?0:s.hiz,geri,s.darbe)
    if(!oyun)return
    oyun.nefes(s.nefes?kirp(s.nefes.t/AYAR.nefesSure,0,1):-1)
    if(s.buyukSar){yol=true;oyun.yolSar(s.buyukSar.u,s.olcek)}
    if(s.dondu&&!masada){masada=true;oyun.dondu()}
    if(!s.dondu&&!s.buyukSar)yol=masada=false
    if(s.sarma)oyun.geriSur(s.sarma.u)
    const dur=son||geri||!!s.nefes||s.dondu
    oyun.dokulme()
    oyun.cekim(dur?0:s.cekim,s.dolum)
    oyun.aclik(dur||!s.basladi?0:Math.max(0,(s.aclik-.3)/.7))
    asilma(dt,s,dur)
    const o=s.esCap>0&&!dur?s.esCap:0
    if(o){
      const uz=Math.hypot(s.x-s.esX,s.z-s.esZ),top=.5*(s.cap+o)
      oyun.yanki(kirp(1-(uz-top)/(s.kam.L*.5),0,1),kirp((s.cap-o)/Math.max(s.cap,o)*2.5,-1,1),!s.esVar)
    }else oyun.yanki(0)
    if(s.basladi&&!kazandi)oyun.muzik(Math.min(5,s.olcek),son?0:Math.max(o>s.cap?.8:0,s.aclik>.5?s.aclik*.7:0,s.cekim*.3),s.zincir)
  }
  // Gerilen tel: tramvaya asılırken tek yandan, Ay'da iki elden.
  function asilma(dt,s,dur){
    if(!dur&&s.olcek===6&&s.ayEl>0&&!s.buyume&&s.hedef){
      const g=kirp(s.hedef.ger||0,0,1)
      ayGer+=(g-ayGer)*Math.min(1,dt*8)
      const sol=s.ayEl===2||s.x<s.hedef.x,sag=s.ayEl===2||!sol
      oyun.gerilim(sol?1:0,sag?1:0,s.ayEl===2?Math.max(.35,ayGer):ayGer*.8)
      return
    }
    ayGer=0
    if(!dur&&s.tutundu){
      asilT+=dt
      const g=1-Math.exp(-asilT/1.3),v=kirp(Math.abs(s.tramHiz)/14,0,1)*.12
      oyun.gerilim(s.x<0?.15:1,s.x<0?1:.15,kirp(.12+.8*g+v,0,1))
    }else{asilT=Math.max(0,s.tutundu?asilT:asilT-dt*6);oyun.gerilim(0,0,0)}
  }
  // Ses yüzünden oyun durmaz: hata bir kez yazılır, oyun sürer.
  let hata=false
  const koru=f=>(...a)=>{try{f(...a)}catch(e){if(!hata){hata=true;console.error('ses: '+(e.stack||e.message))}}}
  return {
    ac,olay:koru(olay),kare:koru(kare),dunya,
    sessiz(b){sus=b;dunya.sessiz(b);oyun?.sessiz(b)},
    yeniTur(){asilT=ayGer=0;yol=masada=false;dunya.sifirla();oyun?.yeniTur()}
  }
}
