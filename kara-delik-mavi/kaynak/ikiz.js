import {yukseklik} from './harita.js'
import {kirp,kaydir,yumusak} from './bicim.js'

const {sin,cos,min,max,sqrt,hypot,atan2,PI}=Math
export const sure=3.74
// Her terim de oyuncu gibi sabit adımlı geçmişte saklanıyor. İkinci
// çekim alanı hiçbir zaman ayrı bir şehir kopyası üzerinde çalışmıyor.
export const ilkIkiz={
  esBas:-1,esSu:0,esGuney:0,esPay:0,esX:7150,esZ:-2455,esY:0,esCap:0,esAlan:0,esPuan:0,esAtim:0,
  tutus:-1,aci0:0,aciC:0,ayrim:0,ilkAyrim:0,agirX:0,agirZ:0,ilkY:0,ilkEsY:0,
  kutleOrani:.5,dalga:-1,vurusX:0,vurusZ:0,ucusY:0,sonEsCap:0,sonCap:0,kayip:0,
  yarimTur:0,yonDuz:0,yonDik:0
}

export function ikizKur(k,liste){
  k.tepeler=liste.filter(o=>o.kiyi&&!o.eski&&!o.ana&&!o.sabit&&o.x>3950)
  // Bu taraftaki yüksek yapılar iki oyuncu için de aynı kütleyi taşır.
  for(const o of k.gokdelenler)if(o.x>5520)o.kutle=(.88*o.boy)**2
  for(const a of k.adalar)if(a.x>5450)for(const o of a.nesneler){
    if(o.ad==='semt3')o.kutle*=12.7
  }
  // Köprünün taşınan kütlesinin bir kısmı ortak diskte bekler.
  // Kavuşma sonrasında bu payın tamamı olay ufkuna geçer.
  k.halkaKutup=k.kopru.kutle-273**2
  k.kopru.kutle=273**2
}
function topla(s,k,yut){
  const x=s.esX,z=s.esZ,d=s.esCap
  const erim=(d*1.41+216)**2
  const bak=(evler)=>{
    for(let i=0;i<evler.length;i++){
      const o=evler[i]
      if(o.bas!==Infinity||o.esik>d)continue
      const r=.847*d+.493*min(d,o.boy)
      const l=(o.x-x)**2+(o.z-z)**2
      if(l>r*r)continue
      const uza=(o.x-s.x)**2+(o.z-s.z)**2
      if(uza<l*(s.cap/d)**2&&uza<(.69*s.cap+.46*o.boy)**2)continue
      yut(o,true)
    }
  }
  bak(k.tepeler)
  for(const a of k.adalar)if((x-a.x)**2+(z-a.z)**2<erim)bak(a.nesneler)
}

function yaklas(s,k,ses){
  const t=s.t-s.esBas
  // Yüksek binaların arasından sahile ve yalıların önüne iner.
  const p=yumusak(.16,3.32,t),r=yumusak(2.26,5.93,t)
  const yavas=yumusak(4.7,9.7,t)
  const kavis=.62*t
  if(s.esGuney){
    const u=yumusak(.07,1.98,t)
    s.esX=6043-109*u+340*r+191*yavas*cos(kavis)
    s.esZ=-1391-71*u-581*r+187*yavas*sin(kavis)
  }else{
    s.esX=7150-376*p-421*r+223*yavas*cos(kavis)
    s.esZ=-2455+336*p+68*r+196*yavas*sin(kavis)
    // Köprüye geç varılırsa diğer delik güneydeki üç kuleye de
    // yetişir. Daha önce yutulmuş bir kuleden tekrar kütle alamaz.
    const guney=yumusak(6.24,9.24,t)*(1-yumusak(9.7,13.3,t))
    s.esX=kaydir(s.esX,6010,guney)
    s.esZ=kaydir(s.esZ,-1430,guney)
  }
  const kat=max(0,yukseklik(s.esX,s.esZ))
  const y=kat+s.esCap*(.716+.067*cos(t*1.8)+.274*s.kopruBak)
  s.esY=t<.02?y:kaydir(s.esY,y,.102)
  if(s.t-k.kopru.bas<1.83||s.esCap<226||s.cap<243)return
  s.tutus=s.t
  s.ilkY=s.y;s.ilkEsY=s.esY
  const oran=s.kutleOrani=kirp(s.esCap/(s.cap+s.esCap),.385,.555)
  const dx=s.x-s.esX,dz=s.z-s.esZ
  s.ilkAyrim=s.ayrim=hypot(dx,dz)
  s.aci0=s.aciC=atan2(dz,dx)
  s.agirX=kaydir(s.x,s.esX,oran)
  s.agirZ=kaydir(s.z,s.esZ,oran)
  ses.olay('savrul',.39,-.66)
}

