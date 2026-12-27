import * as T from 'three'
import {mal,TAU} from './bicim.js'

const iki=[-1,1]
const {sin,cos}=Math

// Kat planları +Z cephesinden başlayarak saat yönünde dolaşır.
// Yüksekliklerin sıfırı kaldırım. Temel ilk sekiz metreyi toprağa gömer.
function plan(y,w,d,p=0,x=0,z=0,a=0){
  const X=w/2,Z=d/2,c=cos(a),s=sin(a)
  const k=p?[[-X+p,Z],[X-p,Z],[X,Z-p],[X,-Z+p],[X-p,-Z],[-X+p,-Z],[-X,-Z+p],[-X,Z-p]]:
    [[-X,Z],[X,Z],[X,-Z],[-X,-Z]]
  return k.map(([u,v])=>[x+c*u+s*v,y,z+c*v-s*u])
}
function elips(y,w,d,n,x=0,z=0){
  const k=[]
  for(let i=0;i<n;i++){
    const a=TAU*i/n
    k.push([x+sin(a)*w*.5,y,z+cos(a)*d*.5])
  }
  return k
}
function karistir(a,b,u){
  return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u]
}
function ara(A,B,k){return A.map((p,i)=>karistir(p,B[i],k))}
function orta(P){
  const q=[0,0,0]
  for(const p of P)for(let i=0;i<3;i++)q[i]+=p[i]/P.length
  return q
}
function kat(P,dy=0,k=1){
  const [u,,v]=orta(P)
  return P.map(([x,y,z])=>[u+(x-u)*k,y+dy,v+(z-v)*k])
}
function isik(renk,guc,iz=31){
  const m=mal(renk,.35,.12,'',guc)
  m.userData.iz=iz
  return m
}
const inci=mal(0xc7cbc7,.39,.415),titanyum=mal(0x859397,.39,.51)
const koyu=mal(0x293542,.51,.358),altlik=mal(0x586066,.75,.16)
const tas=mal(0xb1a18d,.78,.13),bronz=mal(0x99684a,.41,.57),bitki=mal(0x305346,.83)
const buz=isik(0x61cdfc,2.28),gun=isik(0xffb254,2.31),ak=isik(0xe0f4ff,1.66)
const mercan=isik(0xff3020,6.25,32)

