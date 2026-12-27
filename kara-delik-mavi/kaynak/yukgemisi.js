import * as T from 'three'
import {mal,tohumlu} from './bicim.js'

const {PI,cos,sin,max,min,abs,sqrt,round}=Math
const iki=[-1,1],tam=PI*2,Y=[0,1,0],X=[1,0,0]
const ek=(a,b,s=1)=>[a[0]+s*b[0],a[1]+s*b[1],a[2]+s*b[2]]
const fark=(a,b)=>ek(a,b,-1)
const carp=(v,s)=>[s*v[0],s*v[1],s*v[2]]
const dis=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const boy=v=>sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2])
const bir=v=>carp(v,1/(boy(v)||1))
const ara=(a,b,t)=>ek(a,fark(b,a),t)
const dizi=(n,f)=>Array.from({length:n},(_,i)=>f(i))

// Yerel +Z pruva, su y=0. Malzemeler gemi başına birer geometride toplanır.
function imalat(){
  const liste=new Map()
  function uc(m,a,b,c,i,j,k){
    const p=b[0]-a[0],q=b[1]-a[1],r=b[2]-a[2]
    const l=c[0]-a[0],u=c[1]-a[1],v=c[2]-a[2]
    const x=q*v-r*u,y=r*l-p*v,z=p*u-q*l,n=x*x+y*y+z*z
    if(n<1e-16)return
    // En uzun kenarı paylaşan parçalar aynı noktada kırılır.
    // Bordadaki yumuşak geçiş, kesim noktasında da normalini korur.
    const ab=p*p+q*q+r*r,ac=l*l+u*u+v*v,bc=(p-l)**2+(q-u)**2+(r-v)**2
    if(n>25600||max(ab,ac,bc)>400){
      const bol=(A,B,C,na,nb,nc)=>{
        const t=ara(A,B,.5),w=na?bir(ek(na,nb)):null
        uc(m,A,t,C,na,w,nc)
        uc(m,t,B,C,w,nb,nc)
      }
      if(ab>=ac&&ab>=bc)bol(a,b,c,i,j,k)
      else if(bc>=ac)bol(b,c,a,j,k,i)
      else bol(c,a,b,k,i,j)
      return
    }
    let t=liste.get(m)
    if(!t){t={p:[],n:[]};liste.set(m,t)}
    t.p.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2])
    if(i)t.n.push(i[0],i[1],i[2],j[0],j[1],j[2],k[0],k[1],k[2])
    else{
      const g=1/sqrt(n),h=x*g,d=y*g,f=z*g
      t.n.push(h,d,f,h,d,f,h,d,f)
    }
  }
  function dort(m,a,b,c,d,s=1){
    if(s>0){uc(m,a,b,c);uc(m,c,d,a)}
    else{uc(m,d,c,b);uc(m,b,a,d)}
  }
  function bagla(m,alt,ust,yumusat=false){
    const n=alt.length
    const norm=yumusat?dizi(n,i=>{
      const t=fark(alt[(i+1)%n],alt[(i+n-1)%n])
      return bir(dis(t,fark(ust[i],alt[i])))
    }):null
    for(let i=0;i<n;i++){
      const j=(i+1)%n
      if(!norm)dort(m,alt[i],alt[j],ust[j],ust[i])
      else{
        uc(m,alt[i],alt[j],ust[j],norm[i],norm[j],norm[j])
        uc(m,ust[j],ust[i],alt[i],norm[j],norm[i],norm[i])
      }
    }
  }
  function kapat(m,a,s=1){
    for(let i=2;i<a.length;i++){
      if(s>0)uc(m,a[0],a[i-1],a[i])
      else uc(m,a[0],a[i],a[i-1])
    }
  }
  function mil(m,a,b,r,n=5,r1=r,kapa=false){
    const v=bir(fark(b,a)),k=bir(dis(abs(v[1])>.93?X:Y,v)),z=dis(k,v)
    const d=dizi(n,i=>ek(carp(k,sin(tam*i/n)),z,cos(tam*i/n)))
    const alt=d.map(t=>ek(a,t,r)),ust=d.map(t=>ek(b,t,r1))
    bagla(m,alt,ust,n>6)
    if(kapa){kapat(m,alt,-1);kapat(m,ust)}
  }
  function blok(m,x,y,z,w,h,d,aci=0,eksik=0){
    const a=w/2,b=h/2,c=d/2,p=cos(aci),q=sin(aci)
    const kat=k=>[[-a,c],[a,c],[a,-c],[-a,-c]].map(([s,r])=>[x+s,y+k*b*p-r*q,z+r*p+k*b*q])
    const alt=kat(-1),ust=kat(1)
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      if(!(eksik&(1<<i)))dort(m,alt[i],alt[j],ust[j],ust[i])
    }
    if(!(eksik&16))dort(m,...ust)
    if(!(eksik&32))dort(m,...alt,-1)
  }
  function yan(m,s,x,z,t,y,h){
    dort(m,[s*x,y,z],[s*x,y,t],[s*x,h,t],[s*x,h,z],(z<t?-1:1)*s)
  }
  function yuz(m,s,z,x,t,y,h){
    dort(m,[x,y,z],[t,y,z],[t,h,z],[x,h,z],(x<t?1:-1)*s)
  }
  function ust(m,x,u,z,v,y){
    dort(m,[x,y,v],[u,y,v],[u,y,z],[x,y,z],(u-x)*(v-z))
  }
  function son(){
    const g=new T.Group()
    for(const [m,{p,n}] of liste){
      const b=new T.BufferGeometry()
      b.setAttribute('position',new T.Float32BufferAttribute(p,3))
      b.setAttribute('normal',new T.Float32BufferAttribute(n,3))
      g.add(new T.Mesh(b,m))
    }
    return g
  }
  return {uc,dort,bagla,kapat,mil,blok,yan,yuz,ust,son}
}

