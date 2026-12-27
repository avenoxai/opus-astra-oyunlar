import * as T from 'three'
import {mal,ekle,grup,tohumlu,kirp,yumusak,TAU} from './bicim.js'
import {yukseklik,deniz,bolgeDurum} from './harita.js'

const {sin,cos,abs,min,max,floor,sqrt,hypot}=Math
const adlar=['koruCinar','koruCam','koruServi','koruTac','koruYamac']
const butce=96000

// Hacimli taçların dışındaki ince dallar, çay bahçesindeki çınarla aynı
// yaprak desenini kullanır. Uzak ağaç ve koru kütleleri tümüyle opaktır.
function agac(tip){
  const g=grup(),r=tohumlu(2706+tip)
  const renk=x=>new T.Color(x)
  function yuzey(doku,par){
    const m=mal(0xffffff,.94,0,doku,par)
    if(par)m.userData.iz=31
    const p=[],n=[],c=[],uv=[]
    function uc(...noktalar){
      for(const [x,y,z,nx,ny,nz,ton,u=0,v=0] of noktalar){
        const k=1/hypot(nx,ny,nz)
        p.push(x,y,z);n.push(nx*k,ny*k,nz*k)
        c.push(ton.r,ton.g,ton.b);uv.push(u,v)
      }
    }
    function bitir(){
      if(!p.length)return 0
      const b=new T.BufferGeometry()
      for(const [ad,dizi] of [['position',p],['normal',n],['color',c],['uv',uv]])
        b.setAttribute(ad,new T.Float32BufferAttribute(dizi,ad==='uv'?2:3))
      ekle(g,b,m)
      return p.length/9
    }
    return {uc,bitir}
  }
  const govde=yuzey('',0),tac=yuzey('',.068),yaprak=yuzey('cinar',.058)
  function dal(x0,y0,z0,a,x1,y1,z1,b,n){
    const alt=[],ust=[]
    for(let i=0;i<n;i++){
      const t=i*TAU/n,u=sin(t),v=cos(t)
      const ton=renk(tip===1?0x835739:0x78664b).multiplyScalar(.62+r()*.54)
      alt.push([x0+a*u,y0,z0+a*v,u,0,v,ton])
      ust.push([x1+b*u,y1,z1+b*v,u,.08,v,ton.clone().multiplyScalar(.63)])
    }
    for(let i=0;i<n;i++){
      const j=(i+1)%n
      govde.uc(alt[i],alt[j],ust[i],ust[i],alt[j],ust[j])
    }
  }
  function demet(x,y,z,t,en,boy,ton){
    const u0=floor(r()*2)*.5+.005,v0=floor(r()*2)*.5+.005
    const u=sin(t),v=cos(t)
    function nokta(a,b){
      const k=en*.5*a,l=(b-.35)*boy
      return [x+l*u*.54+k*v,y+l*.84,z+l*v*.54-k*u,u+a*.43*v,.14+b*.92,v-a*.43*u,
        ton.clone().multiplyScalar(.52+b*.75),u0+.245*(1+a),v0+.49*(1-b)]
    }
    const a=nokta(-1,0),b=nokta(1,0),c=nokta(-1,1),d=nokta(1,1)
    yaprak.uc(a,b,c,c,b,d)
  }
  // Eş merkezli olmayan tepeler, gölgeli etek ve çıkıntılarda açık sürgünler.
  function yumak(x,y,z,w,h,d,alt,k,orta,tepe,dis=0){
    const halka=[],faz=r()*TAU,ust=[],etek=[]
    const a=[x,y-alt,z,0,-1,0,renk(0x122e2a)]
    const b=[x+(r()-.5)*w*.51,y+h,z+(r()-.5)*d*.51,.05,1,-.18,renk(tepe)]
    for(let i=0;i<k;i++){
      const t=faz+(i+r()*.25)*TAU/k,u=sin(t),v=cos(t),boy=.89+.25*r()
      const px=x+w*u*boy,py=y+(.3-r()*.62)*h,pz=z+d*v*boy
      const ton=renk(orta).multiplyScalar(.62+r()*.69)
      halka.push([px,py,pz,u,.07+.38*r(),v,ton])
      if(tip<2){
        const a=t+.4*TAU/k,p=sin(a),q=cos(a)
        const r1=.61+r()*.28,r2=.56+r()*.29
        const l=ton.clone().lerp(renk(tepe),.33+r()*.27)
        ust.push([x+w*p*r1,y+h*(.58+r()*.25),z+d*q*r1,.63*p,.78,.63*q,l])
        etek.push([x+w*p*r2,y-alt*(.56+r()*.24),z+d*q*r2,.82*p,-.56,.82*q,
          ton.clone().lerp(renk(0x142e25),.72)])
        if(i<dis){
          demet(px,py,pz,t,2.3+r()*1.4,2.3+r()*1.6,ton)
          if(i%2===0)demet(x+w*p*r1,y+h*.68,z+d*q*r1,a,2+r(),1.8+r(),l)
        }
      }
    }
    if(tip<2){
      for(let i=0;i<k;i++){
        const j=(i+1)%k
        tac.uc(a,etek[j],etek[i],etek[i],etek[j],halka[j],etek[i],halka[j],halka[i])
        tac.uc(halka[i],halka[j],ust[i],ust[i],halka[j],ust[j],ust[i],ust[j],b)
      }
      return
    }
    // Ufuktaki taçlarda da tek bir sivri uç yerine iki ayrı tepe.
    const n=floor(k*.5),t=faz+n*Math.PI/k
    const u=.39*w*sin(t),v=.39*d*cos(t)
    b[0]+=u;b[2]+=v
    const l=[x-u,y+h*.85,z-v,-.23*sin(t),.96,-.23*cos(t),
      renk(tepe).lerp(renk(orta),.32)]
    for(let i=0;i<k;i++){
      const j=(i+1)%k
      tac.uc(a,halka[j],halka[i],halka[i],halka[j],i<n?b:l)
    }
    tac.uc(b,halka[n],l,l,halka[0],b)
  }
  if(tip===0){
    dal(0,-4,0,.53,.13,3.1,-.18,.31,5)
    dal(.13,2.9,-.18,.31,-.52,8,.4,.13,4)
    for(let i=0;i<5;i++){
      const t=i*TAU/5,x=sin(t)*3.1,z=cos(t)*3.1,y=7.7+r()*2.8
      dal(.07,2.65+i*.17,-.15,.19,x,y,z,.08,3)
      yumak(x,y,z,3.4,3.4,3.13,3,7,i%2?0x557635:0x547e47,
        i%2?0x96a545:0x86ab52,6)
    }
    yumak(-.37,11.6,.26,4.15,3.25,4.1,3.4,8,0x658c42,0xa6b04b,7)
  }else if(tip===1){
    dal(0,-5,0,.46,-.35,5,.54,.26,4)
    dal(-.35,4.81,.54,.28,.35,10.4,-.32,.14,3)
    for(let i=0;i<3;i++){
      const t=TAU*i/3,x=sin(t)*2.71,z=cos(t)*3.08,y=8.76+i*.69
      dal(-.35,4.8,.54,.16,x,y,z,.08,3)
      yumak(x,y,z,4.15,2.21,3.86,1.84,6,0x305c43,0x729243)
    }
    yumak(.42,11,-.25,4.9,2.16,4.47,1.33,6,0x3d704b,0x81a456)
  }else if(tip===2){
    // İki yarıçap boyunca kıvrılan ince, koyu servi silueti.
    const a=[0,-4,0,0,-1,0,renk(0x1d3127)],b=[.19,17,-.2,.1,.9,.1,renk(0x698749)]
    const alt=[],ust=[]
    for(let i=0;i<5;i++){
      const t=i*TAU/5,u=sin(t),v=cos(t)
      alt.push([u*1.92,3.9+r(),v*1.85,u,-.17,v,renk(0x204639)])
      ust.push([u*1.35+.19,9.9+2.15*r(),v*1.43-.26,u,.31,v,renk(i%2?0x29513b:0x385f46)])
    }
    for(let i=0;i<5;i++){
      const j=(i+1)%5
      tac.uc(a,alt[j],alt[i],alt[i],alt[j],ust[i],ust[i],alt[j],ust[j],ust[i],ust[j],b)
    }
  }else if(tip===3){
    for(let i=0;i<2;i++){
      const u=i*.44,v=(1-i)*.44,ton=renk(0x624735)
      govde.uc([-u,-4,-v,-v,0,u,ton],[u,-4,v,-v,0,u,ton],[0,8.8,0,-v,0,u,ton])
    }
    yumak(0,8.86,0,6.11,5.6,6.03,5.2,6,0x456e43,0x92aa50)
  }else{
    // Çapı yaklaşık elli metre olan bir ağaç grubu. Asimetrik çevre
    // karışık dönüşlerle komşularının aralarına girerek sırtı takip eder.
    yumak(-12,5.4,-7,12.7,9.2,13.7,19,5,0x315942,0x629048)
    yumak(6.7,7.5,-9.3,15.6,8.4,11,20,5,0x30503d,0x678244)
    yumak(11.8,5,6,13.5,7,13.1,19,5,0x486c3f,0x829945)
    yumak(-5.1,6.4,10,12.8,10.3,12.7,20,5,0x326147,0x65924e)
    yumak(-1.6,11.4,-.87,14,8.3,11.7,18,5,0x38664a,0x789e51)
  }
  return {g,uc:govde.bitir()+tac.bitir()+yaprak.bitir()}
}

