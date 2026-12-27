import * as T from 'three'
import {mal,PI,TAU} from './bicim.js'

const {sin,cos}=Math
const iki=[-1,1]
const mermer=0xe7dcc6, acik=0xf9edcc, kufeki=0xc6b699, keten=0xc2b9a8
const tugla=0xb36951, gulk=0xcb8262, kum=0xd7b587
const kursun=0x647079, mavi=0x536573, golge=0x3b454d, carsi=0x875e43
const esmer=0x24282e, bakir=0xecac42, bal=0xffb75c, kehribar=0xffcd72

// Ortak yüz tipleri. Kubbe ve kemerler aynı eksen takımında yerel olarak tekrar edilir.
function yapi(){
  const palet={
    tas:mal(0xffffff,.86,0,'tas'),
    siva:mal(0xffffff,.81),
    metal:mal(0xffffff,.49,.31),
    altin:mal(0xffffff,.32,.64,'',.15),
    cam:mal(0xffffff,.22,.24),
    aydin:mal(0xffffff,.71,.03,'',.162),
    lamba:mal(0xffffff,.43,.08,'',1.18)
  }
  const kaplar={},renkler=new Map()
  let x0=0,z0=0,a0=0,c=1,s=0
  function yer(x,z,a,kur){
    const X=x0,Z=z0,A=a0,C=c,S=s
    x0+=x*c+z*s
    z0+=z*c-x*s
    a0+=a
    c=cos(a0)
    s=sin(a0)
    kur()
    x0=X;z0=Z;a0=A;c=C;s=S
  }
  function yuz(t,renk,p,q,r,v){
    const k=kaplar[t]??(kaplar[t]={p:[],n:[],c:[],i:[]})
    if(!renkler.has(renk))renkler.set(renk,new T.Color(renk))
    const ton=renkler.get(renk),j=k.p.length/3
    const ax=q[0]-p[0],ay=q[1]-p[1],az=q[2]-p[2]
    const bx=r[0]-p[0],by=r[1]-p[1],bz=r[2]-p[2]
    const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx
    const carpan=1/(Math.hypot(nx,ny,nz)||1)
    for(const [x,y,z,g=1,u=nx*carpan,w=ny*carpan,l=nz*carpan] of v?[p,q,r,v]:[p,q,r]){
      k.p.push(x0+c*x+s*z,y,z0-s*x+c*z)
      k.n.push(c*u+s*l,w,-s*u+c*l)
      k.c.push(ton.r*g,ton.g*g,ton.b*g)
    }
    k.i.push(j,j+1,j+2)
    if(v)k.i.push(j,j+2,j+3)
  }
  function panel(t,c,x,y,z,w,h,u=1,v=1){
    const a=x-w/2,b=x+w/2,d=y-h/2,e=y+h/2
    yuz(t,c,[a,d,z,u],[b,d,z,u],[b,e,z,v],[a,e,z,v])
  }
  // Uzun döşemeler ve cepheler yıkılırken tek parça kalmasın.
  function plak(t,c,A,B,C,D,w,h){
    const n=Math.ceil(w/23.5),m=Math.ceil(h/23.5)
    if((n===1&&m===1)||w*h<122){yuz(t,c,A,B,C,D);return}
    function p(j,l){
      const u=j/n,v=l/m
      return [
        A[0]+(B[0]-A[0])*u+(D[0]-A[0])*v,
        A[1]+(B[1]-A[1])*u+(D[1]-A[1])*v,
        A[2]+(B[2]-A[2])*u+(D[2]-A[2])*v,
        (A[3]??1)*(1-v)+(D[3]??1)*v
      ]
    }
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)yuz(t,c,p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1))
  }
  // Bitişik kütlelerde görünmeyen arka ve alt yüzleri kaldırabilmek için.
  function kutu(t,c,x,y,z,w,h,d,yan=2){
    const a=x-w/2,b=x+w/2,u=y-h/2,v=y+h/2,m=z-d/2,n=z+d/2
    plak(t,c,[a,u,n,.819],[b,u,n,.819],[b,v,n],[a,v,n],w,h)
    if(yan===2)plak(t,c,[b,u,m,.819],[a,u,m,.819],[a,v,m],[b,v,m],w,h)
    plak(t,c,[a,u,m,.839],[a,u,n,.839],[a,v,n],[a,v,m],d,h)
    plak(t,c,[b,u,n,.839],[b,u,m,.839],[b,v,m],[b,v,n],d,h)
    plak(t,c,[a,v,n],[b,v,n],[b,v,m],[a,v,m],w,d)
    if(yan>0)plak(t,c,[a,u,m,.55],[b,u,m,.55],[b,u,n,.55],[a,u,n,.55],w,d)
  }
  function ciz(t,c,x,y,u,v,z,w){
    const d=w*.5/Math.hypot(u-x,v-y),a=(v-y)*d,b=(x-u)*d
    yuz(t,c,[x+a,y+b,z],[u+a,v+b,z],[u-a,v-b,z],[x-a,y-b,z])
  }
  // Düşey eksende profil döndürme. Yarım kubbe ve kasnaklar dışa bakan +Z yarısında kalır.
  function torna(t,c,n,kesit,aci=TAU,bas=-aci/2){
    for(let k=1;k<kesit.length;k++){
      const [a,h,s]=kesit[k-1],[b,H,u]=kesit[k]
      for(let j=0;j<n;j++){
        const q=bas+aci*j/n,r=bas+aci*(j+1)/n
        const A=[a*sin(q),h,a*cos(q),s],B=[a*sin(r),h,a*cos(r),s]
        const C=[b*sin(r),H,b*cos(r),u],D=[b*sin(q),H,b*cos(q),u]
        if(a===0)yuz(t,c,A,C,D)
        else if(b===0)yuz(t,c,A,B,C)
        else yuz(t,c,A,B,C,D)
      }
    }
  }
  function kubbe(y,r,h,n,k,c,aci=TAU,damar=0){
    // Basık kubbenin normali elipsin iki ekseninden türetilir.
    function p(a,b,g,o=0){
      const m=sin(b),q=cos(b),u=sin(a),v=cos(a)
      const w=(q*h),z=m*r,f=1/Math.hypot(w,z)
      return [(r+o)*q*u,y+(h+o)*m,(r+o)*q*v,g,u*w*f,z*f,v*w*f]
    }
    for(let i=0;i<n;i++){
      const a=aci*(i/n-.5),b=aci*((i+1)/n-.5),parlak=i%3===0?.939:1
      for(let j=0;j<k;j++){
        const m=PI*.5*j/k,q=PI*.5*(j+1)/k
        const alt=parlak*(.83+.17*j/k)
        yuz('metal',c,p(a,m,alt),p(b,m,parlak),p(b,q,parlak),j+1===k?undefined:p(a,q,parlak*.98))
        if(damar&&i%damar===0&&j+1<k){
          const e=.069*aci/n,t=r*.0067
          yuz('metal',0x8f989e,p(a-e,m,.64,t),p(a+e,m,1.26,t),p(a+e,q,1.22,t),p(a-e,q,.7,t))
        }
      }
    }
  }
  function alem(y,b,n=6){
    torna('altin',bakir,n,[[.134*b,y-.033*b],[.149*b,y+.147*b],[.061*b,y+.292*b],
      [.104*b,y+.497*b],[.038*b,y+.621*b],[0,y+b]])
  }
  function kemer(x,y,z,w,h,k=.14,renk=kufeki,ic=esmer,n=5,sicak=false,detay=false){
    const a=w*.5, yay=Math.min(a,h*.43),b=y+h-yay
    const t=sicak?'aydin':'cam'
    panel(t,ic,x,(y+b)*.5,z,w,b-y,.52,1.11)
    if(k>0)for(const s of iki)panel('tas',renk,x+s*(a+k*.5),(y+b)*.5,z+.014,k,b-y,.81,1)
    function e(j,o,d,g=1){return [x+(a+o)*cos(j*PI/n),b+(yay+o)*sin(j*PI/n),z+d,g]}
    for(let j=0;j<n;j++){
      yuz(t,ic,[x,b,z],e(j,0,0),e(j+1,0,0))
      if(k>0)yuz('tas',renk,e(j,0,.014,.75),e(j,k,.019,j%2?.814:1),
        e(j+1,k,.019,j%2?.908:1.09),e(j+1,0,.014,.78))
    }
    if(detay){
      panel('metal',golge,x,b,z+.033,w,.067)
      panel('metal',golge,x,y+h*.5,z+.031,.073,h)
      panel('metal',golge,x,y+(b-y)*.512,z+.023,w,.062)
      for(const s of iki)ciz('metal',golge,x,b,x+s*a*.71,b+yay*.707,z+.035,.05)
    }
  }
  function kasnak(y,r,h,n,adet,c=mermer,aci=TAU,k=.0){
    torna('tas',c,n,[[r*.995,y,.74],[r,y+h]],aci)
    for(let i=0;i<adet;i++){
      const a=aci*((i+.5)/adet-.5)
      yer(sin(a)*(r+.031),cos(a)*(r+.031),a,()=>{
        const w=Math.min(.43*aci*r/adet,h*.448)
        const isik=i%3===1
        kemer(0,y+h*.095,.018,w,h*.818,k,c,isik?bal:esmer,3,isik)
      })
    }
  }
  function bitir(){
    const g=new T.Group()
    for(const [tip,k] of Object.entries(kaplar)){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(k.p,3))
      geo.setAttribute('normal',new T.Float32BufferAttribute(k.n,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(k.c,3))
      geo.setIndex(k.i)
      palet[tip].vertexColors=true
      g.add(new T.Mesh(geo,palet[tip]))
    }
    return g
  }
  return {yer,yuz,panel,kutu,ciz,torna,kubbe,alem,kemer,kasnak,bitir}
}