function boyalar(){
  const isik=(c,g)=>mal(c,.27,.09,'',g)
  const yuk=[0x499d9d,0x58afa9,0x37888c,0xb24d35,0x9b4230,0xcd6242,0xeee3c8,0xd7d6c3,0x416775,0x98624b]
  return {
    katran:mal(0x0a101b,.62,.16),is:mal(0x1b2129,.47,.29),lacivert:mal(0x152535,.51,.26),
    sac:mal(0x20364a,.46,.25),salma:mal(0x762821,.59,.17),zehir:mal(0xb03622,.5,.13),
    su:mal(0xdf4833,.41,.17),pas:mal(0x914431,.75,.04),cizgi:mal(0xa3aaa7,.44,.28),
    akis:mal(0x432f2c,.69,.17),kurum:mal(0x0e1a2a,.58,.16),oksit:mal(0x2e3138,.56,.19),
    doseme:mal(0x486268,.65,.11),yesil:mal(0x185351,.56,.12),iskelet:mal(0x373e43,.46,.36),
    alabanda:mal(0x25333a,.58,.27),demir:mal(0x737976,.33,.47),cinko:mal(0xcdd1cb,.37,.33),
    beyaz:mal(0xfff1d7,.47,.13),krem:mal(0xe7dbbb,.54,.13),golge:mal(0xb1ae9d,.51,.22),
    cam:mal(0x132e3c,.19,.47),yansima:mal(0x3e6674,.22,.43),koyuCam:mal(0x18252e,.3,.31),
    vinc:mal(0xe9b858,.46,.16),kol:mal(0xf5d889,.39,.17),vincAlt:mal(0xa87937,.56,.22),
    turuncu:mal(0xfb5922,.4,.15),kiremit:mal(0xc23c23,.46,.17),sari:mal(0xf1ad32,.35,.13),
    ates:isik(0xffb34a,2.48),lamba:isik(0xffdb95,4.74),pencere:isik(0xffc36a,1.66),
    los:isik(0xdc853a,.84),buz:isik(0xc8e3ff,3.02),sancak:isik(0x28f5bb,3.64),iskele:isik(0xff3121,3.87),
    kutu:yuk.map(c=>mal(c,.56,.14)),
    oluk:yuk.map(c=>mal(new T.Color(c).multiplyScalar(.545),.64,.17)),
    kose:yuk.map(c=>mal(new T.Color(c).multiplyScalar(1.241),.41,.15))
  }
}

