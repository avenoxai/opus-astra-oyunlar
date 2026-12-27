import {kirp,kaydir,yumusak} from './bicim.js'

const {atan2,hypot,sin,cos,tan,min,PI}=Math
export function caddedeBak(s,k,genislik,oran){
  const d=s.cap
  if(d<.58||d>21.5)return
  const m=s.kamera
  const yola=yumusak(.58,1.27,d)*yumusak(21.5,14.6,d)
  const icerde=yumusak(5.91,2.42,Math.abs(s.x))*yumusak(2.9,-.6,s.z)
  const bahce=yumusak(2.26,1.34,d),yukari=yumusak(3.8,8.3,d)
  const tram=s.tramBak
  const peron=yumusak(-3.1,-11.,s.z)*yumusak(1.53,2.52,d)
  const w=yola*kaydir(icerde,1,Math.max(yukari,peron))
  const portre=1-yumusak(.49,1.29,oran)
  const uzak=4.86+genislik*(1.-.31*portre)+.17*bahce+.14*yukari-.69*tram+.058*sin(s.t)
  const dik=.186+.133*bahce+.261*yukari-.019*tram
  const yan=s.tramYani*tram
  const don=-.02-(.313-.149*portre)*yan+.02*sin(s.t*.52)+.048*s.kx
  m.don=kaydir(m.don,don,w)
  m.egim=kaydir(m.egim,dik,w)
  m.uzak=kaydir(m.uzak,uzak*(.57+.43*s.kadraj/d),w)
  m.x=kaydir(m.x,s.x+d*(.217*s.kx-(.724-.288*portre)*yan-.042),w)
  m.z=kaydir(m.z,s.z+d*(-.622+.18*s.kz-.07*tram),w)
  m.y=kaydir(m.y,s.y+d*(.297-.102*yukari+.061*tram),w)
  // Görüntü daraldıkça göz geriye taşınıyor. Rayın yanına geçerken
  // bu uzun kolun ucu ilk sıra cumbaların önünde kalmalı.
  const kol=m.uzak*d*cos(m.egim)
  const sinir=4.83-1.46*portre-(1.82-1.27*portre)*peron
  const cx=m.x+kol*sin(m.don)
  const yol=yumusak(1.52,2.2,d)*yumusak(9.2,5.21,d)
  if(yol>0&&Math.abs(cx)>sinir){
    const aci=Math.asin(kirp((kirp(cx,-sinir,sinir)-m.x)/kol,-.78,.78))
    m.don=kaydir(m.don,aci,yol)
  }
  // Ray hizasına gelen göz daima direklerin içinden geçer.
  // Tramvayın önü ve oyuncu arasındaki açıyı ayrı ölç.
  const takip=(1.-portre)*w*yumusak(.034,.905,tram)
  if(takip>.001){
    const cx=(-3.09+1.31*yumusak(2.3,6.,Math.abs(s.x)))*s.tramYani
    const cz=s.z+d*(.799+.306*yumusak(.14,1.26,Math.abs(s.x))+.36*yumusak(3.2,6.,Math.abs(s.x)))
    const bakan=atan2(cx-s.x,cz-s.z)
    const tren=atan2(cx,Math.max(2.5,cz-s.tramz-3.37))
    const omuz=kaydir(bakan,tren,.54)
    const aci=.062+.041*yumusak(3.5,4.6,d)
    const kol=2.871-.14*yumusak(.3,2.,Math.abs(s.x))
    const cy=s.y+d*.32
    m.don=kaydir(m.don,omuz,takip)
    m.egim=kaydir(m.egim,aci,takip)
    m.uzak=kaydir(m.uzak,kol,takip)
    m.fov=kaydir(m.fov,54.5,takip)
    m.x=kaydir(m.x,cx-sin(omuz)*d*kol*cos(aci),takip)
    m.z=kaydir(m.z,cz-cos(omuz)*d*kol*cos(aci),takip)
    m.y=kaydir(m.y,cy-d*kol*sin(aci),takip)
  }
}
// Her hareket oyuncunun konumuna ve cismin hâlâ yerinde olan kısmına bağlı.
// Zaman geri giderken yeni bir bakış seçmeden aynı uzamsal yolu izle.
export function kiyidaBak(s,k,genislik,oran,m=s.kamera){
  const d=s.cap
  function yaklas(n,a,b,bas,son,alt,ust){
    const ds=hypot(s.x-n.x,s.z-n.z)
    const y=s.t-n.bas
    const pay=yumusak(a,b,ds)*(1-yumusak(bas,son,y))
    return pay*yumusak(.79*alt,alt,d)*(1-yumusak(.79*ust,ust,d))
  }
  function izle(n,w,a,l,h,q,of){
    if(w<=0)return
    const cevir=a-m.don
    m.don+=w*atan2(sin(cevir),cos(cevir))
    if(!oran)return
    const dx=n.x-s.x,dz=n.z-s.z
    const p=q*min(1.,d*2.18/(hypot(dx,dz)||1))
    m.x=kaydir(m.x,s.x+dx*p,w)
    m.z=kaydir(m.z,s.z+dz*p,w)
    m.y=kaydir(m.y,s.y+d*of,w)
    m.uzak=kaydir(m.uzak,l+genislik,w)
    m.egim=kaydir(m.egim,h,w)
  }
  const v=k.vapur,b=k.kopru,g=k.galata
  if(d>10&&d<79){
    const age=s.t-v.bas
    const f=yaklas(v,126,54,1.26,2.15,15.5,76)
    const acidan=age<0?atan2(s.x-v.x,s.z-v.z):s.vapurAci
    const rota=age<0?s.rota:s.vapurRota
    // İskele önünden alçalıp güverteye yanaş. Kıçtan rıhtıma
    // dönerken üst güvertenin anlık kalkışına boşluk bırak.
    const inis=yumusak(85,54,hypot(s.x-v.x,s.z-v.z))
    const cik=yumusak(.809,1.66,age)
    const yakin=inis*(1.-cik)
    const genis=yumusak(.51,1.44,oran)
    const pay=yakin*(.61+.39*genis)
    const aci=rota+yanAci(acidan-rota)+.85-.073*yakin+.057*yumusak(.42,1.69,age)
    const boyun=pay*(.63+.37*genis)*(.066+.934*yumusak(.214,.819,age))
    if(oran)m.gemiPay=f*boyun
    const alcak=pay*(.33+.67*genis)*(.206+.794*yumusak(.217,.646,age))*(1.-yumusak(.738,1.419,age))
    const l=.133-.022*pay-.126*boyun+.115*yumusak(.91,1.87,age)-.097*alcak
    izle(v,f,aci-.067*boyun-.143*alcak,3.69-.753*pay-.303*boyun-.052*alcak+.23*yumusak(.72,1.73,age),l,.552+.043*pay+.155*boyun+.084*alcak,-.166-.085*pay-.051*boyun-.197*alcak)
    if(oran){
      m.fov=kaydir(m.fov,44.2+1.94*alcak,f*pay)
      const cevir=f*genis*(.136*pay+.19*alcak)*d
      m.x+=cos(aci)*cevir
      m.z-=sin(aci)*cevir
    }

  }
  // Vapurun kıçından geçince göz bir süre suyla aynı doğrultuda
  // ilerler. Haliç'in karşı yamacına varırken kuleye yeniden yüksel.
  const denizYas=s.t-v.bas
  if(denizYas>.67&&denizYas<5.53){
    const yol=yumusak(.67,1.88,denizYas)*(1.-yumusak(3.59,5.16,denizYas))
    const su=yumusak(-142,-228,s.z)*yumusak(-783,-525,s.z)*yumusak(386,131,Math.abs(s.x))
    const boy=yumusak(22.,32.,d)*yumusak(96.,72.,d)
    const duz=yol*boy
    const aci=s.vapurRota+1.683-.58*yumusak(2.02,4.41,denizYas)
    const sap=aci-m.don
    m.don+=duz*atan2(sin(sap),cos(sap))
    if(oran){
      const portre=1.-yumusak(.48,1.35,oran)
      const pay=duz*(.79+.21*su)
      const yukseklik=.032-.117*su+.049*portre
      m.egim=kaydir(m.egim,yukseklik,pay)
      m.uzak=kaydir(m.uzak,4.97+genislik*.81+.24*sin(denizYas*1.71-.318),duz)
      m.y=kaydir(m.y,s.y-.197*d,pay)
      m.x=kaydir(m.x,s.x-.126*d,duz)
      m.z=kaydir(m.z,s.z-(.76-.53*portre)*d,duz)
    }
  }
  if(s.kuleOdak>0&&d>34&&(d<228||(s.t>=g.bas&&s.t-g.bas<4.08))){
    const yas=s.t-g.bas
    const w=yaklas(g,452,191,1.31,2.25,48,224)
    // Kule hareket etmeye başladığında yörüngeyi o anda baktığımız
    // doğrultuya kilitle. Delik kulenin üzerinden geçince yön ters dönmesin.
    const rota=yas<0?s.rota:s.kuleRota
    const aci=rota+yanAci((yas<0?atan2(s.x-g.x,s.z-g.z):s.kuleAci)-rota)-2.301-.122*yumusak(.25,1.5,yas)
    const portre=1-yumusak(.5,1.32,oran)
    const ayril=yumusak(.63,1.78,yas)
    const yaklasma=yumusak(182,292,hypot(s.x-g.x,s.z-g.z))
    const mes=2.439+.87*ayril+.273*portre+1.28*yaklasma
    const y=(g.y+34.-s.y)*.47/d+.046+.143*yumusak(.36,1.19,yas)
    const ilk=m.don
    izle(g,w,aci,mes,.074+.149*ayril+.03*portre,.636,y)
    if(oran){
      m.fov=kaydir(m.fov,44.4+2.5*portre+2.1*ayril,w)
      m.kule=w*portre
      m.uzak-=.347*genislik*m.kule
    }
    if(yas>=0){
      const t=yumusak(1.4,4.06,yas)
      m.don=ilk+(1.-t)*s.kuleOdak*atan2(sin(aci-ilk),cos(aci-ilk))
    }
  }
  if(d>140&&d<1590){
    const yas=s.t-b.bas
    const w=yaklas(b,3270,1120,1.48,2.9,191,1850)
    const yu=yumusak(.057,2.53,yas)
    const aci=b.a-.197-.899*yu+.086*sin(PI*yu)
    const egim=.07+.161*yu
    const l=3.42+.54*yu+.34*(1-yumusak(.79,1.46,oran))
    izle(b,w,aci,l,egim,.564,-.563+.245*yu)
  }
}
// Yanından geçilen hedefin azimutunu arka yarımkürede katla.
// Kamera oyuncunun yolunu gösterirken geriye doğru dönmesin.
function yanAci(a){
  return sin(a)*(1.27-.27*cos(a))
}
export function kiyiAdim(s,k){
  if(s.cap<7||s.cap>2300){
    s.vapurBak=s.galataBak=s.kopruBak=s.bakisHizi=0
    s.kiyiDon=s.don
    return
  }
  function cekim(o,bas,bit,acil,kapan){
    return yumusak(bas,bit,hypot(s.x-o.x,s.z-o.z))*(1-yumusak(acil,kapan,s.t-o.bas))
  }
  s.vapurBak=cekim(k.vapur,132,43,.31,2.07)
  s.galataBak=cekim(k.galata,542,123,.43,2.35)*(s.t<k.galata.bas?yumusak(223,176,s.cap):s.kuleOdak)
  s.kopruBak=cekim(k.kopru,3460,750,.69,2.31)
  const hedef={don:s.don+kiyiAci(s)}
  kiyidaBak(s,k,0,0,hedef)
  const aci=hedef.don-s.kiyiDon
  const hiz=kirp(.218*atan2(sin(aci),cos(aci)),-.0295,.0295)
  s.bakisHizi=kaydir(s.bakisHizi,hiz,.514)
  s.kiyiDon+=s.bakisHizi
}
export const kiyiAci=s=>.73*s.vapurBak-.94*s.galataBak+.88*s.kopruBak
export function sinirla(s,oran,k){
  const m=s.kamera
  const si=sin(m.don),co=cos(m.don)
  const d=s.cap,dx=m.x-s.x,dz=m.z-s.z
  const uzak=d*m.uzak+(dx*si+dz*co)*cos(m.egim)+(m.y-s.y)*sin(m.egim)
  const cosH=tan(m.fov*PI/360)
  const sinir=Math.max(.04*d,uzak*cosH*oran-(.847-.238*(m.gemiPay||0))*d)
  const yan=dx*co-dz*si
  const hata=kirp(yan,-sinir,sinir)-yan
  m.x+=co*hata
  m.z-=si*hata
  // Hızlanınca bakış noktası oyuncunun önüne kaçar. Kadrajı yalnız
  // ekranın düşey ekseninde kaydırarak perspektif ve ölçeği koru.
  const u=sin(m.egim),v=cos(m.egim)
  const boy=uzak*cosH
  const yukseklik=((m.y-s.y)*v-(dx*si+dz*co)*u)/boy
  const bosluk=Math.abs(yukseklik)-.21-.131*(m.gemiPay||0)
  if(bosluk>0){
    const pay=.157
    const kay=Math.sign(yukseklik)*boy*(bosluk-pay*(1-Math.exp(-bosluk/pay)))
    m.y-=v*kay
    m.x+=si*u*kay
    m.z+=co*u*kay
  }
  if(m.kule&&k)kuleBosluk(s,m,k.galata,si,co,u,v,cosH*oran)
}

