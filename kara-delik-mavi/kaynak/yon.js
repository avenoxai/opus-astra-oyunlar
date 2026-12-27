import {kirp,yumusak} from './bicim.js'

const adlar={bardak:'Çay',masa:'Masa',tezgah:'Simitçi',tramvay:'Tramvay',vapur:'Vapur',galata:'Galata Kulesi',kopru:'Boğaz Köprüsü',ay:'Ay',istanbul:'İstanbul',bulut:'Bulutlar',kusak:'Yörünge'}
export function hedefSec(s,k){
  if(k.bardak.bas===Infinity&&s.cap<.26)return k.bardak
  if(k.masa.bas===Infinity)return k.masa
  if(k.tezgah.bas===Infinity&&s.cap<1.68)return k.tezgah
  if(k.tram.bas===Infinity&&s.cap<6.8)return k.tram
  if(k.vapur.bas===Infinity&&s.cap<64)return k.vapur
  if(k.galata.bas===Infinity&&s.cap<220)return k.galata
  if(k.kopru.bas===Infinity)return k.kopru
  return k.gokCisimleri.find(o=>o.bas===Infinity)
}
export function yolAdim(s,k,ix,iz,ileriPay){
  s.donusHizi=1
  const o=hedefSec(s,k)
  if(!o||!s.basladi){
    s.sapma=0;s.ara=0
    return 0
  }
  if(s.hedefId!==o.id){
    s.kilavuz=0;s.hedefId=o.id
    s.ara=0;s.sapma=0;s.teget=0;s.donus=0
  }
  const suruyor=(n,sure)=>n.bas<=s.t&&s.t-n.bas<sure
  const tutuldu=suruyor(k.masa,.83)||suruyor(k.vapur,1.56)||
    suruyor(k.galata,1.82)||suruyor(k.kopru,1.74)
  const dx=o.x-s.x,dz=o.z-s.z,l=Math.hypot(dx,dz)
  const input=Math.hypot(ix,iz)
  const bir=(ix*dx+iz*dz)/Math.max(.00001,l*input)
  const sure=input<.07?2.8:1.18
  // Okun ilk kıpırtısına doğru dönünce aynı karede kaybolmasın.
  // Gözün düzeltmeyi sürdürebilmesi için kısa bir süre açık kalsın.
  const once=s.ara
  if(tutuldu)s.kilavuz=0
  s.kilavuz=Math.max(0,s.kilavuz-1/60)
  s.ara=tutuldu?0:kirp(s.ara+(bir<.48||s.kilavuz>0?1/(60*sure):-.036),0,1.32)
  if(s.cap>6&&once<.81&&s.ara>=.81)s.kilavuz=1.37
  s.sapma=yumusak(.81,1.29,s.ara)
  // Boğaz'da kaçırılan hedefin önünden geçip durmaksızın aynı
  // yöne gidildiğinde pusulayı izleyen geniş bir dönüş yap.
  // Yana giderek veya hareketi bırakarak dönüşten çıkılabilir.
  if(k.galata.bas===Infinity&&(o===k.vapur||o===k.galata||o===k.kopru)&&s.cap*1.018>=o.esik){
    const ileri=input>.07&&ileriPay>.763*input&&!tutuldu
    // Art arda kısa kaydırmalarda parmağın dönüşü için pay bırak.
    // Yana veya geriye yeni bir komut gelirse yön desteği hemen çözülür.
    s.teget=ileri?Math.min(1,s.teget+1/45):input<.07?s.teget*.994:0
    if(!ileri)s.donus=0
    else if(s.sapma>.23||s.rota!==0)s.donus=1
    if(s.donus&&l>1.16*s.cap){
      const delta=Math.atan2(-dx,-dz)-s.rota
      const aci=Math.atan2(Math.sin(delta),Math.cos(delta))
      s.rota+=kirp(aci*.037,-.018,.018)*yumusak(.28,1,s.teget)
    }
  }
  if(input<.1||!o.ana||s.cap<5||o.esik>s.cap||l<.08)return 0
  // Hedef etrafında yörüngeye girme. Dönüş yarıçapını, başımızı
  // kaldırıp önümüze bakacak süremiz kalacak kadar küçült.
  if(s.donus||o.ucus||k.galata.bas!==Infinity&&o===k.kopru){
    const pay=yumusak(.85,.39,bir)*yumusak(.718,.788,ileriPay/input)
    const oran=l/s.cap*(s.donus?.163:.104)
    s.donusHizi=1-pay*kirp(1-oran,0,.78)
  }
  const ayri=Math.abs(ix*dz-iz*dx)/Math.max(.01,s.cap*input)
  const ufuk=yumusak(8.5,3.4,l/s.cap)
  const alan=yumusak(.58,.91,bir)
  const sapma=yumusak(.17,1.05,ayri)
  // Büyük bir cisim yanımızdan sıyrılacaksa biraz daha uzaktan çeksin.
  // Oyuncu yana ya da ters yöne bastığında çekim hemen çözülür.
  const yanal=yumusak(.91,2.12,ayri)
  const yakin=yumusak(11.9,4.2,l/s.cap)
  const tut=.72*yumusak(.43,.89,bir)*yakin
  const kanca=Math.max(.64*ufuk*alan*sapma,yanal*tut)
  s.cekimX=dx/l*input
  s.cekimZ=dz/l*input
  return kanca
}
export function isaret(s,k){
  const o=hedefSec(s,k)
  if(!o||s.hedefId!==o.id||s.sapma<.004||!s.basladi)return null
  const dx=o.x-s.x,dz=o.z-s.z
  const mesafe=Math.hypot(dx,dz)
  if(mesafe<s.cap*.84)return null
  const a=s.kamera.don
  const x=dx*Math.cos(a)-dz*Math.sin(a)
  const z=dz*Math.cos(a)+dx*Math.sin(a)
  return {ad:adlar[o.ad]||'',aci:Math.atan2(x,-z),mesafe}
}