// Pruva üstte açılır, su altındaki baş bodoslama ise öne doğru bombe yapar.
// Her istasyonda boy oranı, üst ve alt posta genişliği bulunur.
const detay=[
  [1,0,0],[.989,.064,.073],[.966,.181,.132],[.93,.335,.2],[.88,.546,.335],
  [.819,.738,.517],[.751,.876,.724],[.674,.962,.876],[.565,.998,.981],[.416,1,1],
  [.225,1,1],[.017,1,1],[-.211,1,1],[-.422,1,1],[-.591,.999,.974],[-.7,.985,.895],
  [-.787,.959,.753],[-.86,.928,.552],[-.913,.9,.391],[-.953,.861,.236],[-.979,.804,.16],
  [-.996,.726,.102],[-1,.643,.041],[-1,0,0]
]
const sade=[0,4,6,7,8,10,12,13,16,20,22,23].map(i=>detay[i])
function posta(a,y,c,z1,z2,kavis,eg){
  const p=a.map(([t,u,v])=>{
    const x=c*(u+(v-u)*kavis)
    const h=eg*(t>0?1.233*t**6:.49*t**8)
    return [x,y+h,t*(t>=0?z1:z2)]
  })
  return p.concat(p.slice(1,-1).reverse().map(([x,h,z])=>[-x,h,z]))
}
function guverte(g,kenar,m,yon){
  const n=kenar.length
  for(let i=0;i<n/2;i++){
    const j=i+1
    const a=kenar[i],b=kenar[j],c=kenar[n-j],d=kenar[(n-i)%n]
    g.dort(m,a,b,c,d,yon)
  }
}
function govde(g,p,az){
  const a=az?sade:detay
  const prof=az?[
    [p.salma,-7.64,7.16,71.26,61.55,.96,0],
    [p.zehir,-.62,11.811,72.514,71.835,.33,0],[p.su,.72,11.936,72.965,72.455,.226,0],
    [p.lacivert,6.831,12,74.947,74.967,0,.991],[p.sac,7.167,11.967,75,75,0,1]
  ]:[
    [p.salma,-8.06,4.209,66.794,59.441,.996,0],[p.salma,-7.698,8.86,69.923,61.012,.969,0],
    [p.zehir,-6.523,10.714,73.24,62.676,.877,0],[p.zehir,-4.249,11.364,74.157,66.236,.741,0],
    [p.zehir,-2.677,11.662,73.717,68.58,.591,0],[p.zehir,-1.252,11.772,72.492,70.967,.422,0],
    [p.zehir,-.62,11.811,72.514,71.835,.33,0],[p.su,.72,11.936,72.965,72.455,.226,0],
    [p.katran,1.074,11.955,73.073,72.66,.197,.039],[p.lacivert,3.514,11.957,73.879,74.037,.084,.4],
    [p.lacivert,6.071,11.963,74.692,74.885,.013,.918],[p.sac,6.639,11.997,74.893,74.956,.006,.96],
    [p.katran,6.842,12,74.947,74.967,0,.991],[p.sac,7.038,11.971,74.976,74.991,0,1],
    [p.cizgi,7.167,11.967,75,75,0,1]
  ]
  let alt
  for(const [m,...t] of prof){
    const ust=posta(a,...t)
    if(alt)g.bagla(m,alt,ust,true)
    else guverte(g,ust,m,-1)
    alt=ust
  }
  guverte(g,alt,p.doseme,1)
  // Başüstünde yükselen siperliğin rengi su kesimindeki sacı izler.
  const s=alt.filter(v=>v[2]>=50.45)
  const u=s.map(([x,y,z])=>[x*.988,y+1.42,z*.998])
  g.bagla(p.sac,s,u)
  g.kapat(p.yesil,u)
  if(!az){
    borda(g,p,posta(a,...prof[9].slice(1)),posta(a,...prof[10].slice(1)))
    const t=u.map(v=>ek(v,Y,.16))
    g.bagla(p.cinko,u,t)
    g.kapat(p.doseme,t)
    // Gövde sudan yükselince görünen dümen palası ve pervane.
    g.blok(p.katran,0,-5.014,-70.268,.361,5.551,3.036)
    g.mil(p.is,[0,-7.77,-69.832],[0,-1.253,-69.832],.402,8)
    g.mil(p.demir,[0,-5.317,-63.044],[0,-5.317,-68.085],.539,10,.377,true)
    for(let i=0;i<5;i++){
      const a=i*tam/5
      const v=(u,t,z)=>[u*cos(a)-t*sin(a),-5.317+u*sin(a)+t*cos(a),-67.246+z]
      g.dort(p.vincAlt,v(.172,-.14,0),v(1.979,-.541,.309),v(2.199,.026,-.111),v(.272,.419,-.246))
    }
  }
  return {kenar:alt,bas:u}
}

// Sintine çıkışlarının altında boyanın akışını yansıtan dar, düzensiz izler.
function borda(g,p,alt,ust){
  const ras=tohumlu(1653)
  for(let i=4;i<20;i++){
    const yatay=fark(ust[i+1],ust[i]),l=boy(yatay)
    const n=bir(dis(yatay,Y))
    const adet=max(1,round(l/8.3))
    for(const s of iki)for(let j=0;j<adet;j++){
      const u=(j+.435+.132*ras())/adet
      const q=(x,y,d)=>{
        const t=u+x/l
        const a=ara(alt[i],alt[i+1],t),b=ara(ust[i],ust[i+1],t)
        const v=ek(ara(a,b,y),n,d)
        return [s*v[0],v[1],v[2]]
      }
      const r=min(.558,l*.166)
      const iz=(m,w,a,b,d)=>g.dort(m,q(-w,a,d),q(w,a,d),q(w,b,d),q(-w,b,d),s)
      iz(p.oksit,r,.746,.98,.012)
      iz(p.katran,.827*r,.779,.948,.029)
      for(let k=0;k<3;k++){
        const x=(k-1)*r*.45,b=.09+.615*ras(),v=.036+.05*ras()
        g.dort(k===1?p.akis:ras()<.5?p.kurum:p.oksit,
          q(x-v*.29,b,.017),q(x+v*.481,b+.053,.017),q(x+v,.756,.017),q(x-v,.756,.017),s)
      }
    }
  }
}

