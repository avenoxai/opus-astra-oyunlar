import * as T from 'three'
import { grup, ekle, mal, top, TAU, PI, kirp, yumusak, kaydir } from './bicim.js'
import { PATI, patiPoz } from './pati.js'

const { sin, cos, abs, sqrt, hypot, atan2, max, min } = Math
const ton = c => new T.Color(c)
const boya = mal(0xffffff, .87)
const turuncu = ton(0xd6782d), sari = ton(0xf8b665), koyu = ton(0x8e3d1b)
const kirli = ton(0xf5ddbb), beyaz = ton(0xfff8e8), tarcin = ton(0xb95723)
const siyah = ton(0x261d21), burun = ton(0xd37569), kulak = ton(0xe69d80)
const tuy = ton(0xf6faf6), gri = ton(0x9daec0), kursun = ton(0x5f7187)
const lacivert = ton(0x222536), gaga = ton(0xffbd2c), kirmizi = ton(0xe44d29)
const karis = (c,d,f) => c.clone().lerp(d,kirp(f))

function ag(g, m=boya) {
  const p=[], c=[], idx=[]
  function v(x,y,z,r) {
    p.push(x,y,z); c.push(r.r,r.g,r.b)
    return p.length/3-1
  }
  function uc(i,j,k,ters=false) {
    if(ters) idx.push(i,k,j)
    else idx.push(i,j,k)
  }
  function dort(a,b,c,d,ters=false) {
    uc(a,b,c,ters); uc(c,d,a,ters)
  }
  function bitir() {
    const mesh=new T.BufferGeometry()
    mesh.setAttribute('position',new T.Float32BufferAttribute(p,3))
    mesh.setAttribute('color',new T.Float32BufferAttribute(c,3))
    mesh.setIndex(idx); mesh.computeVertexNormals()
    ekle(g,mesh,m)
  }
  return {v,uc,dort,bitir}
}

// Kesitler ilerleme ekseni, merkez yüksekliği, en ve diğer yarıçapı taşır.
function kesit(g,satirlar,n,renk,dik=false) {
  const {v,uc,dort,bitir}=ag(g)
  let once
  for(const [u,o,w,h] of satirlar) {
    const halka=[]
    for(let j=0;j<n;j++){
      const a=j*TAU/n
      const x=w*sin(a), y=dik?u:o+h*cos(a), z=dik?o+h*cos(a):u
      halka.push(v(x,y,z,renk(x,y,z,cos(a),sin(a))))
    }
    if(once){
      for(let j=0;j<n;j++){
        const k=(j+1)%n
        dort(once[j],halka[j],halka[k],once[k],dik)
      }
    }
    if(!once || u===satirlar[satirlar.length-1][0]){
      const y=dik?u:o, z=dik?o:u, i=v(0,y,z,renk(0,y,z,0,0))
      for(let j=0;j<n;j++)uc(i,halka[j],halka[(j+1)%n],Boolean(once)!==dik)
    }
    once=halka
  }
  bitir()
}

function tel(g,dugum,n,renk){
  const {v,uc,dort,bitir}=ag(g)
  const yol=new T.CatmullRomCurve3(dugum.map(p=>new T.Vector3(p[0],p[1],p[2])))
  const iz=yol.computeFrenetFrames(n,false)
  const dilim=n>9?9:3
  let once
  for(let i=0;i<=n;i++){
    const t=i/n,p=yol.getPointAt(t),u=iz.normals[i],b=iz.binormals[i]
    const a=t*(dugum.length-1), j=min(dugum.length-2,Math.floor(a))
    const r=kaydir(dugum[j][3],dugum[j+1][3],a-j)
    const halka=[], c=renk(t,i)
    for(let k=0;k<dilim;k++){
      const aci=k*TAU/dilim, q=p.clone().addScaledVector(u,r*cos(aci)).addScaledVector(b,r*sin(aci))
      halka.push(v(q.x,q.y,q.z,c))
    }
    if(once)for(let k=0;k<dilim;k++){
      const l=(k+1)%dilim
      dort(once[k],once[l],halka[l],halka[k])
    }
    if(i===0||i===n){
      const orta=v(p.x,p.y,p.z,c)
      for(let k=0;k<dilim;k++)uc(orta,halka[k],halka[(k+1)%dilim],i===0)
    }
    once=halka
  }
  bitir()
}

function tekir(){
  const g=grup()
  kesit(g,[
    [-.181,.197,.015,.02],[-.174,.193,.038,.042],[-.155,.187,.058,.062],
    [-.139,.186,.064,.068],[-.121,.186,.065,.07],[-.107,.186,.064,.068],
    [-.087,.184,.061,.067],[-.071,.183,.058,.065],[-.053,.182,.056,.064],
    [-.033,.182,.054,.065],[-.018,.181,.055,.066],[0,.179,.058,.068],
    [.021,.177,.061,.069],[.035,.177,.063,.071],[.057,.177,.064,.073],
    [.075,.179,.063,.074],[.09,.181,.062,.074],[.111,.184,.061,.076],
    [.127,.19,.058,.075],[.147,.2,.051,.069],[.164,.214,.041,.056],[.177,.22,.021,.027]
  ],18,(x,y,z,c)=>{
    const ondul=cos(132*z+6*c+sin(z*47)+x*19)
    const cizgi=yumusak(.37,.98,ondul)*yumusak(-.56,.51,c)
    const sirt=karis(karis(sari,turuncu,.75+.35*c),koyu,.74*cizgi+.34*yumusak(.79,1,c))
    const onluk=yumusak(.089,.165,z-.014*c-.004*sin(x*137))
    return karis(sirt,karis(kirli,beyaz,onluk),max(onluk,1-yumusak(-.7,-.41,c+.055*sin(z*81))))
  })
  return g
}

