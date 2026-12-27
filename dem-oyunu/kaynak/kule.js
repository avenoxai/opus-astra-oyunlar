import * as T from 'three'
import {mal,tohumlu,PI,TAU} from './bicim.js'

const {sin,cos}=Math
const iki=[-1,1]
const tas=0xd8bf96,beyaz=0xf9e8cc,tugla=0xa45537,demir=0x273039,kursun=0x53616c
const pirinc=0xe0aa50, amber=0xffb958, cam=0x172530, ceviz=0x4e3021

// Aynı taş, demir ya da camdan tüm parçalar için ortak tampon.
function atelye(){
  const palet={
    tas:mal(0xffffff,.86,0,'tas'),siva:mal(0xffffff,.81),
    metal:mal(0xffffff,.41,.47),altin:mal(0xffffff,.29,.68),
    ahsap:mal(0xffffff,.72,0,'ahsap'),cam:mal(0xffffff,.18,.32),
    isik:mal(0xffffff,.28,.06,'',2.28),sicak:mal(0xffffff,.67,0,'',.46)
  }
  const ton=new Map(),veri={}
  let x0=0,z0=0,c=1,s=0
  function eksen(a=0,x=0,z=0){x0=x;z0=z;c=cos(a);s=sin(a)}
  function yuz(t,renk,a,b,d,e){
    const v=veri[t]??(veri[t]={p:[],c:[],i:[]})
    if(!ton.has(renk))ton.set(renk,new T.Color(renk))
    const r=ton.get(renk),j=v.p.length/3
    for(const [x,y,z,k=1] of (e?[a,b,d,e]:[a,b,d])){
      v.p.push(x0+c*x+s*z,y,z0-s*x+c*z)
      v.c.push(k*r.r,k*r.g,k*r.b)
    }
    v.i.push(j,j+1,j+2)
    if(e)v.i.push(j,j+2,j+3)
  }
  function levha(t,c,x,y,z,w,h,k=1,l=1){
    const a=x-w/2,b=x+w/2,u=y-h/2,v=y+h/2
    yuz(t,c,[a,u,z,k],[b,u,z,k],[b,v,z,l],[a,v,z,l])
  }
  function kutu(t,c,x,y,z,w,h,d,arka=true){
    const a=x-w/2,b=x+w/2,u=y-h/2,v=y+h/2,m=z-d/2,n=z+d/2
    levha(t,c,x,y,n,w,h,.86,1)
    if(arka)yuz(t,c,[a,u,m],[a,v,m],[b,v,m],[b,u,m])
    yuz(t,c,[a,u,m],[a,u,n],[a,v,n],[a,v,m])
    yuz(t,c,[b,u,n],[b,u,m],[b,v,m],[b,v,n])
    yuz(t,c,[a,v,n],[b,v,n],[b,v,m],[a,v,m])
    yuz(t,c,[a,u,m],[b,u,m],[b,u,n],[a,u,n])
  }
  function serit(t,c,x,y,u,v,z,w){
    const k=w*.5/Math.hypot(u-x,v-y),dx=k*(v-y),dy=k*(x-u)
    yuz(t,c,[x+dx,y+dy,z],[u+dx,v+dy,z],[u-dx,v-dy,z],[x-dx,y-dy,z])
  }
  function daire(r,y,u,g=1){return [sin(u)*r,y,cos(u)*r,g]}
  // Yarıçap, yükseklik ve ışığa göre renk katsayısı verilerek bir kesit döndürülür.
  function torna(t,c,n,kesit,bas=0){
    for(let j=1;j<kesit.length;j++){
      const [r,y,g]=kesit[j-1],[R,Y,G]=kesit[j]
      for(let i=0;i<n;i++){
        const a=bas+i*TAU/n,b=bas+(i+1)*TAU/n
        const p=daire(r,y,a,g),q=daire(r,y,b,g),u=daire(R,Y,b,G),v=daire(R,Y,a,G)
        if(!r)yuz(t,c,p,u,v)
        else if(!R)yuz(t,c,p,q,u)
        else yuz(t,c,p,q,u,v)
      }
    }
  }
  function bitir(){
    const grup=new T.Group()
    for(const [ad,v] of Object.entries(veri)){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(v.p,3))
      g.setAttribute('color',new T.Float32BufferAttribute(v.c,3))
      g.setIndex(v.i)
      g.computeVertexNormals()
      palet[ad].vertexColors=true
      grup.add(new T.Mesh(g,palet[ad]))
    }
    return grup
  }
  return {eksen,yuz,levha,kutu,serit,daire,torna,bitir}
}

