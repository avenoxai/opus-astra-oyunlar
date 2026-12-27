import * as T from 'three'
import {mal,tohumlu} from './bicim.js'

const {cos,sin,PI,abs,ceil,max,sqrt}=Math
const iki=[-1,1],tur=PI*2,ust=[0,1,0],sag=[1,0,0]
const git=(a,v,k=1)=>[a[0]+k*v[0],a[1]+k*v[1],a[2]+k*v[2]]
const fark=(b,a)=>[b[0]-a[0],b[1]-a[1],b[2]-a[2]]
const ara=(a,b,t)=>git(a,fark(b,a),t)
const carp=(a,k)=>[a[0]*k,a[1]*k,a[2]*k]
const dis=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const uzun=v=>sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2])
const bir=v=>carp(v,1/(uzun(v)||1))
const dizi=(n,f)=>Array.from({length:n},(_,i)=>f(i))

// Üç ekseni de dik olan bir yerel çerçeve.
function eksen(o,z,k=ust){
  const n=bir(z)
  const x=bir(dis(abs(n[1])>.965?sag:k,n)),y=dis(n,x)
  return (a,b,h=0)=>[
    o[0]+x[0]*a+y[0]*b+n[0]*h,
    o[1]+x[1]*a+y[1]*b+n[1]*h,
    o[2]+x[2]*a+y[2]*b+n[2]*h
  ]
}
function birim(x,y,z){return [x,y,z]}

function tezgah(){
  const maddeler=new Map(),kaplamalar=new Map()
  let parca=0
  function eklem(no){parca=no}
  function uc(m,a,b,c){
    if(parca){
      // Ortak kaplamayı mafsal numarasıyla ayır. İki kanat aynı
      // düzeni kullanır, tel ve çanağın kenarı kanatla bükülmez.
      const k=m.id*4+parca
      if(!kaplamalar.has(k)){
        const d=m.clone()
        d.userData.iz=60+parca
        kaplamalar.set(k,d)
      }
      m=kaplamalar.get(k)
    }
    let t=maddeler.get(m)
    if(!t){t={p:[],n:[]};maddeler.set(m,t)}
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
    const u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2]
    const k=y*w-z*v,l=z*u-x*w,h=x*v-y*u
    const r=k*k+l*l+h*h
    if(r<1e-17)return
    const q=1/sqrt(r),nx=k*q,ny=l*q,nz=h*q
    t.p.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2])
    t.n.push(nx,ny,nz,nx,ny,nz,nx,ny,nz)
  }
  function dort(m,a,b,c,d){uc(m,a,b,c);uc(m,c,d,a)}
  // Kanat ve gövde kaplamaları çekildiğinde her küçük yüz bağımsız hareket eder.
  function levha(m,a,b,c,d,u=1,v=1){
    if(u===1&&v===1){dort(m,a,b,c,d);return}
    for(let j=0;j<v;j++){
      const s=ara(a,d,j/v),t=ara(b,c,j/v),e=ara(a,d,(j+1)/v),f=ara(b,c,(j+1)/v)
      for(let i=0;i<u;i++)dort(m,ara(s,t,i/u),ara(s,t,(i+1)/u),ara(e,f,(i+1)/u),ara(e,f,i/u))
    }
  }
  function blok(m,x,y,z,w,h,d,ko=birim,aralik=9){
    const p=(s,t,k)=>ko(x+w*s*.5,y+h*t*.5,z+d*k*.5)
    const u=max(1,ceil(w/aralik)),v=max(1,ceil(h/aralik)),l=max(1,ceil(d/aralik))
    for(const s of iki){
      levha(m,p(-s,-1,s),p(s,-1,s),p(s,1,s),p(-s,1,s),u,v)
      levha(m,p(s,-1,s),p(s,-1,-s),p(s,1,-s),p(s,1,s),l,v)
      levha(m,p(-1,s,s),p(1,s,s),p(1,s,-s),p(-1,s,-s),u,l)
    }
  }
  function mil(m,a,b,r,n=5,r2=r,kapak=false,bol=1){
    const d=fark(b,a),u=bir(d)
    const v=bir(dis(abs(u[1])>.95?sag:ust,u)),w=dis(u,v)
    const t=dizi(n,i=>git(carp(v,cos(tur*i/n)),w,sin(tur*i/n)))
    const alt=t.map(q=>git(a,q,r)),ustS=t.map(q=>git(b,q,r2))
    for(let i=0;i<n;i++){
      const j=(i+1)%n
      levha(m,alt[i],alt[j],ustS[j],ustS[i],1,bol)
      if(kapak){uc(m,a,alt[j],alt[i]);uc(m,b,ustS[i],ustS[j])}
    }
  }
  // Profil çifti (yarıçap, yükseklik) ve o yüzün kaplaması.
  function halka(ko,n,profil,aci=0){
    let alt
    for(const [r,z,m] of profil){
      const t=dizi(n,i=>ko(r*cos(aci+tur*i/n),r*sin(aci+tur*i/n),z))
      if(alt){
        for(let i=0;i<n;i++){
          const j=(i+1)%n,malzeme=Array.isArray(m)?m[i%m.length]:m
          dort(malzeme,alt[i],alt[j],t[j],t[i])
        }
      }
      alt=t
    }
  }
  function kablo(m,a,b,c,d,r,n=8){
    const egri=t=>ara(ara(ara(a,b,t),ara(b,c,t),t),ara(ara(b,c,t),ara(c,d,t),t),t)
    let alt,once
    for(let i=0;i<=n;i++){
      const h=i/n,q=egri(h),yon=bir(fark(egri(h+.0001),egri(h-.0001)))
      const x=bir(dis(once||(abs(yon[1])>.95?sag:ust),yon)),y=dis(yon,x)
      once=y
      const t=dizi(4,j=>git(git(q,x,r*cos(j*PI/2)),y,r*sin(j*PI/2)))
      if(alt)for(let j=0;j<4;j++)dort(m,alt[j],alt[(j+1)%4],t[(j+1)%4],t[j])
      alt=t
    }
  }
  function bitir(){
    const g=new T.Group()
    for(const [m,{p,n}] of maddeler){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
      geo.setAttribute('normal',new T.Float32BufferAttribute(n,3))
      g.add(new T.Mesh(geo,m))
    }
    return g
  }
  return {uc,dort,levha,blok,mil,halka,kablo,bitir,eklem}
}