// Şerefe sayısına göre ince taş gövde, mukarnas ve kurşun külah kesitleri.
function minare(b,x,z,H,R,adet,renk=mermer,n=12,ivme=1){
  const {yer,torna,kutu,panel,yuz}=b
  yer(x,z,0,()=>{
    const y=H*.148
    const taslak=H*.796
    kutu('tas',renk,0,y*.5,0,R*2.595,y,R*2.595)
    kutu('tas',kufeki,0,y-.187,0,R*2.767,.376,R*2.767)
    const kes=[[1.329*R,y,.75],[R*.999,y+.065*H],[R*.967,y+.171*H,.92]]
    const sira=adet===3?[.423,.565,.707]:adet===2?[.546,.706]:[.659]
    const ser=[]
    const rr=t=>R*(1.126-.456*t)
    for(const p of sira){
      const h=p*H,r=rr(p),k=R*ivme
      kes.push([r,h-1.22*k,.86],[r*1.076,h-1.033*k,.56],[r+.509*k,h-.706*k,.64],
        [r+.815*k,h-.336*k],[r+.841*k,h-.166*k],[r+.805*k,h-.089*k,.8],[r+.814*k,h+.534*k],
        [r+.898*k,h+.631*k],[r,h+.665*k,.71])
      ser.push([h,r,k])
    }
    kes.push([.744*R,taslak-.031*H],[.824*R,taslak-.018*H],[.816*R,taslak])
    torna('tas',renk,n,kes)
    for(const [h,r,k] of ser){
      torna('lamba',0xe39f48,n,[[r+.823*k,h+.401*k],[r+.826*k,h+.466*k]])
      for(let j=0;j<n;j++){
        const a=TAU*(j+.5)/n
        yer(0,0,a,()=>{
          const d=r+.818*k
          panel('tas',0x92735c,0,h+.186*k,d,.277*k,.244*k)
          yuz('aydin',kum,[-.228*k,h-.386*k,d],[.228*k,h-.386*k,d],[0,h-1.035*k,r+.132*k,.61])
        })
      }
    }
    for(let j=0;j<n;j++){
      const a=j*TAU/n
      yer(0,0,a,()=>{
        const h=y+.065*H,p=H*sira[0]-1.173*R*ivme
        const q=rr(sira[0])+.012
        yuz('tas',renk,[-.078*R,h,R,1.024],[.078*R,h,R,.58],[.078*R,p,q,.58],[-.078*R,p,q,1.024])
        if(j%2===0)panel('cam',esmer,0,H*.748,R*.8,.247*R,.962*R)
      })
    }
    torna('metal',mavi,n,[[.773*R,taslak-.041],[.924*R,taslak+.173],[.152*R,H*.956]])
    torna('altin',bakir,6,[[.164*R,H*.953],[.161*R,H*.968],[.061*R,H*.979],[0,H]])
  })
}

