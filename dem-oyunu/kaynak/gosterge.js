// Göstergeler: çap ve açlık, skor, iki halka, cep saati, anlar, sonuç kartı.
// Her karede yalnız değişen değer sayfaya yazılır.
import {OLCEK,GUCLER,YERLER} from './ayar.js'
import {kartCiz,kartMetni,grafikCiz,yolCiz,boyda,boyUzun,YAZI} from './kart.js'
const el=id=>document.getElementById(id)
const {min,max,log,round}=Math
const say=new Intl.NumberFormat('tr-TR',{maximumFractionDigits:0}),bir=new Intl.NumberFormat('tr-TR',{maximumFractionDigits:1}),iki=new Intl.NumberFormat('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2})
export function boyYaz(d){
  if(d<1)return bir.format(d*100)+' cm'
  if(d<1000)return (d<10?iki:d<100?bir:say).format(d)+' m'
  return (d<1e5?bir:say).format(d/1000)+' km'
}
const kirp=x=>max(0,min(1,x))
const sureYaz=t=>Math.floor(t/60)+'.'+String(Math.floor(t%60)).padStart(2,'0')
// Yabancı delikler: ad, belirince ne yapmalı, seni yutarsa ne yapabilirdin
export const RAKIP={
  avci:{ad:'Avcı',ne:'Atılınca yana kaç',yuttun:'Avcıyı yuttun',ol:'Avcı seni yakaladı.',ipucu:'Kurulunca yana kaç.'},
  obur:{ad:'Obur',ne:'İri ama yavaş',yuttun:'Oburu yuttun',ol:'Obur senden büyüktü.',ipucu:'Yavaştır, uzak dur.'},
  hirsiz:{ad:'Hırsız',ne:'Yemeğini çalıyor, yakala',yuttun:'Hırsızı yuttun',ol:'Hırsız senden büyüktü.',ipucu:'Semirmeden yakala.'}
}
const oku=k=>{try{return localStorage.getItem(k)}catch{return null}}
const sakla=(k,v)=>{try{localStorage.setItem(k,v)}catch{}}
// ---- Turun hesabı: hata hangi saniyedeydi? Grafik ve sözler aynı ölçümden çıkar ----
// Seni en son ne zaman geçti: ölümden geriye, senden belirgin küçük olduğu son ana kadar.
function gecis(sen,o){
  const fark=i=>o[i].cap-boyda(sen,o[i].t)
  let i=o.length-1,k=i,kucuk=0
  for(;i>=0&&o[i].cap>.97*boyda(sen,o[i].t);i--)if(fark(i)>=0)k=i
  // Doğduğunda da büyüktü: hata geçildiğin an değil, onu çağırdığın an.
  if(i<0||!k)return {t:o[0].t,cap:o[0].cap,bastan:true,kucuk}
  for(let j=1;j<k;j++)if(fark(j)<0)kucuk+=o[j].t-o[j-1].t
  const a=fark(k-1),b=fark(k),t=o[k-1].t+(o[k].t-o[k-1].t)*kirp(-a/(b-a||1))
  return {t,cap:boyda(sen,t),bastan:false,kucuk}
}
// Boyun gözle görülür biçimde (yüzde 3) son arttığı an
function sonLokma(iz){
  let m=iz.at(-1)
  for(let i=iz.length-1;i>=0;i--){
    if(iz[i].cap>=m.cap)m=iz[i]
    else if(iz[i].cap<m.cap*.97)return m
  }
}
const sn=t=>max(1,round(t))
export function hesapla(s,tur,olum=.5){
  const b=s.bitti,T=max(.5,tur.son),sen=[...tur.iz,{t:T,cap:b.sen}],v={t0:max(0,T-20),t1:T,sen}
  let neden=b.neden==='aclik'?'Aç kaldın.':'Söndün.',ipucu
  const o=(b.neden==='yanki'?tur.yanki:b.neden==='rakip'?tur.rakip:[]).at(-1)
  if(b.neden==='yanki'||b.neden==='rakip'){
    const y=b.neden==='yanki',H=RAKIP[b.tip],g=o?.length?gecis(sen,v.o=[...o,{t:T,cap:b.yanki}]):null,once=g&&sn(T-g.t)
    neden=y?'Geçmişin senden büyüktü.':H?.ol||'Rakip seni yuttu.'
    ipucu=!g||g.bastan?(y?'Büyümüşken geri sar.':b.tip==='avci'&&!o?.kuruldu?'Belirince hemen uzaklaş.':H?.ipucu||'Küçükken yakala.'):
      g.kucuk>=4&&(!y||s.esKovala>0)?(y?'Yolu bitmeden yut.':'Semirmeden yakala.'):
      // Uzun süre büyük kaldıysa asıl soru ne zaman değil, o sürede ne yapılabileceği.
      once>=8&&!tur.vurdu?'Üstüne fırla, parça kopar.':'Seni '+once+' saniye önce geçti.'
    if(g){
      v.ad=y?'Geçmişin':H?.ad||'Rakip';v.renk=y?'yanki':'rakip'
      v.t0=max(0,min(v.t0,o[0].t-2.5))
      v.an={t:g.t,cap:g.cap,soz:!g.bastan?'Burada geçti':y?'Burada sardın':'Burada geldi',alt:once+' sn önce'}
    }
  }else{
    const m=sonLokma(sen),ara=m?T-m.t:0,darbe=tur.darbe.filter(d=>d.t>T-20),k=darbe.length,tram=darbe.at(-1)?.tram
    ipucu=!s.yutulan?'Yemeyen '+sn(T)+' saniye dayanır.':
      k>=(tram?2:3)?(tram?'Tramvay sana '+k+' kez çarptı.':'Tekir seni '+k+' kez patiledi.'):
      tur.cekim>T*.5?'Çekmek seni iki kat hızlı eritir.':
      ara>=4?'Son lokman '+sn(ara)+' saniye önceydi.':
      !s.sarmaSay?'Geri sar, aynı yemeği iki kez ye.':'Son lokma yetmedi.'
    v.dip={t:tur.iz.findLast(q=>q.olcek!==s.olcek)?.t||0,cap:s.d0*olum}
    if(ipucu.includes(' kez '))v.darbe=darbe.map(d=>d.t)
    if(m&&ara<38){v.t0=max(0,min(v.t0,m.t-3));v.an={t:m.t,cap:m.cap,soz:'Son lokma',alt:sn(ara)+' sn önce'}}
  }
  return {neden,ipucu,grafik:v}
}
// Az mı kalmıştı? Adlar yönelme halinde.
const KALA=['','Bahçeye','Sokağa','Kıyıya',"Haliç'e","Boğaz'a","Ay'a"]
export function ramak(s,iyi,ay=0){
  const b=s.bitti,d=s.d1-s.enBuyuk
  if(b.sonuc==='kazandi')return b.t>iyi.sure&&b.t<iyi.sure*1.15?'Rekoruna '+sn(b.t-iyi.sure)+' saniye kalmıştı.':''
  if(s.olcek===6)return ay>.4?"Ay'a bir el kalmıştı.":''
  return d>0&&d<s.d1*.15?KALA[s.olcek+1]+' '+(d<.01?sn(d*1000)+' milim':boyUzun(d))+' kalmıştı.':''
}
// Önceki en iyiler. Eski kayıtta ölçek yoktu, boydan bulunur.
export function iyiOku(ham){
  let i;try{i=JSON.parse(ham)}catch{}
  if(typeof i!=='object'||!i)i={skor:+i||0}
  return {skor:i.skor||0,cap:i.cap||0,sure:i.sure||0,olcek:i.olcek??(i.cap?max(0,OLCEK.findLastIndex(o=>i.cap>=o.d0*.98)):-1)}
}
// Üç kutucuk: [değer, öncekiyle kıyas, yeni mi]
export function kiyasla(s,olcek,iyi){
  const {t,sonuc}=s.bitti,k=sonuc==='kazandi',e=iyi.olcek,buyuk=s.enBuyuk>iyi.cap
  return {
    Sure:[sureYaz(t),!k?'':!iyi.sure?'en iyi süren':(t<iyi.sure?'önceki ':'en iyi ')+sureYaz(iyi.sure),k&&(!iyi.sure||t<iyi.sure)],
    Skor:[say.format(s.skor),!iyi.skor?'':(s.skor>iyi.skor?'önceki ':'en iyi ')+say.format(iyi.skor),iyi.skor>0&&s.skor>iyi.skor],
    Uzak:[OLCEK[max(olcek,e)].ad,k?'ve geri':olcek>e?(olcek?'ilk kez':''):olcek<e?'bu tur '+OLCEK[olcek].ad:(buyuk?'önceki ':'rekorun ')+boyYaz(iyi.cap),olcek>0&&olcek>e||!k&&olcek===e&&buyuk]
  }
}
// Masadan Ay'a yedi durak: vardıkların altın, kalanlar seni bekleyen gölgeler.
const DURAK=[
  'M8 3h8l-1.300 5.500L16 14c0 3.600-1.500 5.500-4 5.500S8 17.600 8 14l1.300-5.500zM5 22h14',
  'M3 11a9 7.500 0 0 1 18 0zM12 11v10.500M9 21.500h6M12 3.500V2',
  'M5 7h14v12H5zM5 13h14M12 7v6M8 19l-1 3M16 19l1 3M9 7l3-4 3 4M10 3h4',
  'M1.500 14h21l-3 6h-15zM5 14v-4h14v4M10 10V4.500h3.500V10',
  'M8.500 21.500V10h7v11.500M6.800 10h10.400M8 10l4-8 4 8M11 14h2M11 17.500h2',
  'M1 17h22M6 21.500V5M18 21.500V5M1 13.500Q4.500 12 6 6q6 13 12 0 1.500 6 5 7.500',
  'M12 3a9 9 0 1 0 .01 0zM9 8.500a1.700 1.700 0 1 0 .01 0zM14.500 13a2.200 2.200 0 1 0 .01 0z']
export function yolu(olcek,kazandi){
  return '<svg viewBox="0 0 392 46" fill="none" stroke-linejoin="round" stroke-linecap="round" text-anchor="middle" font-size="11.500" font-weight="900">'+DURAK.map((d,i)=>{
    const oldu=kazandi||i<=olcek,sira=!kazandi&&i===olcek+1,x=i*56+28,renk=oldu?'#ffc04d':'#fff1d6'
    return (i?`<path d="M${x-42} 14h28" stroke="${oldu?'#ffc04d':'#fff1d6'}" stroke-width="2.500" stroke-dasharray="${oldu?'':'1 6'}" opacity="${oldu?1:.5}"/>`:'')+
      `<g opacity="${oldu||sira?1:.42}"${sira?' class="sira"':''}><path d="${d}" transform="translate(${x-12} 1)" stroke="${renk}" stroke-width="2" fill="${oldu?'#ffc04d2e':sira?'#fff1d61f':'none'}"/><text x="${x}" y="41" fill="${renk}">${OLCEK[i].ad}</text></g>`
  }).join('')+'</svg>'
}
// Ekrana sığan büyük sayı (telefonda köşedeki ses düğmesine değmeden) ve grafiğin boyu
export const capPunto=(boy,W,H)=>round(H>W?min(H*.1,W*.2,W*.74/(boy.length*.64)):min(H*.155,W*.083,W*.46/(boy.length*.64)))
export const grafikBoy=(en,W,H)=>H<=480&&W>H?80:round(max(92,min(134,104+(en-328)*.15)))
export function gostergeKur(oyun){
  const s=oyun.s
  // Son yazılan değeri hatırlar, aynıysa sayfaya dokunmaz.
  const eski=new Map()
  const yeniMi=(a,v)=>eski.get(a)!==v&&(eski.set(a,v),true)
  const yaz=(id,t)=>{if(yeniMi(id,t))el(id).textContent=t}
  const sinif=(id,ad,v)=>{if(yeniMi(id+'.'+ad,!!v))el(id).classList.toggle(ad,!!v)}
  const ozn=(id,ad,v)=>{if(yeniMi(id+'@'+ad,v))el(id).setAttribute(ad,v)}
  const bic=(id,ad,v)=>{if(yeniMi(id+'#'+ad,v))el(id).style[ad]=v}

  // ---- Anlar: aynı anda tek yazı, önemlisi önemsizi susturur ----
  const an=el('an'),anUst=el('anUst'),anAlt=el('anAlt')
  let anT=0,anOnem=0,anYas=9,W0=innerWidth,H0=innerHeight,kacT=-9
  const kuyruk=[]
  function soyle(ust,alt='',{sn=1.3,onem=1,tur=''}={}){
    // Az önce çıkan söz en az bir nefes okunur; yalnız tehlike onu keser.
    if(anT>0&&(onem<anOnem||onem<6&&anYas<.9)){
      if(!kuyruk.some(m=>m.ust===ust)){kuyruk.push({ust,alt,sn,onem,tur,yas:0});kuyruk.sort((a,b)=>b.onem-a.onem);kuyruk.length=min(2,kuyruk.length)}
      return
    }
    yazAn(ust,alt,sn,onem,tur)
  }
  function anSur(dt){
    anYas+=dt
    if(anT>0)anT-=dt
    for(let i=kuyruk.length-1;i>=0;i--)if((kuyruk[i].yas+=dt)>(kuyruk[i].onem>=4?2.4:1.6))kuyruk.splice(i,1)
    if(anT>0&&!(kuyruk.length&&anYas>1.05&&anOnem<6))return
    const m=kuyruk.shift()
    if(m)yazAn(m.ust,m.alt,m.sn,m.onem,m.tur)
    else if(an.classList.contains('acik'))an.classList.remove('acik')
  }
  // Boy bir anda değişince yanında ne kadar değiştiği yazar.
  const fark=el('fark')
  function farkYaz(v){
    if(!(Math.abs(v)>.015*s.cap))return
    fark.textContent=(v>0?'+':'\u2212')+boyYaz(Math.abs(v));fark.className='e '+(v>0?'arti':'eksi')
    fark.getAnimations?.().forEach(a=>{a.cancel();a.play()})
  }
  function yazAn(ust,alt,sn,onem,tur){
    anT=sn;anOnem=onem;anYas=0
    anUst.textContent=ust;anUst.dataset.t=ust;anAlt.textContent=alt
    anUst.style.fontSize=round(max(26,min(84,W0*.115,H0*.13,W0*.9/(ust.length*.68))))+'px'
    an.className='k acik '+tur
    an.getAnimations?.({subtree:true}).forEach(a=>{a.cancel();a.play()})
  }

  // ---- Turun izi: grafik ve paylaşma kartı için seyrek örnek ----
  let tur,ornekT,ara,yankiIz,rakipIz,rakipO,durak,nefesT,ipucuGoster=false,
    gordu=+oku('dem.gordu')||0, // 1: geri sarmayı gördü, 2: yankıyı da gördü
    kartNo=0,kart=null,dosya=null
  function izSifirla(){
    tur={iz:[],yanki:[],rakip:[],birles:[],yutma:[],darbe:[],donus:[],cekim:0,olcek:0,son:0}
    ornekT=-1;ara=.1;yankiIz=rakipO=null;durak=0;nefesT=undefined
  }
  // Son nefeste dünya durur: "6 saniye önce" derken o bekleyiş sayılmaz.
  const saat=()=>(nefesT??s.sure)-durak
  const ogrendi=n=>{if(gordu<n){gordu=n;sakla('dem.gordu',String(n))}}
  izSifirla()
  function izle(dt){
    if(s.buyukSar){tur.donus.push({t:s.buyukSar.u,cap:s.cap});return}
    if(s.bitti||!s.basladi)return
    if(s.nefes){nefesT??=s.sure;return}
    if(nefesT!==undefined){durak+=s.sure-nefesT;nefesT=undefined}
    if(s.cekim>.5)tur.cekim+=dt
    const t=saat()
    if(t-ornekT<ara)return
    ornekT=t;tur.olcek=max(tur.olcek,s.olcek)
    tur.iz.push({t,x:s.x,z:s.z,cap:s.cap,olcek:s.olcek})
    if(s.esVar&&yankiIz)yankiIz.push({t,x:s.esX,z:s.esZ,cap:s.esCap,olcek:s.olcek})
    // Rakip belirirken görüntüsü sıfırdan şişer, gerçek boyu alanındadır.
    const r=s.esVar?null:s.rakip
    if(r!==rakipO){rakipO=r;if(r)tur.rakip.push(rakipIz=[])}
    if(r)rakipIz.push({t,cap:Math.sqrt(r.alan)})
    if(tur.iz.length>2600){
      ara*=2
      const seyrelt=a=>a.filter((_,i)=>i%2===0)
      tur.iz=seyrelt(tur.iz);tur.yanki=tur.yanki.map(seyrelt)
      if(yankiIz)yankiIz=tur.yanki.at(-1)
    }
  }

  // ---- Sonuç ----
  const sonuc=el('sonuc'),paylas=el('paylas')
  const olcer=document.createElement('canvas').getContext('2d')
  const olc=(t,p)=>{olcer.font='700 '+p+'px '+YAZI;return olcer.measureText(t).width}
  function bitir(){
    const b=s.bitti,kazandi=b.sonuc==='kazandi',iyi=iyiOku(oku('dem.enIyi'))
    tur.son=(nefesT??b.t)-durak
    const h=kazandi?{neden:'Çayın hala sıcak.',ipucu:"Ay'a "+(b.t<60?'bir':Math.floor(b.t/60))+' dakikada gidip döndün.'}:hesapla(s,tur,oyun.A.olum)
    const boy=boyYaz(s.enBuyuk)
    el('enCap').textContent=boy;el('enCap').style.fontSize=capPunto(boy,W0,H0)+'px'
    el('ramak').textContent=ramak(s,iyi,oyun.kur.ay.ger)
    el('neden').textContent=h.neden;el('ipucu').textContent=h.ipucu
    for(const [ad,[deger,not,yeni]] of Object.entries(kiyasla(s,tur.olcek,iyi))){
      el('o'+ad).textContent=deger;el('n'+ad).textContent=not;el('k'+ad).classList.toggle('yeni',yeni)
    }
    sakla('dem.enIyi',JSON.stringify({skor:max(iyi.skor,s.skor),cap:max(iyi.cap,s.enBuyuk),olcek:max(iyi.olcek,tur.olcek),sure:kazandi?min(iyi.sure||1e9,b.t):iyi.sure}))
    const g=el('grafik'),gW=max(240,min(560,(g.clientWidth||364)-24)),gH=grafikBoy(gW,W0,H0)
    g.innerHTML=kazandi?yolCiz({sen:[...tur.iz,{t:tur.son,cap:b.sen,olcek:tur.olcek}],donus:tur.donus,alt:sureYaz(b.t)},gW,gH,olc):grafikCiz(h.grafik,gW,gH,olc)
    // Yarım dakikadan uzun her tur bir yıldız daha açar, hepsi açılana kadar.
    const adlar=Object.keys(GUCLER),acik=+oku('dem.guc')||0,od=(kazandi||b.t>25)&&adlar[6+acik]
    if(od)sakla('dem.guc',String(acik+1))
    // Sıradaki tur başka bir yıldızla başlar: yeni açılan, yoksa sırası gelen.
    const bas=od||adlar[((+oku('dem.tur')||0)*5+3)%min(adlar.length,6+acik)]
    sakla('dem.bas',bas)
    el('odulAd').textContent=(od?'Yeni yıldız: ':'Sıradaki yıldızın: ')+GUCLER[bas].ad+'.';el('odulNe').textContent=GUCLER[bas].ne+'.'
    el('odul').classList.add('var')
    el('yol').innerHTML=yolu(tur.olcek,kazandi)
    paylas.textContent='Paylaş'
    anT=0;an.className='k'
    sonuc.classList.toggle('kazandi',kazandi);sonuc.classList.add('acik');sonuc.inert=false
    // Kartı çizmek ağır: grafik açılıp bitsin, sonra. Hemen basan hiç beklemez.
    const no=++kartNo
    dosya=null;el('kart').replaceChildren()
    setTimeout(()=>{
      if(no!==kartNo)return
      kart=kartCiz(oyun,tur)
      el('kart').replaceChildren(kart)
      kart.toBlob(b=>{if(no===kartNo&&b)dosya=new File([b],'dem.png',{type:'image/png'})},'image/png')
    },640)
  }
  async function kopyala(m){
    try{await navigator.clipboard.writeText(m);return true}catch{}
    const a=document.createElement('textarea')
    a.value=m;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select()
    let ok=false;try{ok=document.execCommand('copy')}catch{}
    a.remove();return ok
  }
  async function paylasti(){
    if(!dosya)return
    const text=kartMetni(s).join(' '),f=dosya,no=kartNo
    if(navigator.canShare?.({files:[f]})){
      try{await navigator.share({files:[f],text});return}catch(e){if(e.name==='AbortError')return}
    }
    const u=URL.createObjectURL(f),a=document.createElement('a')
    a.href=u;a.download='dem.png';document.body.append(a);a.click();a.remove()
    setTimeout(()=>URL.revokeObjectURL(u),4000)
    const ok=await kopyala(text)
    if(no===kartNo)paylas.textContent=ok&&W0>H0?'İndi, sözü kopyalandı':'İndi'
  }
  for(const ad of ['pointerdown','pointerup','click'])paylas.addEventListener(ad,e=>e.stopPropagation())
  paylas.addEventListener('click',paylasti)
  // Sekme tuşu ve düğmenin kendi tuşları yeni turu başlatmasın.
  addEventListener('keydown',e=>{
    if(!s.bitti)return
    if(e.code==='Tab'||(document.activeElement===paylas&&(e.code==='Enter'||e.code==='Space')))e.stopImmediatePropagation()
  },true)

  // ---- Ses düğmesi ----
  const sesD=el('ses')
  let sustu=oku('dem.sessiz')==='1'
  const sesGoster=()=>{sesD.classList.toggle('sustu',sustu);sesD.setAttribute('aria-pressed',sustu)}
  const sesYolla=()=>dispatchEvent(new CustomEvent('sessiz',{detail:sustu}))
  sesGoster();if(sustu)setTimeout(sesYolla,0)
  sesD.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault()})
  sesD.addEventListener('click',e=>{e.stopPropagation();sustu=!sustu;sakla('dem.sessiz',sustu?'1':'0');sesGoster();sesYolla();sesD.blur()})

  // Dönen oyuncuya nerede kaldığını hatırlat.
  {const i=iyiOku(oku('dem.enIyi'));if(i.cap>OLCEK[0].d0)el('adRekor').textContent='En uzağın: '+OLCEK[i.olcek||0].ad+', '+boyYaz(i.cap)}
  if(matchMedia('(pointer:coarse)').matches)el('adBas').textContent='Başlamak için dokun'
  const taninan=new Set()
  let kadran=0,onde='',bekle=0,sonucYas=0,kurulSay=0,acikti=false,riskli=false
  // oyun.gosterge ve tur yalnız deneme sayfaları için dışarı açık.
  return oyun.gosterge={
    get tur(){return tur},
    // Kapanış karesindeyken basan önce sonucu görür, yeni tur ancak ondan sonra başlar.
    gec(){if(bekle>0&&bekle<2.8){bekle=0;bitir()}},
    get hazirMi(){return bekle<=0&&sonucYas>.8},
    yeniTur(){
      izSifirla();kartNo++;anT=0;kuyruk.length=0;an.className='k';fark.className='';kacT=-9;bekle=0;kurulSay=0;acikti=false
      sonuc.classList.remove('acik');sonuc.inert=true;paylas.blur()
      ipucuGoster=false
    },
    olay(o){
      const a=o.ad
      // Açılıştaki canlı gösterinin olayları ne yazı çıkarır ne ize karışır.
      if(!s.basladi&&a!=='basla'&&a!=='dondu')return
      if(a==='basla'){izSifirla();el('baslik').classList.add('gizli')}
      else if(a==='yut'||a==='kirinti'){
        if(tur.yutma.length<2400&&(a==='yut'||tur.yutma.length%3===0))tur.yutma.push({t:saat(),boy:o.boy})
        const yer=YERLER[o.o.ad]
        if(yer&&o.o.ad!=='ay'&&!oyun.kur.devler.has(o.o))soyle(yer,'',{sn:1.5,onem:4,tur:'olcek'})
      }
      else if(a==='dev'){
        const v=s.cap*(Math.sqrt(1+(o.kaz||0))-1);farkYaz(v)
        soyle(YERLER[o.o.ad]+' senin','+'+boyYaz(v),{sn:1.8,onem:5,tur:'birles'})
      }
      else if(a==='yankiDogdu'){
        yankiIz=[];tur.yanki.push(yankiIz)
        if(gordu<2){ogrendi(2);soyle('Geçmişin döndü','Büyük olan küçüğü yutar',{sn:2.4,onem:2,tur:'yanki'})}
      }
      else if(a==='birles'){
        yankiIz=null;tur.birles.push({t:saat(),pay:o.pay});farkYaz(s.cap*(Math.sqrt(1+(o.kazanc||0))-1))
        // Eski sözler olayın gerisinde kalmasın. Erken yutan neyi kaçırdığını okur: onuncu turun farkı burada.
        kuyruk.length=0
        soyle('Kendini yuttun',o.olgun>=.88?'Yolunun sonunda yuttun, iki kat':o.olgun<.55?'Erken yuttun, yolu bitince daha çok eder':'',{sn:1.7,onem:6,tur:'birles'})
      }
      else if(a==='yankiSondu')yankiIz=null
      else if(a==='buyumeBas'){if(yankiIz)tur.birles.push({t:saat(),pay:.6});yankiIz=null}
      else if(a==='buyume')soyle(o.isim||OLCEK[s.olcek].ad,'',{sn:1.5,onem:4,tur:'olcek'})
      else if(a==='guc')soyle((o.bas?'Yıldızın: ':'')+GUCLER[o.guc].ad,GUCLER[o.guc].ne,{sn:2.1,onem:3})
      else if(a==='nefes')soyle('Son nefes',(matchMedia('(pointer:coarse)').matches?'Dokun':'Tıkla')+', zaman geri sarsın',{sn:2.6,onem:9,tur:'yanki'})
      else if(a==='sarYok'){const d=el('sar');d.classList.remove('yok');void d.offsetWidth;d.classList.add('yok')}
      else if(a==='ders')ipucuGoster=true
      else if(a==='riskli')soyle('Geçmişin senden büyük olur','Önce ye, ya da bir daha bas',{sn:2.2,onem:7,tur:'kac'})
      else if(a==='gecti')soyle('Seni geçti',gordu<5?'Üstüne fırla, parça kopar':'',{sn:1.9,onem:5,tur:'kac'})
      else if(a==='kopar'){farkYaz(s.cap*(Math.sqrt(1+(o.kaz||0))-1));tur.vurdu=true;if(o.yanki)ogrendi(5);soyle(o.av?'Şimdi yut onu':'Parça kopardın','',{sn:1.2,onem:5,tur:'birles'})}
      else if(a==='tutun'&&!taninan.has('tram')&&!s.secim){taninan.add('tram');soyle('Tramvaya tutundun','Bırakma, çatlat',{sn:2,onem:4})}
      else if(a==='yetisti'){o.buyuk?(kacT=s.sure,soyle('Sana geliyor','Üstüne fırla, parça kopar',{sn:1.7,onem:6,tur:'kac'})):soyle('Yut onu!','',{sn:1.1,onem:3})}
      else if(a==='ikiEl')soyle('İki elle kopardın','',{sn:1.5,onem:5,tur:'birles'})
      else if(a==='rakipYut'&&RAKIP[o.tip])soyle(RAKIP[o.tip].yuttun,'',{sn:1.5,onem:5})
      else if(a==='kurul'){if(rakipO)rakipIz.kuruldu=true;if(kurulSay++<2)soyle('Yana çekil!','',{sn:.9,onem:6,tur:'kac'})}
      else if(a==='denk')soyle('Denksiniz','Bir lokma daha ye',{sn:1.4,onem:4})
      else if(a==='pati'){if(o.vurdu){tur.darbe.push({t:saat()});farkYaz(Math.sqrt(s.alan)-s.cap)}}
      else if(a==='ezil'){tur.darbe.push({t:saat(),tram:true});farkYaz(Math.sqrt(s.alan)-s.cap)}
      else if(a==='tekElYetmez')soyle('Tek el yetmez','Geri sar, geçmişinle birlikte çek',{sn:2.6,onem:4})
      else if(a==='kilpayi')soyle('Kıl payı','',{sn:1,onem:4})
      else if(a==='sar'){ipucuGoster=false;ogrendi(1);if(anOnem===9)anT=1e-6}
      else if(a==='kazandi')soyle("Ay'ı yuttun",'Şimdi her şeyi geri sar',{sn:1e9,onem:9,tur:'olcek'})
      else if(a==='buyukSar'){anT=0;kuyruk.length=0;an.className='k'}
      // Yutuluş bir an görünsün, hesap ondan sonra.
      else if(a==='ol'){anT=0;kuyruk.length=0;an.className='k';bekle=.5}
      // Yolculuk masada biter: dumanı tüten çaya üç saniye bakılır, hiçbir yazı yok. Basan geçer.
      else if(a==='dondu')bekle=3.2
    },
    goster(dt,W,H){
      W0=W||innerWidth;H0=H||innerHeight
      izle(dt)
      // Tehlike geçtiyse "Kaç" da susar.
      if(anT>.2&&an.classList.contains('kac')&&anYas>.45&&!(s.esVar&&s.esCap>s.cap)&&!(s.rakip&&s.rakip.cap>s.cap)&&!s.hazirSar)anT=.2
      anSur(dt)
      // Eriyen ilk kez söylenerek öğrenir.
      if(!acikti&&s.basladi&&!s.bitti&&!s.nefes&&s.aclik>.5){acikti=true;const n=+oku('dem.acikti')||0;if(n<3){sakla('dem.acikti',String(n+1));soyle('Acıktın','Yemezsen erir gidersin',{sn:1.7,onem:4})}}
      if(bekle>0&&(bekle-=dt)<=0)bitir()
      sonucYas=sonuc.classList.contains('acik')?sonucYas+dt:0
      const oyunda=s.basladi&&!s.bitti
      // Ay yutuldu: saat son bir kez parlar, basınca bütün yolculuk geri sarar.
      const sonSar=s.bitti?.sonuc==='kazandi'&&!s.dondu
      sinif('hud','acik',oyunda||sonSar)
      // Çap ve altındaki yay: sol uç sönmek, sağ uç bir sonraki ölçek.
      yaz('cap',boyYaz(s.cap))
      const dip=s.d0*oyun.A.olum
      ozn('yay','stroke-dashoffset',round(200*(1-kirp(log(max(s.cap,dip)/dip)/log(s.d1/dip))))/2)
      sinif('boy','ac',s.aclik>.42);sinif('boy','cokac',s.aclik>.72)
      yaz('skor',say.format(s.skor))
      yaz('sonraki',OLCEK[s.olcek+1]?.ad||'')
      // İki halka
      const v=oyunda&&s.esVar
      sinif('karsi','acik',v)
      const buyuk=v&&s.esCap>s.cap
      if(v){
        const b=max(s.cap,s.esCap),r=d=>(round(2*(4+22*d/b))/2)
        ozn('sen','r',r(s.cap));ozn('gecmis','r',r(s.esCap))
        const o=buyuk?'gecmis':'sen'
        if(o!==onde){onde=o;el(o).parentNode.append(el(o))}
        const kalan=kirp(1-s.esI/max(1,s.esN-1))
        bic('kalan','transform','scaleX('+(round(kalan*150)/150)+')')
      }
      sinif('karsi','tehlike',buyuk)
      // Cep saati
      const en=oyun.A.pencere+(s.guc.kurma?6:0)
      let hedef=s.esVar?kirp(1-s.esI/max(1,s.esN-1)):kirp(oyun.donguSure()/en)
      if(sonSar)hedef=s.buyukSar?1-s.buyukSar.u:1
      if(s.sarma)hedef=kadran*(1-kirp(dt*3.2))
      kadran=hedef
      const k=round(kadran*200)/2
      ozn('dolu','stroke-dashoffset',100-k);ozn('cember','stroke-dashoffset',100-k)
      ozn('ibre','transform','rotate('+round(k*3.6)+' 50 62)')
      const hazir=oyunda&&s.hazirSar||sonSar&&!s.buyukSar
      sinif('sar','hazir',hazir);sinif('sar','kilitli',v);sinif('sar','sariyor',!!(s.sarma||s.buyukSar))
      if(hazir&&!gordu)ipucuGoster=true
      // Küçülmüşken sarmak tehlikeli: saat kızarır.
      riskli=oyunda&&s.hazirSar&&s.sarRisk>(riskli?1:1.05)
      sinif('sar','riskli',riskli);yaz('sarSoz',riskli?'Önce büyü':'Geri sar')
      sinif('sar','ogret',(ipucuGoster||sonSar)&&hazir)
      // Kenar kızarması
      const tehlike=buyuk?s.yakin*.85:s.rakip&&(s.rakip.faz===1||s.rakip.faz===2)&&s.rakip.cap>s.cap?.6:0
      bic('kizil','opacity',oyunda?String(round(20*max(kirp((s.aclik-.42)/.58),tehlike))/20):'0')
      // Harita künyesi açılışta ve şehir ilk açılınca görünür, oyun boyunca ekranı doldurmaz.
      sinif('kunye','acik',!s.basladi&&!s.bitti||s.olcek===3&&s.olcekSure<6)
    }
  }
}