function kaplama(){
  const boya=(k,r,f,e=0)=>mal(k,r,f,'',e)
  return {
    petek:boya(0x111d36,.41,.4), karbon:boya(0x141923,.38,.29), siyah:boya(0x080d14,.66,.12),
    aluminyum:boya(0xb6c3cf,.27,.56), beyaz:boya(0xf3eee3,.32,.32), inci:boya(0xd4dee5,.32,.38),
    yarim:boya(0x9698a3,.31,.47), titanyum:boya(0x65717e,.23,.62), celik:boya(0x3a414f,.31,.51),
    pirinc:boya(0xd47722,.28,.47), bakir:boya(0x9e4821,.31,.45), bakla:boya(0xf3aa22,.24,.51,.065),
    altin:[0xffc63e,0xf6a426,0xe69016,0xc67a15,0xffde65,0xf6b448].map(c=>boya(c,.27,.52,.048)),
    kablo:boya(0xc54119,.43,.21), tel:boya(0xb3c6dc,.24,.44), iz:boya(0x5175a9,.24,.43,.105),
    pil:[0x1247a6,0x112e80,0x214fcc,0x163cab,0x0c236e,0x2553c1].map(c=>boya(c,.23,.29,.182)),
    maske:boya(0x0a1943,.33,.24,.064), bor:boya(0x0487bc,.26,.32,.37),
    kizil:boya(0xff4423,.16,.18,3.72), turkuaz:boya(0x2ed9ff,.14,.13,3.23),
    sinyal:boya(0xffc868,.15,.19,3.43), buz:boya(0xa0edff,.17,.1,2.68)
  }
}