function ayasofya(){
  const b=yapi(),{yer,yuz,panel,kutu,torna,kubbe,alem,kemer,kasnak}=b
  // Tuğla örgülü ana salon, ön avluya açılan narteks ve payanda kütleleri.
  kutu('tas',kufeki,0,.797,0,65.084,1.594,76.3)
  kutu('siva',0xca866d,0,9.018,0,62.178,18.036,74.534)
  kutu('tas',tugla,0,17.967,0,62.932,.538,74.915)
  kutu('metal',mavi,0,18.414,0,63.018,.364,75.021)
  kutu('siva',0xcd896a,0,22.59,0,46.495,8.617,54.683)
  kutu('metal',kursun,0,27.066,0,46.722,.529,55.028)
  kutu('siva',gulk,0,30.728,0,31.418,15.52,32.404)
  for(let q=0;q<4;q++)yer(0,0,q*PI*.5,()=>{
    const d=q%2?31.089:37.267
    const n=q%2?13:11
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*5.206
      const isik=(j*7+q)%4===0
      kemer(x,3.07,d+.064,1.847,5.439,.281,kum,isik?0xe09c57:esmer,4,isik)
      kemer(x,11.104,d+.082,2.321,4.79,.243,kum,0x463933,4)
    }
    for(const h of [2.29,9.671,16.614]){
      panel('tas',mermer,0,h,d+.109,n*5.194,.274)
      panel('tas',tugla,0,h-.269,d+.089,n*5.194,.236)
    }
  })
  for(const s of iki){
    // Payandaların arasındaki iki geniş tuğla kemer ve üç sıra pencere.
    yer(0,0,s*PI*.5,()=>{
      const z=23.371,r=15.738,y=24.086
      const p=(i,r,z,g)=>[cos(PI*i/24)*r,y+sin(PI*i/24)*r,z,g]
      for(let j=0;j<24;j++){
        yuz('siva',0xcd886a,[0,y,z],p(j,r,z),p(j+1,r,z))
        yuz('tas',kum,p(j,r-.585,z+.091,.71),p(j,r+.18,z+.316),p(j+1,r+.18,z+.316),p(j+1,r-.585,z+.091,.83))
        yuz('tas',tugla,p(j,r+.18,z+.316),p(j,r+1.036,z+.446),p(j+1,r+1.036,z+.446),p(j+1,r+.18,z+.316))
        yuz('metal',mavi,p(j,r+1.036,z+.446),p(j,r+1.036,0),p(j+1,r+1.036,0),p(j+1,r+1.036,z+.446))
      }
      for(let j=0;j<3;j++){
        const m=[9,7,5][j]
        for(let k=0;k<m;k++){
          const x=(k-(m-1)*.5)*3.053
          const l=(k+j)%4===0
          kemer(x,24.218+j*4.456,z+.073,1.76,j===2?3.798:3.558,.19,kum,l?0xe2a452:0x312725,5,l)
        }
      }
      for(let j=-2;j<=2;j++){
        const x=j*12.995
        const bord=Math.abs(j)===1
        const h=bord?34.467:24.773,d=bord?35.645:34.947
        kutu('siva',bord?0xd4947b:0xcf8a68,x,9.55,31.718,bord?5.673:4.24,19.1,d*2-63.436)
        for(const a of iki){
          const t=x+a*(bord?2.837:2.12)
          yuz('tas',gulk,[t,18.816,d],[t,18.816,23.121],[t,h,23.121],[t,19.595,d])
        }
        const u=bord?2.837:2.12
        yuz('metal',kursun,[x-u,19.595,d],[x+u,19.595,d],[x+u,h,23.121],[x-u,h,23.121])
        panel('tas',kum,x,19.327,d,u*2,.571)
        kemer(x,6.177,d+.056,1.106,4.903,.182,kum,esmer,4)
      }
    })
    // Doğu ve batı yarım kubbeleri, altlarında üç daha küçük eksedra.
    yer(0,16.161*s,s===1?0:PI,()=>{
      torna('siva',0xc88769,22,[[15.531,18.207,.805],[15.578,23.738]],PI)
      kasnak(23.693,15.684,4.416,22,15,0xd6987d,PI,.095)
      torna('aydin',kum,22,[[15.733,27.87],[15.898,28.15]],PI)
      kubbe(28.11,15.844,10.846,22,6,mavi,PI,2)
      for(const j of iki)yer(13.662*j,7.917,j*.751,()=>{
        kasnak(18.211,8.456,4.313,12,7,0xcc846b,PI,.134)
        kubbe(22.522,8.628,6.695,12,4,kursun,PI,2)
      })
      yer(0,14.453,0,()=>{
        torna('siva',gulk,12,[[7.234,8.171],[7.233,21.554]],PI)
        kasnak(19.105,7.378,3.743,12,7,tugla,PI,.1)
        kubbe(22.846,7.475,5.279,12,4,mavi,PI,2)
      })
    })
  }
  // Dört köşe kulesi ve ana gövdenin payandaları.
  for(const x of iki)for(const z of iki)yer(x*17.984,z*16.869,0,()=>{
    kutu('siva',0xd89979,0,31.335,0,5.691,12.504,5.949)
    kutu('tas',kum,0,37.637,0,5.988,.457,6.341)
    kutu('tas',tugla,0,38.664,0,4.126,1.683,4.466)
    torna('tas',kum,8,[[2.371,39.329],[2.409,40.221]])
    torna('metal',mavi,8,[[2.724,40.221],[.399,43.219],[0,43.485]])
    for(const s of iki)yer(0,0,s*PI*.5,()=>kemer(0,32.01,2.889,1.071,3.873,.12,kum,esmer,5))
  })

  kutu('tas',0xcda47e,0,5.856,40.264,59.875,11.712,6.249)
  kutu('metal',mavi,0,11.795,40.302,60.357,.472,6.877)
  for(let j=-4;j<=4;j++){
    const a=j*6.309
    kemer(a,.864,43.469,3.957,7.221,.438,mermer,j%2?0x49382d:0xcd8a45,6,j%2===0)
    kutu('tas',kufeki,a+2.971,5.614,43.738,.986,11.228,.773)
  }
  for(let j=-3;j<=3;j++)yer(j*7.462,40.414,0,()=>{
    kubbe(12.006,3.32,2.073,10,3,kursun)
  })
  // Pencere kuşağı, kırk kaburgalı basık ana kubbe ve alem.
  kasnak(38.225,16.339,4.037,40,40,kum,TAU,.108)
  torna('metal',golge,40,[[16.391,42.089],[16.622,42.358]])
  torna('aydin',0xd5a166,40,[[16.586,42.286],[16.625,42.501]])
  kubbe(42.382,16.504,13.153,40,8,kursun,TAU,1)
  alem(55.479,3.216,10)
  // Bir tuğla, bir ince kesme taş ve iki daha kalın taş minare.
  minare(b,-34.456,-33.321,61.997,1.945,1,tugla,14)
  minare(b,34.338,-33.027,63.662,1.735,1,mermer,16)
  for(const s of iki)minare(b,34.944*s,33.179,63.265,2.316,1,0xe0cfaf,14)
  return b.bitir()
}