function atelye(renk,serin){
  const g=new T.Group(),liste=new Map()
  const cam=mal(renk,.292,.387,'plaza')
  const golge=mal(serin,.365,.326,'plaza')
  // Aynı açık yüzeyin iki üçgeni yıkımda ortak merkezden çıkar.
  function yuz(mat,a,b,c,d){
    if(!liste.has(mat))liste.set(mat,{p:[],m:[]})
    const k=liste.get(mat),q=d?orta([a,b,c,d]):orta([a,b,c])
    for(const p of d?[a,b,c,a,c,d]:[a,b,c]){
      k.p.push(...p)
      k.m.push(...q)
    }
  }
  function govde(mat,A,B,n=1){
    let a=A
    for(let j=1;j<=n;j++){
      const b=j===n?B:ara(A,B,j/n)
      for(let i=0;i<a.length;i++){
        const k=(i+1)%a.length
        yuz(mat,a[i],a[k],b[k],b[i])
      }
      a=b
    }
    return B
  }
  function kapak(mat,P,ters=false){
    const q=orta(P)
    for(let i=0;i<P.length;i++){
      const k=(i+1)%P.length
      if(ters)yuz(mat,q,P[k],P[i])
      else yuz(mat,q,P[i],P[k])
    }
  }
  function blok(m,x,z,y,H,w,d,cati=m,alt=false,n=1){
    const a=plan(y,w,d,0,x,z),b=kat(a,H-y)
    govde(m,a,b,n);kapak(cati,b)
    if(alt)kapak(cati,a,true)
    return b
  }
  function bant(m,P,dy,k=1.008){
    const b=kat(P,0,k)
    return govde(m,b,kat(b,dy))
  }
  function ayak(w,d,h,p=0){
    const a=plan(-8,w,d,p)
    kapak(altlik,a,true)
    const b=govde(altlik,a,kat(a,9.77))
    const v=govde(golge,b,kat(a,8+h-.57))
    const u=govde(titanyum,v,kat(v,.61))
    kapak(koyu,u)
    return u
  }
  // Cephe boyunca iki eğik kenar arasında dar bir düşey profil.
  function profil(m,A,B,i,q,u,of=.105,n=1){
    const j=(i+1)%A.length
    function nokta(P,t){
      const a=P[i],b=P[j],d=karistir(a,b,t)
      const dx=b[0]-a[0],dz=b[2]-a[2],w=of/Math.hypot(dx,dz)
      d[0]-=dz*w;d[2]+=dx*w
      return d
    }
    const p=nokta(A,q),r=nokta(A,u),c=nokta(B,q),d=nokta(B,u)
    let a=p,b=r
    for(let k=1;k<=n;k++){
      const x=k===n?c:karistir(p,c,k/n),y=k===n?d:karistir(r,d,k/n)
      yuz(m,a,b,y,x);a=x;b=y
    }
  }
  function ucus(x,z,y,r=.713){
    const a=elips(y-r,r*2,r*2,4,x,z)
    for(let j=0;j<4;j++){
      const p=a[j],q=a[(j+1)%4]
      yuz(mercan,[x,y,z],p,q)
      yuz(mercan,[x,y-2*r,z],q,p)
    }
  }
  function anten(x,z,y,H,w=1.25){
    const n=5
    const a=elips(y,w*1.836,w*1.836,n,x,z)
    const p=govde(koyu,a,kat(a,(H-y)*.398,.572))
    govde(titanyum,p,elips(H-.79,w*.419,w*.419,n,x,z))
    ucus(x,z,H)
  }
  function bitir(){
    for(const [m,{p,m:q}] of liste){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
      geo.setAttribute('kirik',new T.Float32BufferAttribute(q,3))
      geo.computeVertexNormals()
      g.add(new T.Mesh(geo,m))
    }
    return g
  }
  return {cam,golge,yuz,govde,kapak,blok,bant,ayak,profil,ucus,anten,bitir}
}

// Kademeli cam ofis. Her kademede giriş aksı boyunca bir çift dikme sürer.
function kademeli(){
  const {cam,golge,govde,kapak,blok,bant,ayak,profil,ucus,anten,bitir}=atelye(0x426777,0x234456)
  ayak(46.2,42.82,9.614,3.42)
  const katlar=[
    [9.614,148.6,38.64,34.26,3.36,7],
    [148.6,174.5,31.36,28.47,3.02,2],
    [174.5,190.3,23.73,21.45,2.78,1],
    [190.3,197.8,15.72,14.22,2.74,1]
  ]
  for(const [y,H,w,d,k,n] of katlar){
    const a=plan(y,w,d,k),b=plan(H-1.04,w,d,k)
    govde(H>190?golge:cam,a,b,n)
    for(let j=0;j<8;j+=2){
      profil(inci,a,b,j,0,.045,.073,Math.min(3,n))
      profil(inci,a,b,j,.955,1,.073,Math.min(3,n))
      if(H<197)profil(koyu,a,b,j,.417,.583,.093,Math.min(3,n))
    }
    const u=govde(titanyum,b,kat(b,1.04))
    kapak(koyu,u)
    bant(H>189?ak:buz,kat(b,.214),.541)
  }
  const a=plan(9.61,38.64,34.26,3.36)
  for(const y of [64.318,110.172])bant(koyu,kat(a,y-9.61),1.427)
  blok(titanyum,0,0,197.72,201.757,8.23,8.117)
  anten(0,0,201.631,216,1.465)
  for(const v of iki)ucus(7.11*v,0,198.866,.59)
  return bitir()
}