// Her iki görünümde de yük sıraları ve renk dizilimi aynı kalır.
const ambarlar=[
  [-38.2, [2,3,3,4,4,3,3,2]],
  [-25.76,[3,3,4,4,4,4,4,3]],
  [-10.38,[3,4,5,5,4,4,3,3]],
  [2.08,  [3,4,4,4,5,5,4,3]],
  [14.54, [2,3,4,4,4,4,3,2]],
  [29.96, [3,4,4,4,4,4,4,3]],
  [42.42, [2,2,3,3,3,3,2,2]]
]
function yukler(g,p,az){
  const ras=tohumlu(794),renk=[0,0,1,2,2,3,3,4,4,5,6,6,7,8,9]
  const hs=2.587,a=1.197,d=6.037,taban=7.576
  for(let i=0;i<ambarlar.length;i++){
    const [z,sira]=ambarlar[i]
    if(!az)g.blok(p.iskelet,0,7.33,z,20.276,.508,12.27)
    for(let j=0;j<8;j++){
      const x=(j-3.5)*2.47,n=sira[j]
      const palet=dizi(n,k=>{
        const q=renk[Math.floor(ras()*renk.length)]
        if(k===0&&j%3===1)return (i+3)%7
        if(k===2&&j>=2&&j<=4)return [1,3,7,0,5,1,6][i]
        return q
      })
      if(az){
        const yt=taban+hs*n
        let kapali=32
        if((sira[j+1]||0)>=n)kapali|=2
        if((sira[j-1]||0)>=n)kapali|=8
        if(i!==1&&i!==4&&(ambarlar[i+1]?.[1][j]||0)>=n)kapali|=1
        if(i!==2&&i!==5&&(ambarlar[i-1]?.[1][j]||0)>=n)kapali|=4
        g.blok(p.kutu[palet[n-1]],x,(yt+7.113)*.5,z,a*2,yt-7.113,d*2,0,kapali)
        for(const s of iki){
          if(j===(s>0?7:0)){
            for(let k=0;k<n-1;k++)g.yan(p.kutu[palet[k]],s,abs(x)+a+.044,z-d,z+d,taban+k*hs,taban+(k+1)*hs-.158)
          }
          if(i===(s>0?6:0))g.yuz(p.kutu[palet[0]],s,z+s*(d+.04),x-a,x+a,taban,taban+hs-.049)
        }
        continue
      }
      for(let k=0;k<n;k++){
        const y=taban+k*hs,h=y+hs-.052
        const c=palet[k],ton=p.kutu[c],iz=p.oluk[c],bos=p.kose[c]
        const kisa=(j+3*i+k)%5===0
        if(kisa){
          for(const s of iki)g.blok(ton,x,(y+h)/2,z+s*3.041,2*a,h-y,5.999)
        }else g.blok(ton,x,(y+h)/2,z,2*a,h-y,2*d)
        if(k===n-1){
          // Çatı kirişleri ile üst üste oturan çelik köşeler.
          for(let m=-3;m<=3;m++){
            const t=z+m*1.603
            g.ust(iz,x-a+.124,x+a-.124,t-.062,t+.062,h+.023)
          }
          for(const s of iki){
            const v=x+s*1.117
            g.ust(bos,v-.049,v+.049,z-d+.043,z+d-.043,h+.021)
          }
        }
        for(const s of iki){
          if(k>=(sira[j+s]||0)){
            const u=s*x+a
            for(let m=0;m<10;m++){
              const q=z-5.415+1.203*m
              g.yan(iz,s,u+.019,q-.057,q+.057,y+.124,h-.125)
            }
            for(const t of iki)g.yan(bos,s,u+.022,z+t*5.921-.072,z+t*5.921+.072,y+.021,h-.021)
            g.yan(iz,s,u+.02,z-d,z+d,h-.133,h-.052)
            if(kisa)g.yan(p.is,s,u+.022,z-.047,z+.047,y+.031,h-.032)
          }
          const acik=k>=(ambarlar[i+s]?.[1][j]||0)
          if(!acik)continue
          const v=z+s*(d+.033)
          g.yuz(iz,s,v,x-.048,x+.048,y+.093,h-.093)
          for(const t of iki){
            const l=x+t*.807
            g.yuz(bos,s,v,l-.061,l+.061,y+.084,h-.084)
            const kilit=x+t*.412
            g.yuz(p.iskelet,s,v,kilit-.166,kilit+.166,y+.651,y+.739)
          }
        }
      }
    }
  }
}

function kat(g,m,y,x,z,w,h,d,r,ust,eg=0){
  const kose=(a,b,c)=>[[-a+r,b,c],[a-r,b,c],[a,b,c-r],[a,b,-c+r],
    [a-r,b,-c],[-a+r,b,-c],[-a,b,-c+r],[-a,b,c-r]].map(([u,y,v])=>[x+u,y,z+v])
  const alt=kose(w*.5,y,d*.5),t=kose(w*.5+eg,y+h,d*.5+eg)
  g.bagla(m,alt,t)
  g.kapat(ust||m,t)
  if(eg>0)g.kapat(m,alt,-1)
  return t
}

function korkuluk(g,p,a,b,h=1,aralik=3,araKat=true){
  const n=max(1,round(boy(fark(a,b))/aralik))
  g.mil(p.beyaz,ek(a,Y,h),ek(b,Y,h),.072,4)
  if(araKat)g.mil(p.cinko,ek(a,Y,h*.509),ek(b,Y,h*.509),.048,4)
  for(let j=0;j<n;j++){
    const v=ara(a,b,j/n)
    g.mil(p.krem,v,ek(v,Y,h),.061,4)
  }
}