function sultanahmet(){
  const b=yapi(),{yer,yuz,panel,kutu,torna,kubbe,alem,kemer,kasnak}=b
  // Ana ibadet mekânı ve avluyu birlikte taşıyan kademeli taş podyum.
  kutu('tas',0xab9f8d,0,.634,28.339,69.238,1.268,120.36)
  kutu('tas',mermer,0,1.386,28.333,68.065,.332,119.242)
  kutu('tas',keten,0,9.725,0,61.224,16.421,56.742)
  kutu('tas',mermer,0,17.884,0,61.738,.506,57.079)
  kutu('metal',mavi,0,18.274,0,62.024,.327,57.431)
  kutu('tas',keten,0,20.413,0,46.701,5.226,46.701)
  kutu('tas',0xdbd1bb,0,25.533,0,21.536,13.594,21.536)

  function cephesi(d,w,kapili){
    for(let j=-4;j<=4;j++){
      const x=w*j/9
      for(let k=0;k<2;k++){
        const a=k*.654+1.741,l=(j*3+k+1)%4===0
        kemer(x,3.814+6.121*k,d+.078,a,k===0?3.956:5.488,.234,mermer,l?0xe0a657:esmer,4,l)
      }
      if(j%2===0){
        kutu('tas',0xd8cbb5,x-2.625,9.64,d+.416,1.17,16.117,1.126,0)
        kutu('tas',mermer,x-2.625,17.342,d+.537,1.504,.449,1.523,0)
      }
    }
    kutu('tas',mermer,0,8.816,d+.161,w,.465,.728,1)
    kutu('aydin',0xdbb576,0,17.049,d+.114,w,.204,.439,1)
    if(kapili){
      kutu('tas',mermer,0,7.291,d+.941,8.21,11.965,2.332)
      kemer(0,1.565,d+2.18,4.236,9.193,.591,kufeki,carsi,8)
      kutu('tas',kufeki,0,13.362,d+.845,8.773,.43,2.997)
    }
  }
  for(let j=0;j<4;j++)yer(0,0,j*PI/2,()=>{
    const d=j%2?30.612:28.371
    cephesi(d,j%2?56.465:61.072,j!==2)
    // Dört yarım kubbe, ikişer yan eksedra ve düzlem değiştiren kasnaklar.
    yer(0,10.361,0,()=>{
      kasnak(20.185,12.593,4.231,14,9,0xd9cdb6,PI)
      torna('aydin',0xe7c889,14,[[12.603,24.216],[12.861,24.475]],PI)
      kubbe(24.448,12.804,8.074,14,5,mavi,PI,2)
    })
    for(const s of iki){
      yer(8.052*s,19.865,s*.536,()=>{
        kasnak(17.218,7.03,3.432,8,5,keten,PI)
        kubbe(20.645,7.173,5.63,8,4,kursun,PI)
      })
    }
    yer(18.924,18.924,0,()=>{
      torna('tas',0xd6ccb5,12,[[7.172,18.083],[7.172,21.031]])
      kasnak(20.033,7.281,2.038,12,10,mermer)
      kubbe(22.038,7.451,5.283,14,4,mavi,TAU,2)
      alem(27.283,1.449,5)
    })
    // Ağırlık kuleleri ana kubbeyi dört köşeden çerçeveler.
    yer(10.658,10.658,0,()=>{
      torna('tas',0xd1c2a6,8,[[2.112,20.738],[2.124,31.36],[2.492,31.536],[2.463,31.794],[1.994,31.97],[2.016,34.11]])
      kubbe(34.104,2.259,1.871,8,3,mavi)
      alem(35.913,1.186,4)
    })
  })
  kasnak(30.814,12.481,3.882,24,28,mermer)
  torna('aydin',0xffcd79,24,[[12.572,34.423],[12.767,34.692]])
  kubbe(34.652,12.71,8.516,28,7,mavi,TAU,1)
  alem(43.133,2.57,8)

  // Revakların üzerindeki yirmi altı küçük kubbe.
  const orta=57.264
  function revak(z,genis,n,adim,duvar,kapili){
    if(duvar)kutu('tas',keten,0,4.721,z+2.625,genis,6.408,1.29)
    kutu('tas',mermer,0,8.129,z,genis,.626,7.64)
    kutu('metal',mavi,0,8.52,z,genis,.254,7.82)
    for(let j=0;j<n;j++){
      const x=adim*(j-(n-1)*.5),a=adim*.433
      if(duvar)kemer(x,2.63,z+3.311,1.523,3.877,.114,kufeki,esmer,3)
      yer(x,z,0,()=>{
        kubbe(8.574,a,2.915,8,3,kursun)
        const u=-adim*.5,h=5.574,d=-3.374
        kutu('tas',0xebe0c9,u,3.668,d,.497,4.421,.556)
        kutu('tas',kufeki,u,5.666,d,.814,.536,.799)
        for(let l=0;l<5;l++){
          const p=i=>[a*cos(PI*i/5),h+2.168*sin(PI*i/5),d]
          const c=p(l),f=p(l+1)
          yuz('tas',mermer,c,[c[0],7.896,d],[f[0],7.896,d],f)
        }
      })
    }
    if(kapili){
      kutu('tas',mermer,0,6.815,z+2.636,11.714,10.545,4.38)
      kutu('tas',kufeki,0,12.055,z+2.635,12.143,.534,4.765)
      kemer(0,1.548,z+4.892,5.912,8.786,.617,kufeki,carsi,8)
      for(const s of iki)kutu('tas',acik,4.776*s,7.049,z+4.717,.916,10.892,.764)
      yer(0,z+2.365,0,()=>kubbe(12.257,3.583,2.527,8,3,mavi))
    }
  }
  yer(0,orta,0,()=>{
    revak(25.421,60.352,8,7.544,true,true)
    yer(0,0,PI,()=>revak(25.421,60.352,8,7.544,false,false))
    for(const s of iki)yer(0,0,s*PI*.5,()=>revak(26.467,43.214,5,8.643,true,false))
    // Şadırvan.
    torna('tas',mermer,8,[[4.436,1.492],[4.361,1.963],[3.327,2.036],[3.246,3.112],[3.456,3.258],[3.391,3.421]])
    for(let j=0;j<8;j++)yer(0,0,j*TAU/8,()=>kutu('tas',acik,0,4.53,3.086,.236,2.541,.23))
    torna('metal',mavi,8,[[4.017,5.753],[4.008,5.996],[2.763,6.48]])
    kubbe(6.419,2.93,2.193,8,3,kursun)
    alem(8.55,.888,4)
  })
  for(const s of iki){
    for(const u of iki)minare(b,32.021*s,28.788*u,65.01,1.707,3,mermer,10,.937)
    minare(b,31.893*s,82.642,59.842,1.583,2,mermer,10,.934)
  }
  return b.bitir()
}

