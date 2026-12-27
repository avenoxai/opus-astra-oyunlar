import * as T from 'three'
import { mal, tohumlu } from './bicim.js'

const {sin,cos,PI,hypot,abs,max,min}=Math
const tur=PI*2, iki=[-1,1], yukari=[0,1,0], enine=[1,0,0], ileri=[0,0,1]
const ek=(a,b,s=1)=>[a[0]+s*b[0],a[1]+s*b[1],a[2]+s*b[2]]
const fark=(a,b)=>ek(a,b,-1)
const carp=(v,s)=>[v[0]*s,v[1]*s,v[2]*s]
const birim=v=>carp(v,1/(hypot(...v)||1))
const dis=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const sira=(n,f)=>Array.from({length:n},(_,i)=>f(i))

// Botlar, borda ve üst yapılar aynı yatay kesitlerden yükselir.
function tersane(katli=false){
  let kat=0,bag=null
  const hazne=new Map()
  function uc(m,a,b,c,x,y,z){
    const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2]
    const d=c[0]-a[0],e=c[1]-a[1],f=c[2]-a[2]
    const nx=v*f-w*e,ny=w*d-u*f,nz=u*e-v*d
    const n=nx*nx+ny*ny+nz*nz
    if(n<1e-18)return
    let t=hazne.get(m)
    if(!t){t={p:[],n:[],k:[]};hazne.set(m,t)}
    if(katli){
      const h=(a[1]+b[1]+c[1])/3
      const l=kat|| (h>8.081?3:h>5.146?2:h>3.68?1:0)
      if(bag){
        for(const v of [a,b,c]){
          const boy=(v[1]-bag.alt)/(bag.ust-bag.alt)
          t.k.push(bag.kat,bag.yan*(bag.no+.018+.964*boy))
        }
      }else t.k.push(l,0,l,0,l,0)
    }
    t.p.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2])
    if(x)t.n.push(x[0],x[1],x[2],y[0],y[1],y[2],z[0],z[1],z[2])
    else{
      const k=1/Math.sqrt(n),h=nx*k,j=ny*k,l=nz*k
      t.n.push(h,j,l,h,j,l,h,j,l)
    }
  }
  function dort(m,a,b,c,d,x,y,z,w){
    uc(m,a,b,c,x,y,z)
    uc(m,c,d,a,z,w,x)
  }
  function kapak(m,p,ters=false){
    const c=carp(p.reduce((a,b)=>ek(a,b),[0,0,0]),1/p.length)
    for(let i=0;i<p.length;i++){
      const j=(i+1)%p.length
      if(ters)uc(m,c,p[j],p[i])
      else uc(m,c,p[i],p[j])
    }
  }
  function sar(m,alt,ust,kavis=false){
    const n=alt.length
    const norm=kavis?sira(n,i=>{
      const boy=fark(ust[i],alt[i]),t=fark(alt[(i+1)%n],alt[(i+n-1)%n])
      return birim(dis(t,boy))
    }):null
    for(let i=0;i<n;i++){
      const j=(i+1)%n
      if(kavis)dort(m,alt[i],alt[j],ust[j],ust[i],norm[i],norm[j],norm[j],norm[i])
      else dort(m,alt[i],alt[j],ust[j],ust[i])
    }
  }
  function kasa(m,x,y,z,w,h,d,a=0){
    const c=cos(a),s=sin(a)
    const pt=(i,j,k)=>[x+i*w*c*.5+k*d*s*.5,y+h*j*.5,z+k*d*c*.5-i*w*s*.5]
    const bol=j=>[pt(-1,j,1),pt(1,j,1),pt(1,j,-1),pt(-1,j,-1)]
    const alt=bol(-1),ust=bol(1)
    sar(m,alt,ust)
    dort(m,...ust)
    dort(m,...alt.reverse())
  }
  function mil(m,a,b,r,n=5,r2=r,kapa=false){
    const yon=birim(fark(b,a))
    const x=birim(dis(yon,abs(yon[1])>.8?ileri:yukari)),z=dis(x,yon)
    const halka=sira(n,i=>ek(carp(x,sin(tur*i/n)),z,cos(tur*i/n)))
    const alt=halka.map(v=>ek(a,v,r)),ust=halka.map(v=>ek(b,v,r2))
    sar(m,alt,ust,n>=6)
    if(kapa){kapak(m,alt,true);kapak(m,ust)}
  }
  // İki uç güvertelerle birlikte hareket eder. Her dikmede bir
  // kesiti iki kez üret ki metal tam o boğumdan ayrılabilsin.
  function dikme(m,x,z,alt,ust,kat,r){
    const no=1+Math.floor((z+18)*1.2)+(x<0?57:0)+kat*59
    const u=.38+.261*(.5+.5*sin(no*29.1))
    const h=alt+(ust-alt)*u
    const altlar=[alt,.5*(alt+h),h,.5*(ust+h),ust]
    bag={alt,ust,kat,no,yan:-1}
    for(let i=0;i<4;i++){
      if(i===2)bag.yan=1
      mil(m,[x,altlar[i],z],[x,altlar[i+1],z],r,5,r,i===1||i===2)
    }
    bag=null
  }
  function cevir(m,x,z,kesit,n,rx=1,rz=1){
    let alt
    for(const [r,y,mat,oz=0] of kesit){
      const ust=sira(n,i=>[x+rx*r*sin(tur*i/n),y,z+rz*r*cos(tur*i/n)+oz])
      if(alt){
        const mm=mat||m
        if(!r)kapak(mm,alt)
        else sar(mm,alt,ust,true)
      }
      alt=ust
    }
  }
  function bitir(){
    const g=new T.Group()
    for(const [m,{p,n,k}] of hazne){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
      geo.setAttribute('normal',new T.Float32BufferAttribute(n,3))
      if(katli)geo.setAttribute('uv',new T.Float32BufferAttribute(k,2))
      g.add(new T.Mesh(geo,m))
    }
    return g
  }
  return {uc,dort,kapak,sar,kasa,mil,cevir,bitir,dikme,kat(k){kat=k}}
}