function bina(g,p,az){
  const {blok,mil,yuz,yan}=g
  const ras=tohumlu(216)
  const z=-54.919
  const cam=()=>{
    const r=ras()
    return r<.22?p.pencere:r<.48?p.los:r<.64?p.yansima:p.cam
  }
  // Kamara katları ve aşağı doğru hafifçe daralan kaptan köşkü.
  if(az){
    blok(p.beyaz,0,13.733,z,16.041,13.545,13.854)
    for(const s of iki){
      for(let i=0;i<4;i++){
        const y=9.033+i*2.966
        yan(i%2?p.los:p.pencere,s,8.074,z-5.91,z+5.793,y,y+.796)
        yuz(i===2?p.los:p.cam,s,z+s*6.989,-6.717,6.717,y,y+.907)
      }
    }
  }else{
    kat(g,p.golge,7.204,0,z,17.952,2.589,15.243,.616,p.yesil)
    for(let i=0;i<4;i++){
      const y=9.79+i*2.671,w=16.29-i*.416,d=13.714-i*.36
      kat(g,p.beyaz,y,0,z,w,2.509,d,.472,p.krem)
      kat(g,p.golge,y+2.507,0,z,w+.813,.177,d+.874,.521,p.yesil)
      for(const s of iki){
        // En dıştaki camlar daha sıcak. Her güvertenin altında koyu bir yağmur oluğu var.
        const l=w/2+.039
        for(let j=0;j<7;j++){
          const u=z+(j-3)*1.541
          yan(p.iskelet,s,l,u-.547,u+.547,y+.864,y+1.933)
          yan(cam(),s,l+.029,u-.439,u+.439,y+.942,y+1.848)
          if(j%3===0)yan(p.ates,s,l+.048,u-.404,u+.405,y+1.742,y+1.854)
        }
        for(let j=0;j<8;j++){
          const q=(j-3.5)*1.617,v=z+s*(d*.5+.04)
          yuz(p.iskelet,s,v,q-.527,q+.527,y+.824,y+1.843)
          yuz(cam(),s,v+s*.041,q-.444,q+.444,y+.913,y+1.759)
        }
        yan(p.cizgi,s,l+.041,z-d*.5+.543,z+d*.5-.543,y+.261,y+.359)
        if(i===1||i===3){
          const q=s*(l+.306)
          korkuluk(g,p,[q,y+2.695,z-d*.5+.437],[q,y+2.695,z+d*.5-.436],.881,2.937,false)
        }
      }
    }
  }
  kat(g,p.krem,20.442,0,z+.298,22.416,.622,10.585,.728,p.yesil)
  kat(g,p.beyaz,21.051,0,z+1.041,16.744,1.215,8.892,1.107,p.krem)
  kat(g,p.cam,22.255,0,z+1.041,16.786,1.987,8.941,1.096,p.beyaz,.382)
  kat(g,p.beyaz,24.232,0,z+1.041,18.299,.506,10.224,1.206,p.krem)
  for(const s of iki){
    const y=22.291
    for(let j=0;j<9;j++){
      const x=(j-4)*1.59,v=z+1.041+s*4.518
      const m=j%4===1?p.ates:j%2?p.los:p.yansima
      g.dort(m,[x-.719,y,v],[x+.719,y,v],[x+.719,y+1.844,v+s*.361],[x-.719,y+1.844,v+s*.361],s)
      if(!az)mil(p.beyaz,[x+.785,y,v],[x+.785,y+1.91,v+s*.379],.061,4)
    }
    for(let j=0;j<4;j++){
      const q=z+1.041+(j-1.5)*1.52
      g.dort(j===1?p.ates:j===3?p.cam:p.pencere,[s*8.442,y,q-.713],[s*8.442,y,q+.713],
        [s*8.797,y+1.839,q+.713],[s*8.797,y+1.839,q-.713],-s)
    }
    // Bordaların seyir fenerleri.
    blok(s<0?p.sancak:p.iskele,s*11.153,21.511,z+4.159,.341,.493,.521)
    blok(p.is,s*11.014,21.264,z+4.169,.603,.433,.781)
    if(!az){
      blok(p.beyaz,s*10.264,21.693,z+.986,.795,1.273,1.316)
      blok(p.yansima,s*10.264,22.351,z+.986,.832,.132,1.34)
      for(const d of iki)korkuluk(g,p,[s*8.32,21.072,z+.304+d*4.903],[s*10.81,21.072,z+.304+d*4.903],1.132,1.827,false)
      korkuluk(g,p,[s*10.98,21.072,z-4.083],[s*10.98,21.072,z+4.832],1.083,2.388)
    }
  }
  // Sıcak sarı kuşaklı kurum karası baca, üstte iki ayrı egzoz.
  const bz=-65.108
  blok(p.beyaz,0,10.942,bz,8.672,7.403,6.72)
  kat(g,p.is,14.627,0,bz,6.83,4.932,5.883,.854,p.is)
  kat(g,p.vinc,19.55,0,bz,6.825,3.82,5.883,.854,p.vinc)
  kat(g,p.katran,23.363,0,bz,6.84,1.979,5.89,.854,p.is)
  for(const s of iki){
    mil(p.katran,[1.297*s,25.317,bz],[1.297*s,26.761,bz-.348],.944,az?6:10,.861,true)
    if(!az){
      mil(p.is,[1.297*s,26.697,bz-.33],[1.297*s,26.877,bz-.399],.931,10,.936,true)
      for(let k=0;k<6;k++)yan(p.cinko,s,3.465,bz-1.863,bz+1.863,15.477+.474*k,15.606+.474*k)
      if(s>0)for(let k=0;k<5;k++){
        const x=(k-2)*1.336
        yuz(k%2?p.los:p.cam,-1,bz-3.417,x-.416,x+.416,11.344,12.322)
      }
    }
  }
  // Radar, projektörler ve ince merdivenleri taşıyan anten direği.
  const mz=z+.393
  mil(p.beyaz,[0,24.689,mz],[0,30.071,mz],.512,az?5:8,.206)
  mil(p.krem,[0,30.029,mz],[0,34.301,mz],.208,az?4:6,.093)
  blok(p.lamba,0,34.342,mz,.293,.357,.292)
  for(let j=0;j<3;j++){
    const y=27.369+j*2.461,w=7.574-j*1.739
    blok(p.krem,0,y,mz,w,.162,.275)
    if(az)continue
    for(const s of iki){
      mil(p.cinko,[0,y-1.544,mz],[s*w*.444,y,mz],.081,4)
      blok(j===1?p.ates:p.buz,s*w*.477,y+.172,mz,.261,.258,.332)
      if(j===0)blok(p.golge,s*2.19,y+.392,mz,2.909,.294,.607)
    }
  }
  if(!az){
    for(const s of iki){
      const x=4.988*s
      mil(p.golge,[x,24.713,z+.928],[x,25.789,z+.928],.448,8,.491)
      mil(p.beyaz,[x,25.541,z+.928],[x,26.603,z+.928],.898,10,.714,true)
      mil(p.cinko,[x,26.598,z+.928],[x,26.954,z+.928],.707,10,.214,true)
      mil(p.is,[s*6.351,24.656,z+1.825],[0,33.97,mz],.037,4)
      for(let i=0;i<4;i++){
        const q=(i-1.5)*1.607
        mil(p.cinko,[s*7.061,24.701,z+q],[s*7.061,26.153+i*.338,z+q],.058,4)
      }
      blok(p.lamba,s*6.281,24.067,z+5.994,.576,.272,.257)
    }
  }
}

