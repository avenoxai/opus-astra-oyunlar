import * as T from 'three'
import {mal, tohumlu} from './bicim.js'

const iki=[-1,1], kule=537, kenar=[-768,792]
const devir=2*Math.PI, {sin,cos,cosh,abs,sqrt}=Math
const dizi=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const ara=(a,b,i,n)=>a+(b-a)*i/n

// Yerel x sıfırı iki kulenin ortasında. Araçlar da aynı eğriyi izler.
export function kopruYolu(x){
  const s=abs(x), r=17900, k=Math.min(kule,s)
  const h=65+sqrt(r*r-k*k)-r
  if(s<=kule)return h
  const u=Math.min(s-kule,x<0?231:255)
  return h-(kule/r)*u*(1-.5*u/(x<0?231:255))
}

function imalat(){
  const gruplar=new Map()
  let kesit=0
  const parcali=new Map()
  function ayir(no){kesit=no}
  function uc(m,a,b,c){
    if(kesit){
      const id=m.id*100+kesit
      let boya=parcali.get(id)
      if(!boya){
        boya=m.clone()
        boya.userData.iz=kesit
        parcali.set(id,boya)
      }
      m=boya
    }
    let p=gruplar.get(m)
    if(!p)gruplar.set(m,p=[])
    p.push(...a,...b,...c)
  }
  function dort(m,a,b,c,d){
    uc(m,a,b,c)
    uc(m,c,d,a)
  }
  function govde(m,a,b,kapali=true){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length
      dort(Array.isArray(m)?m[i]:m,a[i],b[i],b[j],a[j])
    }
    if(kapali){
      const k=Array.isArray(m)?m[0]:m
      for(let i=1;i<a.length-1;i++){
        uc(k,a[0],a[i],a[i+1])
        uc(k,b[0],b[i+1],b[i])
      }
    }
  }
  function kutu(m,x,y,z,w,h,d,w2=w,d2=d){
    function kes(u,a,b){
      return [[x-a/2,u,z-b/2],[x+a/2,u,z-b/2],[x+a/2,u,z+b/2],[x-a/2,u,z+b/2]]
    }
    govde(m,kes(y-h/2,w,d),kes(y+h/2,w2,d2))
  }
  function cubuk(m,a,b,r,rt=r,n=4,kapali=false){
    const t=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize()
    const u=new T.Vector3(0,0,1)
    if(abs(t.z)>.88)u.set(1,0,0)
    u.cross(t).normalize()
    const v=u.clone().cross(t)
    const kes=(p,s)=>dizi(n,i=>{
      const f=s*cos(devir*i/n), g=s*sin(devir*i/n)
      return [p[0]+f*u.x+g*v.x,p[1]+f*u.y+g*v.y,p[2]+f*u.z+g*v.z]
    })
    govde(m,kes(a,r),kes(b,rt),kapali)
  }
  function lale(m,x,y,z,w,h=w,d=w){
    const k=[[x+w,y,z],[x,y,z+d],[x-w,y,z],[x,y,z-d]]
    for(let i=0;i<4;i++){
      const a=k[i],b=k[(i+1)%4]
      uc(m,a,b,[x,y-h,z])
      uc(m,b,a,[x,y+h,z])
    }
  }
  function duvar(m,a,b,y0,y1,z){
    dort(m,[a,y0,z],[b,y0,z],[b,y1,z],[a,y1,z])
  }
  function ser(m,a,b,y,z0,z1){
    dort(m,[a,y,z0],[a,y,z1],[b,y,z1],[b,y,z0])
  }
  function bitir(isim){
    const g=new T.Group()
    g.name=isim
    for(const [mat,p] of gruplar){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
      geo.computeVertexNormals()
      g.add(new T.Mesh(geo,mat))
    }
    gruplar.clear()
    ayir(0)
    return g
  }
  return {uc,dort,govde,kutu,cubuk,lale,duvar,ser,bitir,ayir}
}