// Mevcut binaların döndürülmüş oturumlarını geçici bir ızgarada tara.
// Kökleri duvarlardan uzakta tut, küçük dallar saçaklara yaklaşabilir.
function bosluk(kur){
  const harita=new Map()
  function sinir(o,w,d){
    const c=cos(o.a||0),s=sin(o.a||0),x=o.x,z=o.z
    const u=abs(c)*w+abs(s)*d+23,v=abs(s)*w+abs(c)*d+23
    const b={x,z,c,s,w,d}
    for(let j=floor((z-v)/72);j<=floor((z+v)/72);j++)
      for(let i=floor((x-u)/72);i<=floor((x+u)/72);i++){
        const k=i+j*10000
        if(!harita.has(k))harita.set(k,[])
        harita.get(k).push(b)
      }
  }
  for(const a of kur.adalar)for(const o of a.nesneler){
    if(o.ad.startsWith('yali'))sinir(o,17*o.sx,11*o.sz)
    else sinir(o,o.sx*.5,o.sz*.5)
  }
  for(const o of kur.gokdelenler)sinir(o,36,36)
  sinir(kur.kopru,823,39)
  sinir(kur.gecit,265,26)
  sinir(kur.galata,21,21)
  sinir({x:0,z:0},183,134)
  const {noktalar}=bolgeDurum()
  for(const [ad,w] of [['ayasofya',86],['sultanahmet',88],['ortakoy_camii',49],['kiz_kulesi',52]]){
    const [x,z]=noktalar[ad]
    sinir({x,z},w,w)
  }
  return (x,z,r)=>{
    const liste=harita.get(floor(x/72)+floor(z/72)*10000)
    if(liste)for(const o of liste){
      const dx=x-o.x,dz=z-o.z
      const u=max(0,abs(dx*o.c-dz*o.s)-o.w),v=max(0,abs(dx*o.s+dz*o.c)-o.d)
      if(u*u+v*v<r*r)return false
    }
    return true
  }
}