function dolas(s,k,ses,ix,iz){
  const u=kirp((s.t-s.tutus)/sure)
  // Yarıçap azaldıkça tur kısalır. Yatay ve düşey kumanda
  // sistemin kütle merkezine ivme verir, oyuncu yön değiştirebilir.
  const aci=sure*u*(.89+1.48*u+1.49*u**4)
  s.aciC=s.aci0+aci
  const it=(1-yumusak(.77,1,u))*(1.11-.41*u)
  s.vx=kaydir(s.vx,ix*181*it,.096)
  s.vz=kaydir(s.vz,iz*181*it,.096)
  s.agirX+=s.vx/60;s.agirZ+=s.vz/60
  const bak=atan2(s.agirX-k.bulut.x,s.agirZ-k.bulut.z)-s.rota
  s.rota+=kirp(atan2(sin(bak),cos(bak))*.057,-.018,.018)
  const pay=yumusak(0,.35,u)
  const temel=kaydir(s.ilkAyrim,kirp(s.ilkAyrim,1210,1720),pay)
  const r=s.ayrim=temel*(1.-.547*u-.211*u**4)*(1.-yumusak(.899,1,u))
  const a=s.kutleOrani
  const x=cos(s.aciC)*r,z=sin(s.aciC)*r
  s.x=s.agirX+x*a;s.z=s.agirZ+z*a
  s.esX=s.agirX-x*(1-a);s.esZ=s.agirZ-z*(1-a)
  const yuk=372+145*yumusak(.19,.74,u)-143*yumusak(.796,1,u)
  const yalpa=sin(s.aciC+.49)*r*.067
  s.y=kaydir(s.ilkY,yuk+yalpa,pay)
  s.esY=kaydir(s.ilkEsY,yuk-yalpa,pay)
  if(aci>PI*(s.yarimTur+.71)&&u<.971){
    const pan=s.yarimTur%2===0?.76:-.76
    ses.olay('savrul',.361+.64*u,pan)
    s.yarimTur++
  }
  if(u<1)return
  s.dalga=s.t;s.vurusX=s.x;s.vurusZ=s.z;s.ucusY=s.y
  // Son iki çapı da aynı fizik adımında, dalgadan önce karşılaştır.
  // Beraberlik oyuncunun. Geri sarınca hüküm de ölçüler de geri alınır.
  s.sonCap=s.cap;s.sonEsCap=s.esCap
  s.kayip=Number(s.esCap>s.cap)
  if(!s.kayip){s.alan+=s.esAlan;s.puan+=s.esPuan}
  s.esCap=0
  s.darbe=1;s.isi=1;s.agir=1
  s.vx=0;s.vz=0
  ses.olay(s.kayip?'yutuldun':'kavus',1,0)
}
export function ikizAdim(s,k,ses,yut,ix,iz){
  if(s.dalga>=0){
    if(s.kayip)return
    const t=s.t-s.dalga
    if(t<1.66){
      s.alan+=(k.halkaKutup-s.esPay)*(yumusak(.34,1.55,t)-yumusak(.34,1.55,t-1/60))
      s.y=kaydir(s.ucusY,s.y,yumusak(.1,1.53,t))
    }
    return
  }
  if(s.esBas<0){
    if(s.cap<184)return
    s.esBas=s.t
    s.esAlan=99**2
    // Oyuncu karşı kıyıya erken geçtiyse aynı kuleye iki kere
    // yönelme. Hâlâ ayakta olan binaları ve oyuncuya uzaklığı tart.
    let kuzey=0,guney=0
    for(const o of k.gokdelenler){
      if(o.x<5520||o.bas!==Infinity)continue
      const kalan=kirp(hypot(o.x-s.x,o.z-s.z)/(s.cap*2.4)-.45)
      if(o.x>6700)kuzey+=o.kutle*kalan
      else guney+=o.kutle*kalan
    }
    s.esGuney=guney>kuzey||hypot(7150-s.x,2455+s.z)<s.cap*2.18?1:0
  }
  const kopru=s.t-k.kopru.bas
  if(kopru>1.31&&kopru<2.68){
    // İki semt de boşaltılmışsa köprünün ortak diskteki payından
    // malzeme geçer. Birleşmede o kütle yeniden eklenmez.
    const hedef=yumusak(1.31,2.66,kopru)
    if(!s.esPay&&s.esAlan<236**2)s.esPay=236**2-s.esAlan
    s.esAlan+=s.esPay*(hedef-yumusak(1.31,2.66,kopru-1/60))
  }
  const t=s.t-s.esBas
  if(t+1e-7>=1.7&&t+1e-7<1.7+1/60)ses.olay('es',.61,.733)
  s.esAtim*=.942
  s.esCap=kaydir(s.esCap,sqrt(s.esAlan)*yumusak(0,.72,t),.139)
  if(s.tutus<0)yaklas(s,k,ses)
  else dolas(s,k,ses,ix,iz)
  // Ortak yörüngeye yükselince şehri bırakır. Çektiği son parçalar
  // büyümeyi sürdürür ama son turda bir anda yeni bir kule kazanmaz.
  if(s.esCap>6&&s.tutus<0)topla(s,k,yut)
}