// Kirpik çizgisi, göz kapağı ve iris aynı küreye oturur. Kapanırken
// göz ölçeklenmez, iki kapak üst üste gelene kadar küreyi sarar.
const gozX=.0206, gozY=.0164, gozZ=.068, gozR=.02245
function goz(){
  const g=grup(), n=24, r=gozR
  const {v,uc,dort,bitir}=ag(g,mal(0xffffff,.19,0,'',.16))
  const dis=ton(0x3d291e), ela=ton(0xbaca55), yesil=ton(0x608b44)
  const altin=ton(0xf5c14d), ceper=ton(0x314328), bebek=ton(0x120f18)
  const golge=ton(0x38472f)
  // İlk iki halka çok yakın. Koyu dış kenar, iris ve gözbebeği
  // arasındaki ince renk geçişini belirgin tutar.
  const duzen=[
    [.0218,.0218,dis],[.0189,.0189,ceper],[.0165,.0165,yesil],
    [.0144,.0158,ela],[.0111,.0136,ela],[.008,.0129,altin],
    [.0074,.0123,bebek],[.004,.007,bebek]
  ]
  let once
  for(const [a,b,renk] of duzen){
    const halka=[]
    for(let i=0;i<n;i++){
      const t=i*TAU/n,x=a*cos(t),y=b*sin(t)
      const z=sqrt(r*r-x*x-y*y)
      const c=renk===bebek?bebek:karis(renk,golge,
        .61*yumusak(-.02,.86,sin(t))+.12*cos(i*2.52)+.09*sin(i*4.18+b*635))
      halka.push(v(x,y,z,c))
    }
    if(once)for(let j=0;j<n;j++){
      const k=(j+1)%n
      dort(once[j],once[k],halka[k],halka[j])
    }
    once=halka
  }
  const i=v(0,0,r,bebek)
  for(let j=0;j<n;j++)uc(i,once[j],once[(j+1)%n])
  bitir()
  // Yumuşak gökyüzü ve disk yansıması irisle birlikte döner.
  const beyazIsik=mal(0xfffdeb,.2,0,'',1.3), altIsik=mal(0xffc16a,.21,0,'',.79)
  function yansi(x,y,w,h,m){
    const z=sqrt(r*r-x*x-y*y)
    const a=ag(g,m), orta=a.v(x,y,z+.00028,tuy)
    const k=12
    for(let i=0;i<k;i++){
      const u=i*TAU/k, px=x+w*cos(u),py=y+h*sin(u)
      a.v(px,py,sqrt(r*r-px*px-py*py)+.00021,tuy)
    }
    for(let i=0;i<k;i++)a.uc(orta,i+1,(i+1)%k+1)
    a.bitir()
  }
  yansi(-.0036,.0043,.0026,.00243,beyazIsik)
  yansi(.0042,-.004,.00162,.00091,altIsik)
  return g
}

function kapak(){
  const g=grup(),{v,dort,bitir}=ag(g)
  const r=gozR+.00102, n=15
  const kesitler=[
    [0,siyah],[.079,koyu],[.164,tarcin],[.248,karis(turuncu,sari,.25)],
    [.45,turuncu],[.72,turuncu],[1,turuncu],
    [1.31,turuncu],[1.66,turuncu],[2.01,turuncu]
  ]
  let once
  for(const [a,c] of kesitler){
    const halka=[]
    for(let j=0;j<=n;j++){
      const f=PI*(j/n-.5)*.938
      const y=r*cos(f)*sin(a), z=r*cos(f)*cos(a)
      const renk=karis(c,koyu,.42*yumusak(.46,1.38,abs(f)))
      halka.push(v(r*sin(f),y,z,renk))
    }
    if(once)for(let j=0;j<n;j++)dort(once[j],once[j+1],halka[j+1],halka[j])
    once=halka
  }
  bitir()
  return g
}