function vincEkle(g,p,az,z,s){
  const {mil,blok}=g
  const uy=(x,h,u)=>[x,h,z+s*u]
  const w=az?6:13
  mil(p.vinc,uy(0,7.13,0),uy(0,20.763,0),1.357,w,1.056)
  mil(p.vincAlt,uy(0,20.71,0),uy(0,21.664,0),1.79,w,1.842,true)
  blok(p.vinc,0,22.738,z-s*.557,3.783,2.282,4.444)
  blok(p.kol,0,23.473,z-s*2.105,3.862,3.675,1.689)
  const ayak=uy(0,22.796,1.557),uc=uy(0,29.948,22.633),tepe=uy(0,31.496,-1.556)
  const u=(i,x,h)=>ek(ara(ayak,uc,i),[x,h,-s*.338*h])
  if(az){
    mil(p.kol,ayak,uc,.994,4,.535,true)
    mil(p.vinc,uy(0,23.317,.493),tepe,.736,4,.525)
    mil(p.is,tepe,uc,.089,3)
    mil(p.is,uc,uy(0,23.821,22.633),.089,3)
    blok(p.lamba,0,30.168,uc[2],.611,.393,.469)
    blok(p.iskele,0,31.867,tepe[2],.431,.471,.42)
    return
  }
  // Döner tabla ve vinç operatörünün ön camı.
  mil(p.iskelet,uy(0,20.407,0),uy(0,20.752,0),1.606,14,1.608,true)
  mil(p.kol,uy(0,7.139,0),uy(0,8.057,0),1.512,14,1.47,true)
  for(const j of iki){
    mil(p.demir,uy(.418*j,7.416,1.319),uy(.418*j,20.416,1.319),.056,4)
    mil(p.vinc,uy(1.329*j,23.967,-2.406),uy(.812*j,31.449,-1.556),.302,6,.221)
    mil(p.kol,uy(1.371*j,23.777,1.468),uy(.817*j,31.482,-1.554),.224,5,.192)
    mil(p.iskelet,uy(.801*j,31.548,-1.618),u(.943,.314*j,.724),.056,4)
    mil(p.iskelet,uy(.816*j,31.542,-1.574),u(.715,.421*j,.846),.047,4)
    mil(p.vincAlt,uy(1.448*j,23.841,-.81),uy(1.39*j,25.216,-1.463),.121)
  }
  for(let i=0;i<15;i++)mil(p.cinko,uy(-.458,8.336+.776*i,1.329),uy(.458,8.336+.776*i,1.329),.049,4)
  mil(p.pas,uy(-1.119,31.507,-1.558),uy(1.119,31.507,-1.558),.347,8,.347,true)
  mil(p.is,uy(-2.051,22.788,1.558),uy(2.051,22.788,1.558),.389,9,.389,true)
  const x=s*2.452,t=z+s*.638
  blok(p.kol,x,23.011,t,1.497,2.54,2.447)
  blok(p.koyuCam,x,23.443,t,1.541,1.122,2.491)
  blok(p.beyaz,x,24.267,t,1.69,.182,2.626)
  g.yuz(p.pencere,s,t+s*1.291,x-.673,x+.675,23.006,23.928)
  g.yan(p.los,s,3.246,t-.838,t+.99,23.02,23.938)
  // Daralan kutu kiriş ve üzerindeki üçgen kafesler.
  const bolum=7
  const nokta=(t,x,h)=>u(t,x*(.833-.418*t),h*(.831-.317*t))
  const kesit=t=>[nokta(t,-1,-.478),nokta(t,1,-.478),nokta(t,1,.219),nokta(t,-1,.219)]
  for(let i=0;i<bolum;i++){
    const a=i/bolum,b=(i+1)/bolum
    const alt=kesit(a),ust=kesit(b)
    if(s>0)g.bagla(i===bolum-1?p.turuncu:p.vinc,alt,ust)
    else g.bagla(i===bolum-1?p.turuncu:p.vinc,alt.reverse(),ust.reverse())
    for(const j of iki){
      mil(p.kol,nokta(a,j,.221),nokta(b,j,.227),.102,4)
      mil(p.kol,nokta(a,j,.181),nokta(a,0,1.219),.071,4)
      mil(p.kol,nokta(a,j,.181),nokta(b,0,1.219),.082,4)
    }
    mil(p.kol,nokta(a,0,1.219),nokta(b,0,1.219),.111,5)
  }
  blok(p.iskele,0,31.948,tepe[2],.374,.308,.372)
  mil(p.is,u(1,-.702,0),u(1,.702,0),.41,8,.41,true)
  blok(p.lamba,0,30.446,uc[2],.496,.264,.471)
  for(const d of iki){
    mil(p.iskelet,u(1,.387*d,-.136),uy(.221*d,23.987,22.633),.037,4)
    blok(p.ates,d*1.575,25.387,z-s*2.042,.339,.289,.322)
  }
  // Kaldırma makarası ve kanca.
  blok(p.turuncu,0,23.816,uc[2],.673,.723,.589)
  const yay=dizi(7,i=>uy(.271*cos(i*.777),23.177+.352*sin(i*.777),22.633))
  for(let j=1;j<yay.length;j++)mil(p.iskelet,yay[j-1],yay[j],.073,4)
}