export const yutulur=(s,o,k)=>!s.kayip&&(o!==k.istanbul||(s.dalga>=0&&s.t-s.dalga>.923))
export function serbestlik(s,k){
  if(s.tutus>=0)return s.dalga<0?0:yumusak(.62,1.79,s.t-s.dalga)
  return 1.-.941*yumusak(1.44,2.14,s.t-k.kopru.bas)
}

export function ikizCiz(s,toz){
  if(s.esCap<1)return
  if(s.tutus>=0){
    const u=kirp((s.t-s.tutus)/sure)
    toz(23,s.agirX,.5*(s.y+s.esY),s.agirZ,s.ayrim,73,u,s.aciC)
  }
}

// Yol takip kamerasından karşı yakaya bakarken iki en oranının
// uçlarındaki yönü fizik ile beraber sakla. Ters oynatmada kaç ekran
// karesi atlandığından bağımsız olarak aynı azimut elde edilir.
function karsiYaka(s){
  const t=s.t-s.esBas
  const uzak=hypot(s.x-s.esX,s.z-s.esZ)/s.cap
  return yumusak(.096,1.06,t)*(1.-yumusak(2.07,3.42,t))*yumusak(3.46,7.63,uzak)
}
export function esYon(s,k){
  const a=s.kiyiDon
  if(s.esBas<0){
    s.yonDik=s.yonDuz=a
    return
  }
  const ilk=s.t-k.kopru.bas
  if(ilk>2.58)return
  const x=s.x-s.esX,z=s.z-s.esZ
  const delta=atan2(x,z)-a
  const aci=atan2(sin(delta),cos(delta))
  const once=yumusak(-.03,1.34,s.t-s.esBas)*(1.-yumusak(1.08,2.23,ilk))
  const aciklik=yumusak(-.84,.47,cos(aci))*yumusak(.7,2.21,hypot(x,z)/s.cap)
  const tut=yumusak(.64,2.57,ilk)
  const u=s.tutus<0?0:kirp((s.t-s.tutus)/sure)
  function izle(onceki,portre){
    const kenar=.46+.425*portre
    let b=a+kirp(aci,-kenar,kenar)*aciklik*once*(.71+.23*portre)
    // İki yakanın üst üste gelmesini önle. Arada yeterli mesafe varken
    // seyir yönünü iki deliğin oluşturduğu doğrudan biraz ayır.
    const farki=atan2(sin(b-a-aci),cos(b-a-aci))
    const ayir=karsiYaka(s)*yumusak(1.12,.637,Math.abs(farki))
    b+=kirp(.512-.355*portre-farki,-.172,.675)*ayir
    const yon=-1.36+.17*portre-.49*yumusak(0,.47,u)
    const hedef=b+atan2(sin(yon-b),cos(yon-b))*tut
    const fark=hedef-onceki
    return onceki+kirp(atan2(sin(fark),cos(fark))*.398,-.0295,.0295)
  }
  s.yonDuz=izle(s.yonDuz,0)
  s.yonDik=izle(s.yonDik,1)
}