function kanatlar(g,p,az,ras){
  const {blok,mil,dort,levha,kablo}=g
  const c=.87758256,h=.47942554
  const ko=(x,y,z=0)=>[x,-.093+c*y+h*z,-.271-h*y+c*z]
  for(const s of iki){
    // Satıh yönlendirme yatağı. Sarı bilezikler arasında siyah bir mafsal.
    mil(p.celik,ko(s*1.177,0),ko(s*2.364,0),.16,az?5:9)
    mil(p.bakla,ko(s*1.568,0),ko(s*1.984,0),.305,az?5:10,.298,true)
    if(!az){
      for(const x of [1.502,1.777,1.997])mil(p.titanyum,ko(s*x,0),ko(s*(x+.087),0),.337,10,.332,true)
      for(const j of iki){
        mil(p.aluminyum,ko(s*1.966,0),ko(s*2.365,j*1.496),.045,6)
        kablo(j>0?p.kablo:p.karbon,ko(s*1.244,.442*j,.437),ko(s*1.971,.827*j,.677),
          ko(s*2.228,.219*j,.546),ko(s*2.372,.711*j,.023),.029,10)
      }
    }
    const en=2.483,dy=1.867
    for(let k=0;k<3;k++){
      g.eklem(k+1)
      const xc=s*(3.5725+2.593*k)
      const x0=xc-en*.5,x1=xc+en*.5
      if(az){
        // Kanatların iki yüzü aynı camı paylaşır. Kenarlar ince metal şerittir.
        levha(p.pil[k],ko(x0,-dy),ko(x1,-dy),ko(x1,dy),ko(x0,dy),3,4)
        for(let i=1;i<4;i++){
          const y=-dy+dy*i*.5
          dort(p.iz,ko(x0,y-.023,.024),ko(x1,y-.023,.024),ko(x1,y+.023,.024),ko(x0,y+.023,.024))
        }
        levha(p.iz,ko(xc-.026,-dy,.028),ko(xc+.026,-dy,.028),ko(xc+.026,dy,.028),ko(xc-.026,dy,.028),1,2)
        for(const j of iki){
          const y=j*dy
          dort(p.aluminyum,ko(x0,y-.031,-.029),ko(x1,y-.031,-.029),ko(x1,y+.031,.029),ko(x0,y+.031,.029))
          const t=xc+s*(en/2+.055)
          if(k<2)dort(p.pirinc,ko(t-.103,j-.25,.018),ko(t+.103,j-.25,.018),ko(t+.103,j+.25,.018),ko(t-.103,j+.25,.018))
        }
      }else{
        // Her panelde altı sütun, dokuz sıra. Aralarda gümüş bara ve koyu cam boşlukları.
        blok(p.petek,xc,0,-.029,en,dy*2,.095,ko,.89)
        const w=(en-.154)/6,d=(dy*2-.156)/9
        for(let j=0;j<9;j++)for(let i=0;i<6;i++){
          const x=x0+.077+w*i,y=-dy+.078+d*j
          const renk=p.pil[(i*2+j+2*k+(ras()>.65?2:0))%p.pil.length]
          dort(renk,ko(x,y,.021),ko(x+w-.013,y,.021),ko(x+w-.013,y+d-.018,.021),ko(x,y+d-.018,.021))
          const l=ko(x,d*.8+y,.023),m=ko(x+w-.014,d*.8+y,.023)
          dort(p.iz,l,m,git(m,[0,c,-h],.013),git(l,[0,c,-h],.013))
          dort(p.pil[(i+j+k+2)%5],ko(x,y,-.084),ko(x,y+d-.018,-.084),
            ko(x+w-.013,y+d-.018,-.084),ko(x+w-.013,y,-.084))
        }
        for(let i=1;i<6;i++){
          const x=x0+.07+w*i,b=i===3?.02:.008
          levha(i===3?p.bakla:p.iz,ko(x-b,-dy,.025),ko(x+b,-dy,.025),
            ko(x+b,dy,.025),ko(x-b,dy,.025),1,5)
        }
        for(const j of iki){
          blok(p.aluminyum,xc,j*(dy-.031),-.02,en,.062,.143,ko,1.28)
          blok(p.titanyum,xc+j*(en/2-.038),0,-.024,.076,2*dy,.137,ko,1.28)
          const dx=.413*j
          levha(p.pirinc,ko(x0,dx-.009,.032),ko(x1,dx-.009,.032),ko(x1,dx+.009,.032),ko(x0,dx+.009,.032),4)
          mil(p.celik,ko(x0+.045,j*(dy-.054),-.091),ko(x1-.045,-j*(dy-.054),-.091),.026,4,.026,false,5)
        }
        for(const j of iki){
          const t=xc+s*(en/2+.055),q=j*1.309
          if(k===2)continue
          mil(p.bakla,ko(t,q-.24),ko(t,q+.24),.098,6,.098,true)
          mil(p.titanyum,ko(t,q-.068),ko(t,q+.068),.112,6)
        }
      }
    }
    for(const j of iki){
      blok(j*s>0?p.turkuaz:p.kizil,9.916*s,1.789*j,.022,.168,.156,.167,ko)
    }
    g.eklem(0)
  }
}