function filika(g,p,s){
  const x=10.243*s,z=-56.28
  const saat=dizi(12,i=>tam*i/12)
  let alt
  for(const [m,h,w,d] of [
    [p.is,10.346,.664,2.628],[p.turuncu,10.967,1.042,3.904],
    [p.is,11.152,1.106,3.97],[p.turuncu,11.851,1.009,3.468],
    [p.koyuCam,12.183,.953,3.023],[p.turuncu,12.641,.689,2.561]
  ]){
    const uy=saat.map(t=>[x+w*sin(t),h,z+d*cos(t)])
    if(alt)g.bagla(m,alt,uy,true)
    else g.kapat(p.is,uy,-1)
    alt=uy
  }
  g.kapat(p.turuncu,alt)
  for(const j of iki){
    const q=z+j*2.041
    g.mil(p.cinko,[s*9.114,7.26,q],[s*9.114,13.429,q],.136,5)
    g.mil(p.beyaz,[s*9.114,13.429,q],[s*9.474,14.051,q],.129,5)
    g.mil(p.beyaz,[s*9.474,14.051,q],[s*10.562,14.057,q],.133,5)
    g.mil(p.iskelet,[x,14.039,q],[x,12.569,q],.06,4)
    g.blok(p.beyaz,x,12.648,q,.685,.073,.214)
  }
}

