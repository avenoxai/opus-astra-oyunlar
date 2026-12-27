import {caplar} from './perde.js'
const el=id=>document.getElementById(id)
const cm=new Intl.NumberFormat('tr-TR',{maximumFractionDigits:1})
const sayi=new Intl.NumberFormat('tr-TR',{maximumFractionDigits:0})
const mesafe=el('mesafe'),birim=el('birim'),adet=el('adet'),ipucu=el('ipucu')
const saat=el('saat'),ilerleme=el('ilerleme'),sarma=el('sarma'),saniye=el('saniye')
const yon=el('yon'),pusula=el('pusula'),hedefAd=el('hedef'),ara=el('ara')
const kunye=el('kunye'),daire=el('daire'),noktacik=el('noktacik')
function metin(n,s){if(n.textContent!==s)n.textContent=s}
const es=el('es'),esolcu=el('esolcu'),senolcu=el('senolcu'),pay=el('pay'),uyari=el('uyari')
const puan=el('puan'),nesne=el('nesne'),artis=el('artis'),kazanc=el('kazanc'),yonlendir=el('yonlendir')
const puanlik=el('puanlik')
const sonSaniye=el('sonSaniye'),turHalka=el('turHalka')
const izSur=el('izSur'),sureHalka=el('sureHalka')
let once=-1,esAcik=false,sarmaSuresi=0
export function goster(s,p,geri,W,H){
  const d=s.cap
  kunye.classList.toggle('gorunur',d>9&&d<2e5&&(!geri||W>900))
  let m=d<1?d*100:d<1000?d:d/1000
  if(m>=1000&&d<1000)m=999
  metin(mesafe,(m<100?cm:sayi).format(m))
  metin(birim,d<1?'cm':d<1000?'m':'km')
  metin(adet,sayi.format(s.puan))
  metin(puan,sayi.format(s.skor))
  const hediye=s.kazanc,ilk=!s.skor
  const yas=hediye?s.t-s.odulAni:s.t-s.sonNesne
  const can=ilk?1:Math.max(0,Math.min(1,((hediye?1.52:.81)-yas)*5))
  kazanc.style.opacity=geri?0:can
  const atim=hediye&&!geri&&yas<.39?Math.sin(yas/.39*Math.PI)*(1-yas/.39):0
  puanlik.style.transform=atim?'scale('+(1+.136*atim)+')':''
  kazanc.style.transform=atim?'translateY('+4.5*atim+'px)':''
  if(can&&!geri){
    metin(nesne,ilk?'Her nesne':hediye?hediye[0]:sayi.format(s.seri)+' nesne')
    metin(artis,'+'+sayi.format(ilk?1:hediye?hediye[1]:s.seri))
  }
  if(s.esCap>0){
    esAcik=true
    const gir=Math.min(1,Math.max(0,(s.t-s.esBas-.29)*3.16))
    const buyuk=s.esCap>d
    const [a,b]=caplar(d,s.esCap)
    es.style.opacity=String(gir)
    es.classList.toggle('yaris',true)
    es.classList.toggle('tehlike',buyuk)
    es.classList.toggle('hassas',Math.max(a.length,b.length)>6)
    es.classList.toggle('donuyor',!!s.birlesmeye)
    if(s.birlesmeye){
      metin(sonSaniye,String(s.birlesmeye))
      turHalka.style.strokeDashoffset=100*s.yorunge
    }
    pay.style.transform='scaleX('+(d/(d+s.esCap))+')'
    metin(senolcu,a)
    metin(esolcu,b)
    let mesaj='Birleşmede büyük olan yutar'
    if(buyuk&&!s.koprude)mesaj='Rakip daha büyük · Köprüye yetiş'
    else if(buyuk&&s.yorunge<.41)mesaj='Rakip önde · Köprü seni büyütüyor'
    else if(buyuk)mesaj='Rakip daha büyük · Geri sar'
    else if(s.esCap===d)mesaj='Çaplar eşit · Avantaj sende'
    else if(s.yorunge>.1)mesaj='Sen daha büyüksün'
    metin(uyari,geri?'Birleşmede büyük olan yutar':mesaj)
  }else if(esAcik){
    es.style.opacity='0'
    es.classList.toggle('yaris',false)
    esAcik=false
  }
  if(once!==d){
    once=d
    const oran=(Math.log(d/.075)/Math.log(2))%1
    ilerleme.style.strokeDashoffset=119.38*(1-oran)
  }
  ipucu.classList.toggle('gizli',!!s.basladi&&!s.bekliyor||geri)
  ipucu.classList.toggle('karar',s.bekliyor)
  metin(yonlendir,s.bekliyor?'Köprüye doğru ilerle':'Sürükle')
  saat.style.transform='rotate('+((s.t*14)%360)+'deg)'
  sarma.classList.toggle('gorunur',geri)
  if(!s.basladi&&!geri){
    const u=Math.min(1,(s.t%1.96)/1.46)
    const yol=.5-.5*Math.cos(3.14159*u)
    izSur.style.transform='translate('+(yol*14)+'px,'+(-11.5*yol)+'px)'
    izSur.style.opacity=String(1-Math.max(0,(u-.78)/.22))
  }
  if(geri){
    const kalan=s.basladi?Math.max(0,s.t-s.ilk):0
    sarmaSuresi=Math.max(.016,sarmaSuresi,kalan)
    sureHalka.style.strokeDashoffset=81.6814*(1-kalan/sarmaSuresi)
    metin(saniye,cm.format(kalan)+' sn')
  }else sarmaSuresi=0
  const he=s.hedef
  yon.style.opacity=he&&!geri&&!s.bekliyor?s.sapma:0
  if(he){
    const l=he.mesafe
    pusula.style.transform='rotate('+he.aci+'rad)'
    metin(hedefAd,he.ad)
    metin(ara,l>=1000?cm.format(l*.001)+' km':l<1?sayi.format(l*100)+' cm':sayi.format(l)+' m')
  }
  daire.hidden=!p?.d
  if(p?.d){
    daire.style.transform='translate('+(p.a-39)+'px,'+(p.b-39)+'px)'
    const x=p.x-p.a,y=p.y-p.b,r=Math.min(1,38/(Math.hypot(x,y)||1))
    noktacik.style.transform='translate('+x*r+'px,'+y*r+'px)'
    const uzak=Math.hypot(p.a-W*s.hx,p.b-H*s.hy)
    const temas=Math.min(1,Math.max(0,(s.hr*H+98-uzak)/76))
    const son=Math.min(1,Math.max(0,(Math.hypot(x,y)-51)/89))
    daire.style.opacity=String((1-.75*temas)*(.91-.56*son))
  }
}