function ortakoy(){
  const b=yapi(),{yer,yuz,panel,kutu,ciz,torna,kubbe,alem,kemer}=b
  const kirec=0xf0e7d8, firuze=0x36555c, kusak=0xc9b8a1
  const r=7.165
  // Kıyıya dönük üç cephenin yüksek pencereleri ve kavisli saçakları.
  function pencere(x,w,h,j){
    const z=r+.131,a=w*.5,u=6.102,merkez=h-a
    const isik=j===0
    kemer(x,u,z,w,h-u,.241,mermer,isik?0xb17d4a:0x254552,10,isik,true)
    for(let k=1;k<6;k++){
      const q=PI*k/6
      ciz('metal',golge,x,merkez,x+a*cos(q),merkez+a*sin(q),z+.058,.049)
    }
    for(const s of iki){
      const a=x+w*.249*s
      panel('metal',golge,a,(merkez+u)*.5,z+.052,.049,merkez-u)
      kutu('tas',acik,x+(w*.5+.171)*s,(merkez+u)*.5,z+.065,.182,merkez-u+.121,.196,1)
      kutu('tas',mermer,x+(w*.5+.144)*s,merkez,z+.107,.48,.223,.374,1)
    }
    for(let i=1;i<=3;i++)panel('metal',golge,x,u+(merkez-u)*i*.25,z+.051,w,.073)
    const s=h-.021
    yuz('tas',acik,[x-.194,s-.058,z+.13],[x+.194,s-.058,z+.13],[x+.332,s+.602,z+.263],[x-.332,s+.602,z+.263])
    kutu('tas',mermer,x,u-.136,z+.079,w+.827,.244,.416,1)
    // Alt pencere korkuluğu.
    kemer(x,1.933,z,w-.074,3.29,.199,mermer,0x28363d,7,false,true)
    for(let i=0;i<7;i++)panel('metal',esmer,x+(i-3)*w/7.2,2.798,z+.098,.041,1.62)
    for(const y of [2.082,3.469])panel('metal',golge,x,y,z+.102,w,.052)
    kutu('tas',kusak,x,1.827,z+.094,w+.62,.269,.469,1)
    kutu('aydin',0xe9b861,x,5.475,z+.227,w+.231,.092,.18,1)
  }

  function pilaster(x,y,v,w){
    const z=r+.297
    kutu('tas',mermer,x,(y+v)*.5,z,w,v-y,.593,0)
    panel('tas',kirec,x,(y+v)*.5,z+.309,w*.463,v-y-.196,.66,1.17)
    for(const [d,h,a,c] of [[y+.196,.392,1.47,kusak],[y+.638,.484,1.181,acik],
      [y+.913,.11,1.329,mermer],[v-.578,.401,1.156,acik],[v-.313,.171,1.488,kusak],[v-.109,.236,1.867,mermer]]){
      kutu('tas',c,x,d,z+.083,w*a,h,.844,0)
    }
  }
  function volut(x,y,z,s,k){
    function p(q){
      const a=q*PI*2.014-.52,r=k*(1.12-q)
      return [x+s*cos(a)*r,y+sin(a)*r]
    }
    for(let j=0;j<12;j++){
      const a=p(j/12),v=p((j+1)/12)
      ciz('tas',acik,a[0],a[1],v[0],v[1],z,k*.204)
    }
  }
  function rozet(x,y,z,r){
    for(let j=0;j<16;j++){
      const p=(i,d,k=1)=>[x+r*d*cos(TAU*i/16),y+r*d*sin(TAU*i/16),z+.027*d,k]
      yuz('metal',firuze,[x,y,z],p(j,.712),p(j+1,.712))
      const a=j%2?.963:1.165
      yuz('tas',acik,p(j,.712,.709),p(j,a),p(j+1,j%2?1.165:.963),p(j+1,.712,.782))
    }
  }
  function tac(){
    const z=r+.201
    function p(i,v,d,k=1){
      const a=i/24*2-1,u=Math.abs(a)
      const h=15.675+2.809*(1-u**1.716)**1.643+.146*sin(u*TAU)
      return [a*6.494,h+v,z+d,k]
    }
    for(let j=0;j<24;j++){
      const x=p(j,0,0),u=p(j+1,0,0)
      yuz('siva',kirec,[x[0],15.317,z],[u[0],15.317,z],u,x)
      for(const [v,d,h,f,t,c] of [[-.04,0,.108,.207,'tas',kusak],[.108,.207,.248,.302,'tas',mermer],
        [.248,.302,.317,.324,'aydin',0xf5bd6a],[.317,.324,.436,.351,'tas',acik],
        [.436,.351,.519,.422,'metal',mavi],[.519,.422,.503,-.468,'metal',mavi]]){
        yuz(t,c,p(j,v,d,.72),p(j+1,v,d,.78),p(j+1,h,f),p(j,h,f))
      }
      // Saçağı ortadaki kasnağa bağlayan kurşun kaplama.
      const a=p(j,.503,-.468),b=p(j+1,.503,-.468)
      yuz('metal',kursun,a,b,[b[0]*.681,17.294,4.692],[a[0]*.681,17.294,4.692])
    }
    rozet(0,17.036,z+.098,.846)
    for(const s of iki){
      volut(s*1.672,16.784,z+.127,s,.684)
      volut(s*4.333,14.785,z+.121,s,.52)
      ciz('tas',kusak,s*.53,16.803,s*2.651,16.027,z+.084,.143)
    }
  }
  function cephe(arka){
    const d=r+.072
    for(const y of [1.416,5.558,15.141]){
      kutu('tas',kusak,0,y,d,14.932,.172,.433,0)
      kutu('tas',mermer,0,y+.18,d+.076,15.088,.193,.586,0)
    }
    if(!arka)pencere(0,3.269,15.239,0)
    else kemer(0,10.829,r+.122,3.692,4.098,.265,mermer,0x26393f,9,false,true)
    for(const s of iki){
      if(!arka)pencere(4.177*s,2.164,13.798,1)
      else kemer(4.177*s,10.711,r+.108,2.232,3.339,.209,mermer,esmer,7)
      pilaster(2.222*s,1.433,15.124,.534)
      pilaster(2.779*s,1.433,14.34,.302)
      pilaster(5.794*s,1.433,14.844,.418)
      pilaster(6.417*s,1.433,15.158,.63)
      kutu('tas',mermer,6.976*s,8.731,r,1.017,14.438,1.436,1)
      kutu('tas',kirec,6.976*s,15.592,r,1.383,.581,1.849,1)
      kutu('tas',kusak,6.976*s,15.949,r,1.596,.174,2.051,1)
      kutu('tas',kirec,6.976*s,16.206,r,1.36,.415,1.622,1)
    }
    tac()
  }
  kutu('tas',0xaba093,0,.374,6.934,31.858,.748,35.135)
  kutu('tas',mermer,0,1.117,0,15.689,.749,15.656)
  kutu('siva',0xe8d7bf,0,8.21,0,2*r,14.915,2*r)
  for(let j=0;j<4;j++)yer(0,0,j*PI/2,()=>cephe(j===0))
  // Barok köşe ağırlıkları, kasnak ve kaburgalı merkez kubbesi.
  for(const x of iki)for(const z of iki)yer(x*6.917,z*6.917,0,()=>{
    torna('tas',mermer,8,[[.793,16.293],[.731,16.591],[.878,16.869],[.879,17.062],
      [.62,17.436],[.534,17.895],[.714,18.085],[.736,18.223],[.281,18.638]])
    torna('altin',bakir,6,[[.281,18.581],[.313,18.919],[0,19.219]])
  })
  torna('tas',mermer,24,[[7.04,15.574],[7.135,17.184],[7.362,17.312],[7.387,17.638]])
  torna('metal',golge,24,[[7.381,17.588],[7.488,17.738],[7.334,17.887]])
  kubbe(17.857,7.349,6.701,28,8,0x60717b,TAU,1)
  alem(24.49,2.102,10)

  // Hünkâr kasrı ve iki yan kanadı.
  function kasir(x,z,w,d,h){
    yer(x,z,0,()=>{
      kutu('siva',kirec,0,h/2+.321,0,w,h-.642,d)
      kutu('tas',kusak,0,1.067,0,w+.114,.633,d+.165)
      kutu('tas',mermer,0,h*.521,0,w+.213,.256,d+.204)
      kutu('tas',kusak,0,h-.152,0,w+.363,.228,d+.364)
      kutu('metal',mavi,0,h+.134,0,w+.547,.337,d+.558)
      for(let j=0;j<4;j++)yer(0,0,j*PI/2,()=>{
        const a=j%2?d:w,u=j%2?w:d
        const n=Math.max(2,Math.round(a/2.174)),s=u*.5
        for(let i=0;i<n;i++){
          const q=a*((i+.5)/n-.5)
          for(let l=0;l<2;l++){
            const y=h*(.289+l*.443),b=h*(.26+l*.054)
            panel('tas',kusak,q,y,s+.017,1.307,b+.261)
            panel('cam',i%4===2?0x684833:0x273944,q,y,s+.032,1.069,b,.526,1.243)
            panel('tas',mermer,q,y,s+.049,.07,b)
            panel('tas',mermer,q,y+b*.156,s+.057,1.069,.087)
          }
        }
        for(const l of iki)kutu('tas',mermer,l*(a/2-.193),h*.525,s,.331,h*.919,.234,0)
        const r=a*.5+.293,t=u*.5+.293,v=Math.max(0,(a-u)*.5),q=Math.max(0,(u-a)*.5)
        const A=[-r,h+.296,t],B=[r,h+.296,t],C=[v,h+1.285,q],D=[-v,h+1.285,q]
        if(v===0)yuz('metal',kursun,A,B,C)
        else yuz('metal',kursun,A,B,C,D)
      })
    })
  }
  kasir(0,14.39,23.32,14.688,9.816)
  for(const s of iki)kasir(s*12.259,14.883,5.928,16.594,10.109)
  kutu('tas',mermer,0,4.471,22.628,7.054,7.471,2.287)
  kemer(0,.731,23.838,3.192,6.711,.431,kufeki,carsi,9)
  kutu('tas',kusak,0,8.263,22.607,7.467,.247,2.765)
  for(const s of iki){
    minare(b,s*8.288,7.674,34.547,.916,1,mermer,18,1.096)
    yer(8.288*s,7.674,0,()=>{
      torna('tas',kufeki,16,[[1.215,10.243],[1.487,10.719],[1.416,10.889],[.877,11.617]])
      torna('altin',bakir,18,[[.834,27.331],[.881,27.522]])
    })
  }
  return b.bitir()
}

