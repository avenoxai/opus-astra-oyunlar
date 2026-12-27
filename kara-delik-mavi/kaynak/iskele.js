import * as T from 'three'
import {mal,tohumlu} from './bicim.js'

const {sin,cos,sqrt,PI,abs,hypot}=Math
const tam=2*PI, iki=[-1,1]
const liste=(n,f)=>Array.from({length:n},(_,j)=>f(j))
const ara=(a,b,t)=>a+(b-a)*t
const krem=0xf5dfb0, beyaz=0xfff1d8, golge=0xa7794a, sari=0xf7bd45, pirinc=0xcf9442
const kirmizi=0xbf3023, nar=0xfb4626, zift=0x1b2022, tas=0xa5987f, cam=0x284c55
const petrol=0x125652, yesim=0x1b7871, lacivert=0x112e36, ceviz=0x713a20, koyu=0x48281b
const sac=0x5f747a, mahya=0x853621, balik=0xe9bb65
const beyazIsik=0xffd891, gun=0xfdb150

function tezgah(){
  const boya={
    tahta:mal(0xffffff,.57,.035,'ahsap'), tas:mal(0xffffff,.82,.01,'tas'),
    demir:mal(0xffffff,.43,.53), pirinc:mal(0xffffff,.28,.76),
    sir:mal(0xffffff,.36,.17), bez:mal(0xffffff,.83,0,'kumas'),
    cam:mal(0xffffff,.19,.46), lastik:mal(0xffffff,.86,.05),
    ic:mal(0xffffff,.51,.06,'',.72), lamba:mal(0xffffff,.33,.1,'',2.9),
    firin:mal(0xffffff,.68,0,'hamur')
  }
  const tonlar=new Map(), tampon=new Map()
  let c=1,s=0,ortX=0,ortZ=0
  function eksen(x=0,z=0,aci=0){
    c=cos(aci)
    s=sin(aci)
    ortX=x
    ortZ=z
  }
  function yuz(t,renk,a,b,d,e){
    let v=tampon.get(t)
    if(!v)tampon.set(t,v={p:[],k:[],i:[]})
    let r=tonlar.get(renk)
    if(!r)tonlar.set(renk,r=new T.Color(renk))
    const bas=v.p.length/3
    for(const [x,y,z,q=1] of (e?[a,b,d,e]:[a,b,d])){
      v.p.push(ortX+x*c+z*s,y,ortZ-x*s+z*c)
      v.k.push(r.r*q,r.g*q,r.b*q)
    }
    v.i.push(bas,bas+1,bas+2)
    if(e)v.i.push(bas+2,bas+3,bas)
  }
  function duvar(t,r,x,y,z,w,h,k=1,u=1){
    const a=x-w/2,b=x+w/2,f=y-h/2,g=y+h/2
    yuz(t,r,[a,f,z,k],[b,f,z,k],[b,g,z,u],[a,g,z,u])
  }
  function tabla(t,r,x,y,z,w,d,k=1,u=1){
    const a=x-w/2,b=x+w/2,f=z-d/2,g=z+d/2
    yuz(t,r,[a,y,g,k],[b,y,g,k],[b,y,f,u],[a,y,f,u])
  }
  function kutu(t,r,x,y,z,w,h,d,w2=w,d2=d){
    const a=x-w/2,b=x+w/2,f=z-d/2,g=z+d/2
    const A=x-w2/2,B=x+w2/2,F=z-d2/2,G=z+d2/2
    const alt=y-h/2,ust=y+h/2
    yuz(t,r,[a,alt,g,.82],[b,alt,g,.82],[B,ust,G],[A,ust,G])
    yuz(t,r,[b,alt,f,.82],[a,alt,f,.82],[A,ust,F],[B,ust,F])
    yuz(t,r,[a,alt,f,.86],[a,alt,g,.86],[A,ust,G],[A,ust,F])
    yuz(t,r,[b,alt,g,.86],[b,alt,f,.86],[B,ust,F],[B,ust,G])
    tabla(t,r,x,ust,z,w2,d2)
    yuz(t,r,[b,alt,g,.57],[a,alt,g,.57],[a,alt,f,.57],[b,alt,f,.57])
  }
  function bant(t,r,x,y,u,v,z,w){
    const a=w*.5/hypot(u-x,v-y),p=a*(v-y),q=a*(x-u)
    yuz(t,r,[x+p,y+q,z],[u+p,v+q,z],[u-p,v-q,z],[x-p,y-q,z])
  }
  function mil(t,r,a,b,rad,n=5,r2=rad){
    const d=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize()
    const u=abs(d.z)>.9?new T.Vector3(1,0,0):new T.Vector3(0,0,1)
    u.cross(d).normalize()
    const v=u.clone().cross(d)
    const p=(o,j,h)=>{
      const f=h*sin(j*tam/n),g=h*cos(j*tam/n)
      return [o[0]+u.x*f+v.x*g,o[1]+u.y*f+v.y*g,o[2]+u.z*f+v.z*g]
    }
    for(let i=0;i<n;i++)yuz(t,r,p(a,i,rad),p(a,i+1,rad),p(b,i+1,r2),p(b,i,r2))
  }
  // Yatay veya düşey eksende döndürülen kesitler.
  function torna(t,r,x,y,z,kesit,n=10,dikey=true){
    const p=([r,k],i)=>dikey?[x+r*sin(i*tam/n),y+k,z+r*cos(i*tam/n)]:
      [x+r*cos(i*tam/n),y+r*sin(i*tam/n),z+k]
    for(let j=1;j<kesit.length;j++){
      const a=kesit[j-1],b=kesit[j],m=b[2]||r,s=b[3]||t
      for(let i=0;i<n;i++){
        const u=p(a,i),v=p(a,i+1),w=p(b,i+1),q=p(b,i)
        if(!a[0])yuz(s,m,u,w,q)
        else if(!b[0])yuz(s,m,u,v,w)
        else yuz(s,m,u,v,w,q)
      }
    }
  }
  function bitir(isim){
    const g=new T.Group()
    g.name=isim
    for(const [t,v] of tampon){
      const geo=new T.BufferGeometry()
      const m=boya[t]
      m.vertexColors=true
      geo.setAttribute('position',new T.Float32BufferAttribute(v.p,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(v.k,3))
      geo.setIndex(v.i)
      geo.computeVertexNormals()
      g.add(new T.Mesh(geo,m))
    }
    tampon.clear()
    eksen()
    return g
  }
  return {eksen,yuz,duvar,tabla,kutu,bant,mil,torna,bitir}
}

function samandira(a){
  const {torna,mil}=a
  // Su çizgisi tam olarak dipte. Kauçuk usturmaça, fosforlu şeritler, gün işareti.
  torna('sir',0xc62a1b,0,0,0,[[0,0],[.689,0],[.782,.136],[.793,.247,zift,'lastik'],
    [.739,.304],[.688,.408,nar],[.511,.552],[.363,1.136,nar],[.32,1.305,beyaz],
    [.281,1.461],[.268,1.521,nar],[.157,1.532],[.119,1.609,zift,'demir'],
    [.104,1.852,zift,'demir'],[.159,1.874,zift,'demir'],[.15,2.137,0xff3016,'lamba'],
    [.18,2.181,zift,'demir'],[.09,2.219],[0,2.235]],14)
  for(let j=0;j<4;j++){
    const u=j*PI/2, p=(r,y,w=0)=>[r*cos(u)-w*sin(u),y,r*sin(u)+w*cos(u)]
    mil('demir',kirmizi,p(.633,.41),p(.277,1.586),.028,4)
    mil('demir',kirmizi,p(.277,1.586),p(.11,1.586),.025,4)
    if(j%2){
      const h=[p(.662,.354,-.076),p(.712,.513,-.059),p(.712,.513,.059),p(.662,.354,.076)]
      for(let i=0;i<3;i++)mil('demir',0x8a5b39,h[i],h[i+1],.023,4)
    }
  }
  torna('demir',kirmizi,0,0,0,[[.038,2.198],[.038,2.387],[.201,2.39],[0,2.791,nar]],8)
  return a.bitir('Şamandıra')
}

function duvarYap(a){
  const {yuz,tabla,kutu,duvar,torna,bant}=a
  const ras=tohumlu(327)
  const kirec=[0xb6aa92,0xbaaa97,0x9e9281,0x9c8a72,0xae9a83,0x968779]
  duvar('tas',0x4a4640,0,-1.3,0,10,2.6)
  // Derzler yarım taş şaşırtmalı, denize yakın sıralar yosunlu ve koyu.
  for(let j=0;j<4;j++){
    const y=-.32-j*.568
    for(let i=0;i<10+(j%2);i++){
      const l=Math.max(-5,-5+i-.5*(j%2)), h=Math.min(5,l+(j%2&&i===0?.5:1))
      const z=-.043-ras()*.027
      const r=j===3?0x595b48:kirec[Math.floor(ras()*kirec.length)]
      duvar('tas',r,(l+h)/2,y-.285,z,h-l-.018,.541,j===2?.36:.65,j===2?.77:1)
      if(j<2)yuz('tas',r,[l+.009,y-.014,z],[h-.009,y-.014,z],[h-.009,y,.001],[l+.009,y,.001])
    }
  }
  for(let i=0;i<8;i++){
    const x=-5+(i+.5)*1.25
    const r=kirec[i%kirec.length]
    duvar('tas',r,x,-.177,-.135,1.238,.288,.67,.98)
    tabla('tas',r,x,0,-.05125,1.238,.1025)
    yuz('tas',r,[x-.619,-.033,-.135],[x-.619,0,-.1025],[x+.619,0,-.1025],[x+.619,-.033,-.135])
  }
  for(const x of [-2.71,2.48]){
    for(const s of iki)bant('demir',0x6b5842,x+s*.31,-.14,x+s*.1,-.79,-.167,.054)
    torna('lastik',0x1e1c1e,x,-1.041,-.095,[[.254,.01],[.419,.012],[.49,-.061],
      [.49,-.198,0x181719],[.427,-.276,0x242327],[.288,-.28],[.254,-.237],[.254,.01]],12,false)
    duvar('demir',0x97734a,x,-.18,-.149,.73,.128)
  }
  const x=-1.08,z=.29
  kutu('demir',0x43372e,x,.042,z,.664,.084,.633)
  torna('demir',zift,x,0,z,[[.28,.079],[.236,.144],[.146,.185],[.15,.421],
    [.258,.438],[.243,.523,sari,'sir'],[.19,.55,sari,'sir'],[0,.55,sari,'sir']],8)
  return a.bitir('Rıhtım')
}

// Düz, keskin uçlu tabela harfleri. Karşı kıyıdaki yüzde de doğru yönde okunur.
function isimlik(a,y,z){
  const {kutu,duvar,bant,yuz}=a
  kutu('tahta',koyu,0,y,z,7.78,1.36,.166)
  duvar('pirinc',pirinc,0,y,z+.092,7.69,1.28)
  duvar('sir',lacivert,0,y,z+.111,7.56,1.19,.81,1.04)
  const w=.554,h=.717,f=.113
  const yaz='EMİNÖNÜ',m='ic', kat=z+.145
  for(let i=0;i<yaz.length;i++){
    const merkez=(i-3)*.878
    const X=x=>merkez+(x-.5)*w
    const Y=u=>y+(u-.57)*h
    const kol=(x0,y0,x1,y1,d=f)=>bant(m,krem,X(x0),Y(y0),X(x1),Y(y1),kat,d)
    const nokta=x=>duvar(m,krem,X(x),Y(1.27),kat,.118,.118)
    const dik=x=>kol(x,-.06,x,1.06)
    const harf=yaz[i]
    if(harf==='E'){
      dik(0)
      for(const v of [0,.5,1])kol(0,v,v===.5?.82:1,v)
    }
    if(harf==='M'){
      dik(0);dik(1)
      kol(0,1,.511,.36);kol(.489,.36,1,1)
    }
    if(harf==='İ'){
      dik(.5);nokta(.5)
      for(const v of [0,1])kol(.212,v,.788,v)
    }
    if(harf==='N'){
      dik(0);dik(1)
      kol(0,1,1,0)
    }
    if(harf==='Ö'||harf==='Ü'){
      nokta(.237);nokta(.763)
      const c=harf==='Ö'?.5:.337
      const p=(i,r)=>[merkez+cos(i*PI/6)*(w*.5+r),Y(c)+sin(i*PI/6)*(c*h+r),kat]
      for(let j=harf==='Ö'?0:6;j<12;j++)yuz(m,krem,p(j,-f/2),p(j,f/2),p(j+1,f/2),p(j+1,-f/2))
      if(harf==='Ü')for(const t of [0,1])kol(t,c,t,1.06)
    }
  }
  for(const s of iki){
    const x=3.37*s
    for(let j=0;j<8;j++){
      const p=(u,r)=>[x+r*cos(u),y+r*sin(u),kat]
      const u=j*PI/4
      yuz('pirinc',sari,p(u-.38,.12),p(u,.239),p(u+.38,.12),[x,y,kat])
    }
  }
}

// Kiremitler ve üst üste binen kat saçakları.
function doseCati(a,x,z,w,d,y,h,ayrinti=1){
  const {yuz,kutu,mil}=a
  const cati=[0xa1462d,0xab4d32,0xa4462d,0xb55433,0xa8492b,0x9c412b]
  const boy=(w-d)/2, en=w/2, dep=d/2
  kutu('tahta',koyu,x,y-.12,z,w,.234,d)
  kutu('tahta',krem,x,y-.13,z,w+.061,.11,d+.061)
  for(const s of iki){
    // Eğim boyunca genişliği sabit oluklar. Her biri kırma çatının eğik mahyasında biter.
    for(const yan of [false,true]){
      const r=yan?dep:en
      const p=(u,v,k=1,q=0)=>yan?[x+s*(en-v*dep),y+h*v+q,z+u,k]:
        [x+u,y+h*v+q,z+s*dep*(1-v),k]
      const kenar=u=>Math.max(0,Math.min(1,(r-abs(u))/dep))
      const aralik=yan?[-r,0,r]:[-r,-boy,boy,r]
      for(let j=0;j+1<aralik.length;j++){
        const f=aralik[j],g=aralik[j+1], n=Math.ceil((g-f)/(ayrinti?.323:.396))
        for(let i=0;i<2*n;i++){
          const l=ara(f,g,i/(2*n)), t=ara(f,g,(i+1)/(2*n))
          const k=kenar(l), m=kenar(t), o=i%2
          const R=cati[(Math.floor(i/2)*5+7+s+j)%cati.length]
          const A=p(l,0,.84+.22*o,.037*o),B=p(t,0,1.06-.22*o,.037*(1-o))
          const C=p(t,m,.95-.22*o,.037*(1-o)),D=p(l,k,.73+.22*o,.037*o)
          if(m>1e-5)yuz('tas',R,A,B,C)
          if(k>1e-5)yuz('tas',R,A,C,D)
        }
      }
      const n=Math.ceil(dep/.393)
      for(let j=1;j<n;j++){
        const v=j/n, t=v+.019/dep, f=r-dep*v, g=r-dep*t
        yuz('tas',mahya,p(-f,v,.81,.038),p(f,v,.81,.038),p(g,t,.73,.038),p(-g,t,.73,.038))
      }
    }
    for(const t of iki)mil('tas',mahya,[x+en*s,y+.028,z+t*dep],[x+boy*s,y+h+.023,z],.091,5)
  }
  if(boy>.01)mil('tas',mahya,[x-boy-.06,y+h+.043,z],[x+boy+.06,y+h+.043,z],.104,6)
}

function platform(a){
  const {eksen,yuz,tabla,duvar,kutu,mil,torna}=a
  const ras=tohumlu(1843)
  const kalas=[0xb08657,0xa47a56,0xba9062,0xb78658,0xc49966,0xb78b59]
  kutu('tahta',koyu,0,-.331,-11,29.45,.542,21.47)
  tabla('tahta',0x945f39,0,-.019,-11,29.98,21.98)
  for(let k=0;k<88;k++){
    const z=-.125-k*.25
    const atla=(k%4)*1.71
    for(let j=0;j<5;j++){
      const l=Math.max(-15,-15+j*7.5-atla)
      const h=Math.min(15,-15+(j+1)*7.5-atla)
      if(h-l<.1)continue
      const r=kalas[Math.floor(ras()*kalas.length)]
      tabla('tahta',r,.5*(l+h),0,z,h-l-.012,.243,1,.79)
    }
  }
  for(const s of iki){
    kutu('tahta',ceviz,14.872*s,-.121,-11,.256,.226,22)
    kutu('tahta',ceviz,0,-.12,-11+10.883*s,29.45,.224,.234)
    kutu('demir',sac,14.761*s,-.404,-11,.11,.125,21.48)
    tabla('sir',sari,13.84*s,.011,-11,.101,21.04)
    duvar('tahta',ceviz,0,-.37,-11+s*10.743,29.45,.261)
  }
  for(let j=0;j<42;j++){
    const x=(j-20.5)*.695
    tabla('sir',sari,x,.011,-20.97,.506,.129)
  }
  for(let j=0;j<4;j++){
    const z=-1.01-6.56*j
    kutu('tahta',koyu,0,-.674,z,29.56,.29,.407)
    for(let i=-2;i<=2;i++){
      const x=7.07*i
      mil('tahta',0x49342c,[x,-2.71,z],[x,-.52,z],.378,8)
      mil('demir',0x323536,[x,-1.073,z],[x,-.923,z],.414,8)
      if(i<2){
        for(const s of iki){
          const t=i*7.07+3.535
          mil('tahta',ceviz,[t+3.47*s,-1.98,z],[t+1.61*s,-.70,z],.166,4)
        }
      }
    }
  }

  function usturmaca(x,z){
    for(const t of iki)mil('demir',0x5e564a,[x+t*.347,-.265,z],[x+t*.118,-.779,z+.195],.034,3)
    torna('lastik',0x25252a,x,-1.158,z,[[.267,.005],[.452,.007],[.496,.062],
      [.496,.178,0x1a1d22],[.437,.237],[.267,.239],[.267,.005]],10,false)
  }
  function zincir(l,h,z,n){
    for(let j=0;j<=n;j++){
      const x=ara(l,h,j/n)
      torna('demir',lacivert,x,0,z,[[.117,0],[.084,.087],[.062,.928],[.097,1.011,pirinc,'pirinc'],[0,1.068]],6)
      if(j===n)continue
      const p=t=>[x+t*(h-l)/n,.878-.338*(1-(2*t-1)**2),z]
      for(let i=0;i<6;i++)mil('demir',zift,p(i/6),p((i+1)/6),.024,3)
    }
  }
  for(const s of iki){
    eksen(0,-11,s*PI/2)
    for(const x of [-6.55,1.8,7.78])usturmaca(x,14.735)
    zincir(-10.28,10.28,14.54,7)
  }
  eksen(0,0,PI)
  for(const x of [-11.24,-5.66,5.66,11.24])usturmaca(x,21.747)
  for(const s of iki){
    zincir(6.81*s,14.3*s,21.526,3)
    for(const x of [4.28,12.94]){
      torna('demir',zift,x*s,0,20.31,[[.315,0],[.223,.085],[.184,.433],
        [.317,.464],[.277,.598,sari,'sir'],[0,.602,sari,'sir']],8)
    }
    const x=s*5.73
    torna('demir',petrol,x,0,21.5,[[.251,0],[.212,.304],[.138,.377],[.118,2.282],
      [.229,2.37,pirinc,'pirinc'],[.208,2.716,s<0?nar:0x30f7ad,'lamba'],[0,2.899]],7)
  }
  eksen()
  // Giriş fenerleri ve iki babaya sarılı halatların serbest uçları.
  for(const s of iki){
    const x=11.93*s,z=-1.43
    torna('demir',petrol,x,0,z,[[.21,0],[.204,.141],[.16,.177,pirinc,'pirinc'],
      [.121,.428],[.129,.562],[.083,.61,pirinc,'pirinc'],[.057,2.64],[.142,2.78],
      [.227,2.858,pirinc,'pirinc'],[.289,3.237,beyazIsik,'lamba'],[.341,3.298],
      [.119,3.484],[.089,3.544,pirinc,'pirinc'],[0,3.706]],6)
    for(let i=0;i<6;i++){
      const u=i*tam/6
      mil('demir',petrol,[x+.225*sin(u),2.854,z+.225*cos(u)],[x+.302*sin(u),3.277,z+.302*cos(u)],.024,3)
    }
    const b=s>0?4.28:-12.94, c=b+.872
    const iz=[]
    for(let i=0;i<=12;i++){
      const u=i*tam/12
      iz.push([b+.211*sin(u),.295-.087*u/tam,-20.31+.211*cos(u)])
    }
    iz.push([b+.129,.044,-19.885],[c-.461,.034,-19.486])
    for(let i=0;i<=33;i++){
      const u=i*tam/11+PI, r=.429-.008*i
      iz.push([c+r*cos(u),.034,-19.383+r*sin(u)])
    }
    for(let i=1;i<iz.length;i++)mil('bez',0xdaae62,iz[i-1],iz[i],.036,3)
  }
  // Kasalar bekleme salonunun dışında, yanaşma yolundan uzakta.
  for(const [x,z,y,u] of [[-11.972,-13.45,0,.08],[-12.202,-14.69,0,-.19],[-12.164,-14.51,.822,-.27]]){
    eksen(x,z,u)
    kutu('tahta',0x8e512d,0,y+.387,0,.996,.774,.843)
    for(const s of iki){
      for(const t of iki)kutu('tahta',0xbe814a,s*.454,y+.384,t*.424,.149,.769,.069)
      a.bant('tahta',0xc2884e,-.408,y+.067,.408,y+.711,.434*s,.096)
      kutu('tahta',0xa96c39,0,y+.797,s*.349,.996,.054,.123)
    }
    for(let i=-2;i<=2;i++)a.tabla('tahta',0x9f6437,0,y+.776,i*.129,.959,.114,.74,.91)
  }
  eksen()
}

function lamba(a,x,y,z){
  a.torna('demir',lacivert,x,y,z,[[0,0],[.134,.106,pirinc,'pirinc'],
    [.191,.375,beyazIsik,'lamba'],[.203,.437],[.082,.531,pirinc,'pirinc'],[.025,.551],[.022,y>2?4.69-y:.905]],6)
  for(const s of iki)a.mil('demir',koyu,[x+s*.13,y+.107,z],[x+s*.19,y+.381,z],.011,3)
}

function cark(a,y,z){
  const {torna,bant}=a
  torna('demir',petrol,0,y,z,[[0,0],[.467,0],[.484,.109],[.449,.172,pirinc,'pirinc'],[.398,.176],[0,.181,krem,'ic']],16,false)
  for(let j=0;j<12;j++){
    const u=j*tam/12, r=j%3?.328:.297
    bant('sir',lacivert,r*cos(u),y+r*sin(u),.369*cos(u),y+.369*sin(u),z+.202,j%3?.022:.039)
  }
  bant('demir',lacivert,0,y,-.191,y+.119,z+.208,.049)
  bant('demir',lacivert,0,y,.25,y+.148,z+.215,.026)
  torna('pirinc',pirinc,0,y,z+.23,[[.052,0],[0,.013]],7,false)
}

function kemer(a,x,z,w){
  const {yuz}=a
  const k=w*.5-.101
  const p=(i,h,t,renk=1)=>{
    const u=(i-6)*PI/12
    const yuk=3.051+.82*cos(u)+.164*(1-abs(sin(u)))**4
    return [x+k*sin(u),yuk+h,z+t,renk]
  }
  for(let i=0;i<12;i++){
    const l=p(i,.132,.102),r=p(i+1,.132,.102)
    yuz('tahta',krem,l,r,[r[0],4.303,z+.102,.71],[l[0],4.303,z+.102,.71])
    yuz('tahta',petrol,p(i,0,.141),p(i+1,0,.141),r,l)
    yuz('tahta',golge,p(i,0,.14),p(i,0,-.105),p(i+1,0,-.105),p(i+1,0,.14))
  }
  for(const s of iki){
    const u=x+s*(k-.239),y=4.027
    for(let j=0;j<4;j++){
      const v=j*PI/2, p=(t,h)=>[u+h*cos(t),y+h*sin(t),z+.119]
      yuz('sir',yesim,p(v-.781,.067),p(v,.172),p(v+.781,.067),[u,y,z+.119])
    }
  }
}

function canSimidi(a,x,y,z){
  const k=16,r=.333,w=.068
  const p=(i,h,d)=>[x+h*cos(tam*i/k),y+h*sin(tam*i/k),z+d]
  for(let i=0;i<k;i++){
    const m=i%4===0?beyaz:nar,j=i+1
    a.yuz('sir',m,p(i,r-w,0),p(j,r-w,0),p(j,r,.075),p(i,r,.075))
    a.yuz('sir',m,p(i,r,.075),p(j,r,.075),p(j,r+w,0),p(i,r+w,0))
  }
}

function durak(a){
  const {eksen,kutu,mil,duvar,yuz,torna}=a
  const Z=-11,w=9.45,d=4.8
  function direk(x,z){
    kutu('tahta',petrol,x,.298,z,.414,.596,.414,.345,.345)
    kutu('tahta',krem,x,1.992,z,.25,2.916,.25)
    kutu('pirinc',pirinc,x,.627,z,.369,.103,.369,.299,.299)
    kutu('tahta',yesim,x,3.096,z,.316,.123,.316)
    kutu('tahta',krem,x,3.283,z,.334,.302,.334,.514,.514)
    kutu('tahta',petrol,x,3.847,z,.375,.861,.375)
  }
  for(const s of iki){
    for(let i=-3;i<=3;i++)direk(i*w/3,Z+s*d)
    for(const t of iki)direk(s*w,Z+t*1.6)
  }
  for(let j=0;j<4;j++){
    eksen(0,Z,j*PI/2)
    const r=j%2?d:w,z=j%2?w:d,k=j%2?3:6
    const uzunluk=j%2?11.6:20.84, z1=j%2?10.42:5.8
    for(let i=0;i<k;i++)kemer(a,ara(-r,r,(i+.5)/k),z,r*2/k)
    kutu('tahta',petrol,0,4.423,z+.011,r*2+.361,.312,.408)
    kutu('tahta',krem,0,4.601,z+.024,r*2+.429,.136,.483)
    duvar('tahta',petrol,0,4.584,z1-.072,uzunluk-.14,.221)
    duvar('pirinc',pirinc,0,4.661,z1-.061,uzunluk-.09,.045)
    // Oyma ahşap saçakların iki yana bakan dilimleri.
    const n=j%2?27:48
    for(let i=0;i<n;i++){
      const x=ara(-uzunluk*.5,uzunluk*.5,(i+.5)/n)
      const f=uzunluk/n*.5,l=z1-.068
      yuz('tahta',krem,[x-f,4.485,l],[x,4.299,l],[x+f,4.485,l])
      yuz('sir',petrol,[x-.093,4.487,l+.01],[x,4.414,l+.01],[x+.093,4.487,l+.01])
    }
    for(let i=0;i<=k;i++){
      const x=ara(-r,r,i/k)
      mil('tahta',ceviz,[x,3.77,z+.076],[x,4.641,z1-.241],.087,4)
    }
    if(j%2===0){
      isimlik(a,4.184,z1+.054)
      cark(a,3.048,z1-.114)
      mil('demir',koyu,[0,3.38,z1-.04],[0,3.758,z1-.04],.043,5)
      for(const s of iki){
        lamba(a,s*7.875,3.10,z+.424)
        canSimidi(a,s*9.45,1.948,z+.159)
      }
    }else lamba(a,0,3.076,z+.397)
  }
  eksen()
  doseCati(a,0,Z,20.84,11.60,4.91,1.72)
  // Ana mahyadan yükselen ışıklık ve yalın bakır alemler.
  kutu('tahta',petrol,0,6.582,Z,9.61,.987,2.93)
  for(const s of iki){
    for(let j=-6;j<=6;j++){
      const x=j*.719
      duvar(j%3===0?'ic':'cam',j%3===0?gun:cam,x,6.717,Z+s*1.479,.598,.49,.5,.91)
      duvar('tahta',krem,x,6.717,Z+s*1.49,.048,.49)
    }
    kutu('tahta',krem,0,6.406,Z+s*1.485,9.74,.112,.208)
    kutu('pirinc',pirinc,0,6.318,Z+s*1.482,9.72,.043,.209)
  }
  doseCati(a,0,Z,10.46,3.611,7.214,.635,0)
  for(const s of iki)torna('pirinc',pirinc,s*3.426,7.91,Z,[[.147,0],[.123,.171],[.179,.243],
    [.138,.368],[.067,.42],[0,.783]],7)
  for(const s of iki)for(const t of iki){
    const x=4.46*s,z=Z+2.75*t
    for(let j=0;j<4;j++)kutu('tahta',ceviz,x,.469,z+t*(j-1.5)*.147,5.14,.078,.13)
    for(const u of iki){
      const xx=x+u*2.03
      kutu('demir',petrol,xx,.221,z,.103,.447,.498)
      mil('demir',petrol,[xx,.38,z-t*.22],[xx,.97,z-t*.329],.052,4)
    }
    kutu('tahta',ceviz,x,.834,z-t*.301,5.14,.22,.081)
  }
}

function gise(a){
  const {eksen,duvar,bant,torna,yuz,mil,kutu,tabla}=a
  const X=-6.15,Z=-3.01
  kutu('tahta',petrol,X,1.5,Z,4.51,3,3.025)
  for(const s of iki)for(const t of iki){
    kutu('tahta',krem,X+2.204*s,1.557,Z+t*1.486,.187,3.114,.183)
    kutu('tahta',yesim,X+2.204*s,.173,Z+t*1.486,.231,.346,.236)
  }
  for(let j=0;j<4;j++){
    eksen(X,Z,j*PI/2)
    const n=j%2?2:3,z=j%2?2.255:1.514
    const en=j%2?2.91:4.37,d=en/n
    for(const y of [.227,.943,2.826])kutu('tahta',krem,0,y,z,en,.071,.096)
    for(let i=0;i<n;i++){
      const x=ara(-en/2,en/2,(i+.5)/n)
      const r=.57,y=2.156
      duvar('tahta',golge,x,.59,z+.018,d-.26,.548)
      duvar('tahta',yesim,x,.59,z+.029,d-.348,.463)
      duvar('tahta',koyu,x,1.61,z+.024,1.28,1.133)
      const renk=j===0&&i===1?0xffc369:j%2?0xb1763d:0xe09643
      duvar('ic',renk,x,1.609,z+.049,1.14,1.104,.33,1.23)
      for(let k=0;k<10;k++){
        const l=k*PI/10,h=l+PI/10
        const p=(t,m,u)=>[x+m*cos(t),y+m*sin(t),z+u]
        yuz('ic',renk,[x,y,z+.048],p(l,r,.048),p(h,r,.048))
        yuz('tahta',krem,p(l,r,.079),p(l,r+.088,.079),p(h,r+.088,.079),p(h,r,.079))
        if(k%2===1 && k<9)bant('tahta',koyu,x,y,x+r*cos(h),y+r*sin(h),z+.063,.035)
      }
      duvar('tahta',koyu,x,y,z+.085,1.18,.067)
      for(const t of iki){
        duvar('tahta',krem,x+.609*t,1.608,z+.083,.075,1.121)
        duvar('tahta',koyu,x+.226*t,1.608,z+.089,.046,1.121)
      }
      duvar('tahta',koyu,x,1.815,z+.084,1.18,.053)
      if(j===0){
        for(let k=-3;k<=3;k++)duvar('pirinc',pirinc,x+k*.118,1.646,z+.109,.021,.964)
        kutu('tahta',ceviz,x,1.047,z+.16,d-.118,.101,.426)
        duvar('pirinc',pirinc,x,1.047,z+.383,d-.12,.052)
      }
    }
  }
  eksen()
  doseCati(a,X,Z,5.28,3.8,3.179,.904,0)
  for(const s of iki)torna('pirinc',pirinc,X+.704*s,4.122,Z,[[.131,0],[.079,.148],[0,.343]],6)

  // Gişeden bekleme salonuna açılan altı geçiş.
  for(let i=0;i<7;i++){
    const x=-1.988+i*1.496,z=-4.917
    kutu('demir',sac,x,.531,z,.438,1.062,1.207)
    kutu('demir',lacivert,x,1.073,z,.526,.166,1.316,.481,1.295)
    kutu('demir',petrol,x,1.187,z+.427,.325,.099,.353)
    duvar('demir',zift,x,.801,z+.614,.284,.27)
    for(const s of iki)bant('lamba',0x60e7a8,x,.899,x+s*.099,.776,z+.631,.044)
    duvar('lamba',nar,x,.822,z-.624,.218,.051)
    if(i<6){
      mil('demir',sac,[x+.188,.897,z+.059],[x+.398,.897,z+.059],.114,7)
      for(let k=0;k<3;k++){
        const t=.248+.418*sin(i*7.24)+tam*k/3
        const u=[x+.343,.897+.076*sin(t),z+.059+.076*cos(t)]
        const v=[x+1.091,.897+.529*sin(t),z+.059+.529*cos(t)]
        mil('demir',0xe3dcc8,u,v,.036,5)
      }
    }
    if(i===0||i===6){
      mil('demir',sac,[x,.041,-1.22],[x,1.033,-1.22],.058,6)
      for(const y of [.437,1.029])mil('demir',sac,[x,y,-1.206],[x,y,z+.592],.045,6)
    }
    tabla('sir',krem,x,.014,-3.09,.101,2.101)
  }
}

function balikDeseni(a,x,y,z,u){
  const {yuz,bant,torna}=a
  const p=(b,d,k=1)=>[x+u*b,y+u*d,z,k]
  yuz('pirinc',pirinc,p(-.251,0),p(-.528,.167),p(-.466,0,.78),p(-.528,-.167))
  yuz('pirinc',pirinc,p(-.136,.117),p(-.207,.201),p(.149,.146))
  yuz('pirinc',pirinc,p(-.016,-.123),p(-.141,-.216),p(.171,-.145))
  const ring=[[.531,.004],[.407,.107],[.214,.155],[-.04,.15],[-.312,.027],
    [-.312,-.025],[-.039,-.141],[.218,-.152],[.427,-.081]]
  for(let i=0;i<ring.length;i++){
    const b=ring[i],c=ring[(i+1)%ring.length]
    yuz('sir',balik,p(.067,0,1.18),p(...b,.84+b[1]*2.21),p(...c,.84+c[1]*2.21))
  }
  for(const t of [-.12,.018,.16]){
    for(const d of iki)bant('sir',koyu,x+t*u,y,x+(t+.06)*u,y+d*.092*u,z+.012,.013*u)
  }
  torna('sir',lacivert,x+.378*u,y+.045*u,z+.016,[[.023*u,0],[0,.003]],8,false)
}

function tezgahCati(a){
  const {eksen,yuz,duvar,kutu,mil,torna}=a
  const Z=-.392,w=2.978,d=1.08,H=2.822
  kutu('tahta',petrol,0,H-.126,Z,5.946,.226,2.176)
  kutu('pirinc',pirinc,0,H-.077,Z,5.975,.052,2.183)
  for(const s of iki){
    for(let j=0;j<18;j++){
      const r=j%2?0x227075:0x1b6664
      const pt=(t,z,y)=>[s===1?t:-t,y,Z+z*s]
      const k=(j/9-1),l=((j+1)/9-1)
      yuz('demir',r,pt(w*k,d,H),pt(w*l,d,H),pt((w-d)*l,0,H+.582),pt((w-d)*k,0,H+.582))
    }
    yuz('demir',0x34786e,[w*s,H,Z-d],[w*s,H,Z+d],[(w-d)*s,H+.582,Z])
    for(const t of iki)mil('pirinc',pirinc,[w*s,H,Z+d*t],[(w-d)*s,H+.582,Z],.029,5)
    torna('pirinc',pirinc,(w-d)*s,H+.596,Z,[[.106,0],[.078,.131],[.127,.209],
      [.091,.287],[0,.492]],8)
  }
  mil('pirinc',pirinc,[-(w-d),H+.594,Z],[w-d,H+.594,Z],.062,6)
  // Dalgalı ön tente, iki kısa yan tente ve sırma saçak.
  for(const j of [-1,0,1]){
    if(j)eksen(j*2.382,-.371,j*PI/2)
    else eksen(0,.568)
    const n=j?8:20,boy=j?2.018:5.879,r=j?.572:.904
    const tema=[0xba2b24,0xffe4a7]
    for(let k=0;k<n;k++){
      const m=tema[k%2], x0=ara(-boy/2,boy/2,k/n),x1=x0+boy/n
      const p=(x,z,y,u=1)=>[x,y,z*r,u]
      yuz('bez',m,p(x0,0,2.744,.69),p(x1,0,2.744,.87),p(x1,.64,2.577),p(x0,.64,2.577))
      yuz('bez',m,p(x0,.64,2.577),p(x1,.64,2.577),p(x1,1,2.407),p(x0,1,2.407,.89))
      duvar('bez',m,(x0+x1)/2,2.329,r,x1-x0,.158)
      for(let h=0;h<4;h++){
        const u=t=>[ara(x0,x1,t),2.25-.111*sin(PI*t),r]
        const b=u(h/4),c=u((h+1)/4)
        yuz('bez',m,[(x0+x1)/2,2.25,r],b,c)
        yuz('bez',sari,b,c,[c[0],c[1]-.022,c[2]],[b[0],b[1]-.022,b[2]])
      }
    }
    duvar('bez',sari,0,2.364,r+.007,boy,.026)
    for(const s of iki){
      const t=j?(-.302*j+s*1.036):s*2.555
      mil('pirinc',pirinc,[t,1.819,j?.173:.364],[s*(boy*.5-.071),2.393,r],.031,4)
    }
  }
  eksen()
  // Hafif dışa açılan davlumbaz ile bacanın yağmur şapkası.
  const x=-1.291
  kutu('demir',0xa65e33,x,2.332,-.559,1.734,.693,1.182,.617,.511)
  kutu('pirinc',pirinc,x,1.986,-.559,1.765,.111,1.209)
  torna('demir',0x9e6244,x,2.642,-.54,[[.196,0],[.191,1.073],[.22,1.106,pirinc,'pirinc'],
    [.224,1.161],[.117,1.212,zift],[.119,1.35,zift],[.312,1.391],[0,1.555]],10)
}

function izgara(a){
  const {kutu,yuz,torna,mil}=a
  const x=-1.303
  kutu('demir',sac,x,1.11,-.372,1.589,.167,1.096)
  kutu('demir',zift,x,1.203,-.372,1.502,.084,1.049)
  for(let i=0;i<12;i++){
    const z=-.87+i*.091
    mil('demir',0x77716b,[x-.73,1.247,z],[x+.73,1.247,z],.013,3)
  }
  for(let i=-2;i<=2;i++){
    const X=x+i*.279
    const p=(u,z,h=0)=>[X+u,1.26+h,z-.431]
    const hat=[[0,.428],[.071,.331],[.09,.111],[.073,-.118],[.021,-.271],
      [-.021,-.271],[-.075,-.118],[-.09,.111],[-.073,.331]]
    for(let j=0;j<hat.length;j++){
      const k=(j+1)%hat.length
      yuz('demir',j<4?0xce9d54:0x9e9c85,p(...hat[j]),p(...hat[k]),p(-.018,.111,.041))
    }
    yuz('demir',0xa26d38,p(-.009,-.186,.014),p(-.066,-.371),p(.066,-.371))
    for(let j=0;j<3;j++){
      const z=.003+.074*j
      yuz('sir',0x593018,p(-.057,z-.03,.024),p(.064,z+.019,.024),
        p(.062,z+.037,.024),p(-.056,z-.013,.024))
    }
  }
  // Tezgâhın limon, ekmek ve yeşillik sepetleri.
  for(let i=0;i<3;i++){
    const x=.335+.711*i
    kutu('tahta',ceviz,x,1.186,.667,.578,.108,.394,.661,.448)
    for(let j=0;j<5;j++){
      const u=x+.109*(j-2),v=.653+.093*sin(j*1.62)
      if(i===0){
        torna('sir',0xffc627,u,1.29,v,[[.043,-.076],[.087,-.011],[.076,.047],[0,.083]],6)
      }else if(i===1){
        for(let k=0;k<3;k++){
          const r=0x498136+(k%2)*0x1f1c09
          yuz('sir',r,[u,1.22,v],[u+.079*cos(j+k),1.381,v+.109*sin(k)],
            [u+.161*sin(k),1.493-.08*k,v+.063*cos(j+k)])
        }
      }else{
        mil('firin',0xe19f4c,[u,1.301,v-.174],[u,1.32,v+.175],.077,6,.067)
        torna('firin',0xf2b762,u,1.32,v+.175,[[.067,0],[0,.051]],6,false)
      }
    }
  }
}

function servis(a){
  const {kutu,tabla,mil,torna,yuz,duvar}=a
  // Bakır askı ve pencerelerin önünde asılı mutfak takımı.
  mil('pirinc',pirinc,[-.236,2.036,-.896],[2.377,2.036,-.896],.026,5)
  for(const x of [-.238,2.38])mil('pirinc',pirinc,[x,2.036,-1.065],[x,2.036,-.896],.025,4)
  for(let i=0;i<4;i++){
    const x=.068+i*.62,y=1.606+.066*sin(i*3.94),r=.164+.036*cos(i*1.54)
    mil('tahta',ceviz,[x,y+r*.847,-.893],[x,2.054,-.886],.023,4)
    torna('demir',0xa75624,x,y,-.89,[[r,0],[r,.042,pirinc,'pirinc'],[r*.78,.107],[0,.111]],8,false)
  }
  // Turşu kavanozları ve tezgâh üzerindeki açık sandviç.
  for(let i=0;i<3;i++){
    const x=-2.181+.288*i,z=.689-i*.072,h=.305+.101*sin(i*1.8)
    const t=[0x982549,0x76943c,0xc73349][i]
    torna('cam',t,x,1.076,z,[[.094,0],[.117,.032],[.117,h],[.096,h+.037],
      [.116,h+.043,pirinc,'pirinc'],[.116,h+.083,pirinc,'pirinc'],[0,h+.084,sari,'sir']],8)
    duvar('sir',krem,x,1.08+h*.494,z+.121,.084,.057)
  }
  const x=-.582,z=1.129
  tabla('bez',beyaz,x,1.157,z,.798,.447)
  kutu('firin',0xd49344,x,1.198,z,.591,.072,.184,.624,.199)
  kutu('demir',0xc89351,x,1.25,z,.551,.054,.18)
  for(let i=0;i<7;i++){
    const q=x-.238+.079*i
    yuz('sir',i%2?0x62a23a:nar,[q-.041,1.26,z],[q+.046,1.24,z],[q+.064,1.277,z+.128],
      [q-.066,1.253,z+.119])
  }
  const somun=[[-.319,.028],[-.288,.088],[-.223,.109],[-.077,.115],
    [.067,.12],[.203,.114],[.285,.082],[.321,.026]]
  const kabuk=([u,r],t)=>[x+u,1.274+r*(sin(t)-.19*cos(t)),z-.021+r*cos(t),.87+.22*sin(t)]
  for(let j=1;j<somun.length;j++){
    const p=somun[j-1],q=somun[j]
    for(let i=0;i<6;i++){
      const l=i*PI/6,r=(i+1)*PI/6
      yuz('firin',0xd08a3a,kabuk(p,l),kabuk(q,l),kabuk(q,r),kabuk(p,r))
    }
    yuz('firin',0xffdf99,kabuk(p,0),kabuk(q,0),kabuk(q,PI),kabuk(p,PI))
  }
  for(const p of [somun[0],somun[somun.length-1]]){
    for(let j=0;j<6;j++)yuz('firin',0xe29f4c,[x+p[0],1.274,z-.021],kabuk(p,j*PI/6),kabuk(p,(j+1)*PI/6))
  }
  for(let j=0;j<4;j++){
    const q=x-.205+j*.116
    mil('sir',0xa86228,[q,1.377,z-.101],[q+.039,1.397,z-.036],.009,3)
    mil('sir',0xf0bf66,[q+.039,1.397,z-.036],[q+.073,1.361,z+.033],.011,3)
  }
  for(let j=-2;j<=2;j++){
    const q=x+.097*j
    for(let k=0;k<7;k++){
      const p=i=>[q+.051*cos(tam*i/7),1.264+.013*sin(tam*i/7),z+.081+.055*sin(tam*i/7)]
      mil('sir',j%2?0xefb6cd:0xf2e6c3,p(k),p(k+1),.008,3)
    }
  }
  // Saçak altındaki küçük ampullerin sarkan kablosu.
  for(let j=0;j<3;j++){
    const p=t=>[ara(-2.552,2.552,(j+t)/3),2.242-.154*sin(PI*t),1.332]
    for(const u of j===0?[0,1]:[1]){
      const q=p(u)
      mil('demir',zift,q,[q[0],2.483,q[2]],.009,3)
    }
    for(let i=0;i<6;i++){
      const q=p(i/6),r=p((i+1)/6)
      mil('demir',zift,q,r,.008,3)
      if(i%2===1)torna('lamba',beyazIsik,q[0],q[1],q[2],
        [[0,-.113],[.042,-.064],[.018,-.024],[.018,.006,zift,'demir']],5)
    }
  }
}

function arkaCephe(a){
  const {duvar,kutu,bant,torna,eksen}=a
  eksen(0,0,PI)
  for(const x of [-2.522,-1.798,-1.074,-.35,.374]){
    duvar('pirinc',pirinc,x+.173,.593,1.186,.68,.669)
    duvar('tahta',petrol,x+.173,.593,1.194,.641,.631)
    bant('tahta',yesim,x-.087,.346,x+.433,.842,1.202,.118)
  }
  kutu('tahta',ceviz,0,1.075,1.229,5.365,.145,.152)
  kutu('pirinc',pirinc,0,1.146,1.262,5.356,.047,.115)
  for(let j=0;j<5;j++){
    const x=-2.3+j*.723
    duvar('tahta',krem,x,1.846,1.269,.667,1.278)
    duvar('cam',cam,x,1.83,1.28,.566,1.136)
    duvar('tahta',krem,x,1.927,1.291,.603,.043)
    duvar('tahta',krem,x,1.83,1.301,.035,1.137)
  }
  kutu('tahta',ceviz,1.702,1.224,1.27,1.453,2.444,.153)
  duvar('tahta',petrol,1.702,1.227,1.378,1.332,2.334)
  for(const t of iki)for(let j=0;j<3;j++){
    const x=1.702+.301*t,y=.475+.753*j
    duvar('pirinc',pirinc,x,y,1.391,.526,.678)
    duvar(j===2?'cam':'tahta',j===2?cam:yesim,x,y,1.403,.475,.623)
  }
  torna('pirinc',sari,2.208,1.021,1.414,[[.048,0],[.059,.049],[0,.071]],6,false)
  eksen()
}

function balikciYap(a){
  const {duvar,tabla,kutu,bant,yuz,torna,eksen}=a
  kutu('tahta',petrol,0,.538,-.078,5.316,1.076,2.181)
  kutu('tahta',koyu,0,.096,-.078,5.449,.192,2.292)
  kutu('pirinc',pirinc,0,.202,-.078,5.431,.049,2.246)
  kutu('tahta',koyu,0,1.084,1.082,5.584,.122,.632)
  kutu('pirinc',pirinc,0,1.102,1.094,5.606,.041,.646)
  tabla('tahta',0xbd7b38,0,1.15,1.082,5.562,.609)
  kutu('tahta',lacivert,0,1.904,-1.156,5.311,1.797,.181)
  for(const s of iki)for(const t of iki){
    const x=2.555*s,z=-.069+t*1.071
    const yuk=t>0?2.559:2.689
    kutu('tahta',ceviz,x,.5*(1.031+yuk),z,.183,yuk-1.031,.164)
    kutu('pirinc',pirinc,x,1.247,z,.204,.178,.197,.176,.171)
    kutu('pirinc',pirinc,x,2.409,z,.187,.227,.172,.316,.32)
  }
  for(let j=-3;j<=3;j++){
    const x=j*.728
    duvar('pirinc',pirinc,x,.621,1.029,.697,.658)
    duvar('tahta',lacivert,x,.621,1.04,.649,.611)
    if(abs(j)>1)for(const s of iki)for(const t of iki){
      bant('sir',sari,x,.619+.25*s,x+.241*t,.619,1.054,.024)
      yuz('sir',nar,[x,.619+.161*s,1.068],[x+.135*t,.619,1.068],[x,.619,1.068])
    }
    duvar('tahta',krem,x,1.834,-1.048,.658,1.253,.41,.89)
    duvar('cam',cam,x,1.834,-1.035,.571,1.17)
    duvar('tahta',krem,x,1.926,-1.022,.613,.032)
  }
  duvar('tahta',lacivert,0,.621,1.062,2.118,.601)
  balikDeseni(a,0,.576,1.083,1.291)
  for(const s of iki){
    eksen(s*2.67,-.076,s*PI/2)
    duvar('pirinc',pirinc,0,.621,0,1.996,.658)
    duvar('tahta',lacivert,0,.621,.012,1.948,.611)
    balikDeseni(a,0,.616,.023,1.227)
  }
  eksen()
  for(const x of [-2.083,.046,2.109])lamba(a,x,1.879,.582)
  izgara(a)
  servis(a)
  arkaCephe(a)
  tezgahCati(a)
  return a.bitir('Balık ekmek')
}

export function rihtim(){
  const a=tezgah()
  platform(a)
  durak(a)
  gise(a)
  return {
    iskele:a.bitir('Eminönü'),
    duba:samandira(a),
    rihtim:duvarYap(a),
    balikci:balikciYap(a)
  }
}