function galataYap(uzak){
  const {eksen,yuz,levha,kutu,serit,daire,torna,bitir}=atelye()
  const ras=tohumlu(1348)
  const R=y=>8.25-.118*y/36.8
  const n=uzak?24:64
  const tonlar=[0xbda487,0xcbb093,0xc6ae92,0xb89373,0xcab79e,0xcab192,0xd8bb94,0xae9c86,0xb39179]
  const acik=[0xf3d297,0xe7b375,0xefa55a,0xffbd60]
  const gece=[0x27211b,0x1c2121,0x3c3328,0x232326]
  function kavis(z,y,w,h,k,lamba=false,renk=tas,bol=8,detay=1){
    // Yüksek kemerin gölgeli iç sövesi ve ayrı kilit taşları.
    const u=y+h,w2=w*.5,camRenk=lamba?acik[bol%4]:gece[bol%4]
    const m=lamba?'sicak':'cam'
    levha('tas',renk,0,y+h*.5,z,w+2*k,h+.08,.74,1)
    levha('siva',0x573d2a,0,y+h*.5,z+.025,w+.053,h+.024,.57,.92)
    levha(m,camRenk,0,y+h*.5,z+.036,w-.075,h,.49,1.08)
    const a=(i,r,d,g=1)=>[r*cos(i*PI/bol),u+r*sin(i*PI/bol),d,g]
    for(let i=0;i<bol;i++){
      const v=i%2===0?.86:1.05
      yuz(m,camRenk,[0,u,z+.038],a(i,w2,z+.038),a(i+1,w2,z+.038))
      yuz('tas',renk,a(i,w2,z+.066,.67),a(i,w2+k,z+.088,v),
        a(i+1,w2+k,z+.088,v),a(i+1,w2,z+.066,.69))
      if(detay>1)yuz('tas',0x704a36,a(i,w2,z+.029),a(i,w2,z+.066),
        a(i+1,w2,z+.066),a(i+1,w2,z+.029))
    }
    if(detay>0){
      levha('ahsap',ceviz,0,u,z+.065,w,.078)
      levha('ahsap',ceviz,0,y+h*.5,z+.068,.065,h)
      kutu('tas',renk,0,y-.073,z+.037,w+2*k+.127,.145,.326,false)
    }
    if(detay>1){
      for(const v of iki){
        kutu('tas',renk,v*(w2+k*.54),y+h*.5,z+.046,k*.85,h,.19,false)
        kutu('tas',beyaz,v*(w2+k*.4),u,z+.118,k+.207,.142,.22,false)
        serit('ahsap',ceviz,0,u,w2*.696*v,u+w2*.718,z+.061,.066)
      }
      levha('ahsap',ceviz,0,y+h*.51,z+.062,w,.06)
      levha('ahsap',ceviz,0,u+w*.25,z+.06,.063,w*.5)
      yuz('tas',beyaz,[-.132,u+w2-.052,z+.118],[.132,u+w2-.052,z+.118],
        [.198,u+w2+k+.067,z+.142],[-.198,u+w2+k+.067,z+.142])
    }
  }
  function orgu(){
    if(uzak){
      torna('tas',0xbfa586,n,[[8.25,0,.67],[8.22,8.461],[8.183,21.004],[8.145,32.84],[8.13,36.87,1.17]])
      for(const y of [8.43,20.98,32.82])torna('tas',tugla,n,[[R(y)+.036,y],[R(y)+.036,y+.276]])
      return
    }
    const satir=56,taban=.76
    // İç silindir harcı oluşturur. Her sırada genişlik ve yükseklikler az miktarda değişir.
    const ic=[]
    for(let i=0;i<=6;i++){
      const y=i*36.89/6
      ic.push([R(y)-.083,y,.79+.22*i/6])
    }
    torna('tas',0x756356,64,ic)
    let alt=taban
    for(let i=0;i<satir;i++){
      const ust=taban+(36.87-taban)*(i+1)/satir+(i===satir-1?0:ras()*.137-.068)
      const adet=51+Math.floor(8*ras()),bas=ras()*TAU,dilim=TAU/adet
      let a=bas
      for(let j=0;j<adet;j++){
        const b=bas+(j+1+(j===adet-1?0:(ras()-.5)*.35))*dilim
        const r=R(alt)+(ras()-.5)*.041
        const parlak=.76+.36*ras()+.087*i/satir
        const renk=tonlar[Math.floor(ras()*tonlar.length)]
        const v=i===satir-1?.65:1
        yuz('tas',renk,daire(r,alt+.012,a+.00156,parlak*.9),daire(r,alt+.012,b-.00156,parlak*.91),
          daire(r-.004,ust-.012,b-.00156,parlak*1.05*v),daire(r-.004,ust-.012,a+.00156,parlak*v))
        a=b
      }
      alt=ust
    }
    torna('tas',0x9f8062,64,[[8.39,0,.63],[8.39,.62],[8.302,.765],[8.16,.85]])
    for(const y of [8.43,20.98,32.82]){
      const a=R(y)
      torna('tas',tugla,56,[[a+.031,y],[a+.043,y+.146,.82],[a+.03,y+.34,1.02]])
      torna('tas',0xc7ad91,56,[[a+.049,y+.145],[a+.049,y+.178]])
    }
  }

  function govde(){
    orgu()
    for(let j=0;j<5;j++){
      const y=[4.38,10.57,16.49,23.47,29.44][j]
      const adet=(j===0||j===2)?6:8
      for(let i=0;i<adet;i++){
        eksen(TAU*(i+[.5,0,.5,.25,0][j])/adet)
        const isik=(5*i+j+3)%7<2
        const w=j<2?.594:j<4?.788:.937
        if(uzak){
          levha(isik?'sicak':'cam',isik?amber:cam,0,y+.68,R(y)+.054,w+.095,1.72)
          continue
        }
        const r=R(y)+.042
        kavis(r,y,w,1.062+.097*j,.158,isik,0xd9bd9b,6,j===0?0:1)
        if(j===0)levha('metal',demir,0,y+.534,r+.059,.049,1.037)
      }
    }
    for(let i=0;i<12;i++){
      eksen((i+.5)*TAU/12)
      if(uzak)levha('cam',cam,0,34.84,8.198,.563,.985)
      else{
        levha('tas',tas,0,34.84,8.195,.748,1.387)
        levha('siva',0x402d1e,0,34.84,8.21,.432,1.081)
        levha('cam',cam,0,34.84,8.233,.236,1.034)
      }
    }
    eksen()
    if(uzak){
      levha('ahsap',ceviz,0,2.19,8.28,2.52,4.38)
      return
    }
    kavis(8.306,.41,2.498,2.733,.446,false,0xe4c8a9,16,2)
    for(let j=-5;j<=5;j++)levha('ahsap',j%2?0x633718:0x593325,j*.21,1.755,8.406,.198,2.704)
    for(const v of iki){
      for(const y of [.916,2.547])levha('metal',demir,.601*v,y,8.443,1.064,.095)
      kutu('altin',pirinc,.163*v,1.52,8.478,.119,.318,.11)
      kutu('tas',tas,1.858*v,1.743,8.187,.357,3.486,.681)
      kutu('tas',beyaz,1.858*v,3.387,8.196,.611,.296,.791)
      kutu('metal',demir,2.236*v,2.646,8.167,.313,.701,.478)
      kutu('isik',amber,2.236*v,2.651,8.346,.345,.436,.237)
    }
    for(let j=0;j<3;j++)kutu('tas',tas,0,.074+j*.128,8.457-j*.207,4.648-j*.245,.146,1.622-j*.387)
  }

  function konsollar(){
    eksen()
    if(uzak){
      torna('tas',0xd5ba93,n,[[8.13,36.78,.42],[8.65,38.72],[8.65,39.21]])
      return
    }
    torna('tas',0x9e795c,64,[[8.14,36.69],[8.17,36.96],[8.16,38.694,.36]])
    torna('tas',tas,64,[[8.06,36.772],[8.436,36.827,.65],[8.422,36.98]])
    const adet=32,dilim=TAU/adet
    for(let i=0;i<adet;i++){
      eksen((i+.5)*dilim)
      const w=.606, y=37.784, k=.186
      // Taş payandalar arasında tonozlu boşluk, her tonozda ayrı kemer taşları.
      const v=(a,r,z,g=1)=>[cos(PI*a/6)*r,y+sin(PI*a/6)*r,z,g]
      for(let j=0;j<6;j++){
        yuz('tas',j%2?0xd6ba98:0xe9cea3,v(j,w,8.772,.78),v(j,w+k,8.778),
          v(j+1,w+k,8.778),v(j+1,w,8.772,.78))
        yuz('tas',0x987e61,v(j,w,8.12,.49),v(j,w,8.772),v(j+1,w,8.772),v(j+1,w,8.12,.49))
        const u=v(j,w+k,8.745),b=v(j+1,w+k,8.745)
        yuz('tas',tas,u,[u[0],38.649,8.745,.83],[b[0],38.649,8.745,.83],b)
      }
      for(const s of iki){
        const x=s*w
        yuz('tas',0x97795a,[x,37.109,8.122],[x,37.642,8.762],[x,y,8.762],[x,y,8.13])
      }
      eksen(i*dilim)
      const p=.235
      yuz('tas',tas,[-p,37.004,8.162,.68],[p,37.004,8.162,.68],[p,37.72,8.782],[ -p,37.72,8.782])
      kutu('tas',beyaz,0,37.746,8.505,.578,.168,.743,false)
      levha('tas',tas,0,38.202,8.79,.243,.908)
    }
    eksen()
    torna('tas',tas,64,[[8.15,38.641,.7],[8.91,38.626],[8.911,38.786],[8.79,38.891],[8.798,39.127]])
    torna('tas',tugla,64,[[8.81,38.914],[8.81,39.06]])
    torna('sicak',0xe19b57,64,[[8.827,39.058],[8.816,39.15]])
  }
  function galeri(){
    const t=uzak?24:64
    torna('tas',0xddc19e,t,[[8.636,39.035],[8.636,44.683,.64]])
    for(let i=0;i<16;i++){
      const a=i*TAU/16
      eksen(a)
      const y=39.852
      if(uzak){
        const m=i%4===3?'cam':'sicak',r=i%4===3?cam:0xe29e55
        levha(m,r,0,41.074,8.688,1.769,2.444)
        yuz(m,r,[-.884,42.294,8.688],[.884,42.294,8.688],[.651,42.864,8.688],[-.651,42.864,8.688])
        yuz(m,r,[-.651,42.864,8.688],[.651,42.864,8.688],[0,43.179,8.688])
        continue
      }
      kavis(8.681,y,1.72,2.293,.194,i%4!==3,tugla,10,2)
      for(const s of iki)levha('ahsap',ceviz,s*.41,y+1.133,8.763,.052,2.27)
      eksen(a+PI/16)
      kutu('tas',0xe2c29f,0,41.824,8.644,.331,5.384,.299,false)
      kutu('tas',beyaz,0,43.863,8.707,.581,.264,.386,false)
      kutu('metal',demir,0,39.383,8.689,.457,.181,.338,false)
      levha('isik',0xffbd72,0,39.416,8.867,.262,.063)
    }
    eksen()
    if(uzak){
      torna('tas',tas,24,[[8.621,44.397,.4],[9.432,44.713],[9.432,45.15],[7.498,45.15]])
      torna('metal',demir,24,[[9.336,46.021],[9.336,46.17]])
      for(let j=0;j<48;j++){
        eksen(j*TAU/48)
        levha('metal',demir,0,45.582,9.294,.085,.993)
      }
      eksen()
      return
    }
    torna('tas',0xdec39d,64,[[8.605,44.166],[8.876,44.224,.53],[8.96,44.43],[9.192,44.641],
      [9.358,44.718],[9.432,44.992],[9.432,45.15],[7.43,45.15]])
    torna('tas',0x9f6b4e,64,[[9.455,44.842],[9.455,44.917]])
    for(const y of [45.242,45.921,46.125])torna('metal',demir,64,[[9.339,y],[9.339,y+.064]])
    torna('altin',0xc79a58,64,[[9.35,46.17],[9.35,46.213]])
    for(let j=0;j<112;j++){
      eksen(j*TAU/112)
      const piyanda=j%7===0
      if(piyanda)kutu('metal',demir,0,45.66,9.321,.093,1.09,.095)
      else levha('metal',demir,0,45.663,9.311,.047,1.047)
      const w=.518
      serit('metal',demir,0,45.259,w,45.936,9.308,.028)
      serit('metal',demir,w,45.259,0,45.936,9.304,.028)
    }
    eksen()
  }
  function seyir(){
    torna('ahsap',0x66432b,n,[[7.516,45.066],[7.516,49.316,.59]])
    for(let i=0;i<16;i++){
      eksen(i*TAU/16)
      if(uzak)levha('sicak',0xffbf6c,0,47.08,7.566,1.959,2.926)
      else{
        kavis(7.557,45.477,1.872,2.299,.157,i%5!==4,0xddb379,8,1)
        for(const s of iki)levha('ahsap',ceviz,s*.467,46.628,7.664,.048,2.3)
        levha('ahsap',ceviz,0,47.127,7.658,1.87,.057)
        eksen((i+.5)*TAU/16)
        kutu('ahsap',0x533321,0,47.167,7.514,.462,4.095,.357,false)
        kutu('ahsap',0x886144,0,48.535,7.612,.682,.293,.451,false)
        kutu('isik',0xffc463,0,47.871,7.738,.124,.45,.097)
        for(const v of iki){
          const x=v*.122
          yuz('ahsap',ceviz,[x,48.493,7.47],[x,48.575,7.801],[x,49.293,9.078],[x,49.251,8.689])
        }
      }
    }
    eksen()
    if(!uzak){
      torna('ahsap',ceviz,64,[[7.51,48.847,.6],[7.939,49.009],[8.139,49.108],[9.224,49.264,.69]])
      torna('sicak',0xd99d58,64,[[7.736,48.899],[7.964,49.027]])
    }
  }
  function kulah(){
    const r=9.365,y=49.407,p=63.931
    const kalip=u=>r*(1-u)+.19*u-.96*u*(1-u)
    const cap=u=>y+(p-y)*u
    if(uzak){
      torna('metal',kursun,n,[[7.455,49.16,.42],[r,y],[.159,p]])
      for(let j=0;j<12;j++){
        eksen((j+.5)*TAU/12)
        levha('metal',0x778385,0,50.511,8.862,1.381,1.11)
        yuz('metal',kursun,[-.733,51.062,8.862],[.733,51.062,8.862],[0,51.677,8.862])
        levha('cam',cam,0,50.547,8.889,.788,.788)
      }
      eksen()
    }else{
      torna('metal',demir,64,[[9.18,49.243],[9.365,49.299],[9.365,y]])
      const dilim=48,k=6
      for(let i=0;i<dilim;i++){
        const a=i*TAU/dilim,b=(i+1)*TAU/dilim
        const ton=[0x50606d,0x566572,0x556573,0x475563][i%4]
        for(let j=0;j<k;j++){
          const u=j/k,v=(j+1)/k,R=kalip(u),L=kalip(v),U=cap(u),V=cap(v)
          yuz('metal',ton,daire(R,U,a,.79),daire(R,U,b,.98),daire(L,V,b,.98),daire(L,V,a,.79))
          const w=.007
          yuz('metal',0x7f909a,daire(R,U,a-w),daire(R+.054,U,a),daire(L+.054,V,a),daire(L,V,a-w))
          yuz('metal',0x333e4a,daire(R+.054,U,a),daire(R,U,a+w),daire(L,V,a+w),daire(L+.054,V,a))
        }
      }
      for(let j=1;j<k;j++){
        const u=j/k,R=kalip(u),v=cap(u)
        torna('metal',0x333f49,48,[[R+.057,v-.035],[R+.031,v+.019]])
      }
      for(let j=0;j<12;j++){
        eksen((j+.5)*TAU/12)
        const d=8.751,a=49.963
        for(const s of iki){
          const x=s*.635
          yuz('metal',kursun,[x,a,d],[x,a+1.155,d],[x,a+1.151,d-1.25])
          yuz('metal',0x49545e,[s*.818,a+1.02,d+.197],[0,a+1.689,d+.197],
            [0,a+1.689,d-1.42],[s*.818,a+1.02,d-1.42])
          serit('metal',0x82919c,s*.819,a+1.023,0,a+1.689,d+.204,.061)
        }
        levha('metal',kursun,0,a+.541,d,1.271,1.084)
        yuz('metal',kursun,[-.698,a+1.033,d],[.698,a+1.033,d],[0,a+1.632,d])
        kavis(d+.017,a+.151,.742,.657,.087,j%3===1,0x7e8c94,6,1)
      }
      eksen()
    }
    const alem=[[.205,p-.045],[.308,64.177],[.125,64.636],[.143,65.041],
      [.382,65.322],[.232,65.651],[.083,65.73],[0,67]]
    torna('altin',pirinc,uzak?6:16,alem)
  }
  govde()
  konsollar()
  galeri()
  seyir()
  kulah()
  if(!uzak){
    // Sarmal açıldığında karşı duvarı örten bağımsız kat döşemeleri.
    for(const [y,r] of [[8.26,8.102],[20.896,8.062],[32.767,8.018],[39.33,8.554],
      [45.107,7.546],[49.281,7.438]]){
      torna('ahsap',0x69472e,20,[[r,y],[r*.64,y],[r*.321,y],[0,y,.5]])
    }
  }
  return bitir()
}

