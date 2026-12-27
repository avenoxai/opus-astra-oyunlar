import {cinar} from './cinar.js'
import {grup,mal,kutu,sil,PI,TAU,ekle} from './bicim.js'
import * as T from 'three'

const demir=mal(0x1d3c3b,.48,.53),tahta=mal(0x92441e,.57,0,'ahsap')
const pirinc=mal(0xcb964d,.4,.71),mavi=mal(0x187477,.5,0,'ahsap')
const {cos,sin}=Math

// Üst üste duran silindirlerin içeride kalan kapaklarını çizmeye gerek yok.
// Her kesitin yalnız görünen yüzeyi ve kendi kenar normali var.
function torna(g,n,profil){
  const ge=new T.BufferGeometry(),p=[],nor=[],f=[],m=[]
  for(let j=1;j<profil.length;j++){
    const [r,y]=profil[j-1],[R,Y,boya]=profil[j]
    const s=p.length/3,k=f.length,d=Math.hypot(Y-y,r-R)
    for(let i=0;i<n;i++){
      const u=cos(i*TAU/n),v=sin(i*TAU/n)
      p.push(r*u,y,r*v,R*u,Y,R*v)
      for(let t=0;t<2;t++)nor.push(u*(Y-y)/d,(r-R)/d,v*(Y-y)/d)
      const a=s+2*i,b=s+2*((i+1)%n)
      if(R)f.push(a,a+1,b+1)
      if(r)f.push(a,b+1,b)
    }
    ge.addGroup(k,f.length-k,m.length)
    m.push(boya)
  }
  ge.setAttribute('position',new T.Float32BufferAttribute(p,3))
  ge.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
  ge.setIndex(f)
  ekle(g,ge,m)
}
function masa(){
  const g=grup()
  const ceviz=mal(0xa65a30,.39,.02,'ahsap')
  torna(g,20,[[0,.726],[.446,.726,demir],[.45,.752,demir],[.439,.76,pirinc],[0,.76,ceviz]])
  torna(g,6,[[0,.04],[.062,.04,demir],[.071,.112,demir],[.033,.176,demir],
    [.025,.58,demir],[.045,.633,pirinc],[.11,.726,demir]])
  for(let i=0;i<2;i++)kutu(g,demir,0,.038,0,.59,.076,.04,0,PI/4+i*PI/2)
  return g
}
function sandalye(){
  const g=grup()
  for(const x of [-.177,.177]){
    kutu(g,demir,x,.24,0,.027,.604,.027,.69)
    kutu(g,demir,x,.41,-.062,.027,.98,.027,-.36)
  }
  for(let i=0;i<4;i++)kutu(g,mavi,0,.43,i*.094-.14,.438,.029,.083)
  for(let i=0;i<3;i++)kutu(g,mavi,0,.628+i*.10,-.163-.022*i,.439,.079,.032,-.19)
  return g
}
function saksi(){
  const g=grup()
  const kil=mal(0xbb5432,.81,0,'tas'),sir=mal(0xe48056,.66),firuze=mal(0x177e81,.39)
  const toprak=mal(0x462a1b,.92,0,'tas')
  // Sekizgen kesitin kenar ortasında kaybettiği genişliği kısmen geri al.
  const pay=1.024
  const profil=[[0,0],[.147,0,kil],[.158,.03,sir],[.119,.041,kil],[.166,.226,kil],
    [.177,.275,firuze],[.194,.292,kil],[.194,.33,sir],[.165,.336,sir],[0,.306,toprak]]
  torna(g,8,profil.map(([r,y,m])=>[pay*r,y,m]))
  const v=(a,r,y)=>new T.Vector3(r*cos(a),y,r*sin(a))
  const bant=[]
  for(let j=0;j<8;j++){
    const a=j*TAU/8
    for(const t of [v(a,.169,.235),v(a+PI/8,.175,.264),v(a+PI/4,.169,.235)])bant.push(t.x*pay,t.y,t.z*pay)
  }
  const desen=new T.BufferGeometry()
  desen.setAttribute('position',new T.Float32BufferAttribute(bant,3))
  ekle(g,desen,mal(0xffdfa6))

  // Bahçedeki dal uçları yerlerinde kalır. Her yapraktan yedi lobun
  // tepelerini, her çiçek kümesinden dıştaki taç yaprakları al.
  const ge=new T.BufferGeometry(),p=[],c=[],f=[]
  const ot=[0x246337,0x56883a,0x407637,0x769b42,0x3c8248].map(q=>new T.Color(q))
  const nar=[0xdc2825,0xff452e,0xb71434,0xff6246,0xff8082].map(q=>new T.Color(q))
  const sap=new T.Color(0x285533),pas=new T.Color(0x733b33)
  function kose(n,renk){
    p.push(n.x,n.y,n.z)
    c.push(renk.r,renk.g,renk.b)
    return p.length/3-1
  }
  function dal(a,uc){
    f.push(kose(v(a-.072,.09,.305),sap),kose(v(a+.072,.09,.305),sap),kose(uc,sap))
  }
  for(let j=0;j<22;j++){
    const a=j*2.4,u=sin(j*7.13),w=cos(j*5.25),eg=.49+.37*w+.13*cos(j*3)
    const orta=v(a,.19+.086*w,.485+.12*u),boy=.074+.008*w,en=.083+.009*u
    const eks=v(a,cos(eg),-sin(eg)),yan=v(a+PI/2,1,0),n=yan.clone().cross(eks)
    const renk=ot[j%5],dip=orta.clone().addScaledVector(eks,-boy*.26).addScaledVector(n,-.023-.005*sin(j))
    dal(a,dip)
    const bas=kose(dip,renk.clone().lerp(pas,.37))
    for(let i=0;i<7;i++){
      const l=(10-i)%7,b=l*TAU/7,t=cos(b),s=sin(b)
      const q=orta.clone().addScaledVector(eks,boy*t*(1+.24*t)).addScaledVector(yan,en*s)
      q.addScaledVector(n,.006+.005*sin(3*b+j)-.017*t*t+.005*s)
      const k=kose(q,renk.clone().multiplyScalar(.91+.17*t+.088*sin(j+2*l)))
      if(i)f.push(bas,k-1,k)
    }
  }
  for(let j=0;j<11;j++){
    const a=j*2.4,h=.664-.016*j+.054*sin(9*j),r=.035+.023*j
    const orta=v(a,r,h)
    dal(a,orta)
    const dip=kose(orta,nar[2]),tepe=kose(v(a,r,.043+h),nar[j%2?4:3])
    for(let i=0;i<6;i++){
      const b=i*TAU/6+a,L=.024+.007*sin(j+3*i)
      const q=orta.clone().add(v(b,.037+.61*L,.021+.008*cos(j+2*i)))
      const k=kose(q,nar[(i+j)%4]),l=i<5?k+1:tepe+1
      f.push(dip,k,l,tepe,l,k)
    }
  }
  ge.setAttribute('position',new T.Float32BufferAttribute(p,3))
  ge.setAttribute('color',new T.Float32BufferAttribute(c,3))
  ge.setIndex(f)
  ge.computeVertexNormals()
  const otlar=mal(0xffffff,.78,0,'yaprak')
  otlar.vertexColors=true
  ekle(g,ge,otlar)
  return g
}
function korkuluk(){
  const g=grup()
  for(const y of [.14,.96,1.07])kutu(g,demir,0,y,0,2,.043,.04)
  for(let j=0;j<11;j++)kutu(g,demir,j*.2-1,.525,0,j===0||j===10?.065:.027,1.05,.035)
  return g
}
function lamba(){
  const g=grup()
  sil(g,demir,0,1.43,0,.04,.084,2.86,6)
  sil(g,demir,0,.44,0,.103,.17,.88,6)
  sil(g,mal(0xf0a333,.28,.03,'',1.4),0,2.93,0,.216,.15,.48,6)
  sil(g,demir,0,3.25,0,.06,.28,.2,6)
  sil(g,pirinc,0,3.38,0,.013,.04,.18,5)
  return g
}
function bank(){
  const g=grup()
  for(let i=0;i<3;i++)kutu(g,tahta,0,.56+i*.13,-.173-.027*i,1.7,.11,.034,-.2)
  kutu(g,tahta,0,.45,0,1.7,.04,.46)
  for(const x of [-.706,.706]){
    kutu(g,demir,x,.235,.183,.048,.474,.048)
    kutu(g,demir,x,.396,-.15,.04,.81,.05,-.225)
  }
  return g
}
function cay(){
  const g=grup()
  const tabak=mal(0xf8f4e2,.23),nar=mal(0xc3221a,.24)
  const dem=mal(0x842008,.14,0,'cay'),agiz=mal(0xc8cfc7,.12,.27)
  torna(g,10,[[.052,-.0005],[.06,.0105,tabak],[.05,.013,nar],[0,.0105,tabak]])
  torna(g,8,[[.028,.0105],[.02,.052,dem],[.028,.087,dem],[.031,.099,agiz],[0,.099,agiz]])
  return g
}
function cadir(){
  const g=grup()
  sil(g,demir,0,1.3,0,.026,.026,2.6,6)
  const renk=[mal(0xfbe8cb),mal(0xcc3121)]
  for(let i=0;i<16;i++){
    const a=i*TAU/16
    ekle(g,new T.CylinderGeometry(.051,1.24,.54,2,1,true,a,TAU/16),renk[i%2],0,2.39,0)
    ekle(g,new T.CylinderGeometry(1.24,1.24,.15,2,1,true,a,TAU/16),renk[i%2],0,2.05,0)
  }
  return g
}
const bag={masa,sandalye,saksi,agac:()=>cinar(true),korkuluk,lamba,bank,dem:cay,semsiye:cadir}
export function uzakKur(motor){
  for(const [ad,f] of Object.entries(bag))motor.ekle(ad+'Az',f())
}
const sinir={masa:4.8,sandalye:6.23,saksi:6.8,agac:5.45,korkuluk:4.2,lamba:4.18,bank:4.67,dem:14,semsiye:5.1}
export function secim(o,t,uz,d){
  if(t>0&&o.boy>d*.26)return o.ad
  if(o.uzak)return uz>32||d>14?o.uzak:o.ad
  const k=sinir[o.ad]
  if(k&&uz+d*3.86>o.boy*k&&uz>2.06*d)return o.ad+'Az'
  return o.ad
}