// Isı yalıtımının yorgan gibi kabaran, kenarlarda sıkışan dilimleri.
function folyo(g,p,ras,ko,w,h,u,v){
  const dx=w/u,dy=h/v
  for(let j=0;j<v;j++)for(let i=0;i<u;i++){
    const x=i*dx-w/2+.012,y=j*dy-h/2+.012
    const e=dx-.024,f=dy-.024
    const k=ko(x+e*(.305+.398*ras()),y+f*(.303+.386*ras()),.045+ras()*.077)
    const q=[ko(x,y,0),ko(x+e*.51,y+.01,ras()*.036),ko(x+e,y,0),ko(x+e-.01,y+f*.53,ras()*.039),
      ko(x+e,y+f,0),ko(x+e*.436,y+f-.008,ras()*.041),ko(x,y+f,0),ko(x+.009,y+f*.51,ras()*.032)]
    const a=Math.floor(ras()*4)
    for(let z=0;z<8;z++)g.uc(p.altin[(a+i+z+(ras()>.63?1:0))%6],k,q[z],q[(z+1)%8])
  }
}

function omurga(g,p,ras,az){
  const {blok,mil,kablo,halka}=g
  if(az){
    blok(p.bakla,0,0,0,2.736,3.21,2.164,birim,1.58)
    blok(p.titanyum,0,0,-1.263,1.792,2.422,.43,birim,1.214)
    for(const y of [-1.51,0,1.51])for(const s of iki){
      g.dort(p.pirinc,[-1.373*s,y-.051,s*1.089],[1.373*s,y-.051,s*1.089],
        [1.373*s,y+.051,s*1.089],[-1.373*s,y+.051,s*1.089])
    }
    return
  }
  blok(p.pirinc,0,0,0,2.696,3.224,2.107,birim,.76)
  for(const s of iki){
    folyo(g,p,ras,eksen([0,0,s*1.054],[0,0,s]),2.624,3.162,5,7)
    folyo(g,p,ras,eksen([s*1.349,0,0],[s,0,0]),2.034,3.162,4,7)
    const k=eksen([0,s*1.614,0],[0,s,0])
    folyo(g,p,ras,k,2.063,2.633,4,5)
    // Çerçeve, beyaz kilit yüzükleri ve köşe cıvataları.
    for(const j of iki){
      blok(p.titanyum,1.339*s,0,1.034*j,.129,3.36,.117,birim,.88)
      blok(p.aluminyum,1.329*s,1.596*j,0,.136,.122,2.25,birim,.77)
      blok(p.celik,0,1.596*s,1.024*j,2.676,.115,.155,birim,.93)
      for(const y of [-1.441,1.436,.771,-.774]){
        blok(p.beyaz,1.339*s,y,1.037*j,.168,.112,.161)
        mil(p.celik,[1.334*s,y,1.111*j],[1.334*s,y,1.146*j],.041,6,.038,true)
      }
    }
    blok(p.titanyum,0,.052,1.126*s,2.602,.088,.077,birim,.83)
    blok(p.bakla,0,.053,1.173*s,2.322,.034,.017,birim,.83)
    for(const j of iki){
      const x=s*(j>0?1.147:.983)
      kablo(j>0?p.kablo:p.karbon,[x,-1.135,1.06],[x*1.161,-.553,1.623],
        [x*.558,.399,1.429],[x*.594,.665,1.077],.023)
    }
    // İki bağımsız tekerlek motoru ve mafsallı panel aksı.
    const a=eksen([1.286*s,-.093,-.271],[s,0,0])
    halka(a,12,[[.492,0],[.491,.191,p.celik],[.456,.237,p.aluminyum],[.401,.279,p.karbon],
      [.316,.286,p.bakla],[.316,.347,p.titanyum],[0,.348,p.siyah]])
    for(const j of iki){
      blok(p.celik,s*1.396,-.951,j*.657,.182,.622,.391)
      blok(p.beyaz,s*1.493,-.949,j*.657,.047,.559,.353)
      for(let i=0;i<4;i++)blok(p.titanyum,s*1.527,-1.103+i*.111,j*.657,.032,.038,.336)
    }
    const aa=eksen([s*.813,-1.659,-.712],[s*.21,-.973,-.15])
    halka(aa,8,[[.19,0],[.164,.15,p.celik],[.086,.22,p.titanyum],[.168,.363,p.pirinc],
      [.126,.363,p.bakla],[0,.227,p.karbon]])
    const ab=eksen([s*1.309,.797,-.477],[s,.14,-.12])
    halka(ab,8,[[.194,0],[.194,.244,p.pirinc],[.118,.274,p.celik],[.209,.513,p.beyaz],
      [.159,.513,p.titanyum],[0,.261,p.siyah]])
  }
  // Kamera bölmesi ve ısıyı uzaklaştıran paralel kanatlar.
  blok(p.celik,-.582,-.863,1.162,1.125,1.129,.19,birim,.75)
  blok(p.inci,-.582,-.814,1.281,1.032,.92,.101)
  for(let i=0;i<6;i++)blok(p.titanyum,-.565,-1.235+i*.078,1.367,.87,.041,.095)
  const lens=eksen([-.57,-.556,1.29],[0,0,1])
  halka(lens,16,[[.271,0],[.271,.177,p.karbon],[.218,.201,p.aluminyum],[.191,.202,p.bor],
    [.142,.193,p.maske],[.057,.175,p.pil[0]],[0,.18,p.siyah]])
  for(let i=0;i<5;i++)blok(i===0?p.kizil:p.buz,-.956+.196*i,-1.363,1.277,.114,.047,.051)
  blok(p.karbon,0,0,-1.179,1.792,2.442,.116,birim,.86)
  for(let i=0;i<11;i++){
    const x=(i-5)*.151
    blok(p.yarim,x,0,-1.289,.064,2.291,.201,birim,.8)
  }
  for(const s of iki)blok(p.turkuaz,0,s*1.163,-1.327,1.586,.033,.061,birim,.773)
  for(const s of iki){
    kablo(p.celik,[s*.6,-1.179,-1.204],[s*.99,-1.751,-1.792],
      [s*1.627,-1.35,-1.168],[s*1.364,-.857,-.644],.046)
  }
}