function boya(){
  return {
    krem:mal(0xf8e5ba,.46,.1), beyaz:mal(0xfff4dd,.48,.09), golge:mal(0xc7a982,.54,.11),
    sari:mal(0xfcae1a,.39,.15), bal:mal(0xfcd574,.32,.28), pirinc:mal(0xd09b45,.29,.57),
    celik:mal(0xaaa596,.26,.67), kara:mal(0x161e2a,.4,.3), sac:mal(0x242e38,.36,.39),
    asfalt:mal(0x10151b,.66,.17), kirmizi:mal(0xc12723,.4,.12), nar:mal(0xf64121,.44,.08),
    maun:mal(0x945126,.41,.04,'ahsap'), mes:mal(0xe4ac61,.53,.01,'ahsap'),
    tahta:mal(0xc68d54,.56,.01,'ahsap'), petrol:mal(0x236765,.52,.13),
    cam:mal(0x193344,.21,.57), gok:mal(0x48737d,.19,.49), gece:mal(0x1e2528,.25,.43),
    dem:mal(0xa1612e,.34,.24,'',.65), altin:mal(0xf2ae45,.3,.22,'',.96),
    alev:mal(0xffc968,.29,.08,'',2.62), far:mal(0xffe8b9,.22,.13,'',3.84),
    sancak:mal(0x36dc9b,.28,.12,'',1.5), iskele:mal(0xff3022,.28,.12,'',1.8)
  }
}

// Yarım su hattı. İlk koordinat z, ikincisi omurgadan bordaya mesafe oranı.
const ince=[[1,0],[.964,.15],[.899,.352],[.824,.557],[.733,.735],[.633,.864],[.503,.957],
  [.338,.994],[.15,1],[-.15,1],[-.395,.99],[-.582,.955],[-.724,.887],[-.81,.813],
  [-.883,.704],[-.931,.598],[-.965,.483],[-.987,.334],[-.998,.177],[-1,0]]