// Dikey ekranda iki yana açıldıklarında oyuncu ve külahın kapladığı
// açıları birlikte ölç. Önce gözün yerini, yetmezse uzaklığını değiştir.
function kuleBosluk(s,m,g,si,co,u,v,tanY){
  const d=s.cap,l=d*m.uzak,q=tanY*.913
  const a=(s.x-m.x)*co-(s.z-m.z)*si
  const b=(g.x-m.x)*co-(g.z-m.z)*si
  const z=l-((s.x-m.x)*si+(s.z-m.z)*co)*v-(s.y-m.y)*u
  const p=l-((g.x-m.x)*si+(g.z-m.z)*co)*v-(g.y+34.-m.y)*u
  const A=.673*d*z/l,B=23.+.197*d
  const sag=Math.max(a+A-q*z,b+B-q*p)
  const sol=Math.max(-a+A-q*z,-b+B-q*p)
  const pay=l*q*.118
  const asim=x=>x>=pay?x:x<=-pay?0:(x+pay)**2/(4*pay)
  const geri=asim(sag+sol)*.5
  const yon=asim(sag-geri)-asim(sol-geri)
  const etki=yumusak(.009,.236,m.kule)
  const kay=yon*etki
  m.uzak+=geri*etki/(d*q)
  m.x+=co*kay
  m.z-=si*kay
}