function guverteDonanimi(g,p,az,hat){
  const {blok,mil}=g
  const optik=(x,h,z,r,m)=>blok(m,x,h,z,2*r,1.376*r,1.579*r)
  const ust=57.81
  // Pruva direği, seren ve sancak/iskele seyir ışıkları.
  mil(p.krem,[0,8.756,ust],[0,21.168,ust],.217,az?4:7,.101)
  mil(p.beyaz,[-3.344,17.256,ust],[3.344,17.256,ust],.106,az?4:6)
  optik(0,21.289,ust,.241,p.lamba)
  for(const s of iki){
    // Sarı ışıklar, iskelelere erişim koridorunu baştan kıça tarif eder.
    const l=az?6:11
    for(let i=0;i<l;i++){
      const z=-44.937+i*90.44/(l-1)
      const x=s*11.173,y=9.383+.144*cos(i)
      if(az){
        g.yan(p.demir,s,11.592,z-.066,z+.066,7.112,8.776)
        g.yan(p.ates,s,11.621,z-.663,z+.663,8.549,9.182)
        g.ust(p.lamba,s*11.362,s*11.628,z-.661,z+.661,9.182)
      }else{
        mil(p.cinko,[x,7.133,z],[x,y,z],.081,4)
        blok(p.iskelet,x,y,z,.543,.227,.714)
        optik(x+s*.146,y-.138,z,.309,p.lamba)
        optik(x,y+.171,z,.132,p.ates)
      }
    }
    optik(3.261*s,17.359,ust,.198,s<0?p.sancak:p.iskele)
    if(az){
      kat(g,p.turuncu,10.346,s*10.243,-56.28,1.991,2.217,7.592,.835,p.turuncu)
      g.yan(p.cam,s,11.263,-58.805,-53.78,11.659,12.015)
      continue
    }
    mil(p.is,[s*2.681,9.058,54.45],[0,20.24,ust],.044,4)
    mil(p.is,[s*2.087,9.221,61.764],[0,20.24,ust],.046,4)
    mil(p.cinko,[s*3.128,17.256,ust],[0,15.514,ust],.094,4)
    filika(g,p,s)
  }
  if(az)return
  // Küpeşteyi borda eğrisinin kendi noktalarına oturt.
  const pupa=hat.kenar
  for(let i=0;i<pupa.length;i++){
    const a=pupa[i],b=pupa[(i+1)%pupa.length]
    if(max(a[2],b[2])>50.61)continue
    const pt=v=>[v[0]*.989,v[1]-.017,v[2]*.996]
    korkuluk(g,p,pt(a),pt(b),1.195,4.193,false)
  }
  for(let i=0;i<hat.bas.length;i++){
    const a=hat.bas[i],b=hat.bas[(i+1)%hat.bas.length]
    korkuluk(g,p,ek(a,Y,.141),ek(b,Y,.141),1.098,3.427,false)
  }
  for(const s of iki){
    // Irgatlar, zincir ve çift baba.
    const x=2.869*s
    blok(p.sac,x,9.436,62.788,2.669,.794,3.057)
    mil(p.demir,[x-1.469,10.626,62.476],[x+1.469,10.626,62.476],.776,9,.778,true)
    for(const q of iki)mil(p.is,[x+.817*q,10.626,62.476],[x+1.062*q,10.626,62.476],1.006,9,1.008,true)
    mil(p.is,[x,10.177,62.698],[x*.674,9.486,68.135],.114,5)
    for(const z of [54.239,59.137,66.187,-70.563]){
      const y=z<0?7.481:9.006+.511*(z-54.239)/12
      const k=s*(z<0?7.411:z>65?4.134:7.653)
      for(const t of iki){
        const q=z+t*.458
        mil(p.is,[k,y-.269,q],[k,y+.77,q],.243,7)
        mil(p.demir,[k,y+.699,q],[k,y+.855,q],.337,7,.334,true)
      }
    }
    // Denizin üstündeki loça ve birbirine bakan çapa tırnakları.
    const yon=bir([s,.01,.608]),a=[s*6.495,6.363,65.9]
    const b=ek(a,yon,.651)
    mil(p.cizgi,ek(a,yon,-.354),b,.792,11,.729,true)
    mil(p.katran,b,ek(b,yon,.049),.576,11,.544,true)
    const c=ek(b,[s*.089,-2.054,.054])
    mil(p.iskelet,ek(b,yon,.128),c,.185,7)
    for(const d of iki){
      const q=ek(c,[-s*.604*d,.153,.926*d])
      mil(p.is,c,q,.179,5)
      mil(p.is,q,ek(q,[s*.083,.621,.017]),.231,5,.087,true)
    }
    for(const z of [-72.221,-63.866]){
      const x=s*(z< -70?5.231:6.873)
      mil(p.cinko,[x,7.49,z],[x,12.066,z],.113)
      blok(p.iskelet,x,12.077,z,.698,.47,.517)
      optik(x,12.136,z-.225,.293,p.lamba)
    }
  }
  mil(p.cinko,[0,7.634,-73.532],[0,15.614,-73.532],.148,6,.083)
  optik(0,15.697,-73.532,.208,p.lamba)
}

function yap(p,az){
  const g=imalat()
  const hat=govde(g,p,az)
  yukler(g,p,az)
  bina(g,p,az)
  vincEkle(g,p,az,-18.07,-1)
  vincEkle(g,p,az,22.25,1)
  guverteDonanimi(g,p,az,hat)
  return g.son()
}

export function yukGemisi(){
  const p=boyalar()
  return {yukGemisi:yap(p,false),yukGemisiAz:yap(p,true)}
}