// Parabolün içindeki eşmerkezli yüzeyler, yansıtıcının arkasındaki kaburgalar ve besleme çubuğu.
function canak(g,p,o,yon,r,n,az,kucuk=false){
  const {halka,mil}=g
  const c=eksen(o,yon)
  const ko=(x,y,z)=>c(x*r,y*r,z*r)
  const yuk=v=>.313*v*v
  const ic=kucuk?p.bakla:p.beyaz
  const a=az?2:kucuk?4:6
  const kabuk=[[0,-.19],[.159,-.19,p.karbon],[.211,-.076,p.titanyum]]
  for(let j=1;j<=a;j++){
    const v=.211+.789*j/a
    kabuk.push([v,yuk(v)-.053,j%2?p.inci:p.yarim])
  }
  kabuk.push([1.018,.267,p.titanyum],[1.018,.311,p.pirinc],[.97,yuk(.97),p.bakla])
  for(let j=a-1;j>0;j--){
    const v=.97*j/a
    kabuk.push([v,yuk(v),az?ic:kucuk?[ic,p.altin[4],ic,ic]:[p.beyaz,p.beyaz,p.inci,p.beyaz]])
  }
  kabuk.push([0,0,kucuk?p.pirinc:p.inci])
  halka(ko,n,kabuk)
  // Soğuk gölgede kalan kolların her biri çanağın dudağından besleyiciye uzanır.
  for(let i=0;i<3;i++){
    const q=i*tur/3+.577,x=cos(q),y=sin(q)
    mil(p.celik,ko(x*.917,y*.917,yuk(.917)),ko(x*.063,y*.063,.809),r*.014,az?3:5)
    if(!az)mil(p.pirinc,ko(x*.898,y*.898,yuk(.898)),ko(x*.784,y*.784,.326),r*.027,5)
  }
  if(!az){
    const m=kucuk?6:12
    for(let i=0;i<m;i++){
      const q=i*tur/m,x=cos(q),y=sin(q)
      const v=j=>ko(j*x,j*y,yuk(j)-.057)
      mil(p.aluminyum,v(.183),v(.558),r*.017,4)
      mil(p.aluminyum,v(.558),v(.957),r*.017,4)
      mil(p.pirinc,ko(.986*x,.986*y,.247),ko(.986*x,.986*y,.324),.02*r,5,.017*r,true)
    }
    halka(ko,kucuk?8:12,[[.163,-.033],[.14,.074,p.bakla],[.108,.083,p.celik],[0,.083,p.inci]])
  }
  halka(ko,az?5:10,[[0,.652],[.125,.652,p.pirinc],[.069,.761,p.bakla],[.082,.85,p.celik],[.065,.879,p.inci],[0,.879,p.turkuaz]])
}