function kepce(){
  const g=grup(),kul=ag(g)
  const cevre=[[-.024,-.005,.018],[-.021,.012,.014],[-.011,.043,.005],
    [-.005,.057,.002],[-.0018,.062,-.0008],[.0018,.062,-.0008],[.005,.057,.002],
    [.011,.043,.005],[.021,.012,.014],[.024,-.005,.018],[0,-.012,.018]]
  let once
  const ici=ton(0xc65551)
  for(const [oran,it,renk] of [[1,-.025,tarcin],[1,0,turuncu],[.89,.003,sari],
    [.76,.002,kirli],[.69,0,kulak],[.58,-.002,ici],[.28,-.006,burun]]){
    const halka=cevre.map(([x,y,z])=>{
      const kenar=it<-.01?it*(1-.87*yumusak(.019,.062,y)):it
      return kul.v(x*oran,kaydir(.022,y,oran),kaydir(.009,z,oran)+kenar,renk)
    })
    const n=halka.length
    if(once)for(let j=0;j<n;j++){
      const k=(j+1)%n
      kul.dort(once[j],once[k],halka[k],halka[j],true)
    }
    if(!once||oran===.28){
      const merkez=kul.v(0,.024,once ? .001 : -.015,once?ici:turuncu)
      for(let j=0;j<n;j++)kul.uc(merkez,halka[j],halka[(j+1)%n],!!once)
    }
    once=halka
  }
  // İç kenardaki açık tüyler ve kulak ucundaki sivri tüyler.
  for(const taraf of [-1,1]){
    for(let i=0;i<6;i++){
      const x=taraf*(.016-.00173*i), y=.009+.0052*i,z=.0165-.00128*i
      kul.uc(kul.v(x-.0018,y,z,kirli),kul.v(x+.0018,y,z,kirli),
        kul.v(x*.35,y+.008+.004*cos(i*4.1),z-.002,beyaz))
    }
    for(let i=0;i<5;i++){
      const x=taraf*(.002+.00265*i),y=.059-.00515*i
      kul.uc(kul.v(x-.0017,y,-.001,turuncu),kul.v(x+.0017,y,-.001,sari),
        kul.v(x-.0015*taraf,y+.0065+.002*sin(i*3.7),-.003,kirli))
    }
  }
  kul.bitir()
  return g
}

function yuz(){
  const g=grup()
  // Çene, dışa açılan elmacık kemikleri, alın ve ense.
  const kesitler=[
    [-.04,.045,.016,.017],[-.034,.044,.031,.03],
    [-.025,.042,.047,.039],[-.018,.04,.056,.044],
    [-.011,.039,.062,.048],[-.004,.038,.064,.051],
    [.004,.037,.064,.053],[.012,.036,.063,.054],
    [.019,.035,.062,.054],[.026,.034,.061,.053],
    [.032,.033,.059,.052],[.039,.031,.057,.049],
    [.046,.029,.055,.047],[.054,.027,.052,.044],
    [.063,.024,.045,.038],[.07,.021,.034,.029],
    [.074,.02,.021,.018],[.076,.019,.008,.007]
  ]
  kesit(g,kesitler,36,(x,y,z,c)=>{
    const iz=abs(x), goz=iz+.052*y
    const sira=.5+.5*cos((y-.31*iz)*412)
    const cizgi=yumusak(.028,.05,iz)*yumusak(-.022,-.006,y)*(1-yumusak(.021,.04,y))
    const alin=yumusak(.022,.04,y)*(.5+.5*cos(354*goz+7*sin(y*16)-7))
    const tepe=karis(turuncu,koyu,.85*max(cizgi*sira,alin))
    const akit=(1-yumusak(.005,.014,iz+.38*y))*yumusak(.3,.92,c)
    const yanak=(1-yumusak(-.018,-.003,y+.25*iz))*yumusak(.06,.75,c)
    return karis(tepe,beyaz,max(akit,yanak,1-yumusak(-.029,-.016,y)))
  },true)
  const pamuk=mal(0xfff5dd,.93), kornea=mal(0x493822,.21)
  top(g,pamuk,0,-.026,.073,.022,.012,.017,10)
  const tiftik=ag(g)
  for(const s of [-1,1]){
    top(g,kornea,s*gozX,gozY,gozZ,.02194,.02194,.02194,10)
    top(g,pamuk,.014*s,-.011,.082,.021,.015,.016,14)
    tel(g,[[0,-.017,.097,.00128],[.008*s,-.022,.095,.00111],[.016*s,-.019,.095,.00061]],5,()=>koyu)
    // Krem yanak tüyleri, kirpik üstündeki tarçın çizgileri.
    for(let j=0;j<19;j++){
      const x=.056+.003*cos(j*1.43),y=-.021+j*.00239
      const z=.044+.007*cos(j*.77),k=sin(23.1*j+s*5.1)
      const c=j<4?karis(kirli,turuncu,.55):karis(turuncu,sari,.18+.14*k)
      const etek=.065+.003*k-.005*yumusak(.003,.022,abs(y))
      const a=tiftik.v((x-.008)*s,y-.005,z,c), b=tiftik.v((x-.008)*s,y+.005,z,c)
      const kesk=tiftik.v((x+.003)*s,y,z+.013,c)
      const uc=tiftik.v(etek*s,y-.01-.005*k,z-.003,karis(c,kirli,.13))
      tiftik.uc(a,uc,kesk,s<0);tiftik.uc(kesk,uc,b,s<0)
    }
    for(let j=0;j<9;j++){
      const x=(.023+j*.0039)*s,y=.041-(x*s-.021)*.33
      const z=.078-.72*(x*s-.021)
      tiftik.uc(tiftik.v(x,y,z,tarcin),tiftik.v(x+.004*s,y,z-.003,tarcin),
        tiftik.v(x+s*.013,y+.008+.004*sin(j*31),z-.012,sari),s<0)
    }
    for(let k=0;k<4;k++){
      const y=-.005-.0044*k
      top(g,0xae7956,.0195*s,y,.096,.001,.001,.0012,5)
      tel(g,[[s*.0195,y,.096,.00082],[s*.051,y+.009-.005*k,.106,.00065],
        [s*(.105-.004*k),y+.016-.012*k,.096-.006*k,.00018]],6,()=>beyaz)
    }
    tel(g,[[.036*s,.043,.071,.00054],[.052*s,.054,.085,.00035],
      [.075*s,.064,.085,.00012]],5,()=>kirli)
  }
  tiftik.bitir()
  const bur=ag(g)
  const a=bur.v(-.01,.0004,.096,tarcin), b=bur.v(.01,.0004,.096,tarcin)
  const c=bur.v(0,-.0105,.099,siyah), d=bur.v(0,-.002,.104,burun), e=bur.v(0,-.003,.09,burun)
  bur.uc(a,c,d);bur.uc(c,b,d);bur.uc(b,a,d)
  bur.uc(a,b,e);bur.uc(b,c,e);bur.uc(c,a,e);bur.bitir()
  tel(g,[[0,-.009,.099,.00086],[0,-.017,.097,.00079]],2,()=>koyu)
  return g
}