function camiAz(){
  const b=yapi(),{yer,kutu,panel,torna,kubbe}=b
  kutu('tas',keten,0,5.412,0,19.346,10.824,19.346)
  kutu('tas',mermer,0,10.83,0,19.749,.497,19.749)
  kutu('tas',kufeki,0,12.18,0,12.298,3.727,12.298)
  torna('tas',mermer,12,[[6.34,12.81],[6.373,14.932]])
  kubbe(14.867,6.659,5.048,12,4,mavi)
  torna('altin',bakir,4,[[.329,19.821],[0,21.367]])
  for(let i=0;i<4;i++)yer(0,0,i*PI/2,()=>{
    for(let j=-2;j<=2;j++){
      const k=j===0||j===2
      panel(k?'lamba':'cam',k?0xbc7f37:esmer,j*3.515,6.441,9.694,1.385,4.077)
    }
    yer(0,5.38,0,()=>kubbe(11.045,4.451,3.704,6,3,kursun,PI))
  })
  for(const s of iki)yer(s*10.06,8.192,0,()=>{
    torna('tas',mermer,6,[[1.347,0],[.893,6.341],[.722,19.866],[1.479,20.719],[1.436,21.643],[.689,21.709],[.642,25.186]])
    torna('metal',mavi,6,[[.819,25.149],[0,31.106]])
    torna('lamba',0xecaf55,6,[[1.456,21.254],[1.473,21.503]])
  })
  return b.bitir()
}

export function siluet(){
  return {ayasofya:ayasofya(),sultanahmet:sultanahmet(),ortakoy:ortakoy(),camiAz:camiAz()}
}