function itki(g,p,az){
  const ko=eksen([0,-1.537,.043],[0,-1,0])
  if(az){
    g.halka(ko,8,[[.778,.018],[.357,.436,p.celik],[.703,1.307,p.titanyum],[0,1.307,p.maske]])
    return
  }
  g.halka(ko,20,[[.817,.006],[.821,.244,p.titanyum],[.721,.333,p.pirinc],[.516,.444,p.celik],
    [.394,.544,p.karbon],[.377,.631,p.bakla],[.546,.913,[p.titanyum,p.celik]],[.76,1.21,[p.titanyum,p.celik]],
    [.78,1.243,p.celik],[.777,1.304,p.aluminyum],[.678,1.307,p.karbon],[.453,.96,p.celik],
    [.348,.8,p.maske],[.239,.724,p.bor],[.193,.738,p.buz],[0,.67,p.maske]])
  for(let i=0;i<8;i++){
    const a=i*tur/8,x=cos(a),y=sin(a)
    g.mil(p.aluminyum,ko(.736*x,.736*y,.306),ko(.541*x,.541*y,.926),.023,4)
    g.mil(p.pirinc,ko(.499*x,.499*y,.441),ko(.567*x,.567*y,.958),.043,6)
  }
}

function haberlesme(p,az){
  const g=tezgah(),ras=tohumlu(7357)
  const {blok,mil,halka,kablo}=g
  omurga(g,p,ras,az)
  kanatlar(g,p,az,ras)
  itki(g,p,az)
  const q=[-.652,2.011,1.741],yz=bir([-.291,.452,.844])
  const q2=[1.046,-.851,1.505],xz=bir([.561,-.482,.671])
  const ana=git(q,yz,-.256),yardimci=git(q2,xz,-.113)
  mil(p.celik,[-.288,1.454,.873],ana,az?.245:.311,az?5:10,.211)
  mil(p.pirinc,[.852,-.648,1.019],yardimci,.172,az?4:8,.111)
  canak(g,p,q,yz,1.577,az?11:36,az)
  canak(g,p,q2,xz,.749,az?7:20,az,true)
  // Yüksek kazançlı çanağın arkasında telefon ve veri antenleri.
  const tepe=[1.237,3.869,-.254]
  mil(p.aluminyum,[.876,1.536,-.458],tepe,.071,az?4:7,.044)
  mil(p.kizil,tepe,[1.249,4.033,-.243],.084,az?4:7,.079,true)
  mil(p.titanyum,[-1.174,1.613,-.662],[-1.877,3.325,-.89],.079,az?4:7,.051)
  if(az)return g.bitir()
  for(const s of iki){
    const ger=[s*.815,1.51,-.948]
    mil(p.bakla,ger,[s*.815,1.837,-.942],.139,8,.094,true)
    mil(p.celik,[s*.815,1.794,-.94],[s*1.53,2.907,-.728],.041,5,.022,true)
    mil(p.sinyal,[s*1.527,2.892,-.729],[s*1.57,2.974,-.718],.043,6,.032,true)
    mil(p.celik,[s*.968,1.376,1.085],ana,.056,6)
    kablo(p.bakir,[s*.898,1.119,1.071],[s*.861,1.673,1.444],
      [s*.504,1.577,1.391],ana,.041)
    blok(p.inci,.862*s,.879,-1.217,.199,.197,.193)
  }
  const ko=eksen([-.158,1.611,-.178],[0,1,0])
  halka(ko,12,[[.538,.002],[.538,.173,p.celik],[.471,.192,p.beyaz],[.248,.284,p.bakla],
    [.214,.458,p.titanyum],[.158,.526,p.inci],[0,.526,p.aluminyum]])
  for(let i=0;i<6;i++){
    const y=2.171+.226*i,x=1.021+(y-2.171)*.156,z=-.402+(y-2.171)*.088
    mil(i%2?p.pirinc:p.inci,[x-.289,y,z],[x+.271,y,z],.027,5)
  }
  mil(p.pirinc,[-1.876,3.325,-.89],[-2.01,3.645,-.932],.103,7,.081,true)
  mil(p.turkuaz,[-2.01,3.645,-.932],[-2.043,3.721,-.942],.073,6,.063,true)
  for(const s of iki){
    const ko=eksen([s*1.246,-1.456,s*.149],[s*.337,-.899,.141])
    halka(ko,9,[[.17,.005],[.171,.227,p.inci],[.109,.282,p.pirinc],[.199,.432,p.celik],[.169,.435,p.aluminyum],[0,.311,p.siyah]])
    mil(p.bakla,[s*1.287,-1.474,.316],[s*1.64,-1.931,.444],.052,5,.031)
    mil(p.sinyal,[s*1.64,-1.931,.444],[s*1.702,-2.006,.472],.063,6,.057,true)
  }
  return g.bitir()
}