function kuyruk(){
  const g=grup()
  tel(g,[[0,0,0,.018],[.003,.031,-.057,.0185],[.004,.094,-.103,.017],
    [.007,.17,-.124,.016],[.021,.237,-.131,.015],[.052,.263,-.135,.0145],
    [.083,.254,-.142,.0148],[.097,.234,-.149,.0135],[.096,.221,-.15,.0104],
    [.092,.215,-.148,.0038]],36,
  t=>karis(karis(turuncu,koyu,yumusak(-.21,.73,cos(44*t))),beyaz,yumusak(.8,.89,t)))
  return g
}

function bacaklar(){
  const ust=grup(), alt=grup(), pati=grup()
  kesit(ust,[[-.116,0,.008,.009],[-.102,0,.017,.019],[-.077,0,.02,.022],[-.05,.002,.025,.031],
    [-.026,.003,.027,.035],[.001,0,.027,.034],[.022,-.002,.02,.024],[.029,0,.009,.01]],9,
    (x,y,z)=>karis(turuncu,tarcin,.3+.29*cos(118*y+20*z)),true)
  kesit(alt,[[-.111,0,.007,.008],[-.098,0,.014,.015],[-.073,0,.014,.015],
    [-.063,0,.015,.015],[-.041,0,.0155,.017],[-.018,0,.017,.018],
    [.001,0,.017,.017],[.011,0,.008,.009]],8,
    (x,y,z)=>karis(sari,beyaz,1-yumusak(-.075,-.056,y+.14*x)),true)
  top(pati,0xffefdb,0,.0135,.006,.019,.0135,.024,9)
  for(let i=-1;i<=1;i++){
    top(pati,0xfff9ee,i*.0106,.0099,.024-abs(i)*.0022,.0082,.0099,.0116,6)
  }
  const ayrim=ton(0xc3a58c)
  for(const i of [-1,1]){
    tel(pati,[[i*.0057,.004,.0305,.00074],[i*.0059,.012,.0327,.00069],
      [i*.0066,.017,.029,.00025]],2,()=>ayrim)
  }
  return {ust,alt,pati}
}

function martiGovde(){
  const g=grup()
  kesit(g,[
    [-.194,.008,.013,.013],[-.165,.008,.028,.021],[-.141,.004,.042,.032],
    [-.105,.001,.054,.043],[-.053,-.002,.065,.054],[.018,-.004,.07,.061],
    [.071,-.002,.063,.062],[.114,.004,.049,.054],[.138,.012,.038,.043],
    [.155,.022,.035,.037],[.178,.029,.038,.037],[.196,.031,.035,.034],
    [.21,.029,.027,.025],[.222,.025,.017,.015]
  ],14,(x,y,z,c)=>karis(tuy,gri,yumusak(.14,.74,c)*(1-yumusak(.05,.12,z))))
  kesit(g,[
    [.207,.024,.015,.012],[.222,.022,.015,.013],
    [.249,.019,.012,.011],[.256,.017,.01,.0115],[.265,.016,.009,.01],
    [.274,.013,.006,.008],[.278,.009,.002,.003]
  ],9,(x,y,z,c)=>c<-.31&&z>.246&&z<.268?kirmizi:gaga)
  for(const s of [-1,1]){
    top(g,0xe7bd58,s*.033,.037,.197,.004,.0074,.0074,7)
    top(g,mal(0x1f1510,.23),s*.034,.037,.197,.0047,.0055,.0055,8)
    top(g,0xffffff,s*.038,.039,.198,.001,.001,.001,5)
    tel(g,[[s*.018,-.044,-.067,.005],[s*.024,-.031,-.126,.004],[s*.031,-.02,-.194,.004]],4,()=>gaga)
    top(g,0xf99f33,s*.031,-.02,-.196,.013,.003,.024,6)
  }
  const {v,dort,uc,bitir}=ag(g)
  for(let i=-4;i<=4;i++){
    const x=i*.016,z=-.274+abs(i)*.004,y=.002+i*i*.0005
    const a=v(x*.31-.008,.002,-.139,gri), b=v(x*.31+.008,.002,-.139,gri)
    const c=v(x+.012,y,z+.01,tuy), d=v(x-.012,y,z+.01,tuy), e=v(x,y,z,beyaz)
    dort(a,b,c,d);uc(d,c,e)
  }
  bitir()
  return g
}