// Elips planlı, denize alçalan eğik çatı. Taç şeridi çatı kotunu izler.
function oval(){
  const {cam,golge,govde,kapak,blok,bant,ayak,profil,ucus,anten,bitir}=atelye(0x42787a,0x284b55)
  ayak(48.5,37.7,8.493,5.434)
  const n=14,a=elips(8.473,44.7,32.48,n)
  const b=elips(119.658,43.601,31.958,n)
  const c=elips(160.34,42.825,31.44,n).map(([x,y,z])=>[x,y+.662*x-.197*z,z])
  govde(cam,a,b,7)
  govde(golge,b,c,3)
  for(let j=0;j<n;j++){
    if(j%2===0){
      profil(titanyum,a,b,j,.048,.128,.117,3)
      profil(inci,b,c,j,.048,.128,.117)
    }
  }
  bant(koyu,b,1.348)
  bant(ak,kat(b,1.327),.364)
  const d=govde(inci,c,kat(c,1.814))
  const e=govde(buz,d,kat(d,.91))
  const f=govde(koyu,e,kat(e,.163,.789))
  kapak(altlik,f)
  blok(koyu,-.24,.183,155.188,165.786,10.016,9.624,titanyum)
  anten(4.012,-2.164,165.464,177.438,1.124)
  const yuksek=e.reduce((u,v)=>u[1]>v[1]?u:v)
  const alcak=e.reduce((u,v)=>u[1]<v[1]?u:v)
  ucus(yuksek[0]*.968,yuksek[2]*.968,yuksek[1]+1.321)
  ucus(alcak[0]*.968,alcak[2]*.968,alcak[1]+1.278)
  return bitir()
}

// İki ayrı çekirdek ve aralarındaki kapalı geçişler.
function ikiz(){
  const {cam,golge,govde,kapak,blok,bant,ayak,profil,ucus,anten,bitir}=atelye(0x655c57,0x414751)
  ayak(55.62,37.783,12.054)
  for(const s of iki){
    const x=s*14.973,z=-s*1.83,h=s>0?129.67:163.389
    const a=plan(12.01,21.761,28.819,0,x,z),b=kat(a,h-12.01)
    govde(s>0?golge:cam,a,b,9)
    for(let j=0;j<4;j++){
      profil(bronz,a,b,j,.042,.099,.138,4)
      profil(bronz,a,b,j,.901,.958,.138,4)
      if(j%2===0)profil(koyu,a,b,j,.437,.563,.083,4)
    }
    for(const u of [.29,.604,.882])bant(koyu,ara(a,b,u),1.337)
    const c=govde(gun,b,kat(b,.931))
    const d=govde(bronz,c,kat(c,2.517,.976))
    kapak(koyu,d)
    blok(titanyum,x+1.956*s,z,h+3.424,h+8.219,13.644,19.706,altlik)
    if(s<0)anten(x-2.219,z,h+8.064,179.164,1.121)
    ucus(x-7.957*s,z+11.855,h+4.68)
  }
  for(const y of [58.287,110.453]){
    const u=blok(cam,0,0,y,y+9.742,9.465,13.886,inci,true)
    bant(gun,kat(u,-.909),.602)
  }
  return bitir()
}

// Sekiz yüzlü kule. Her iki servis katı arasında plan birkaç derece döner.
function burgu(){
  const {cam,golge,govde,kapak,blok,bant,ayak,profil,ucus,anten,bitir}=atelye(0x577387,0x364b60)
  ayak(49.35,49.35,9.821,6.727)
  const n=13
  function dilim(k){
    const f=k/n,w=36.474-f*4.847
    return plan(9.787+f*172.813,w,w,5.629,0,0,-.339+1.477*f)
  }
  for(let i=0;i<n;i++){
    const a=dilim(i),b=dilim(i+1)
    govde(i%4===3?golge:cam,a,b)
    for(let j=1;j<8;j+=2)profil(inci,a,b,j,.032,.214,.241)
    if(i===3||i===7||i===11)bant(ak,kat(b,-.346),.551,1.016)
  }
  const a=dilim(n)
  const b=govde(titanyum,a,kat(a,2.578,1.024))
  const c=govde(buz,b,kat(b,1.084))
  const d=govde(golge,c,kat(c,6.973,.749))
  kapak(koyu,d)
  blok(titanyum,0,0,193.171,196.024,10.236,10.236)
  anten(-2.268,2.977,195.815,203.115,.831)
  for(const i of [0,4])ucus(d[i][0],d[i][2],194.354,.613)
  return bitir()
}