function kesif(p){
  const g=tezgah(),ras=tohumlu(415)
  const {mil,blok,halka,kablo,dort,levha}=g
  const z=bir([0,.346,.939])
  const ko=eksen([0,0,0],z)
  // Basık, sekizgen ana şasi ve çevresindeki asimetrik ölçüm araçları.
  halka(ko,8,[[0,-.646],[.752,-.646,p.karbon],[.94,-.499,p.aluminyum],[.963,-.427,p.celik],
    [.963,.411,[p.bakla,p.pirinc,p.altin[4],p.bakir]],[.96,.456,p.inci],[.812,.526,p.bakla],[0,.526,p.karbon]],PI/8)
  for(let j=0;j<8;j++){
    const a=j*tur/8
    const yuz=(x,y,t)=>ko((.894+t)*cos(a)-x*sin(a),(.894+t)*sin(a)+x*cos(a),y)
    folyo(g,p,ras,yuz,.667,.766,2,2)
  }
  halka(ko,18,[[.729,.53],[.742,.577,p.inci],[.721,.659,p.titanyum],[.619,.668,p.celik],
    [.545,.701,p.turkuaz],[.52,.768,p.karbon],[.496,1.181,p.inci],[.625,1.264,p.celik],
    [.623,1.351,p.aluminyum],[.53,1.353,p.karbon],[.462,1.326,p.bor],[.388,1.242,p.maske],
    [.269,1.227,p.pil[1]],[.118,1.251,p.bor],[0,1.26,p.turkuaz]])
  const arka=(a,b,c)=>ko(-a,b,-c)
  halka(arka,12,[[.421,.606],[.284,.816,p.celik],[.425,1.154,p.titanyum],[.347,1.157,p.inci],
    [.273,1.022,p.bor],[0,.882,p.buz]])
  // Üç kol yay gibi dışarı açılır. Kanatların içi, şasinin altından bakınca da okunur.
  for(let i=0;i<3;i++){
    const a=tur*i/3,l=[cos(a),sin(a)],u=[-sin(a),cos(a)]
    const kol=(x,r,h=0)=>ko(l[0]*x+u[0]*r,l[1]*x+u[1]*r,h)
    mil(p.titanyum,kol(0,.778),kol(0,1.579),.105,7)
    mil(p.bakla,kol(-.361,1.173),kol(.361,1.173),.079,6,.079,true)
    const en=r=>.318+.216*(r-1.425)
    for(const s of iki){
      mil(p.aluminyum,kol(s*.318,1.425),kol(s*.775,3.562),.048,4,.048,false,2)
      mil(p.celik,kol(0,.993),kol(s*.318,1.425),.036,4)
      mil(p.pirinc,kol(s*.318,1.425),kol(s*.299,1.504),.081,5,.062)
    }
    for(let j=0;j<5;j++){
      const a=1.425+j*.421,b=a+.42,w=en(a),v=en(b)
      dort(p.petek,kol(-w,a),kol(w,a),kol(v,b),kol(-v,b))
      for(let k=-2;k<2;k++){
        const c=k/2+.022,d=(k+1)/2-.022
        const A=kol(w*c,a+.013,.015),B=kol(w*d,a+.013,.015)
        const C=kol(v*d,b-.017,.015),D=kol(v*c,b-.017,.015)
        dort(p.pil[(j+i+k+6)%6],A,B,C,D)
        dort(p.iz,kol(w*c,a+.043,.018),kol(w*d,a+.043,.018),kol(w*d,a+.057,.018),kol(w*c,a+.057,.018))
        dort(p.pil[(j+i+k+5)%6],kol(w*c,a+.013,-.013),kol(v*c,b-.017,-.013),
          kol(v*d,b-.017,-.013),kol(w*d,a+.013,-.013))
      }
      mil(p.iz,kol(-v,b),kol(v,b),.02,4)
    }
    blok(p.pirinc,0,3.565,.026,1.591,.083,.095,kol)
    blok(i===0?p.kizil:p.buz,0,3.565,.096,.403,.091,.073,kol)
    for(const s of iki)mil(p.celik,kol(s*.764,3.551,-.043),kol(-s*.299,1.403,-.047),.024,4,.024,false,3)
    kablo(p.kablo,kol(.137,.797,.281),kol(.36,1.206,.588),
      kol(.054,1.415,.227),kol(.119,1.567,0),.024,6)
    // Açıkta kalan gövde yüzeylerine bağlanan krom sensörler.
    const e=tur*(i+.5)/3,v=[cos(e),sin(e)],w=[-sin(e),cos(e)]
    const d=(a,b,c)=>ko(v[0]*a+w[0]*b,v[1]*a+w[1]*b,c)
    mil(p.celik,d(0,.788,0),d(0,1.439,.029),.054,5)
    mil(p.altin[i],d(0,1.048,.014),d(0,1.516,.043),.224,8,.168,true)
    for(let j=0;j<3;j++)mil(p.celik,d(0,1.119+.109*j,.028),d(0,1.144+.109*j,.028),.244-.017*j,6)
    const kord=eksen(d(0,1.509,.037),fark(d(0,2.49,.037),d(0,1.509,.037)))
    halka(kord,6,[[.191,.018],[.085,.153,p.inci],[.077,.432,p.titanyum],[0,.462,p.sinyal]])
    for(const s of iki)blok(p.altin[Math.floor(ras()*6)],s*.461,.799,.23,.147,.103,.319,d)
  }
  const a=ko(.738,.526,-.224),b=ko(2.537,1.695,-.749)
  mil(p.beyaz,a,b,.039,6,.021)
  mil(p.kizil,b,git(b,sag,.131),.06,6,.046,true)
  return g.bitir()
}

export function uydular(){
  const p=kaplama()
  return {uydu:haberlesme(p,false),uyduAz:haberlesme(p,true),sonda:kesif(p)}
}