// İki kademeli kanat. Dirsekten sonra daralan dış telekler geriye kıvrılır.
function kanat(s,dis){
  const g=grup(), {v,dort,uc,bitir}=ag(g)
  const cetvel=dis?[
    [0,0,-.1,.064,.013],[.059,.006,-.095,.061,.011],
    [.126,.006,-.1,.051,.009],[.173,.004,-.106,.041,.008],[.214,-.003,-.11,.027,.006],
    [.251,-.012,-.113,.005,.005],[.299,-.024,-.119,-.029,.0035],[.336,-.034,-.108,-.063,.002]
  ]:[
    [0,0,-.117,.06,.025],[.039,.012,-.126,.06,.025],[.08,.019,-.128,.052,.023],
    [.13,.019,-.128,.046,.019],[.178,.014,-.125,.043,.017],[.23,.009,-.12,.047,.016],
    [.272,.005,-.113,.058,.014],[.305,0,-.1,.064,.013]
  ]
  let once
  for(const [x,y,a,b,r] of cetvel){
    const h=[]
    const karalti=dis?yumusak(.16,.25,x):0
    const kes=[[-1,0],[-.6,.35],[.11,.86],[.75,1],[1,.3],[.77,-.34],[0,-.46],[-.4,-.24]]
    for(const [f,ona] of kes){
      const dolgu=ona<0?tuy:karis(gri,kursun,.24-.19*f)
      const c=karis(dolgu,lacivert,karalti*(1-.17*f))
      h.push(v(s*x,y+r*ona,kaydir(a,b,(f+1)*.5),c))
    }
    if(once)for(let j=0;j<h.length;j++){
      const k=(j+1)%h.length
      dort(once[j],once[k],h[k],h[j],s<0)
    }
    if(!once || cetvel[cetvel.length-1][0]===x){
      const orta=v(s*x,y,(a+b)*.5,karis(gri,lacivert,karalti))
      for(let j=0;j<h.length;j++)uc(orta,h[j],h[(j+1)%h.length],Boolean(once)===(s<0))
    }
    once=h
  }
  const adet=dis?10:12
  for(let j=0;j<adet;j++){
    const u=(j+.5)/adet
    const x=dis?.011+.374*u:.305*u
    const ilk=dis?.004+.274*u:.305*u-.012
    const f=dis?yumusak(.33,.66,u):0
    const c=karis(gri,lacivert,f), cikis=karis(tuy,lacivert,.86*f)
    const z0=dis?.025-.045*u:.014
    const z1=dis?-.128-.042*sin(u*PI)+.05*Math.pow(u,6):-.14+.021*u-.014*sin(PI*u)
    const y0=dis?.005-.019*u*u:.018*sin(u*PI)
    const y1=dis?-.05*u*u-.004:.011*sin(u*PI)-.006
    const d=dis?.021:.014
    const a=v(s*(ilk-d),y0,z0,c),b=v(s*(ilk+d),y0,z0,c)
    const h=v(s*(x+d),y1,z1+.014,cikis),k=v(s*(x-d),y1,z1+.015,cikis)
    const tepe=v(s*x,y1,z1,dis&&j>6&&j!==8?tuy:cikis)
    dort(a,b,h,k,s<0);uc(k,h,tepe,s<0)
  }
  bitir()
  return g
}

// Her konum doğrudan oyun zamanından hesaplanır. Basılı ayak yolun tersine gider.
function basma(t,bas,uzunluk){
  const f=t-Math.floor(t)
  if(f<=bas)return [uzunluk*(.5-f/bas),0]
  const a=(f-bas)/(1-bas)
  return [-.5*uzunluk*cos(a*PI),sin(a*PI)**2]
}

const eklem=new T.Euler(),basDonus=new T.Quaternion(),donus=new T.Quaternion(),bag=new T.Vector3()
function anlik(t,bas,ac,kapa,son){
  return yumusak(bas,ac,t)*(1-yumusak(kapa,son,t))
}
function tutukBak(t){
  const a=t%4.33
  return anlik(a,.045,.197,.437,.602)-.81*anlik(a,1.48,1.62,1.87,2.22)
}