function renkler(){
  const sac=(c,k=.48)=>mal(c,k,.48)
  const yan=(c,g)=>mal(c,.41,.14,'',g)
  return {
    sac,yan,
    asfalt:mal(0x333942,.83), boya:mal(0xf2ebcf,.58),
    beton:mal(0x928c81,.77,.05,'tas'), temel:mal(0x514f4e,.87,.04,'tas'),
    metal:sac(0x85949b), karanlik:sac(0x22333e), kiris:sac(0x445665),
    galvaniz:sac(0xb8bfc1,.31), gergi:yan(0xe2dbbc,.35),
    kizil:yan(0xff2814,2.2), nar:yan(0xff391c,6.2),
    amber:yan(0xff9a33,2.4), sicak:yan(0xffe1a1,4.5),
    isik:yan(0xffcb7f,1.18), borda:yan(0xff5e22,1.3)
  }
}

function asma(a,m,uzak){
  const {dort,uc,govde,kutu,cubuk,lale,duvar,bitir}=a
  const {asfalt,boya,beton,temel,metal,kiris,karanlik,galvaniz,gergi,kizil,nar,amber,sicak,isik,borda}=m
  const panel=m.sac(0x738791), basamak=m.sac(0x6a747c)
  const halat=m.yan(0xffce84,uzak?1.9:1.5)
  const askilik=m.yan(0x99a5a8,uzak?.23:.15)
  const direkte=m.yan(0xf34223,.66)
  const viyaduk=(d)=>d<0?231:255

  // Tabliyeyi kısa dilimler halinde kurmak çeliğin çekilirken kıvrılmasını sağlar.
  function dilim(x1,x2,i){
    const y1=kopruYolu(x1), y2=kopruYolu(x2)
    const kes=(mat,z1,h1,z2,h2)=>dort(mat,[x1,y1+h1,z1],[x1,y1+h2,z2],
      [x2,y2+h2,z2],[x2,y2+h1,z1])
    a.ayir(54)
    kes(asfalt,-11.3,0,11.3,0)
    a.ayir(0)
    kes(kiris,11,-3.08,-11,-3.08)
    if(uzak)kes(galvaniz,-.57,.45,.57,.45)
    else kes(galvaniz,-.24,.81,.24,.81)
    for(const s of iki){
      const k=(mat,z0,h0,z1,h1)=>kes(mat,s*z0,h0,s*z1,h1)
      k(basamak,11.3,0,16.2,.24)
      a.ayir(55)
      k(uzak?borda:amber,16.2,.24,16.7,uzak?-1.55:-1.11)
      a.ayir(0)
      k(metal,16.7,uzak?-1.55:-1.11,11,-3.08)
      if(uzak) continue
      k(metal,.41,0,.24,.81)
      k(boya,10.76,.036,10.97,.036)
      k(karanlik,11.43,.43,11.43,.78)
      k(galvaniz,11.43,.78,11.59,.82)
      k(kiris,16.45,.71,16.45,.84)
      k(galvaniz,16.46,1.43,16.46,1.61)
      k(boya,16.46,1.61,16.31,1.61)
      k(kizil,16.12,-.5,15.77,-.69)
      k(karanlik,10.33,-3.08,10.33,-3.45)
      for(let j=0;j<4;j++){
        const x=ara(x1,x2,j+.5,4), y=ara(y1,y2,j+.5,4)
        duvar(kiris,x-.075,x+.075,y+.16,y+1.6,s*16.39)
        duvar(metal,x-.12,x+.12,y,y+.74,s*11.51)
      }
      for(const z of [3.95,7.45]) for(const t of [.13,.63]){
        const f=t+.2
        const pt=(u,b)=>[ara(x1,x2,u,1),ara(y1,y2,u,1)+.033,s*(z+b)]
        dort(boya,pt(t,-.094),pt(t,.094),pt(f,.094),pt(f,-.094))
      }
      // Enine bölmeler ve servis iskelesinin reflektörleri.
      if(i%2===0)lale(sicak,(x1+x2)/2,(y1+y2)/2+.79,s*16.52,.87,.76,.73)
      if(abs(x1)<kule) {
        dort(kiris,[x1,y1-3.11,s*11],[x1,y1-.28,s*16.5],
          [x1,y1-.94,s*16.08],[x1,y1-3.43,s*11])
      }
    }
    if(!uzak && i%2===0){
      const x=(x1+x2)/2, h=.5*(y1+y2)
      cubuk(kiris,[x,h+.7,0],[x,h+10.6,0],.22,.117)
      for(const s of iki){
        cubuk(metal,[x,h+9.04,0],[x,h+10.77,s*2.21],.109,.085,3)
        cubuk(metal,[x,h+10.77,s*2.21],[x,h+10.83,s*4.22],.095,.079,3)
        lale(sicak,x,h+10.77,s*4.21,.85,.55,1.35)
      }
    }
  }
  let sira=0
  for(const [x1,x2,n] of [[kenar[0],-kule,uzak?4:13],[-kule,kule,uzak?20:60],[kule,kenar[1],uzak?4:14]]){
    for(let i=0;i<n;i++)dilim(ara(x1,x2,i,n),ara(x1,x2,i+1,n),sira++)
  }
  // Açıklık uçlarında 231 ve 255 metrelik iki ayrı alt mesnetli yaklaşım.
  for(const d of iki){
    const mesafe=viyaduk(d), xUcu=d*(kule+mesafe)
    const h=kopruYolu(xUcu)
    kutu(beton,xUcu-17*d,(h-2.93)/2,0,34,h-2.93,37,34,34)
    dort(kiris,[xUcu,h,-16.51],[xUcu,h,16.51],[xUcu,h-3.08,11],[xUcu,h-3.08,-11])
    for(const s of iki){
      kutu(temel,xUcu-10*d,h-2.72,s*17.05,20,8,6.7,14,5)
      if(!uzak){
        kutu(kiris,xUcu-10*d,h+1.1,s*17.05,13,1.7,4.4)
        kutu(temel,xUcu-17*d,h-5.3,s*17.3,33.95,1.38,.83)
        for(let j=0;j<4;j++)kutu(temel,xUcu-(3+9*j)*d,(h-6.1)/2,s*17.54,1.37,h-6.1,2.43,1.37,1.07)
      }
    }
    for(let i=1;i<=4;i++){
      const x=d*(kule+mesafe*i/5), y=kopruYolu(x)-3.14
      kutu(kiris,x,y-1.26,0,3.83,2.67,26)
      for(const s of iki){
        const z=s*8.34
        cubuk(kiris,[x,0,z],[x,y-2.44,z],1.16,1.02,uzak?4:9)
        if(!uzak){
          kutu(temel,x,1.75,z,5.11,3.5,5.5)
          kutu(metal,x,y-3.01,z,3.08,1.41,3.53)
          cubuk(panel,[x,y-8.5,z],[x,y-2.37,s*12.3],.58,.69)
          cubuk(panel,[x,y-8.5,z],[x,y-2.37,s*4.3],.58,.69)
        }
      }
    }
  }

  // Her portal üç yatay kirişle birleşir. Ayağın eni yukarı çıktıkça daralır.
  a.ayir(53)
  for(const d of iki){
    const x=d*kule
    for(const s of iki){
      const z=14*s, w=y=>2.6-1.1*(y/165)
      if(d<0){
        cubuk(beton,[x,0,z],[x,3.48,z],9,8.78,uzak?6:18,true)
      } else kutu(beton,x,1.74,z,15,3.48,19)
      if(!uzak){
        kutu(temel,x,3.71,z,10,.6,8)
        kutu(kiris,x,4.13,z,9,.42,7)
      }
      const halka=y=>{
        const d=w(y), p=.32
        return [[-3.5+p,-d],[3.5-p,-d],[3.5,-d+p],[3.5,d-p],[3.5-p,d],
          [-3.5+p,d],[-3.5,d-p],[-3.5,-d+p]].map(([i,j])=>[x+i,y,z+j])
      }
      const kademeler=uzak?[3,54.1,107,165]:[4.3,9.54,27.51,45.5,63.35,81.33,99.25,117.21,135.2,153.03,165]
      for(let j=1;j<kademeler.length;j++){
        const y=kademeler[j-1], h=kademeler[j]
        const renk=j%2?metal:panel
        if(!uzak){
          const k=halka(y), t=halka(h)
          govde([renk,galvaniz,panel,galvaniz,renk,galvaniz,panel,galvaniz],k,t,false)
          const u=halka(y+.28)
          for(let p=0;p<8;p+=2){
            const ileri=([b,c,d])=>[x+1.016*(b-x),c,z+1.028*(d-z)]
            dort(kiris,ileri(k[p]),ileri(k[p+1]),ileri(u[p+1]),ileri(u[p]))
          }
          for(const f of iki){
            const x0=x+3.535*f
            dort(direkte,[x0,y,z+s*.6],[x0,y,z+s*(w(y)-.22)],
              [x0,h,z+s*(w(h)-.22)],[x0,h,z+s*.6])
          }
        } else kutu(renk,x,.5*(h+y),z,7,h-y,2*w(y),7,2*w(h))
        for(const t of iki){
          const r=uzak?.69:.32
          const u=x+t*2.64
          const l=z+s*(w(y)+.085), b=z+s*(w(h)+.085)
          dort(t<0?kizil:borda,[u-r,y,l],[u+r,y,l],[u+r,h,b],[u-r,h,b])
        }
      }
      kutu(kiris,x,164.83,z,8.32,1.12,3.76)
      if(!uzak) {
        kutu(metal,x,165.66,z,6.88,1.05,3.21,5.44,2.81)
        cubuk(galvaniz,[x,165.8,z],[x,167.41,z],.22,.14)
      }
      lale(nar,x,uzak?166.19:167.61,z,uzak?1.58:.81,uzak?1.38:.71,uzak?1.58:.81)
    }
    for(const [y,h] of [[44,9.97],[103.1,7.5],[154.67,5]]){
      kutu(kiris,x,y+.5*h,0,6.68,h,27.8)
      for(const f of iki){
        const xp=x+3.408*f
        dort(uzak?amber:isik,[xp,y+.11,-12.47],[xp,y+.11,12.47],
          [xp,y+.98,12.47],[xp,y+.98,-12.47])
        if(uzak)continue
        dort(metal,[xp,y+1.14,-11.98],[xp,y+1.14,11.98],
          [xp,y+h-.2,11.98],[xp,y+h-.2,-11.98])
        for(const s of iki){
          uc(panel,[xp,y+.01,s*12.41],[xp,y-3.22,s*12.41],[xp,y+.01,s*8.89])
          lale(sicak,xp,y+.64,s*10.84,.4,.32,.37)
        }
      }
    }
  }
  // 93 m sehimli katener, iki yanda kule semerinden ankraja inen gergi.
  const c=0.3429, boy=93/(cosh(c)-1)
  function kablo(x){
    const u=abs(x), s=x<0?-1:1
    if(u<=kule)return [x,71.6+boy*(cosh(c*u/kule)-1),14]
    const uc=s*(kule+viyaduk(s)), t=(u-kule)/(viyaduk(s)-7)
    return [x,ara(164.6,kopruYolu(uc)-.82,t,1)-1.89*sin(Math.PI*t),14+3.01*t]
  }
  for(const s of iki){
    function hat(sol,sag,n){
      const bolge=uzak?3:6
      const kap=uzak?[halat,gergi,halat]:[halat,metal,gergi,gergi,metal,halat]
      let son
      for(let i=0;i<=n;i++){
        const [x,y,z]=kablo(ara(sol,sag,i,n))
        const r=uzak?1.06:.834
        a.ayir(x<=0?50:51)
        const kes=dizi(bolge,j=>[x,y+cos(devir*j/bolge)*r,s*(z+sin(devir*j/bolge)*r)])
        if(son)govde(kap,son,kes,false)
        son=kes
        if(!uzak && (abs(x)>kule+2 || i%2===1)){
          const a=kablo(x-.76), b=kablo(x+.76)
          cubuk(kiris,[a[0],a[1],s*a[2]],[b[0],b[1],s*b[2]],.73,.73,5)
          lale(i%10===1?amber:sicak,x,y+.76,s*z,.83,.61,.74)
        }
        if(uzak && i>0 && i<n && i%2===1){
          lale(sicak,x,y+1,s*z,1.39,1.09,1.32)
        }
      }
    }
    hat(kenar[0]+7,-kule,uzak?6:13)
    hat(-kule,kule,uzak?60:120)
    hat(kule,kenar[1]-7,uzak?6:14)
    a.ayir(52)
    for(let j=0;j<60;j++){
      const x=ara(-kule,kule,j+.5,60), y=kablo(x)[1], z=s*14
      const al=kopruYolu(x)+.08
      if(uzak){
        duvar(askilik,x-.55,x+.55,al,y,z)
        dort(askilik,[x,al,z-.53],[x,al,z+.53],[x,y,z+.53],[x,y,z-.53])
      }else{
        const bol=Math.min(5,1+Math.ceil((y-al)/29))
        for(let k=0;k<bol;k++){
          cubuk(askilik,[x,ara(al,y,k,bol),z],[x,ara(al,y,k+1,bol),z],.45,.45,4)
        }
        cubuk(kiris,[x,y-1.48,z],[x,y,z],.407,.5,4)
        cubuk(karanlik,[x,al,z],[x,al+1.9,z],.583,.409,4)
        kutu(galvaniz,x,al+.41,z,1.29,.83,1.27,.99,.96)
        lale(j%5===0?amber:isik,x,al+1.34,z+s*.34,.38,.29,.31)
      }
    }
  }
  return bitir(uzak?'Boğaz, uzaktan':'Boğaz')
}