// Kıyı ağının bir üçgenindeki arazi kotu. Doku ayrıntısı değiştiğinde
// kökün asılı kalmaması için her örnekleme aralığının kotu önceden hesaplanır.
function kot(x,z,k){
  const i=floor(x/k)*k,j=floor(z/k)*k,u=(x-i)/k,v=(z-j)/k
  const a=yukseklik(i+k,j),b=yukseklik(i,j+k)
  return u+v<=1?yukseklik(i,j)*(1-u-v)+a*u+b*v:
    yukseklik(i+k,j+k)*(u+v-1)+a*(1-v)+b*(1-u)
}

export function koruKur(motor,kur){
  const maliyet=adlar.map((ad,i)=>{
    const {g,uc}=agac(i)
    motor.ekle(ad,g)
    return uc
  })
  const r=tohumlu(194708),bos=bosluk(kur)
  const bolum=new Map(),komsular=new Map()
  let sira=0
  const gz=kur.galata.z
  function dik(x,z,tip,boy){
    const y=yukseklik(x,z)
    if(y<-.08||y>219)return
    const uzak=hypot(x,z-gz),kume=tip===4
    if(uzak<27||z>gz&&z<gz+311&&abs(x)<13||kume&&uzak<241)return
    if(uzak<72)boy=min(boy,.68)
    const sx=boy*(.88+.24*r()),sz=boy*(.84+.31*r())
    const sy=kume?.55+.44*boy+.25*r():boy*(.89+.23*r())
    const gen=max(sx,sz)*(kume?24:tip===2?1.93:6.1)
    const aralik=gen*(kume?.54:tip===2?.86:.73)
    if(!bos(x,z,kume?gen*.47:gen*.62))return
    const hucre=floor(x/46)+10000*floor(z/46)
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
      const grup=komsular.get(hucre+i+10000*j)
      if(grup)for(const o of grup)
        if((x-o.x)**2+(z-o.z)**2<(o.aralik+aralik)**2)return
    }
    const a=r()*TAU
    if(kume){
      // Bütün çevre karada kalmalı. Çok dik bir yamaçta bir tek geniş
      // taç yerine küçük ağaçların aralara yerleşmesine izin ver.
      for(let i=0;i<8;i++){
        const t=a+i*TAU/8
        const h=yukseklik(x+gen*sin(t),z+gen*cos(t))
        if(h<-.79||abs(h-y)>10*sy)return
      }
    }
    const h=(kume?20:tip===2?17:15)*sy
    const o={x,y,z,a,sx,sy,sz,tip,gen,h,aralik,id:++sira,
      bas:Infinity,sure:.64+r()*.36,agir:.73+.42*r(),
      kot:[y,kot(x,z,8),kot(x,z,16),kot(x,z,32),kot(x,z,64),kot(x,z,128)]}
    if(!komsular.has(hucre))komsular.set(hucre,[])
    komsular.get(hucre).push(o)
    const i=floor(x/192),j=floor(z/192),k=i+j*10000
    if(!bolum.has(k))bolum.set(k,{x:i*192+96,z:j*192+96,alt:Infinity,ust:-Infinity,agaclar:[]})
    const b=bolum.get(k)
    b.agaclar.push(o)
    b.alt=min(b.alt,y-14)
    b.ust=max(b.ust,y+h)
  }
  // Önce kıyıdan görülen parklar ve eski şehir silueti. Sonra Maçka,
  // Yıldız, Fethi Paşa, Beylerbeyi ve iki yakadaki devamlı sırtlar.
  // Merkez, iki yarıçap, ana eksen ve ağaç yoğunluğu.
  const parklar=[
    [513,489,394,183,.94,.61],[737,682,235,178,.14,.47],
    [-996,-152,466,198,.18,.36],[-1040,-945,397,218,-.88,.32],
    [-544,-1430,348,153,-.97,.41],[-199,-1841,374,178,-.24,.37],
    [517,-1854,238,185,.42,.36],[1088,-1706,294,148,-.63,.42],
    [953,-2427,433,281,-.96,.45],[1644,-2168,366,121,-.66,.45],
    [2045,-2664,503,278,-.56,.74],[2628,-2635,351,150,-.23,.58],
    [3256,-2807,471,203,-.32,.58],[3631,-3195,535,258,-.77,.74],
    [4123,-3420,720,485,-.55,1],[4450,-3699,616,301,-.53,.74],
    [5018,-3536,387,226,-.97,.82],[5171,-4026,554,368,-.83,.83],
    [5486,-4533,649,256,-.84,.87],[5903,-5001,694,361,-.69,.82],
    [6320,-5594,832,439,-.27,.82],[5455,-5642,920,366,.19,.47],
    [3908,-4879,697,339,-.69,.54],[3106,-4485,703,292,.57,.41],
    [2879,-87,298,135,.51,.4],[3356,-452,374,236,-.16,.46],
    [3932,-703,506,296,-.63,.63],[4350,-957,573,242,-.44,.72],
    [4792,-1327,674,200,-.57,1],[5254,-1411,467,298,-.43,.86],
    [5750,-1627,464,328,-.53,.64],[6339,-1977,484,249,-.57,.76],
    [6707,-1288,734,468,-.82,.91],[7130,-2192,602,395,-.64,.82],
    [7426,-3004,673,312,-1.36,.92],[7679,-3880,785,428,-.9,.87],
    [8104,-4728,677,478,-1.15,.83],[8135,-2998,633,442,-.96,.55],
    [5343,-387,591,346,.61,.5],[4324,187,737,299,.25,.49]
  ]
  function mevki(x,z,w,d,a){
    const u=TAU*r(),v=sqrt(r()),p=w*sin(u)*v,q=d*cos(u)*v
    return [x+p*cos(a)-q*sin(a),z+p*sin(a)+q*cos(a)]
  }
  for(const [x,z,w,d,a,siklik] of parklar){
    const say=w*d*siklik/5100
    for(let i=0;i<say;i++){
      const [u,v]=mevki(x,z,w,d,a)
      for(let j=0;j<17;j++){
        const [px,pz]=mevki(u,v,96,57,a)
        dik(px,pz,4,.82+r()*.75)
      }
    }
  }
  // Koru eteklerindeki servi ve fıstık çamları geniş örtüyü parçalar.
  for(const [x,z,w,d,a,siklik] of parklar){
    const say=w*d*siklik/3720
    for(let i=0;i<say;i++){
      const [u,v]=mevki(x,z,w*1.04,d*1.07,a),tur=r()<.24?2:1
      for(let j=0;j<5;j++){
        const [px,pz]=mevki(u,v,50,31,a)
        dik(px,pz,r()<.72?tur:0,.79+r()*.66)
      }
    }
  }
  // Galata çevresi ve kuleden Haliç'e inen dar sokaklar.
  for(let i=0;i<1560;i++){
    const t=r()*TAU,mes=26+392*r()
    dik(sin(t)*mes,gz+cos(t)*mes,r()<.23?2:r()<.75?0:1,.53+.58*r())
  }
  function siraDik(kiyi,yon){
    let ilerle=0,tip=0
    for(let i=2;i<kiyi.length;i+=2){
      const x=kiyi[i-2],z=kiyi[i-1],dx=kiyi[i]-x,dz=kiyi[i+1]-z,l=hypot(dx,dz)
      for(;ilerle<l;ilerle+=8.44+r()*7.6){
        if(r()<.16){tip=r()<.2?2:r()<.68?0:1;ilerle+=r()*21}
        if(ilerle>=l)break
        const aci=ilerle/l
        for(let j=0;j<3;j++){
          const sap=yon*(24+j*45+(r()-.5)*36)/l
          dik(x+dx*aci-dz*sap,z+dz*aci+dx*sap,r()<.83?tip:2,.66+r()*.56)
        }
      }
      ilerle-=l
    }
  }
  siraDik([-650,-1200,-520,-900,-410,-622,-260,-598,0,-619,300,-755,440,-820,
    720,-975,1000,-1115,1280,-1325,1600,-1650,1980,-2085,2400,-2210,2900,-2390,
    3400,-2430,3800,-2555,4300,-2820,4780,-2840,5080,-3055,5350,-3185,5610,-3700,
    5800,-4150,6220,-4650,6630,-4940],-1)
  siraDik([-900,-740,-810,-450,-650,-350,-400,-205,-250,-160,200,-68,540,-68,870,-60],1)
  siraDik([2750,80,2650,-400,2820,-620,3100,-735,3380,-760,3660,-1070,3940,-1195,
    4360,-1425,4780,-1715,5340,-1990,5620,-2185,6040,-2340,6600,-2595,6880,-2785,
    6830,-3000,6880,-3180,7020,-3630,7080,-4000,7440,-4540,7550,-4800],1)
  const alanlar=Array.from(bolum.values())
  for(const b of alanlar){
    b.y=(b.alt+b.ust)*.5
    b.r=hypot(189,b.y-b.alt)
  }
  // Geçici çizim verisini konum ve hareket geçmişinden ayrı sakla.
  const cizim=new Array(sira+1)
  for(const b of alanlar)for(const o of b.agaclar)
    cizim[o.id]={o,px:0,py:0,pz:0,ol:0,q:0,pay:0,sonraki:0}
  kur.koru={alanlar,bolum,maliyet,gorunur:motor.gorunur,akis:[],cizim,
    sira:new Int32Array(128),yuk:new Int32Array(128)}
}