function kedi(koy,x,y,z,aci,t,hiz=0,id=0,dik=0,oyun=null){
  const s=kirp(hiz),u=t+id*1.817, yuru=yumusak(.015,.25,s), kos=yumusak(.27,.78,s)
  const sol=cos(aci), ileri=sin(aci)
  const don=TAU*u*3.63, adim=TAU*u*1.64
  const soluk=sin(3.72*u)*.003*(1-yuru)
  const kac=oyun&&oyun.kacis>=0?t-oyun.kacis:-1
  const ucus=anlik(kac,.035,.146,.78,.903)
  const inis=yumusak(.268,.736,kac), toparla=anlik(kac,.27,.462,.551,.769)
  const baski=anlik(kac,.0,.062,.079,.153)+anlik(kac,.84,.893,.926,1.01)
  // Masadaki tekir oyuncağına kurulur: çöker, kıçını sallar, sonra atılır.
  // Delik büyüyünce patilerini toplayıp geri siner. Zaman geri akarken korku
  // çekilir ki aynı vuruş tersten görünsün.
  const poz=oyun?patiPoz(oyun):null, sar=oyun?.sarma?.u
  const korku=oyun?dik*yumusak(PATI.korku-.004,PATI.kacis-.005,oyun.capAsil??oyun.cap)*
    (sar===undefined?1:1-yumusak(0,.12,sar)*(1-yumusak(.88,1,sar))):0
  const oyna=poz&&kac<0?dik*(1-korku):0
  const kurul=oyna?poz.kur*oyna:0, atil=oyna?poz.uzan*oyna:0, kilit=min(1,kurul+atil)
  const one=.056*atil-.02*kurul-.06*korku
  const kipir=kurul*.075*sin(27*t)
  const yuk=-.017*kurul-.012*atil-.026*korku+.0022*kurul*sin(61*t)+soluk+.004*sin(2*adim)*yuru*(1-kos)+.016*(1+sin(don-.29))*kos*(1-ucus)-.041*baski
  const yat=.021*sin(2*adim)*yuru*(1-kos)+.117*cos(don)*kos*(1-ucus)-(.358+.019*cos(t*2.74))*dik+
    ucus*kaydir(-.285,.38,inis)
  const kay=.005*yuru*sin(adim)*(1-kos)
  const oran=1-.08*Math.abs(sin(id*8.701))
  function koyYerel(ad,lx,ly,lz,sx=1,sy=1,sz=1,rx=0,rz=0,d=0){
    koy(ad,x+(sol*lx+ileri*lz)*oran,y+ly*oran,z+(-ileri*lx+sol*lz)*oran,
      aci+d,sx*oran,sy*oran,sz*oran,0,id,0,.4,0,rx,rz,y)
  }
  const k=cos(yat), j=sin(yat)
  const basY=.18*(1-k)+yuk-.116*dik*j
  const basZ=-.18*j-.116*dik*(1-k)+one
  koyYerel('kediGövde',kay-.136*sin(kipir),basY,basZ,1,1,1,yat,0,kipir)
  const boyunY=kaydir(.25+yuk-.131*j-.042*kos,basY+.25*k-.131*j,dik)
  const boyunZ=kaydir(.136+.025*kos+one,basZ+.25*j+.136*k,dik)
  const takip=(1-yuru*.84)*(1-.85*kilit)
  const uyan=oyun&&oyun.ilk>=0?yumusak(.015,.33,t-oyun.ilk):0
  const kirik=1-(oyun?.cay??1), sarsil=dik*anlik(kirik,.013,.16,.28,.87)
  const havada=dik*(oyun?.askida??0)*(1-yumusak(.04,.53,kirik))
  const dikil=dik*yumusak(.082,.173,oyun?.cap??0)
  const atik=oyun&&oyun.kacis>=0?anlik(t-oyun.kacis,0,.061,.12,.38):0
  // Ön patiler masaya yaslanırken başını uzatır. Cam dağıldığında
  // önce gözler, sonra kuyruk ve kulaklar tepki verir.
  const heyecan=havada*.8+dikil
  const egil=.012*dik*sin(2.15*u-.51)+.021*havada-.023*sarsil
  const boyunX=kay+.006*dik*cos(1.82*u+.48)+.005*sarsil
  const by=boyunY+.004*dik*sin(2.35*u+.4)+.003*heyecan+.012*sarsil-.007*atik-.016*kurul-.012*korku
  const bz=boyunZ+egil
  const merak=sin(u*1.63+.73)+.42*cos(u*2.75)
  const rahat=.36*merak*takip, rahatY=-.119+.082*cos(2.14*u)*takip+.094*kos+.083*dik
  let bak=rahat, bakY=rahatY, bakX=0, ilgi=0, mes=1
  if(oyun){
    const dx=kaydir(oyun.x,poz.x,kilit)-x,dz=kaydir(oyun.z,poz.z,kilit)-z
    const yan=(sol*dx-ileri*dz)/oran-boyunX
    const on=(ileri*dx+sol*dz)/oran-bz
    const yukari=(oyun.y-y)/oran-by-gozY
    mes=hypot(yan,on)
    const aciHedef=atan2(yan,on)
    const koni=1-yumusak(1.3,2.54,abs(aciHedef))
    ilgi=koni*(1-yumusak(.91,2.54,mes))*(1-kos*.98)
    ilgi=kaydir(ilgi,1,kilit)
    bak=kirp(aciHedef,-.94,.94)
    bakY=kirp(-atan2(yukari,max(.04,mes)),-.64,.56)
    bakX=kirp(((oyun.vx??0)*sol-(oyun.vz??0)*ileri)/max(mes,.14),-1,1)
  }
  const hazir=.27+.61*yumusak(.0,.87,u)+.09*uyan
  const gozGezdir=tutukBak(u)*(1-uyan*.76)*(1-kilit)
  const saga=kaydir(rahat,bak*.82-.15*bakX+.036*merak,ilgi*hazir)+gozGezdir*.068
  const asagi=kaydir(rahatY,bakY*.83-.06+.029*sin(u*3.37),ilgi)-.103*sarsil-.025*havada+ucus*kaydir(-.082,.351,inis)
  const yana=.075*merak*takip+.114*dik*anlik(t,.62,1.08,1.47,2.08)-.141*sarsil
  koyYerel('kediYüz',boyunX,by,bz,1,1,1,asagi,yana,saga)
  basDonus.setFromEuler(eklem.set(asagi,saga,yana,'YZX'))
  function basParcasi(ad,px,py,pz,rx,ry,rz,sx=1,sy=sx,sz=sx){
    bag.set(px,py,pz).applyQuaternion(basDonus)
    donus.setFromEuler(eklem.set(rx,ry,rz,'YZX')).premultiply(basDonus)
    eklem.setFromQuaternion(donus,'YZX')
    koyYerel(ad,boyunX+bag.x,by+bag.y,bz+bag.z,sx,sy,sz,eklem.x,eklem.z,eklem.y)
  }
  for(const taraf of [-1,1]){
    const sag=taraf>0?1:0
    const a=u+.018*sag
    const gozKirp=max(
      anlik(a%5.37,.458,.556,.6,.748),
      anlik(a%7.47,4.031,4.103,4.135,4.247)*.91,
      dik*anlik(kirik,.084,.177,.267,.53)
    )*(1-yuru*.84)*(1-max(kilit,korku))
    const uyari=.069*havada+.094*dikil+.037*uyan+.2*max(kurul,.6*atil,korku)
    const iri=1+.15*max(kurul,.7*atil,.8*korku)
    const yatay=taraf*(.281-.018/max(.24,mes))+
      kirp((bak-saga)*ilgi+.119*bakX+.16*gozGezdir,-.268,.268)
    const dusey=kirp((bakY-asagi)*ilgi+.034*sin(u*2.17)-.035,-.21,.23)
    basParcasi('kediBakış',taraf*gozX,gozY,gozZ,dusey,yatay,.098*taraf,iri)
    basParcasi('kediKapak',taraf*gozX,gozY,gozZ,
      kaydir(-.601-uyari+.035*sin(2.81*u),.094,gozKirp),0,.124*taraf,iri)
    basParcasi('kediKapak',taraf*gozX,gozY,gozZ,
      kaydir(-.438-uyari*.53,-.081,gozKirp),0,.124*taraf+PI,.994*iri)
    const fis=(u+.237*sag)%3.63
    const seyril=anlik(fis,1.037,1.128,1.159,1.343)-.32*anlik(fis,1.25,1.41,1.44,1.63)
    const kulakSes=sarsil*(.76+.24*sag)+.82*atik+.39*kos+.85*korku+.3*atil
    const acil=.278+.34*seyril+.041*sin(3.78*u+taraf)+.51*kulakSes-.063*havada-.12*kurul
    basParcasi('kediKulak',taraf*.0375,.042,.031,
      -.074-.47*kulakSes-.21*seyril,taraf*(.205+.35*seyril+.14*kulakSes),-taraf*acil)
  }
  koyYerel('kediKuyruk',kay-.294*sin(kipir),.222+yuk+.154*j-.116*j*dik,-.158-.045*dik*j+one,1,1,1,
    -.08-.82*kos+.095*sin(u*3.65)+.106*cos(don+.41)*kos*(1-ucus)-.23*sarsil+ucus*(.69*inis-.271),
    .18*sin(u*2.54+.7)+.17*havada-.31*sarsil,
    .14*sin(2.16*u)+.116*cos(3.4*u)+.22*sin(6.98*u)*dikil+.34*sin(13.5*t)*kurul)
  // Hedefin kediye göre yeri. Yakın olan pati vurur, kolu lastik gibi uzar.
  let el=0,hedX=0,hedZ=0
  if(kilit>0){
    const dx=poz.x-x,dz=poz.z-z
    const yan=(sol*dx-ileri*dz)/oran,on=(ileri*dx+sol*dz)/oran-PATI.pz
    const pay=min(1,PATI.kol/max(.001,hypot(yan,on)))
    el=yan<0?-1:1;hedX=yan*pay;hedZ=PATI.pz+on*pay
  }
  function vuranKol(px,py,pz,oy,oz,taraf,egik){
    // Önce havaya kalkıp geri gerilir, sonra yay çizip hedefin üstüne iner.
    // Kol yüzün önünde değil yanında yükselir: omuzdan patiye kadar görünsün.
    const kx=px+taraf*.074*kurul+.0035*kurul*sin(47*t), ky=py+.112*kurul, kz=pz-.012*kurul
    const ux=kaydir(kx,hedX,atil), uz=kaydir(kz,hedZ,atil)
    const uy=kaydir(ky,.342,atil)+.05*sin(PI*atil)
    const by=uy+.017, bz=uz-.012*atil
    const lx=ux-px,ly=by-oy,lz=bz-oz,l=max(.00001,hypot(lx,ly,lz)),duz=max(.00001,hypot(lx,lz))
    const yay=-sqrt(max(.00002,.097**2-.25*l*l)), ince=Math.pow(max(1,l/.2),-.32)
    // Dirsek kolun kendi düzleminde kırılır.
    const dx=px+.5*lx-ly/l*yay*lx/duz, dy=oy+.5*ly+duz/l*yay, dz=oz+.5*lz-ly/l*yay*lz/duz
    function uzuv(ad,x1,y1,z1,x2,y2,z2,en,derin){
      const h=hypot(x2-x1,z2-z1)
      koyYerel(ad,x1,y1,z1,en*ince,hypot(h,y2-y1)*10,derin*ince,atan2(-h,y1-y2),0,atan2(x2-x1,z2-z1))
    }
    uzuv('kediBut',px,oy,oz,dx,dy,dz,.85,.82)
    uzuv('kediBilek',dx,dy,dz,ux,by,bz,1,1)
    const iri=1+.12*kurul+.3*atil
    koyYerel('kediPati',ux,uy,uz,iri,iri,iri,egik-.95*kurul+.3*atil,0,atan2(lx,lz)*kilit)
  }
  for(const taraf of [-1,1])for(let arka=0;arka<2;arka++){
    const yan=taraf>0?1:0
    const [iz,adimY]=basma(1.64*u+.5*yan+.26*arka,.62,.148)
    const [izK,kosY]=basma(3.63*u+.115*yan+.505*arka,.391,.259)
    const z0=arka?-.116:.112
    const uzan=arka ? 0 : dik*(yan ? havada : .26*havada)
    const px=taraf*(arka?.042:.038)+kay
    const omuzY=.192+yuk-(z0+.116*dik)*j, omuzZ=z0+.012*j+.116*(k-1)*dik+one
    // Ön ayaklar inişte açılır. Arka ayaklar gövdenin altına toplanır.
    const gy=omuzY+(arka?-.106-.011*taraf:-.092-.071*inis-.012*taraf)+.041*toparla
    const gz=omuzZ+(arka?-.128+.183*toparla+.08*inis:.14-.092*toparla-.065*inis)+.014*taraf
    const py=kaydir(yuru*kaydir(adimY*.045,kosY*.087,kos)+(arka?0:.309*dik+.006*korku)+.029*uzan,gy,ucus)
    const pz=kaydir(z0+yuru*kaydir(iz,izK,kos)+taraf*.008*(1-yuru)+(arka?0:.161*dik-.042*korku)+.028*uzan,gz,ucus)
    if(!arka&&taraf===el){vuranKol(px,py,pz,omuzY,omuzZ,taraf,.013-.43*uzan);continue}
    const topuk=arka?.053+.014*py:0
    const ay=py+.017+topuk, az=pz-(arka?.037+.26*py:0)
    const dy=ay-omuzY,dz=az-omuzZ
    const l=max(.00001,hypot(dy,dz))
    const yay=sqrt(max(.00002,(arka?.089:.097)**2-.25*l*l))*(arka?1:-1)
    const dizY=.5*(omuzY+ay)+dz/l*yay
    const dizZ=.5*(omuzZ+az)-dy/l*yay
    function kemik(ad,y1,z1,y2,z2,en,derin){
      koyYerel(ad,px,y1,z1,en,hypot(y1-y2,z1-z2)*10,derin,atan2(z1-z2,y1-y2))
    }
    kemik('kediBut',omuzY,omuzZ,dizY,dizZ,arka?1.18:.85,arka?1.42:.82)
    kemik('kediBilek',dizY,dizZ,ay,az,arka?1.22:1,arka?1.32:1)
    if(arka)kemik('kediBilek',ay,az,py+.017,pz,.97,.97)
    koyYerel('kediPati',px,py,pz,1,1,1,kaydir(kaydir(py*3.8,.013-.43*uzan,arka?0:dik),arka?1.12-.75*toparla:-.372+.66*inis,ucus))
  }
}