const uzak=[[1,0],[.837,.54],[.632,.869],[.36,1],[-.45,.993],[-.788,.817],[-.956,.489],[-1,0]]
const simetri=p=>p.concat(p.slice(1,-1).reverse().map(([x,y,z])=>[-x,y,z]))
function karina(diz,y,x,on,arka,eg=0,merkez=0){
  return simetri(diz.map(([t,u])=>[x*u,y+eg*(t>0?.71:.392)*t**4,merkez+t*(t>0?on:arka)]))
}
function plan(y,w,on,arka,r,az=false){
  const tara=az?[[0,on],[w-r*.54,on],[w,on-r],[w,arka+r],[w-r*.54,arka],[0,arka]]:
    [[0,on],[w-r,on],[w-r*.33,on-r*.21],[w-r*.08,on-r*.54],[w,on-r],
      [w,arka+r],[w-r*.08,arka+r*.54],[w-r*.33,arka+r*.21],[w-r,arka],[0,arka]]
  return simetri(tara.map(([x,z])=>[x,y,z]))
}
function kopru(g,p,t,y,w,on,arka,r,h,c,uzak=false){
  const b=plan(y,w,on,arka,r,uzak),u=b.map(v=>ek(v,yukari,h))
  g.sar(t,b,u)
  g.kapak(c||p.beyaz,u)
  if(!uzak)g.kapak(p.golge,b,true)
}
function yuzeyler(g,hat,fn){
  for(let i=0;i<hat.length;i++){
    const a=hat[i],b=hat[(i+1)%hat.length]
    const d=fark(b,a),L=hypot(...d),u=birim(d),n=birim(dis(d,yukari))
    const ko=(x,y,z)=>ek(ek(ek(a,u,x),yukari,y),n,z)
    const panel=(m,x1,y1,x2,y2,z)=>g.dort(m,ko(x1,y1,z),ko(x2,y1,z),ko(x2,y2,z),ko(x1,y2,z))
    fn(L,ko,panel,n,i)
  }
}
function kamara(g,p,ras,w,on,arka,r,y,h,az,sira=0){
  const alt=plan(y,w,on,arka,r,az)
  const u=alt.map(v=>ek(v,yukari,h))
  g.sar(sira===2?p.krem:p.beyaz,alt,u)
  const l=sira===0?.68:sira===1?.73:.54,ust=h-.35
  yuzeyler(g,alt,(L,ko,b,n,i)=>{
    const k=max(1,Math.round(L/(sira===2?1.13:1.53)))
    if(L<.32)return
    if(az){
      b(p.cam,0,l,L,ust,.037)
      for(let j=0;j<k;j++){
        const x=j*L/k
        if((i+j+sira)%4===0)b(p.altin,x+.084,l+.055,x+L/k-.09,ust-.085,.061)
        b(p.krem,x,l,x+.107,ust,.072)
      }
      return
    }
    b(p.maun,0,l-.105,L,ust+.065,.016)
    b(p.pirinc,0,l-.086,L,l-.042,.032)
    b(p.bal,0,ust+.03,L,ust+.062,.032)
    b(p.golge,0,.123,L,.179,.017)
    for(let j=0;j<k;j++){
      const dx=L/k,x=j*dx
      const kap=(i===4||i===13)&&k>7&&(j===1||j===k-2)
      const a=x+.093,c=x+dx-.093,t=l+(kap?.18:0)
      const sicak=ras()
      const m=sicak<.15?p.altin:sicak<.42?p.dem:sicak<.82?p.cam:p.gece
      if(kap){
        b(p.maun,a-.069,.02,c+.069,ust+.028,.034)
        b(p.tahta,a,.11,c,l,.047)
        b(p.pirinc,a+.05,.799,a+.219,.846,.081)
      }
      b(m,a,t,c,ust,.052)
      b(sicak<.42?p.altin:p.gok,a,ust-.254,c,ust,.06)
      b(p.pirinc,a,ust-.279,c,ust-.25,.068)
      b(p.krem,x+.03,l-.037,a-.014,ust+.029,.067)
      b(p.beyaz,c+.019,l-.036,x+dx-.023,ust+.026,.064)
      if(dx>.86){
        if(sicak<.42){
          b(p.alev,a+.125,ust-.158,c-.125,ust-.072,.073)
          if(sicak<.2)b(p.dem,(a+c)*.5-.03,t,(a+c)*.5+.03,ust-.29,.077)
        }else{
          const z=.059
          g.dort(p.gok,ko(a,t+.13,z),ko(a+.15,t+.13,z),ko(c-.19,ust-.29,z),ko(c-.36,ust-.29,z))
        }
      }
    }
  })
}

function korkuluk(g,p,hat,h=1,boy=2.35,say=2,gecit=false){
  for(let i=0;i<hat.length;i++){
    const a=hat[i],b=hat[(i+1)%hat.length]
    if(gecit&&Math.max(a[2],b[2])<-17.93&&Math.min(Math.abs(a[0]),Math.abs(b[0]))>2.9)continue
    const L=hypot(...fark(b,a)),k=max(1,Math.ceil(L/boy))
    for(let j=0;j<k;j++){
      const x=ek(a,fark(b,a),j/k)
      g.mil(p.beyaz,x,ek(x,yukari,h),.042,4)
    }
    for(let j=1;j<=say;j++){
      const on=j===say,dy=h*j/say
      g.mil(on?p.pirinc:p.beyaz,ek(a,yukari,dy),ek(b,yukari,dy),on?.056:.027,4)
    }
  }
}

// Eksen yereldir. Can simitlerinin kırmızı ve beyaz kaplamaları aynı örgüyü paylaşır.
function canSimidi(g,p,a,yon,r=.388){
  const x=birim(dis(yukari,yon)),n=16,m=5
  const kes=sira(n,i=>{
    const v=ek(carp(x,cos(tur*i/n)),yukari,sin(tur*i/n))
    const b=ek(a,v,r*.79)
    return sira(m,k=>ek(ek(b,v,cos(tur*k/m)*r*.21),yon,-sin(tur*k/m)*r*.21))
  })
  for(let i=0;i<n;i++){
    const m=i%4===0?p.beyaz:p.nar
    g.sar(m,kes[i],kes[(i+1)%n],true)
  }
}