// Güneye bakan kat bahçeleri ve yatay taş döşemeler.
function terasli(){
  const {cam,golge,govde,kapak,blok,bant,ayak,profil,ucus,anten,bitir}=atelye(0x5e7377,0x574f48)
  ayak(56.429,39.145,8.234)
  for(let i=0;i<7;i++){
    const y=8.211+i*12.342,h=y+12.342
    const w=52.135-i*4.491,d=34.738-i*1.938
    const x=i*1.481,z=-i*.676
    const a=plan(y,w,d,0,x,z),b=kat(a,h-y-1.327)
    govde(i%3===0?golge:cam,a,b)
    for(let k=0;k<4;k++)profil(tas,a,b,k,.901,.983,.146)
    const c=govde(tas,b,kat(b,1.326,1.024))
    kapak(altlik,c)
    for(const t of [.333,.667])bant(inci,ara(a,b,t),.47,1.016)
    if(i%2)bant(gun,kat(b,.484),.346,1.023)
    if(i<6)blok(bitki,x-w*.499+1.291,z,h-.07,h+1.025,1.248,d*.773)
  }
  const s=blok(tas,9.24,-3.37,94.567,100.392,15.583,12.515,altlik)
  bant(gun,kat(s,-1.039),.739)
  anten(13.052,-7.021,100.231,105.712,.743)
  ucus(3.775,1.407,101.474,.567)
  return bitir()
}

// İçe eğilen kolonların arasına alınmış kesik piramit.
function kafes(){
  const {cam,golge,yuz,govde,kapak,blok,bant,ayak,profil,ucus,anten,bitir}=atelye(0x314d63,0x26313f)
  ayak(47.951,42.369,9.526,3.75)
  const a=plan(9.49,42.42,36.692,3.965)
  const b=plan(164.77,25.2,23.573,3.965,2.086,0)
  govde(cam,a,b,10)
  for(let j=1;j<8;j+=2)profil(titanyum,a,b,j,.33,.671,.113,5)
  for(let i=0;i<5;i++){
    const e=ara(a,b,i/5),f=ara(a,b,(i+1)/5)
    for(let j=0;j<8;j+=2){
      const k=(j+1)%8
      const v=e[k][0]-e[j][0],w=e[k][2]-e[j][2],l=Math.hypot(v,w)
      function p(t,q,o){
        const a=karistir(t[j],t[k],q)
        a[0]-=w*o/l;a[2]+=v*o/l
        return a
      }
      const m=i%2===0?inci:titanyum
      yuz(m,p(e,0,.13),p(e,.047,.13),p(f,1,.13),p(f,.938,.13))
      yuz(m,p(e,.953,.183),p(e,1,.183),p(f,.062,.183),p(f,0,.183))
    }
    bant(koyu,kat(f,-1.554),1.315,1.017)
  }
  const c=govde(koyu,b,kat(b,2.184))
  const d=govde(ak,c,kat(c,.866))
  kapak(altlik,d)
  blok(golge,2.394,0,167.679,173.167,16.744,16.799,titanyum)
  for(const s of iki){
    const z=s*9.337
    for(const k of iki){
      const a=plan(166.472,1.538,1.494,0,k*8.767+2.098,z)
      const h=plan(183.221,1.153,1.061,0,k*5.659+2.098,z*.777)
      govde(titanyum,a,h)
      profil(gun,a,h,s>0?0:2,.173,.834,.048)
    }
    blok(inci,2.098,z*.777,182.911,184.677,12.46,1.373)
    ucus(2.098+s*5.226,z*.777,185.803,.581)
  }
  anten(2.316,0,173.021,190.91,1.1)
  return bitir()
}

export function gokdelenler(){
  return {kule0:kademeli(),kule1:oval(),kule2:ikiz(),kule3:burgu(),kule4:terasli(),kule5:kafes()}
}
