import {cinar} from './cinar.js'
import * as T from 'three'
import {sokakEvleri} from './sokak.js'
import {sokakAraclari} from './tramvay.js'
import {canliKur} from './canli.js'
import {PATI} from './pati.js'
import {kirp,yumusak,kaydir,PI,TAU,tohumlu,grup,kutu,mal,sil,cubuk,ekle,top,boru} from './bicim.js'

const {sin,cos,min,max}=Math
function hat(){
  const g=grup(), gri=mal(0x90897c,.82,0,'tas'),koyu=mal(0x433d3d,.68),krom=mal(0xb8c6d0,.18,.81)
  kutu(g,gri,0,0,0,2.56,.016,4)
  for(const x of [-.55,.55]){
    kutu(g,koyu,x,.008,0,.19,.011,3.999)
    kutu(g,krom,x,.014,0,.088,.012,3.998)
    for(let i=-1.82;i<1.99;i+=.5){
      for(const s of [-1,1])sil(g,krom,x+s*.072,.013,i,.021,.026,.015,6)
    }
  }
  for(let i=0;i<10;i++){
    const t=kutu(g,mal(i%3===1?0x988f83:0x9c9082,.75,0,'tas'),0,.008,-1.8+i*.4,.9,.011,.39)
  }
  return g
}
function kaldirim(){
  const g=grup()
  const granit=mal(0xb7b3a9,.91,0,'tas'),taslar=[0xaaa89b,0xaca28e,0xc3baa3].map(v=>mal(v,.8,0,'tas'))
  for(let i=0;i<8;i++){
    const z=(i-3.5)*.5
    kutu(g,taslar[(i*37)%3],-1.48,.063,z,.24,.126,.492)
    for(let k=-1;k<=2;k++)kutu(g,granit,-.348+k*.67,.056,z,.660,.12,.494)
  }
  return g
}
function hatDirek(){
  const g=grup()
  const tel=mal(0x292828,.74,.34),imal=mal(0x355457,.45,.64),bakir=mal(0x9a5c3c,.45,.7)
  sil(g,imal,0,2.41,0,.058,.1,4.82,10)
  sil(g,imal,0,.52,0,.156,.2,1.04,10)
  for(const y of [.13,.36,1.05,3.73,4.21,4.86])sil(g,bakir,0,y,0,y<2?.18:.09,y<2?.192:.104,.067,10)
  const v=(x,y,z=0)=>new T.Vector3(x,y,z)
  cubuk(g,imal,v(0,4.92),v(-4.29,4.92),.044)
  boru(g,imal,[[0,3.68,0],[-.43,4.35,0],[-1.23,4.73,0],[-2.36,4.92,0]],.038)
  cubuk(g,tel,v(-3.46,4.92),v(0,5.26),.024,4)
  sil(g,imal,0,5.05,0,.035,.067,.55,8)
  sil(g,bakir,-3.84,4.86,0,.13,.1,.11,8)
  return g
}
export function caddeKur(motor,kur){
  const {koy}=kur
  const binalar=sokakEvleri(),arac=sokakAraclari()
  const art={...binalar,...arac,ray:hat(),kaldirim:kaldirim(),direk:hatDirek(),agac:cinar()}
  const cizgi=grup();kutu(cizgi,mal(0x382e29,.4,.68),0,0,0,.018,.02,12)
  art.tel=cizgi
  for(const [ad,g] of Object.entries(art))motor.ekle(ad,g)
  const canli=canliKur(motor)
  const ras=tohumlu(524)
  for(let j=0;j<10;j++){
    for(const yan of [-1,1]){
      const tip=(j*3+(yan===1?2:0)+Math.floor(ras()*2))%4
      const i=tip+((yan===1?0b1010110101:0b0001101010)>>j&1)*4
      const genis=j<2?12.82:11.36
      const z=1.8-7.83*j
      koy('ev'+i,yan*genis,0,z,12.4,6.4,4.8,'tas',{a:-yan*PI/2,tur:'sokak',cek:.22,sure:1.38,uzak:'ev'+i+'uzak',kat:true})
      if(j>0)koy('agac',yan*(j<3?5.8:4.65),0,z-.36,4.8,1.76,1.02,'yesil',{a:ras()*TAU,s:.83+ras()*.29,cek:.12})
    }
  }
  for(let j=0;j<14;j++){
    const z=-10-j*4
    koy('ray',0,0,z,3.75,3.2,.73,'celik',{cek:.27,tur:'sokak',sure:1.31})
    for(const yan of [-1,1]){
      koy('kaldirim',4.85*yan,0,z,3.9,2.9,1.13,'tas',{a:yan===1?0:PI,tur:'sokak',cek:.15})
      if(j%2===1)koy('lamba',3.72*yan,.12,z,2.95,1.21,1.09,'celik',{cek:.13})
      else koy('bank',4.04*yan,.12,z+.77,1.8,.71,.68,'ahsap',{a:-yan*PI/2})
      if(j%4===0)koy('saksi',3.57*yan,.12,z-.74,.67,.5,.42,'tas')
    }
    if(j%3===1){
      koy('direk',3.84,.12,z-1.23,4.8,2.77,1.04,'celik',{cek:.17})
      koy('tel',0,4.91,z-1.23,8.2,3.8,.44,'celik')
    }
  }
  kur.tezgah=koy('tezgah',-.69,.013,-9.4,1.72,1.11,1.67,'celik',{a:.31,sure:1.19,cek:.18})
  koy('tezgah',2.42,.013,-21.4,1.72,1.04,1.44,'celik',{a:-.68,sure:1.22,cek:.21})
  kur.tram=koy('tramvay',0,.022,-42,6.7,2.47,5.98,'celik',{tur:'tramvay',ana:true,cek:.215,sure:2.02,oynar:true})
  kur.canli=canli
}
export function caddeAdim(s,kur,ses){
  const tram=kur.tram
  if(s.cap<20){
    if(s.kacis<0&&s.cap>PATI.kacis){
      s.kacis=s.t;ses.olay('kedi',.71,.133)
    }
    if(s.yaklas<0&&s.cap>.9&&s.z<-.81){
      s.yaklas=s.t;ses.olay('marti',.6,.5)
    }
    if(s.yaklas>0&&tram.bas===Infinity&&s.olcek!==2){
      const t=s.t-s.yaklas
      s.tramz=-42+min(t*2.7,27)
      if(!s.zil&&s.z<s.tramz+17){
        s.zil=1;ses.olay('zil',.81,kirp(-s.x/5,-1,1))
      }
    }
  }
  tram.z=s.tramz
}
export function caddeCiz(s,kur,koy){
  const {kedi,marti}=kur.canli
  const d=s.cap
  if(d<3.6){
    const a=kur.iskemle
    const yas=s.kacis<0?0:s.t-s.kacis
    // Arka ayaklarıyla iskemleden güç alıp sağdaki sandalyeyi aşar.
    // İki masa arasına düşünce ikinci bir hamleyle kıyıya döner.
    const sure=.806, bekle=.076
    const t=kirp((yas-bekle)/sure), yerde=max(0,yas-bekle-sure)
    const dik=1-yumusak(.0,.152,yas)
    const x=a.x+1.602*t+1.972*yerde+PATI.kx*dik
    const y=(.451+4.905*sure*sure*t)*(1-t)
    const z=a.z+PATI.kz+1.362*t+.08*(1-Math.exp(-15.7*yerde))-.306*yumusak(.183,1.03,yerde)
    const don=PATI.don+.704*yumusak(0,.201,yas)+.913*yumusak(.797,1.112,yas)-.194*yumusak(1.787,2.018,yas)
    if(yas<3.3)kedi(koy,x,y,z,don,s.t,yumusak(.013,.18,yas),0,dik,s)
    if(d>.16)kedi(koy,-2.18,0,-4.7+.15*sin(s.t*.34),1.18,s.t,.06,1)
  }
  if(d>.278&&d<20){
    for(let j=0;j<5;j++){
      const t=s.yaklas<0?0:max(0,s.t-s.yaklas-j*.32)
      const z=-7.4+sin(j*.85)*.7-t*(1.9+j*.23)
      const x=-3+j*1.2+sin(t*.84+j)*min(2.,t)
      const y=1.63+j*.18+min(6.,t*.84)+.13*sin(s.t*2+j)
      marti(koy,x,y,z,PI-.37*cos(t*.84+j),s.t,kirp(t),j+1)
    }
  }
}