function tekne(az){
  const g=tersane(true),p=boya(),ras=tohumlu(749)
  const {mil,kasa,cevir}=g
  const hat=az?uzak:ince
  const govde=az?[
    [p.kirmizi,-2.63,3.49,27.94,27.87,0],[p.kirmizi,-.69,5.745,30.37,29.85,0],
    [p.kirmizi,.304,6.048,30.989,30.356,0],
    [p.kara,2.437,6.5,32.5,32.5,1],[p.krem,2.689,6.46,32.416,32.48,1]
  ]:[
    [p.kirmizi,-3.12,1.585,24.71,25.01,0],[p.kirmizi,-2.76,3.486,27.84,27.49,0],
    [p.kirmizi,-1.86,4.932,29.22,28.76,0],[p.kirmizi,-.69,5.745,30.37,29.85,0],
    [p.kirmizi,.304,6.048,30.989,30.356,0],[p.kara,.378,6.073,31.045,30.404,0],
    [p.sac,1.727,6.338,31.87,31.753,.53],[p.asfalt,1.817,6.483,32.04,31.954,.69],
    [p.kara,2.022,6.5,32.158,32.16,.78],[p.pirinc,2.067,6.428,32.182,32.183,.78],
    [p.kara,2.464,6.463,32.5,32.5,1],[p.krem,2.642,6.454,32.475,32.5,1],
    [p.maun,2.689,6.442,32.434,32.487,1]
  ]
  let omurga
  for(const [m,...k] of govde){
    const u=karina(hat,...k)
    if(omurga)g.sar(m,omurga,u,true)
    else g.kapak(m,u,true)
    omurga=u
  }
  g.kapak(p.tahta,omurga)
  const b=karina(hat,5.324,6.42,26.9,28.08),u=karina(hat,5.616,6.42,26.9,28.08)
  g.sar(p.krem,b,u)
  g.kapak(p.mes,u)
  if(!az)g.kapak(p.golge,b,true)
  const altSalon=karina(hat,5.182,6.375,26.778,27.926)
  g.sar(p.maun,altSalon,b)
  if(!az){
    const dar=karina(hat,5.158,6.334,26.696,27.878)
    g.sar(p.pirinc,dar,altSalon)
    g.kapak(p.golge,dar,true)
  }
  g.kat(1)
  kamara(g,p,ras,4.91,19.61,-22.737,2.29,2.658,2.526,az,0)
  g.kat(2)
  kamara(g,p,ras,4.233,15.959,-16.879,1.98,5.609,2.539,az,1)
  g.kat(3)
  kopru(g,p,p.beyaz,8.138,5.22,17.436,-18.57,2.14,.272,p.krem,az)
  if(!az)kopru(g,p,p.maun,8.082,5.12,17.24,-18.446,2.06,.068,p.tahta)
  kamara(g,p,ras,3.52,16.92,10.65,1.23,8.409,2.533,az,2)
  kopru(g,p,p.krem,10.932,3.844,17.34,10.319,1.19,.248,p.beyaz,az)
  // Salon üstündeki havalandırma bloğu baca eteğini de taşır.
  kopru(g,p,p.krem,8.403,2.076,5.48,-9.02,.735,1.047,p.beyaz,az)
  const baca=az?[[1.894,9.42],[1.435,14.979,p.sari,-.606],[1.387,16.948,p.kara,-.799],[0,16.948,p.asfalt]]:
    [[1.985,9.374],[1.985,9.711,p.kara],[1.801,9.852,p.pirinc,-.014],
      [1.777,10.064,p.sari,-.041],[1.756,10.141,p.bal,-.052],[1.533,13.415,p.sari,-.454],
      [1.582,13.49,p.bal,-.471],[1.576,13.614,p.pirinc,-.486],[1.513,13.679,p.sari,-.495],
      [1.461,14.479,p.sari,-.598],[1.484,14.695,p.kirmizi,-.626],[1.437,14.801,p.bal,-.639],
      [1.362,16.708,p.kara,-.773],[1.435,16.767,p.sac,-.783],[1.433,16.95,p.asfalt,-.799],
      [1.231,16.95,p.sac,-.799],[1.179,15.42,p.asfalt,-.674],[0,15.42,p.asfalt]]
  g.kat(4)
  cevir(p.sari,0,-1.951,baca,az?9:24,.936,1.029)
  if(!az){
    for(const s of iki){
      // Hava menfezleri ve baca payandaları.
      for(const z of [-7.44,-5.729,1.848,3.57]){
        kasa(p.cam,2.083*s,8.974,z,.036,.515,1.269)
        for(let j=0;j<3;j++)kasa(p.celik,2.115*s,8.796+.16*j,z,.065,.041,1.274)
      }
      mil(p.sac,[1.366*s,13.277,-2.399],[3.14*s,8.409,1.355],.031)
      mil(p.sac,[1.375*s,13.277,-2.44],[3.128*s,8.409,-8.703],.031)
      for(let j=0;j<3;j++)mil(p.pirinc,[s*(1.31+.118*j),9.39,.61],[s*(1.31+.118*j),10.32+.23*j,.61],.075,6,.097,true)
    }
  }
  function direk(z,taban,h,on){
    const d=on?1:.902,a=[0,taban,z],b=[0,h,z-.313]
    mil(p.pirinc,a,b,az?.161:.145,az?4:7,.078)
    mil(p.beyaz,[0,h-2.009,b[2]+.043],b,.096,5,.083)
    mil(p.asfalt,[-2.33*d,h-3.113,z-.237],[2.33*d,h-3.113,z-.237],.064,4)
    if(az)return
    const b2=h-3.113
    mil(p.beyaz,[0,taban,z],[0,taban+.914,z-.017],.298,8,.242,true)
    mil(p.far,b,[0,h+.229,b[2]],.122,7,.117,true)
    mil(p.celik,[-1.02,h-1.17,z-.282],[1.02,h-1.17,z-.282],.057)
    for(const s of iki){
      mil(p.kara,[s*2.299*d,b2,z-.237],[0,h-.353,z-.31],.023,4)
      mil(p.sac,[s*2.299*d,b2,z-.237],[s*1.759,taban,z+.122],.017,4)
      mil(p.kara,[0,h-2.479,z-.249],[s*2.44,taban,z-1.773],.026,4)
      mil(p.alev,[s*2.28*d,b2,z-.237],[s*2.28*d,b2+.192,z-.237],.085,6,.083,true)
    }
    const u=on?1:-1
    mil(p.sac,[0,h-2.096,z-.268],[0,3.911,30.943*u],.025,4)
    for(let j=0;j<5;j++){
      const x=-1.576+.763*j
      g.uc([p.sari,p.beyaz,p.petrol,p.kirmizi,p.bal][j],
        [x-.208,b2-.024,z-.241],[x+.099,b2-.939,z-.444],[x+.208,b2-.024,z-.241])
    }
  }
  g.kat(5)
  direk(20.36,5.57,19.92,true)
  direk(-20.718,5.57,18.621,false)
  function filika(s){
    const k=az?uzak:ince,dx=3.574*s,z=-4.344
    const l=(y,x,uz)=>karina(k,y,x,uz,uz,.18,z).map(v=>ek(v,enine,dx))
    const t=l(9.571,1.019,3.728),u=l(9.819,1.017,3.789)
    g.sar(p.nar,l(8.849,.441,3.31),t,true)
    g.sar(p.beyaz,t,u,true)
    g.kapak(p.krem,u)
    if(az)return
    for(const w of [-1,1]){
      const q=z+w*2.14
      mil(p.beyaz,[s*4.728,8.429,q],[s*4.728,10.056,q],.089,6)
      mil(p.beyaz,[s*4.728,10.056,q],[s*4.432,10.536,q],.086,6)
      mil(p.beyaz,[s*4.432,10.536,q],[s*3.401,10.768,q],.081,6)
      mil(p.pirinc,[s*3.578,10.712,q],[s*3.578,9.69,q],.035,5)
      mil(p.sac,[dx-.813,9.941,q],[dx+.813,9.941,q],.054,5)
    }
  }
  g.kat(6)
  for(const s of iki)filika(s)
  g.kat(0)
  if(az){
    for(const s of iki){
      for(let i=-3;i<=3;i++){
        mil(p.beyaz,[s*5.809,2.657,i*4.617],[s*5.809,5.19,i*4.617],.089,4)
        mil(p.krem,[s*5.029,5.609,i*4.617],[s*5.029,8.14,i*4.617],.079,4)
      }
      for(const z of [-9.33,-3.41,2.767,8.969])mil(p.kara,[6.399*s,1.16,z],[6.422*s,2.659,z],.178,4)
    }
    for(const b of [karina(uzak,3.703,6.35,32.126,32.21,1),karina(uzak,6.598,6.322,26.743,27.978)]){
      g.sar(p.bal,b,b.map(v=>ek(v,yukari,.14)))
    }
    return g.bitir()
  }

  // Borda lumbuzları ve iskelede gövdeyi koruyan usturmaçalar.
  const lumbuz=karina(ince,1.184,6.238,31.59,31.18,.295)
  yuzeyler(g,lumbuz,(L,ko,bol,n)=>{
    const k=Math.round(L/2.77)
    for(let i=0;i<k;i++){
      const x=L*(i+.5)/k
      mil(p.pirinc,ko(x,0,-.061),ko(x,0,.096),.234,8,.214,true)
      mil(p.gece,ko(x,0,.097),ko(x,0,.124),.167,8,.167,true)
    }
  })
  for(const s of iki){
    for(const z of [-9.33,-3.41,2.767,8.969]){
      mil(p.kara,[6.376*s,1.107,z],[6.44*s,2.657,z],.149,7,.136,true)
      mil(p.asfalt,[6.392*s,1.519,z],[6.429*s,2.161,z],.183,7)
    }
    for(const z of [-14.584,-10.931,-7.278,-3.625,.028,3.681,7.334,10.987,14.64]){
      g.dikme(p.krem,s*5.799,z,2.662,5.189,0,.107)
      g.kat(2)
      mil(p.golge,[s*5.799,4.638,z],[s*5.799,5.161,z+.513],.057,5)
      mil(p.golge,[s*5.799,4.638,z],[s*5.799,5.161,z-.513],.057,5)
      mil(p.far,[s*5.793,4.975,z+1.579],[s*5.793,4.975,z+1.984],.083,5)
      g.kat(0)
    }
    for(const z of [-14.739,-10.978,-7.217,-3.456,.305,4.066,7.827,11.588,15.349]){
      g.dikme(p.beyaz,s*5.037,z,5.603,8.147,2,.098)
      g.kat(3)
      mil(p.beyaz,[s*5.037,7.486,z],[s*4.603,8.108,z],.069,4)
      g.kat(0)
    }
    for(const z of [-12.1,2.845,10.282]){
      mil(p.maun,[s*6.071,6.591,z],[s*6.436,6.591,z],.051,4)
      canSimidi(g,p,[s*6.39,6.221,z],[s,0,0],.422)
    }
    canSimidi(g,p,[s*5.214,8.981,8.82],[s,0,0],.435)
    const yan=s>0?p.sancak:p.iskele
    kasa(p.sac,s*3.668,10.128,14.489,.297,.564,.574)
    kasa(yan,s*3.83,10.154,14.489,.191,.323,.351)
  }
  g.kat(0)
  korkuluk(g,p,karina(ince,2.665,6.354,32.257,32.189,1),1.03,2.194)
  korkuluk(g,p,karina(ince,5.598,6.322,26.73,27.978),1.009,2.084,3)
  korkuluk(g,p,plan(8.39,5.135,17.331,-18.468,2.05),.953,2.245,2,true)
  // Açık güvertede karşılıklı kestane sıraları.
  function bank(x,z,y,w,s){
    for(let j=0;j<3;j++)kasa(p.tahta,x,y+.484,z+.182*s*(j-1),w,.094,.171)
    for(let j=0;j<2;j++)kasa(p.maun,x,y+.689+j*.214,z+s*.277,w,.179,.082)
    for(const d of iki){
      const u=x+d*w*.377
      kasa(p.sac,u,y+.239,z,.098,.491,.426)
      kasa(p.pirinc,u,y+.661,z+s*.22,.071,.706,.074)
    }
  }
  for(const s of iki){
    for(let j=0;j<4;j++)bank(0,s*[17.916,19.193,21.803,23.115][j],5.616,5.587-.775*j,s)
    for(let j=0;j<2;j++)bank(0,s*(23.869+1.48*j),2.824,4.519-.684*j,s)
    for(let j=0;j<2;j++)bank(2.315*s,-15.33+j*1.571,8.411,2.951,-1)
  }
  for(const s of iki){
    // Cabestanın makaraları ile baş ve kıç babaları.
    const z=s*28.656
    cevir(p.kara,0,z,[[.65,2.76],[.65,3.129],[.413,3.194],[.413,3.673],[.505,3.686,p.pirinc],[.505,3.796],[0,3.796]],10)
    for(const d of iki){
      const x=1.04*d
      mil(p.sac,[x,2.851,z],[x,3.721,z],.174,8)
      mil(p.kara,[x,3.697,z],[x,3.811,z],.232,8,.231,true)
    }
  }
  // İki havalandırma ağzı, filikaların yanındaki sallarla radar köprüsü.
  for(const s of iki){
    for(const z of [-11.719,6.583]){
      const x=1.594*s,a=z>0?1:-1
      mil(p.krem,[x,8.414,z],[x,10.079,z],.355,10)
      mil(p.krem,[x,9.946,z],[x,10.394,z+.369*a],.355,10,.446)
      mil(p.krem,[x,10.312,z+.264*a],[x,10.372,z+.932*a],.428,10,.565,true)
      mil(p.kirmizi,[x,10.372,z+.939*a],[x,10.372,z+.958*a],.481,10,.455,true)
    }
    for(let j=0;j<3;j++){
      const z=2.419+j*1.66
      mil(p.beyaz,[s*2.798,8.937,z],[s*4.395,8.937,z],.486,8,.486,true)
      for(const x of [3.147,4.014])mil(p.kirmizi,[s*x,8.937,z],[s*(x+.147),8.937,z],.497,8)
    }
    mil(p.kara,[s*1.57,11.163,11.437],[s*1.57,13.683,11.433],.044,5,.029)
    kasa(p.beyaz,s*2.203,11.421,13.835,1.39,.465,1.644)
    kasa(p.gok,s*2.203,11.663,13.835,1.207,.045,1.438)
  }
  cevir(p.krem,0,13.937,[[.65,11.172],[.361,11.926],[.227,12.179],[0,12.179]],10)
  kasa(p.beyaz,0,12.224,13.94,2.621,.203,.373,.28)
  // Kaptan köşkü ile güneş güvertesi arasındaki merdivenler.
  for(const s of iki){
    const x=4.051*s
    for(let i=0;i<11;i++){
      const t=i/10
      kasa(p.tahta,x,5.823+2.552*t,-20.743+2.355*t,.944,.096,.24)
    }
    for(const d of iki){
      const a=x+d*.451
      mil(p.beyaz,[a,5.597,-20.814],[a,8.367,-18.344],.073)
      mil(p.pirinc,[a,6.738,-20.814],[a,9.344,-18.344],.047)
      for(const t of [0,.5,1]){
        const z=-20.814+2.47*t
        mil(p.beyaz,[a,5.6+2.75*t,z],[a,6.745+2.601*t,z],.043,4)
      }
    }
    for(const z of [-7.946,-6.683,-5.421,2.119,3.422,4.727]){
      kasa(p.golge,s*.934,9.486,z,1.485,.073,.968)
      kasa(p.gok,s*.934,9.547,z,1.287,.059,.774)
      kasa(p.beyaz,s*.934,9.589,z,.058,.049,.774)
    }
    // Başa doğru uzanan küpeşte fenerleri.
    for(let j=0;j<9;j++){
      const h=8.394,z=-16.2+j*3.89
      mil(p.pirinc,[s*5.099,h,z],[s*5.099,h+1.151,z],.049,5)
      mil(p.alev,[s*5.099,h+1.067,z],[s*5.099,h+1.303,z],.126,6,.097,true)
      mil(p.kara,[s*5.099,h+1.303,z],[s*5.099,h+1.34,z],.113,6,.059,true)
    }
  }
  // Su çekilince görünen dümen palası, mili ve pervane.
  kasa(p.kara,0,-2.027,-29.476,.177,1.825,1.318)
  mil(p.sac,[0,-2.859,-29.247],[0,-.364,-29.247],.166,8)
  mil(p.sac,[0,-2.257,-27.185],[0,-2.257,-28.733],.212,8,.196,true)
  for(let i=0;i<4;i++){
    const a=PI*.5*i+.379
    const gov=(r,w,z)=>[r*cos(a)-w*sin(a),-2.257+r*sin(a)+w*cos(a),z-28.539]
    g.dort(p.pirinc,gov(.089,-.045,.009),gov(.776,-.246,.158),gov(.866,.032,-.064),gov(.114,.12,-.04))
  }
  return g.bitir()
}

