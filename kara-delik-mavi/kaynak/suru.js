import * as T from 'three'
import {mal,tohumlu,kirp,yumusak} from './bicim.js'

const {sin,cos,sqrt,atan2,exp,tanh,max,PI}=Math
const tam=2*PI,iki=[-1,1]
const adlar=['denizKuşu','denizKolSol','denizKolSağ','denizTelekSol','denizTelekSağ']
const yakin=['martıGövde','martıKolSol','martıKolSağ','martıUçSol','martıUçSağ']

// Uzak martının gövde ve kanatları bahçedeki kuşla aynı eklemleri kullanır.
// İki kademeli dış telekler, göğe ve denize karşı ayrı ayrı seçilir.
function parca(tip,s=1){
  const g=new T.Group()
  const renk=[0xfffbef,0xbcc8d2,0x1b2432,0xffb02b,0x8b9da9].map(k=>new T.Color(k))
  const p=[],c=[]
  function uc(a,b,d,k,ters=false){
    const q=renk[k]
    if(ters)p.push(...b,...a,...d)
    else p.push(...a,...b,...d)
    for(let i=0;i<3;i++)c.push(q.r,q.g,q.b)
  }
  function dort(a,b,c,d,k,ters){
    uc(a,b,c,k,ters)
    uc(c,d,a,k,ters)
  }
  if(tip===0){
    const kesit=[[-.197,.004,.016,.017],[-.018,-.005,.076,.069],
      [.097,.005,.062,.056],[.175,.028,.043,.041],[.221,.024,.023,.022]]
    let once
    for(const [z,y,w,h] of kesit){
      const t=[[w,y,z],[0,y+h,z],[-w,y,z],[0,y-h,z]]
      if(once)for(let i=0;i<4;i++){
        const j=(i+1)%4
        dort(once[i],once[j],t[j],t[i],i<2&&z<.16?1:0)
      }
      once=t
    }
    for(let i=0;i<4;i++)uc(once[i],once[(i+1)%4],[0,.014,.291],3)
    dort([-.021,0,-.126],[.021,0,-.126],[.077,.009,-.273],[-.077,.009,-.273],0)
    uc([-.074,.009,-.273],[.074,.009,-.273],[0,.014,-.293],1)
  }else{
    const kesit=tip===1?[
      [-.009,0,-.124,.074],[.139,.021,-.147,.058],[.237,.008,-.142,.068],[.305,0,-.105,.072]
    ]:[
      [-.006,0,-.106,.072],[.135,.007,-.139,.055],[.236,-.017,-.161,.019],
      [.313,-.039,-.153,-.035],[.392,-.065,-.127,-.102]
    ]
    let once
    for(const [r,y,arka,on] of kesit){
      const x=r*s
      const t=[[x,y-.009,arka],[x,y+.016,arka*.32+on*.68],[x,y,on]]
      if(once){
        const ucKoyu=tip===2&&r>.25
        dort(once[0],once[1],t[1],t[0],ucKoyu?2:tip===2?4:1,s<0)
        dort(once[1],once[2],t[2],t[1],ucKoyu?2:0,s<0)
      }
      once=t
    }
    if(tip===2){
      uc([s*.246,-.027,-.106],[s*.367,-.056,-.126],[s*.367,-.069,-.174],2,s<0)
      uc([s*.336,-.053,-.125],[s*.366,-.048,-.075],[s*.395,-.071,-.133],0,s<0)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
  geo.computeVertexNormals()
  const m=mal(0xffffff,.79,0,'',.188)
  m.vertexColors=true
  g.add(new T.Mesh(geo,m))
  return g
}

export function suruKur(motor,kur){
  motor.ekle(adlar[0],parca(0))
  for(let i=1;i<=4;i++)motor.ekle(adlar[i],parca(i<3?1:2,i%2?-1:1))
  const ras=tohumlu(260213),kollar=[]
  function ekle(tip,adet,taraf=1){
    const kuslar=[]
    for(let j=0;j<adet;j++){
      const aralik=tip===1?j-1:j-(adet-1)*.5,r=ras()
      const aci=ras()*tam
      kuslar.push({
        id:501+kollar.length*17+j,tip,taraf,j,aralik,r,aci,
        don:tam*(2.48+.56*ras()),uzun:.973+.175*ras(),
        bekle:ras()*.064+j*.038,
        hiz:.939+.128*ras(),evre:aci+tam*ras(),
        bicim:(tip===1||tip===5)&&kur.canli?.marti?yakin:adlar
      })
    }
    kollar.push(kuslar)
  }
  ekle(0,8,1)
  ekle(0,7,-1)
  ekle(1,2)
  ekle(2,7)
  ekle(3,10,1)
  ekle(3,8,-1)
  ekle(4,5)
  ekle(5,5)
  kur.oncu=kollar.at(-1)
  kur.suru=kollar
}

// Tüm yollar kıyıya girişten bu yana geçen sürenin fonksiyonudur. Ara adım
// biriktirilmez. Kaçışa geçerken hız ve ivme keskin biçimde sıçramaz.
function yol(a,k,o,t,yas,d){
  const {tip,taraf,j,aralik:i,r,aci,hiz}=k
  const e=max(0,yas+t-d-k.bekle)
  const kac=e===0?0:e-2/5.2+(e+2/5.2)*exp(-5.2*e)
  const yuks=kac/(1+.148*kac)
  const u=t-.787*kac
  const dalga=sin(.928*u+aci)
  let x,y,z
  if(tip===0){
    // Kaçışta iki yay da dışarı doğru genişler. Oyuncu beklese bile
    // martılar dönüşü tamamlamak için geminin üzerinden geçmez.
    const q=.296*u+.192*i+.034*sin(.278*u*hiz+aci)+.014*r
    const bas=taraf*(42+5.4*r+15.91*kac)*cos(q)
    const yan=taraf*(18.9+7.8*r+12.67*kac)*sin(q)
    const c=cos(o.a),s=sin(o.a)
    x=bas*s+yan*c
    y=13.9+8.16*r+2.14*dalga+.41*i+(6.42+4.78*r)*yuks
    z=bas*c-yan*s
  }else if(tip===1){
    // İskelenin üzerindeki ılık havada bir kanat açıp çatıların üstünden geçen öncü kol.
    const q=.234*u+.061*i
    x=49.38+38*sin(q)+i*1.96+(11.1+r*2.13)*kac
    const havalan=(3.03-1.19*i)*yumusak(0,.619,e)
    y=27.53+1.42*sin(.54*u)+i*.84+.317*dalga+(5.765+r*2)*yuks+havalan
    z=87.73-43*cos(q)+i*4.39+(5.84+r*2.74)*kac
  }else if(tip===2){
    // Boğaz üzerinde yükselen hava akımına tutunan daha yüksek bir sıra.
    const q=.143*t+.107-.034*i
    x=-69+59*sin(q)+i*4.53+1.12*dalga
    y=169.4+5.15*sin(.248*t+aci)+.963*i
    z=-25-57*cos(q)-i*3.09+1.061*cos(aci)
  }else if(tip===3){
    // Kulenin iki yanında ayrı yüksekliklerde süzülüp birer birer açılırlar.
    const q=.178*u-1.826+i*.139+.039*sin(.218*u*hiz+aci)+(.014*r)+(taraf<0?2.63:0)
    x=(53.21+17.81*r+9.76*kac)*sin(q)+8.36*kac
    y=70.43+14.881*r+2.693*dalga+.42*i+(7.8+3.44*r)*yuks
    z=-(47.37+13.51*r+12.29*kac)*cos(q)
  }else if(tip===5){
    // Şişhane sırtında dönen küçük kol. Taşlar yerinden oynadığında
    // sürü V düzeninden kopar, mahalleye doğru irtifa kazanır.
    const q=.141*u-1.491+.019*i
    const acil=yumusak(.001,1.14,e)
    x=-74.61-81.5*cos(q)-73.7*sin(q)+i*3.31-13.26*kac
    y=52.82+1.34*dalga+i*.64+(8.46+r*2.196)*yuks+(3.41+1.93*r)*acil
    z=-58.13-86.1*sin(q)+i*2.12+2.63*Math.abs(i)-10.22*acil+3.04*kac*i
  }else{
    // Yamaç boyunca ilerleyen dar bir hat, kule sarsılınca irtifa alır.
    const q=.155*u+.047*i
    x=197+49*sin(q)+i*4.16+(11.58+.31*r)*kac
    y=106.8+3.88*dalga+i*1.943+(10.58+r*2.226)*yuks
    z=81+54*cos(q)-i*4.399-(7.11+.19*r)*kac
  }
  a[0]=o.x+x
  a[1]=o.y+y
  a[2]=o.z+z
}

// Vapur tutulduğunda kuşlar onun hızını bir süre daha taşır. Başlangıç
// hızı, kentGuncelle içindeki vapur yörüngesinin o andaki türevidir.
const dt=.042,gemiler=[{},{},{}]
function atalet(o,t,yas){
  const son=max(0,yas),u=t-son
  const vx=4.32*cos(4.32*u/47),vz=4.32*6.8/27*cos(4.32*u/27),va=.213*.27*cos(u*.27)
  for(let i=0;i<3;i++){
    const h=(i-1)*dt,a=max(0,yas+h)
    const r=h+son-a+.286*tanh(a/.286)
    const v=gemiler[i]
    v.x=o.x+vx*r
    v.y=o.y
    v.z=o.z+vz*r
    v.a=o.a+va*r
  }
}

// Hareketin teğetinden baş yönü, eğriliğinden kanat yatışı elde edilir.
const once=new Float64Array(3),an=new Float64Array(3),sonra=new Float64Array(3)
function uc(koy,k,o,t,yas,olcek){
  const vardi=k.tip<3
  yol(an,k,vardi?gemiler[1]:o,t,yas,t)
  yol(once,k,vardi?gemiler[0]:o,t-dt,yas,t)
  yol(sonra,k,vardi?gemiler[2]:o,t+dt,yas,t)
  const x=an[0],y=an[1],z=an[2]
  const vx=(sonra[0]-once[0])/(2*dt),vz=(sonra[2]-once[2])/(2*dt)
  const vy=(sonra[1]-once[1])/(2*dt),v=max(.01,sqrt(vx*vx+vz*vz))
  const ax=(sonra[0]-2*x+once[0])/(dt*dt),az=(sonra[2]-2*z+once[2])/(dt*dt)
  const yan=(vz*ax-vx*az)/v
  const bank=kirp(-atan2(yan,10.72),-.677,.677)+.053*sin(t*2.14+k.aci)
  const hizlan=yumusak(0,.216,yas-k.bekle)*(1-yumusak(1.44,3.086,yas-k.bekle))
  const egim=kirp(-atan2(vy,v),-.601,.409)
  const yaw=atan2(vx,vz)-atan2(sin(bank)*sin(egim),cos(egim))
  const aci=k.don*t+k.evre+.282*sin(3.816*t+k.aci)+(k.tip===5?.316*k.aralik:0)
  const aktif=yumusak(.148,.783,sin(2.117*t+k.aci))
  const pay=.068+.64*aktif+.29*hizlan
  const govde=y-.046*pay*sin(aci-.345)+.018*sin(2.3*t+k.evre)
  const bas=egim-.023-.041*pay*sin(aci-.884)
  const boy=k.uzun*olcek*(k.tip===5?1.26:1)
  const m=k.bicim,id=k.id
  koy(m[0],x,govde,z,yaw,boy,boy,boy,0,id,0,.55*boy,0,bas,bank,y-1)
  const c=cos(yaw),s=sin(yaw),cr=cos(bank),sr=sin(bank)
  const cp=cos(bas),sp=sin(bas)
  const hy=.019*cp-.026*sp,hz=.019*sp+.026*cp
  for(const el of iki){
    const ac=bank+el*(.242+(.104+.845*sin(aci))*pay)
    const uc=bank+el*(-.223+(.964*sin(aci-.704)-.241*max(0,cos(aci)))*pay)
    const dx=el*.044*cr-hy*sr,dy=el*.044*sr+hy*cr
    const kol=dx+el*.305*cos(ac),yuk=dy+el*.305*sin(ac)
    const ix=el<0?1:2
    koy(m[ix],x+boy*(dx*c+hz*s),govde+boy*dy,z+boy*(hz*c-dx*s),yaw,boy,boy,boy,0,id,0,.55*boy,0,bas,ac,y-1)
    koy(m[ix+2],x+boy*(kol*c+hz*s),govde+boy*yuk,z+boy*(hz*c-kol*s),yaw,boy,boy,boy,0,id,0,.55*boy,0,bas-.069*pay*cos(aci),uc,y-1)
  }
}

// Kule sarsılınca dinleyiciye en yakın kanatların sesi duyulur.
// Bir başka yoldan gelindiyse ya da uzaktan bakılıyorsa bu kol sessiz.
export function kanatSesi(s,kur,ses){
  const m=s.kamera
  if(!m||s.kiyi<0||s.cap>139||s.cap<64)return
  const t=s.t-s.kiyi
  const l=m.uzak*s.cap,kol=l*cos(m.egim)
  const c=cos(m.don),b=sin(m.don)
  const x=m.x+kol*b,y=m.y+l*sin(m.egim),z=m.z+kol*c
  let kuvvet=0,yan=0
  for(const k of kur.oncu){
    yol(an,k,kur.galata,t,s.t-kur.galata.bas,t)
    const dx=an[0]-x,dz=an[2]-z
    const a=yumusak(89.,22.,Math.hypot(dx,an[1]-y,dz))
    const u=kirp((dx*c-dz*b)/28,-1,1)
    yan+=u*a
    kuvvet+=a
  }
  if(kuvvet>.12)ses.olay('kanat',kirp(kuvvet*.25),kirp(1.31*yan/kuvvet,-1,1))
}

export function suruCiz(s,kur,koy){
  const d=s.cap
  if(s.kiyi<0||d<=11.74||d>=155)return
  const t=s.t-s.kiyi
  atalet(kur.vapur,t,s.t-kur.vapur.bas)
  for(const kol of kur.suru){
    const tip=kol[0].tip
    const o=tip<3?kur.vapur:kur.galata
    const yas=s.t-o.bas
    let oran
    if(tip<2)oran=yumusak(11.74,14.61,d)*(1-yumusak(2.33,3.93,yas))*(1-yumusak(62,83,d))
    else if(tip===2)oran=yumusak(33,50,d)*(1-yumusak(86,103,d))
    else oran=yumusak(64,76,d)*(1-yumusak(123,155,d))*(1-yumusak(4.55,7.35,yas))
    if(oran<.017)continue
    for(const k of kol)uc(koy,k,o,t,yas,oran)
  }
}