// Yalnız görsel bir geçmiş. Çekilme başlangıcı görüntü sıklığından
// bağımsız olarak sabit simülasyon adımında seçilir.
export function koruAdim(s,kur,geri){
  const {akis,bolum}=kur.koru
  if(geri){
    while(akis.length&&akis.at(-1).bas>s.t)akis.pop().bas=Infinity
    return
  }
  const d=s.cap
  if(d<=11||d>=1340)return
  const r=.66*d+15
  for(let j=floor((s.z-r)/192);j<=floor((s.z+r)/192);j++){
    for(let i=floor((s.x-r)/192);i<=floor((s.x+r)/192);i++){
      const b=bolum.get(i+10000*j)
      if(!b)continue
      for(const o of b.agaclar){
        if(o.bas!==Infinity)continue
        if((o.x-s.x)**2+(o.z-s.z)**2<(.66*d+.32*min(o.gen,d))**2){
          o.bas=s.t
          akis.push(o)
        }
      }
    }
  }
}

export function koruCiz(s,kur,koy){
  const k=kur.koru,{akis,sira,yuk,maliyet,gorunur,cizim}=k
  const d=s.cap
  if(d<=11||d>=1340)return
  const genel=yumusak(11,24,d)*yumusak(1340,691,d)
  const tek=genel*yumusak(898,469,d)
  const erim=min(3940,d*23),dar=min(2390,d*18)
  const kat=d<38?0:d<140?1:d<532?2:3
  const adim=4<<kat,dx=adim*8
  const cx=Math.round(s.x/dx)*dx,cz=Math.round(s.z/dx)*dx
  const m=s.kamera,kol=d*m.uzak,ufuk=kol*cos(m.egim)
  const ex=m.x+sin(m.don)*ufuk,ey=m.y+sin(m.egim)*kol,ez=m.z+cos(m.don)*ufuk
  sira.fill(0)
  yuk.fill(0)
  function sec(o,q){
    const x=o.x-s.x,z=o.z-s.z
    const genis=o.tip===4
    const r=genis?erim:dar
    const f=(genis?genel:tek)*yumusak(r*r,.61*r*r,x*x+z*z)
    if(f<.08)return
    let i=kat
    const mes=max(abs(o.x-cx),abs(o.z-cz))
    while(mes>(224<<i))i++
    const kot=o.kot[i]
    if(kot<deniz+.32)return
    let px=o.x,pz=o.z,py=kirp(o.y,kot-1,kot+.05),ol=f
    if(q>0){
      const don=2.27*q,oran=1-q,u=cos(don)*oran,v=sin(don)*oran
      px=s.x+x*u-z*v;pz=s.z+x*v+z*u
      py+=(s.y-py)*q+d*.197*sin(Math.PI*q)
      ol*=1-yumusak(.05,.96,q)
    }
    if(ol<.04)return
    if(gorunur&&!gorunur(px,py+o.h*.46*ol,pz,(o.gen+o.h*.67)*ol))return
    const uzak=sqrt(1+(ex-px)**2+(ey-py-o.h*.5)**2+(ez-pz)**2)
    const pay=(o.h*.6+o.gen*.54)*o.agir*f/uzak
    // Sabit sayıda aralıkta önceliklendirme. Aynı bütçeyle yakın
    // silueti korurken en uzaktaki küçük taçları seyrekleştirir.
    const j=q>0?111+floor(17*pay/(pay+.007)):floor(127*pay/(pay+.007))
    const c=cizim[o.id]
    c.px=px;c.py=py;c.pz=pz;c.ol=ol;c.q=q;c.pay=pay
    c.sonraki=sira[j];sira[j]=o.id
    yuk[j]+=maliyet[o.tip<2?3:o.tip]
  }
  for(const b of k.alanlar){
    const mes=(b.x-s.x)**2+(b.z-s.z)**2
    if(mes>(erim+136)**2)continue
    if(gorunur&&!gorunur(b.x,b.y,b.z,b.r))continue
    for(const o of b.agaclar)if(o.bas===Infinity)sec(o,0)
  }
  for(let i=akis.length-1;i>=0;i--){
    const o=akis[i],t=s.t-o.bas
    if(t>=1)break
    if(t<o.sure)sec(o,yumusak(0,o.sure,t))
  }
  let gerekli=0,sinir=0
  for(let i=127;i>=0;i--){
    if(gerekli+yuk[i]>butce){sinir=i+1-(butce-gerekli)/yuk[i];break}
    gerekli+=yuk[i]
  }
  let kalan=butce-gerekli
  for(let j=127;j>=sinir;j--){
    const katsayi=sinir?yumusak(sinir-1,sinir+4,j+.5):1
    for(let i=sira[j];i;i=cizim[i].sonraki){
      const c=cizim[i],o=c.o
      const q=c.q,ol=c.ol*katsayi
      if(ol<.04)continue
      let tip=o.tip
      if(tip<2){
        const ek=maliyet[tip]-maliyet[3]
        if(c.pay<.019||ek>kalan)tip=3
        else kalan-=ek
      }
      koy(adlar[tip],c.px,c.py,c.pz,o.a+4.32*q,
        o.sx*ol,o.sy*ol,o.sz*ol,0,o.id,0,o.h,0,1.47*q,-.79*q,o.y)
    }
  }
}