function galata(a,m){
  const {dort,uc,kutu,cubuk,lale,duvar,ser,bitir}=a
  const {asfalt,boya,beton,temel,metal,kiris,karanlik,galvaniz,kizil,amber,sicak,isik}=m
  const rast=tohumlu(490)
  const mavi=m.sac(0x397886), acik=m.sac(0x86becb), beyaz=mal(0xe0dacc)
  const ray=m.sac(0xadbcc0,.31), peron=mal(0x796f63,.83)
  const pencere=[m.yan(0xffb363,.78),m.yan(0xc27641,.52),m.yan(0xffce84,.95),
    m.yan(0x5a8890,.28),m.yan(0xd2915f,.62)]
  const tente=[mal(0x8c2632),mal(0x187778),mal(0xe3be7d),mavi,mal(0xc74632)]
  const yer=245, magaza=58, n=16, en=(yer-magaza)/n
  for(let j=0;j<20;j++){
    const x0=ara(-yer,yer,j,20), x1=ara(-yer,yer,j+1,20)
    ser(asfalt,x0,x1,9,-14.21,14.21)
    ser(kiris,x0,x1,7.81,-21,21)
    ser(peron,x0,x1,9.039,-3.66,3.66)
    for(const s of iki){
      ser(beyaz,x0,x1,9.13,14.21*s,21*s)
      duvar(beton,x0,x1,9,9.13,14.21*s)
      duvar(mavi,x0,x1,7.8,9.13,21*s)
      duvar(acik,x0,x1,8.67,8.93,21.035*s)
      duvar(mavi,x0,x1,10.12,10.39,20.92*s)
      duvar(acik,x0,x1,9.57,9.72,20.92*s)
      for(let k=0;k<6;k++){
        const x=ara(x0,x1,k+.5,6)
        duvar(mavi,x-.075,x+.075,9.1,10.36,s*20.89)
      }
      for(const z of [1.083,2.518])ser(ray,x0,x1,9.075,s*(z-.103),s*(z+.103))
      ser(boya,x0,x1,9.032,s*13.77,s*13.97)
      ser(beton,x0,x1,9.21,s*3.53,s*3.89)
      for(const z of [7.16,10.55]) for(let k=0;k<3;k++){
        const x=ara(x0,x1,k+.5,3)
        ser(boya,x-1.5,x+1.5,9.03,s*(z-.094),s*(z+.094))
      }
    }
  }
  // Tramvay hattı ve üst yolun çift sıra armatürleri.
  for(let i=0;i<16;i++){
    const x=ara(-yer,yer,i+.5,16)
    cubuk(kiris,[x,9,0],[x,16.99,0],.154,.101)
    cubuk(kiris,[x,15.12,-2.7],[x,15.12,2.7],.104,.104,3)
    for(const s of iki){
      cubuk(mavi,[x,9.12,s*15.8],[x,16.04,s*15.8],.18,.126)
      cubuk(mavi,[x,15.75,s*15.8],[x,16.71,s*13.75],.122,.088,3)
      lale(sicak,x,16.62,s*13.61,.41,.29,.74)
      if(i<15)cubuk(karanlik,[x,15.07,s*1.8],[x+490/16,15.07,s*1.8],.069,.069,3)
    }
  }

  for(const d of iki){
    const k=49*d
    dort(mavi,[yer*d,7.8,-21],[yer*d,7.8,21],[yer*d,9.01,21],[yer*d,9.01,-21])
    dort(beton,[yer*d,1.82,-16.79],[yer*d,1.82,16.79],[yer*d,7.8,16.79],[yer*d,7.8,-16.79])
    kutu(beton,k,3.91,0,18.02,7.82,42)
    kutu(temel,k,.81,0,18.42,1.62,42.64)
    // Baskül kirişleri ve ortadaki seksen metrelik geçit.
    for(const s of iki){
      const z=s*20.37
      dort(kiris,[0,7.88,z],[40*d,7.88,z],[40*d,4.85,z],[0,7.59,z])
      dort(acik,[0,7.53,z+.04*s],[40*d,4.79,z+.04*s],[40*d,5.43,z+.04*s],[0,7.88,z+.04*s])
      for(let i=1;i<10;i++){
        const x=d*i*4
        duvar(metal,x-.14,x+.14,7.69-i*.27,7.8,z+.02*s)
      }
      lale(d>0?kizil:sicak,40*d,6.58,z+s*.39,.32,.32,.32)
      // Kabinlerde eğimli saçak, gözetleme pencereleri ve ince cam şeritleri.
      const z0=s*18.03
      kutu(beyaz,k,10.03,z0,6.71,1.97,4.09)
      kutu(mavi,k,11.84,z0,7.02,1.66,4.38,7.41,4.72)
      kutu(kiris,k,12.77,z0,8.1,.32,5.48)
      kutu(acik,k,13.42,z0,8.18,1.07,5.59,5.19,2.34)
      for(let j=-2;j<=2;j++)duvar(pencere[3],k+j*1.356-.57,k+j*1.356+.57,11.22,12.42,z0+2.38*s)
      duvar(isik,k-3.54,k+3.54,12.54,12.77,z0+2.5*s)
      for(let i=-2;i<=2;i++) {
        kutu(karanlik,k+3.41*i,2.63,s*21.24,1.14,5.26,.64)
        duvar(amber,k+3.41*i-.43,k+3.41*i+.43,4.24,4.73,s*21.59)
      }
    }
    // Alt katta, her iki sahilde de suyun önüne açılan gölgeli revaklar.
    for(let j=0;j<n;j++){
      const x=(magaza+en*(j+.5))*d, sol=x-en*.5, sag=x+en*.5
      ser(beton,sol,sag,2.79,-21,21)
      ser(temel,sol,sag,1.82,-21,21)
      if(j%2===0){
        for(const t of [-16,-7,7,16]){
          cubuk(temel,[x,.01,t],[x,2.21,t],1.29,1.34,6)
        }
      }
      for(const s of iki){
        const b=tente[Math.floor(rast()*tente.length)]
        duvar(mavi,sol,sag,1.82,2.79,s*21)
        duvar(acik,sol,sag,2.46,2.75,s*21.04)
        duvar(karanlik,sol,sag,2.76,7.84,s*16.79)
        for(let f=0;f<5;f++){
          const q=ara(sol,sag,f+.5,5)
          const cam=pencere[Math.floor(rast()*pencere.length)]
          duvar(cam,q-1.04,q+1.04,3.26,6.57,s*16.82)
          if(f%2===1)duvar(sicak,q-.39,q+.39,5.94,6.19,s*16.87)
        }
        dort(b,[sol,6.93,16.84*s],[sag,6.93,16.84*s],[sag,6.33,19.31*s],[sol,6.33,19.31*s])
        duvar(b,sol,sag,5.98,6.33,19.31*s)
        duvar(isik,sol+.2,sag-.2,5.91,5.99,19.36*s)
        // Çelik payandalar ve balkon korkulukları.
        cubuk(mavi,[sol+.39,2.74,18.11*s],[sol+.39,7.88,19.33*s],.27,.37,4)
        duvar(acik,sol,sag,3.69,3.83,20.89*s)
        for(let h=0;h<3;h++){
          const xi=ara(sol,sag,h+.5,3)
          duvar(mavi,xi-.063,xi+.063,2.76,3.72,20.87*s)
        }
        // Kıyı boyunca dizilmiş olta kamışları.
        if(rast()>.19){
          const t=x+3.2*rast(), u=t+1.74*rast()
          cubuk(karanlik,[t,9.19,19.46*s],[u,12.53,23.17*s],.062,.029,3)
        }
      }
    }
  }
  return bitir('Galata Köprüsü')
}

export function gecitler(){
  const a=imalat(), m=renkler()
  return {
    kopru:asma(a,m,false),
    kopruAz:asma(a,m,true),
    galataKoprusu:galata(a,m)
  }
}