export function ikizBak(s,k,oran){
  const m=s.kamera,d=s.cap
  const ilk=s.t-k.kopru.bas
  const son=s.dalga<0?-1:s.t-s.dalga
  s.dalgaYasi=son>=0&&son<2.6?son:-1
  s.yorunge=s.tutus<0?0:kirp((s.t-s.tutus)/sure)
  s.birlesmeye=s.tutus<0||son>=0?0:Math.ceil((1-s.yorunge)*sure)
  s.cift=s.tutus>=0&&son<2.2?1.:0
  if(s.esBas<0||son>2.2)return
  const portre=1-yumusak(.48,1.41,oran)
  // Karşı yaka ufka henüz girerken ikincinin büyümesi görülsün.
  // İki merkez arasındaki azimuta yaklaş.
  const once=yumusak(-.016,.864,s.t-s.esBas)*(1.-yumusak(1.08,2.23,ilk))
  if(once>0){
    const egim=min(m.egim,.214+.079*portre)
    m.egim=kaydir(m.egim,egim,once)
    m.uzak+=once*(.51+.33*portre)
  }
  if(ilk<2.58){
    const aralik=s.yonDik-s.yonDuz
    const goz=s.yonDuz+atan2(sin(aralik),cos(aralik))*portre
    const fark=goz-m.don
    m.don+=atan2(sin(fark),cos(fark))
  }
  if(ilk<.64){
    const aci=m.don-atan2(s.x-s.esX,s.z-s.esZ)
    const pay=karsiYaka(s)*(1.-yumusak(.028,.64,ilk))*yumusak(-.274,.348-.176*portre,sin(aci))
    const kay=d*pay*(1.-.19*portre)*.847
    m.x+=cos(m.don)*kay
    m.z-=sin(m.don)*kay
    m.uzak-=1.033*pay*(1.-portre)
    ikiKenar(s,oran)
    return
  }
  const u=s.yorunge
  const tut=yumusak(.64,2.57,ilk)*(s.kayip?1:1.-yumusak(1.14,1.93,son))
  const cap=son>=0&&!s.kayip?sqrt(max(0,d*d-s.sonEsCap**2)):d
  const geldi=yumusak(0,.47,u)
  const dik=yumusak(.01,.53,u)
  const yon=-1.36+.17*portre-.49*geldi+.394*yumusak(.45,1,u)+.24*max(0,son)
  const yukari=.252+(.766+.197*portre)*dik+.207*portre
  const dusus=yumusak(.31,1.59,son)
  const egim=yukari+.099*yumusak(.71,.92,u)-.436*dusus
  const iki=son<0?min(2350,hypot(s.esX-s.x,s.esZ-s.z)):0
  const pay=.45+.027*portre+.036*geldi
  const x=son<0?kaydir(s.x,s.esX,pay):s.vurusX
  const z=son<0?kaydir(s.z,s.esZ,pay):s.vurusZ
  const y=son<0?kaydir(s.y,s.esY,pay):s.ucusY
  const aci=yon-m.don
  m.don+=atan2(sin(aci),cos(aci))*tut*yumusak(2.04,2.55,ilk)
  m.x=kaydir(m.x,x,tut)
  m.z=kaydir(m.z,z,tut)
  m.y=kaydir(m.y,y-.069*d,tut)
  m.egim=kaydir(m.egim,egim,tut)
  const boy=cap*(3.34+.62*portre)+iki*(.869+1.49*portre)
  // Dalga iki sonuçta da aynı hızla açılır. Kayıpta kıyının
  // üzerinde kalan diske yaklaş.
  const dalga=1690+810*portre+(3120+1580*portre)*yumusak(-.055,.51,son)
  const devam=s.kayip?-(2300+1100*portre)*yumusak(.53,1.64,son):(3320+2160*portre)*yumusak(.24,1.58,son)
  const uzak=kaydir(boy,dalga+devam,yumusak(.69,1,u))
  const yuk=max(uzak,d*(2.67+1.69*portre))
  m.uzak=kaydir(m.uzak,yuk/d,tut)
  ikiKenar(s,oran)
}