// Bardak havalanırken bakış masanın kenarına iner. El geri çekilirse
// göz de geri çekilir. Çayın havada kaldığı yerde kedi arka planda kalır.
export function masadaBak(s,k,oran){
  const m=s.kamera, d=s.cap, q=s.bakis
  const genis=yumusak(.51,1.34,oran)
  if(d>.145&&d<.875){
    const a=k.iskemle
    const yas=s.kacis<0?-1:s.t-s.kacis
    const w=yumusak(.145,.229,d)*yumusak(.875,.484,d)*(1-yumusak(.529,1.23,yas))*
      yumusak(1.47,.967,hypot(s.x-a.x,s.z-a.z))
    const tirman=yumusak(-.025,.396,yas)
    m.don+=w*(.625-.056*genis)*(1.-(.056+.426*genis)*yumusak(.085,.738,yas))
    m.egim+=w*(.032-tirman*(.391-.052*genis))
    m.x+=w*d*(.269+.427*genis+.224*tirman)
    m.y+=w*d*(.219+.053*tirman)
    m.uzak-=w*(.046+.251*genis)
  }
  if(s.bakis<.00001)return
  const x=k.bardak.x-s.x,z=k.bardak.z-s.z, r=hypot(x,z)
  const l=Math.min(1,.137/Math.max(.0001,r))
  const u=kirp(x/.071,-1.,1.)
  const kavis=yumusak(-.12,.643,s.t-k.bardak.bas)
  // Masaya önden gelinirse bardakla mercek çakışmasın. Dar açıdan
  // yaklaşınca biraz yükselip bardağın karşı omzuna dön.
  const sap=yumusak(.596,.99,Math.abs(z)/Math.max(.053,r))
  const yan=kirp(x/.041,-1.,1.)
  const a=kaydir(((.337+.032*kavis)*genis-.134*(1.-genis))*u,.507*yan*Math.sign(z),sap)
  const egil=yumusak(.14,.956,s.askida)*genis*(1.-sap)
  const yakin=egil*(.193+.807*yumusak(.003,.479,s.t-k.bardak.bas))
  const uz=1.57*q*(.59+.41*genis)+q*.526*egil
  m.egim=kaydir(m.egim,.145+.156*(1.-genis)+.057*kavis+.31*sap,q)
  m.uzak-=uz
  m.don=kaydir(m.don,-a+.597*yakin*yan,q)
  m.x=kaydir(m.x,s.x+(.537+.051*genis+.115*egil)*x*l,q)
  m.z=kaydir(m.z,s.z+.531*z*l,q)
  m.y=kaydir(m.y,s.y+d*(.278+.219*genis+.237*egil+.192*yakin),q)
  m.fov-=q*(.64+1.16*genis)
}