function kizYap(){
  const {eksen,yuz,levha,kutu,serit,daire,torna,bitir}=atelye()
  const kum=0xc9b694,pervaz=0x907b61,kiremit=0xa9462c,acik=0xe9dcc6
  const deniz=1.264,X=8,Z=4
  const sahil=[[-21,-8],[-20,-12.75],[-16.25,-15],[9.5,-15.25],[16.25,-13.75],
    [21.25,-8.5],[21.77,4.5],[19,10.25],[16.5,12],[9.5,13.65],[-13.5,13.65],[-19.25,10.75],[-21,5.5]]

  function ada(){
    // Adanın kıyı duvarı ve iki farklı su çizgisi.
    for(let i=0;i<sahil.length;i++){
      const a=sahil[i],b=sahil[(i+1)%sahil.length]
      const [x,z]=a,[u,v]=b
      const boy=Math.hypot(u-x,v-z),dx=(u-x)/boy,dz=(v-z)/boy
      const kes=(q,y,d,k=1)=>[x+q*dx+d*dz,y,z+q*dz-d*dx,k]
      yuz('tas',kum,[0,deniz,0,.93],kes(boy,deniz,0),kes(0,deniz,0))
      for(const [h,t,d,g,c] of [[0,.352,.017,.55,0x665b54],[.351,1.108,.015,.81,0xa29278],[1.107,deniz,.106,1,0xd4c29b]]){
        yuz('tas',c,kes(boy,h,d,g),kes(0,h,d,g),kes(0,t,d),kes(boy,t,d))
        if(t===deniz)yuz('tas',c,kes(0,t,d),kes(0,t,0),kes(boy,t,0),kes(boy,t,d))
      }
      for(let j=0;j<Math.floor(boy/2.95);j++){
        const s=1.288+j*2.95
        eksen(Math.atan2(-dz,dx),x+dx*s,z+dz*s)
        kutu('tas',0xb4a48d,0,.72,.009,.466,.97,.309)
        if(i>1&&i!==9&&i!==10){
          kutu('tas',kum,0,deniz+.245,.262,.36,.472,.33)
          kutu('tas',acik,0,deniz+.535,.262,.401,.11,.391)
        }
      }
      eksen()
    }
    // Ön iskele, ahşap döşeme, lastikler ve palamar babaları.
    kutu('ahsap',0x735841,-6,.927,15.68,19.4,.42,4.11)
    for(let j=0;j<9;j++){
      const u=-15.43+j*2.365
      kutu('ahsap',ceviz,u,.603,17.546,.28,1.206,.314)
      kutu('metal',demir,u,1.267,17.381,.187,.214,.202)
      kutu('metal',demir,u,1.393,17.381,.313,.061,.246)
      if(j%2===0){
        eksen(0,u,0)
        for(let k=0;k<10;k++){
          const p=(j,r)=>[sin(j*TAU/10)*r,.712+cos(j*TAU/10)*r,17.821]
          yuz('siva',0x23252a,p(k,.255),p(k+1,.255),p(k+1,.484),p(k,.484))
        }
        eksen()
      }
    }
    for(let j=0;j<16;j++)levha('ahsap',0x694a32,-14.87+j*1.183,.959,17.742,.075,.34)
  }

  function dograma(x,y,z,w,h,k,aydinlik){
    const m=aydinlik?'sicak':'cam',c=aydinlik?0xf4b463:0x243038
    levha('tas',pervaz,x,y,z+.014,w+.213,h+.182)
    levha(m,c,x,y,z+.042,w,h,.49,1.12)
    levha('ahsap',ceviz,x,y,z+.058,.063,h)
    levha('ahsap',ceviz,x,y+h*.162,z+.053,w,.073)
    if(k){
      kutu('tas',beyaz,x,y-h*.5-.071,z+.077,w+.292,.131,.196,false)
      const p=(j,r)=>[x+cos(j*PI/7)*r,y+h*.5+sin(j*PI/7)*r,z+.034]
      for(let j=0;j<7;j++){
        yuz(m,c,[x,y+h*.5,z+.039],p(j,w/2),p(j+1,w/2))
        yuz('tas',pervaz,p(j,w*.5),p(j,w*.5+.112),p(j+1,w*.5+.112),p(j+1,w*.5))
      }
    }
  }

  function kanat(x,z,w,d,h,yon){
    eksen(yon,x,z)
    const y=deniz+h
    kutu('siva',0xe0cda8,0,deniz+h/2,0,w,h,d)
    kutu('tas',kum,0,deniz+.408,0,w+.069,.79,d+.095)
    kutu('ahsap',ceviz,0,y-.071,0,w+.486,.222,d+.469)
    for(let i=0;i<4;i++){
      eksen(yon+i*PI*.5,x,z)
      const u=i%2===0?w:d,v=i%2===0?d:w
      const m=Math.max(2,Math.floor(u/2.492))
      for(let j=0;j<m;j++){
        const a=u*((j+.5)/m-.5)
        if(j===0&&i===0){
          levha('ahsap',0x57331b,a,deniz+1.24,v*.5+.022,1.42,2.48)
          levha('metal',demir,a,deniz+1.24,v*.5+.035,.079,2.48)
        }else dograma(a,deniz+2.036,v*.5,.847,1.355,false,(j*3+i)%4===0)
      }
      const r=u*.5+.32,b=v*.5+.32,t=Math.max(0,(u-v)*.5),f=y+1.669
      const son=Math.max(0,(v-u)*.5)
      const p=(a,q,g=1)=>[a*(r+(t-r)*q),y+(f-y)*q,b*(1-q)+q*son,g]
      for(let j=0;j<6;j++){
        const a=j/6,q=(j+1)/6
        const c=j%2?0xb65033:kiremit
        if(t===0&&j===5)yuz('tas',c,p(-1,a,.77),p(1,a,.77),p(1,q))
        else yuz('tas',c,p(-1,a,.77),p(1,a,.77),p(1,q),p(-1,q))
      }
      if(i===0&&t>0)kutu('tas',0xce613e,0,f,0,t*2+.212,.163,.212)
    }
    eksen()
  }
  function avlu(){
    kanat(-5.944,4.035,21.24,7.381,3.935,0)
    kanat(-12.523,-5.4,11.84,7.141,3.32,PI/2)
    kanat(2.891,-8.215,23.797,6.22,3.14,0)
    kanat(12.918,-1.14,7.411,5.704,4.013,PI/2)
    // Revak ve dam örtüsü.
    const v=deniz+3.27
    for(let j=0;j<9;j++){
      const a=-16.47+j*2.632
      kutu('ahsap',0x795135,a,deniz+1.439,9.425,.168,2.878,.168)
      kutu('tas',tas,a,deniz+.196,9.425,.331,.39,.361)
      for(const s of iki)serit('ahsap',ceviz,a,v-.934,a+s*.649,v-.397,9.434,.116)
    }
    kutu('ahsap',ceviz,-5.94,v-.391,9.424,21.46,.207,.248)
    yuz('tas',kiremit,[-16.786,v-.287,9.846],[4.926,v-.287,9.846],
      [4.926,v+.262,7.665],[-16.786,v+.262,7.665])
    for(let j=0;j<3;j++){
      const x=-11.113+j*5.608
      kutu('siva',acik,x,6.956,4.116,.711,1.26,.791)
      kutu('tas',0xa54527,x,7.573,4.116,.868,.258,.956)
    }
    for(let j=0;j<10;j++){
      const x=-16.571+j*3.818
      kutu('tas',kum,x,deniz+.77,-12.619,3.863,1.54,.435)
      kutu('tas',beyaz,x,deniz+1.541,-12.619,3.863,.134,.538)
    }
  }
  function fener(){
    eksen(0,X,Z)
    kutu('tas',kum,0,deniz+.816,0,7.274,1.632,7.274)
    kutu('siva',beyaz,0,7.23,0,6.564,8.724,6.564)
    for(const [h,b,w,c] of [[2.863,.219,7.424,acik],[3.079,.234,6.931,pervaz],
      [7.689,.18,6.713,pervaz],[10.713,.24,6.939,kum],[11.129,.372,7.321,acik],
      [11.399,.141,7.693,pervaz],[11.579,.188,8.023,beyaz]]){
      kutu('tas',c,0,h,0,w,b,w)
    }
    kutu('siva',0xeee1c9,0,13.482,0,5.192,3.747,5.192)
    kutu('ahsap',ceviz,0,15.297,0,6.606,.187,6.606)
    for(let i=0;i<4;i++){
      eksen(i*PI*.5,X,Z)
      for(const s of iki){
        kutu('tas',kum,s*3.07,6.995,3.244,.372,7.614,.202,false)
        dograma(s*1.39,5.817,3.282,.687,1.423,true,(i+s+4)%3===0)
        dograma(s*1.39,9.122,3.282,.637,1.18,true,(i+s+4)%3!==0)
      }
      if(i===0){
        dograma(0,4.228,3.287,1.36,2.342,true,false)
        for(let j=0;j<7;j++){
          kutu('tas',tas,0,deniz+.141+j*.254,4.591-j*.15,2.362-j*.08,.272,2.231-j*.307)
        }
      }
      for(let j=0;j<4;j++){
        const x=(j-1.5)*1.197
        dograma(x,13.514,2.604,.939,2.043,false,(i+j)%3!==0)
        levha('siva',acik,x,13.49,2.682,.052,2.061)
        const a=(j-1.5)*1.48
        yuz('ahsap',ceviz,[a,14.571,2.588],[a,14.91,2.769],[a,15.247,3.213],[a,15.246,2.957])
      }
      for(const y of [11.736,12.492,12.639])kutu('metal',demir,0,y,3.838,7.717,.072,.076)
      for(let j=0;j<20;j++){
        const a=-3.835+j*.3835
        levha('metal',demir,a,12.116,3.853,.039,.986)
        if(j%2===0)serit('metal',demir,a,11.747,a+.336,12.499,3.868,.034)
      }
    }
    eksen(0,X,Z)
    // Kurşun örtünün kare saçaktan dar boyna ve fener odasına dönüşen eğrisi.
    const profil=[[3.429,15.36],[3.391,15.539],[2.978,15.741],[2.285,16.081],[1.959,16.468],
      [1.839,16.819],[1.91,17.236],[2.086,17.781],[2.093,18.109],[1.86,18.501],
      [1.381,18.815],[1.162,18.902]]
    const kubbe=(u,k,d=0)=>{
      const [r,h]=profil[k], a=cos(u),b=sin(u)
      const t=2+(1-k/(profil.length-1))**2*13
      const f=(r+d)/(Math.abs(a)**t+Math.abs(b)**t)**(1/t)
      return [f*b,h,f*a]
    }
    for(let j=0;j<24;j++){
      const a=TAU*j/24,b=TAU*(j+1)/24
      for(let k=0;k<profil.length-1;k++){
        const ton=j%3?0x4c5964:0x59646e
        yuz('metal',ton,kubbe(a,k),kubbe(b,k),kubbe(b,k+1),kubbe(a,k+1))
        if(j%3===0)yuz('metal',0x76888e,kubbe(a-.012,k,.026),kubbe(a+.012,k,.026),
          kubbe(a+.012,k+1,.026),kubbe(a-.012,k+1,.026))
      }
    }
    torna('metal',demir,16,[[1.091,18.816],[1.241,19.021],[1.224,19.166],[.843,19.173]])
    torna('isik',0xffdf98,12,[[.856,19.137],[.856,20.453]])
    for(let j=0;j<8;j++){
      eksen(TAU*j/8,X,Z)
      kutu('metal',demir,0,19.773,.862,.119,1.349,.117)
    }
    eksen(0,X,Z)
    torna('metal',0x3e5154,16,[[.797,20.414],[1.112,20.454],[1.104,20.587],[.858,20.76],
      [.754,21.061],[.493,21.302],[.216,21.438],[.071,21.648]])
    torna('altin',pirinc,12,[[.138,21.411],[.176,21.714],[.052,21.932],[.053,22.638],[.151,22.803],[0,23]])
  }
  ada()
  avlu()
  fener()
  return bitir()
}

export function kuleler(){
  return {galata:galataYap(false),galataAz:galataYap(true),kiz:kizYap()}
}