// Yatay görüş konisinin iki kenarında halkanın sığacağı konumu bul.
// Yalnız yana kayma yetmiyorsa iki sınırın kesiştiği kadar uzaklaş.
// Çok dar ekranlarda yörünge boyunca sabit bir pay bırak ki her turda
// kameranın yakınlaşıp uzaklaşması dönme hareketine karışmasın.
function ikiKenar(s,oran){
  if(s.esCap<=0)return
  const m=s.kamera,u=s.yorunge,d=s.cap
  const sure=s.t-s.esBas
  const ilk=yumusak(.38,1.14,sure)
  const ters=((s.esX-s.x)*sin(m.don)+(s.esZ-s.z)*cos(m.don))/d
  const bul=yumusak(.01,.89,sure)*yumusak(-.2,2.43,ters)*yumusak(17,8,ters)*(1-yumusak(0,.262,u))
  if(bul>0){
    m.egim=kaydir(m.egim,.527,bul)
    m.uzak+=bul*(1.91+.62*ters)
  }
  const dar=max(0,.498/max(.31,oran)-1)
  m.uzak*=1+dar*ilk*(1+.39*yumusak(.69,.85,u))*(1-yumusak(.85,1,u))
  const tut=ilk*(1-yumusak(.17,.362,u))
  if(tut<=0)return
  const co=cos(m.don),si=sin(m.don),v=cos(m.egim),h=sin(m.egim)
  const l=d*m.uzak,t=Math.tan(m.fov*PI/360)*oran*.891
  const a=(s.x-m.x)*co-(s.z-m.z)*si
  const b=(s.esX-m.x)*co-(s.esZ-m.z)*si
  const z=l-((s.x-m.x)*si+(s.z-m.z)*co)*v-(s.y-m.y)*h
  const k=l-((s.esX-m.x)*si+(s.esZ-m.z)*co)*v-(s.esY-m.y)*h
  const A=.574*d*max(1,z/l),B=.609*s.esCap
  const sag=max(a+A-t*z,b+B-t*k)
  const sol=max(-a+A-t*z,-b+B-t*k)
  const pay=l*t*.093
  const asim=x=>x>=pay?x:x<=-pay?0:(x+pay)**2/(4*pay)
  const yukA=(s.y-m.y)*v-((s.x-m.x)*si+(s.z-m.z)*co)*h
  const yukB=(s.esY-m.y)*v-((s.esX-m.x)*si+(s.esZ-m.z)*co)*h
  const et=t/oran*.969
  const ust=max(yukA+A-et*z,yukB+B-et*k)
  const alt=max(-yukA+A-et*z,-yukB+B-et*k)
  const genis=max(asim(sag+sol),asim(ust+alt)*t/et)*.5
  const dikey=asim(ust-genis*et/t)-asim(alt-genis*et/t)
  const yana=asim(sag-genis)-asim(sol-genis)
  const destek=tut*yumusak(-.42,.42,k/l)*yumusak(2.68,1.72,genis/(t*l))
  const sinir=1.34*l*t+genis
  const kay=kirp(yana,-sinir,sinir)*destek
  const dik=kirp(dikey,-.827*l*et,.827*l*et)*destek
  m.x+=co*kay-si*h*dik
  m.y+=v*dik
  m.z-=si*kay+co*h*dik
  m.uzak+=destek*genis/(t*d)
}