function marti(koy,x,y,z,aci,t,hiz=0,id=0){
  const u=t+id*2.143,s=kirp(hiz)
  const don=TAU*(u*2.85+.07*sin(4.31*u))
  const aktif=1-yumusak(.19,.84,sin(1.93*u)-s*.78)
  const kanatVur=.115+.78*aktif
  const yuk=-.037*sin(don-.32)*kanatVur+.018*sin(u*2.2)
  const bank=.16*sin(u*2.19)+.067*sin(3.6*u)
  const ci=cos(aci), si=sin(aci)
  koy('martıGövde',x,y+yuk,z,aci,1,1,1,0,id,0,.54,0,-.018-.054*sin(don-.91)*kanatVur,bank,y-.31)
  for(const el of [-1,1]){
    const ters=el<0?'Sol':'Sağ'
    const ac=bank+el*(.219+(.12+.93*sin(don))*kanatVur)
    const dis=bank+el*(-.194+(.9*sin(don-.72)-.22*max(0,cos(don)))*kanatVur)
    const dx=el*.044*cos(bank)-.019*sin(bank), dy=el*.044*sin(bank)+.019*cos(bank)
    const dir=dx+el*.305*cos(ac), yukseklik=dy+el*.305*sin(ac)
    const az=.026
    koy('martıKol'+ters,x+ci*dx+si*az,y+yuk+dy,z-si*dx+ci*az,aci,1,1,1,0,id,0,.54,0,0,ac,y-.31)
    koy('martıUç'+ters,x+ci*dir+si*az,y+yuk+yukseklik,z-si*dir+ci*az,aci,1,1,1,0,id,0,.54,0,0,dis,y-.31)
  }
}

export function canliKur(motor){
  const {ust,alt,pati}=bacaklar()
  const post=boya.clone()
  post.userData.iz=67
  function tekiriEkle(ad,g){
    g.traverse(m=>{if(m.material===boya)m.material=post})
    motor.ekle('kedi'+ad,g)
  }
  tekiriEkle('Gövde',tekir())
  tekiriEkle('Yüz',yuz())
  tekiriEkle('Bakış',goz())
  tekiriEkle('Kapak',kapak())
  tekiriEkle('Kulak',kepce())
  tekiriEkle('But',ust)
  tekiriEkle('Bilek',alt)
  tekiriEkle('Pati',pati)
  tekiriEkle('Kuyruk',kuyruk())
  motor.ekle('martıGövde',martiGovde())
  for(const el of [-1,1]){
    const ters=el<0?'Sol':'Sağ'
    motor.ekle('martıKol'+ters,kanat(el,false))
    motor.ekle('martıUç'+ters,kanat(el,true))
  }
  return {kedi,marti}
}