function balikci(){
  const g=tersane(),p=boya(),ras=tohumlu(119)
  const {mil,kasa,cevir,dort}=g
  const tahta=mal(0x8e5f40,.55,.09,'ahsap')
  const lacivert=mal(0x16465e,.42,.16),mavi=mal(0x268198,.46,.11),ag=mal(0x245958,.69,.07,'kumas')
  const hat=[[1,0],[.91,.312],[.77,.612],[.599,.818],[.412,.949],[.154,1],[-.22,1],[-.587,.944],
    [-.834,.817],[-.943,.682],[-.993,.495],[-1,0]]
  const katman=[
    [p.kara,-1.021,.55,4.821,4.562,.0],[p.kirmizi,-.641,1.242,5.334,5.281,.0],
    [p.kirmizi,.162,1.716,5.829,5.602,.0],[p.beyaz,.223,1.748,5.868,5.686,.058],
    [lacivert,.589,1.858,5.986,5.912,.369],[p.maun,.629,1.87,6.017,5.966,.415],
    [mavi,.837,1.921,6.093,6.014,.522],[p.mes,.891,1.941,6.147,6.104,.606],
    [p.beyaz,.988,1.913,6.219,6.226,.623],[tahta,1.074,1.933,6.25,6.25,.628]
  ]
  let son
  for(const [m,...k] of katman){
    const u=karina(hat,...k)
    if(son)g.sar(m,son,u,true)
    else g.kapak(m,u,true)
    son=u
  }
  let ic=karina(hat,1.055,1.81,6.117,6.121,.617)
  g.sar(p.mes,son,ic)
  const taban=karina(hat,.719,1.752,5.969,6.023,.604)
  g.sar(mavi,ic,taban)
  g.kapak(p.tahta,taban)
  // Dümen köşkü, güneş siperliği, seyir feneri.
  kamara(g,p,ras,1.18,3.413,.261,.324,.738,1.817,false,2)
  kopru(g,p,lacivert,2.557,1.319,3.594,.001,.409,.191,p.krem)
  kasa(p.beyaz,0,2.826,2.213,1.073,.171,1.063)
  kasa(p.gok,0,2.933,2.213,.948,.044,.923)
  mil(p.maun,[0,2.731,1.178],[0,5.819,.951],.107,7,.059,true)
  mil(p.celik,[-1.101,4.747,1.029],[1.101,4.747,1.029],.037)
  mil(p.far,[0,5.794,.957],[0,5.981,.943],.091,6,.077,true)
  for(const s of iki){
    mil(p.asfalt,[0,5.542,.973],[s*1.523,1.199,-.809],.018,4)
    mil(p.sari,[s*.788,4.762,1.02],[s*.808,4.948,1.01],.074,6,.039,true)
    mil(s===1?p.sancak:p.iskele,[s*1.158,2.74,2.996],[s*1.158,2.873,2.996],.086,6,.083,true)
    canSimidi(g,p,[s*1.236,1.231,.797],[s,0,0],.319)
    // Çıkrık ve arkaya eğilen ağ mataforaları.
    mil(mavi,[s*1.406,.749,-2.992],[s*1.443,2.659,-3.406],.069)
    mil(mavi,[s*1.436,.893,-4.319],[s*1.443,2.659,-3.406],.063)
    mil(p.asfalt,[s*1.443,2.659,-3.406],[s*1.443,1.214,-1.117],.024,4)
    mil(p.pirinc,[s*.818,1.488,-3.841],[s*1.349,1.488,-3.841],.299,7,.299,true)
    for(const z of [-2.312,-.413,1.924]){
      const x=1.858-(z>1?.099:0)
      mil(p.kara,[s*x,.362,z],[s*(x+.09),1.089,z],.109,6,.078,true)
    }
    for(let j=0;j<2;j++)kasa(tahta,s*1.349,.994,-1.088-.911*j,.368,.117,.795)
    for(const j of [0,1,2]){
      const x=(.442+j*.229)*s,z=-3.829
      mil(p.nar,[x,1.166,z],[x,1.392,z],.113,6,.116,true)
    }
  }
  mil(p.asfalt,[0,5.54,.972],[0,1.674,5.861],.019,4)
  mil(p.sac,[-1.54,2.66,-3.406],[1.54,2.66,-3.406],.062)
  mil(ag,[-.733,1.468,-3.841],[.733,1.468,-3.841],.396,10,.396,true)
  mil(p.sac,[-1.194,1.468,-3.841],[1.194,1.468,-3.841],.098,6)
  mil(p.celik,[0,.771,5.456],[0,1.777,5.456],.133,7,.115,true)
  // Ağın karanlık kıvrımları ve mantarların ışıklı çizgisi.
  const agParca=(x,k)=>[x,2.542-k*.29-.291*(1-x*x)+.053*cos(13*x+k),-3.401-k*.096]
  for(let i=0;i<12;i++){
    const x=(i-6)*.188
    for(let j=0;j<3;j++)dort((i+j)%3?ag:p.petrol,agParca(x,j),agParca(x,j+1),agParca(x+.188,j+1),agParca(x+.188,j))
    mil(i%3?p.nar:p.bal,agParca(x,0),agParca(x+.133,0),.066,5)
  }
  for(const s of iki){
    const x=.601*s
    kasa(s>0?mavi:p.petrol,x,.919,-1.289,.917,.381,1.182)
    kasa(p.golge,x,1.12,-1.289,.941,.066,1.211)
    kasa(p.sac,x,1.159,-1.289,.849,.028,1.112)
    for(let i=0;i<4;i++)kasa(p.celik,x,1.185,-1.612+i*.218,.642,.052,.164,.212-.415*ras())
  }
  cevir(p.kara,0,4.689,[[.306,1.021],[.306,1.388],[.359,1.391,p.pirinc],[.359,1.458],[0,1.458]],8)
  return g.bitir()
}

export function bogazVapuru(){
  return {vapur:tekne(false),vapurAz:tekne(true),taka:balikci()}
}
