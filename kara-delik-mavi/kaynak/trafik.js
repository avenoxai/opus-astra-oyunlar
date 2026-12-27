import * as T from 'three'
import {mal} from './bicim.js'

const iki=[-1,1],{sin,cos,PI}=Math
const kar=(a,b,t)=>a+(b-a)*t
const ton=()=>({
  siyah:mal(0x141922,.53,.26), lastik:mal(0x10141a,.8), cam:mal(0x1c3845,.2,.58),
  gok:mal(0x54858e,.18,.55), golge:mal(0x26353d,.45,.34), krom:mal(0xb9c2bb,.23,.62),
  jant:mal(0x778487,.31,.5), ak:mal(0xffebcc,.4,.11), sari:mal(0xffbc07,.29,.21),
  bal:mal(0xe88406,.34,.15), mavi:mal(0x087a83,.29,.19), lacivert:mal(0x124664,.34,.17),
  kirmizi:mal(0xd92f2a,.29,.17), bordo:mal(0x8f2120,.31,.15), erik:mal(0x562d5a,.29,.24),
  mor:mal(0x8d445f,.29,.23), far:mal(0xffedbd,.19,.12,'',2.85), stop:mal(0xff2215,.2,.13,'',2.74),
  sinyal:mal(0xff8722,.23,.09,'',1.46), durak:mal(0xffc35a,.23,.12,'',1.24)
})

function sac(){
  const hazne=new Map()
  function uc(m,a,b,c){
    let t=hazne.get(m)
    if(!t){t={p:[],n:[]};hazne.set(m,t)}
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
    const u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2]
    const k=y*w-z*v,l=z*u-x*w,r=x*v-y*u
    const q=1/Math.sqrt(k*k+l*l+r*r)
    t.p.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2])
    for(let i=0;i<3;i++)t.n.push(k*q,l*q,r*q)
  }
  function dort(m,a,b,c,d,s=1){
    if(s>0){uc(m,a,b,c);uc(m,c,d,a)}
    else{uc(m,a,d,c);uc(m,c,b,a)}
  }
  function katlar(liste,taban=true){
    let alt
    for(const [m,y,x,f,a,b=.12] of liste){
      const u=[[-x+b,y,f],[x-b,y,f],[x,y,f-b],[x,y,b-a],[x-b,y,-a],[-x+b,y,-a],[-x,y,b-a],[-x,y,f-b]]
      if(alt){
        for(let i=0;i<8;i++){
          const j=(i+1)%8
          dort(m,alt[i],alt[j],u[j],u[i])
        }
      }else if(taban)for(let i=2;i<8;i++)uc(m,u[0],u[i],u[i-1])
      alt=u
    }
    const t=liste[liste.length-1][0]
    for(let i=2;i<8;i++)uc(t,alt[0],alt[i-1],alt[i])
  }
  function blok(m,x,y,z,w,h,d){
    const duz=k=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([i,j])=>[x+i*w/2,y+k*h/2,z+j*d/2])
    const a=duz(-1),b=duz(1)
    for(let i=0;i<4;i++)dort(m,a[i],a[(i+1)%4],b[(i+1)%4],b[i])
    dort(m,...a,-1)
    dort(m,...b)
  }
  const yan=(m,s,x,z1,z2,y1,y2)=>dort(m,[s*x,y1,z1],[s*x,y1,z2],[s*x,y2,z2],[s*x,y2,z1],-s)
  const yuz=(m,s,z,x1,x2,y1,y2)=>dort(m,[x1,y1,z*s],[x2,y1,z*s],[x2,y2,z*s],[x1,y2,z*s],x1<x2?s:-s)
  function bitir(){
    const g=new T.Group()
    for(const [m,{p,n}] of hazne){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
      geo.setAttribute('normal',new T.Float32BufferAttribute(n,3))
      g.add(new T.Mesh(geo,m))
    }
    return g
  }
  return {uc,dort,katlar,blok,yan,yuz,bitir}
}

// Tekerin lastik sırtı, yanak, parlak jant ve yıldız göbeği tek eksende.
function teker(g,p,s,x,z,r,n=12){
  const nok=(d,b,i)=>[s*(x+d),r+r*b*cos(i*2*PI/n),z+r*b*sin(i*2*PI/n)]
  const c=[s*(x+.039),r,z]
  for(let i=0;i<n;i++){
    const j=i+1
    function bant(m,a,b,t,u){
      g.dort(m,nok(a,b,i),nok(a,b,j),nok(t,u,j),nok(t,u,i),s)
    }
    bant(p.lastik,-r*.585,1,.021,1)
    bant(p.lastik,.021,1,.029,.67)
    bant(p.krom,.029,.67,.035,.562)
    bant(i%2?p.golge:p.jant,.035,.562,.038,.235)
    g.uc(p.krom,c,nok(.038,.235,s>0?i:j),nok(.038,.235,s>0?j:i))
    if(i<n/4||i>=n*3/4)bant(p.siyah,.002,1.103,.008,.931)
  }
}

function ayna(g,p,s,x,y,z){
  g.blok(p.siyah,s*(x+.041),y-.042,z,.145,.057,.058)
  g.blok(p.golge,s*(x+.127),y,z,.181,.121,.099)
  g.yuz(p.krom,-1,-z+.053,s*(x+.052),s*(x+.204),y-.047,y+.046)
}

function binek(p,taksi){
  const g=sac(),{blok,katlar,dort,yuz,yan}=g
  const m=taksi?p.sari:p.mor,t=taksi?p.bal:p.erik
  const L=taksi?2.245:2.16,x=taksi?.895:.89
  const y=taksi?.914:.868,h=taksi?1.451:1.389
  const f=taksi?1.227:1.385,b=taksi?1.541:1.825
  const u=taksi?.654:.495,a=taksi?1.091:1.006
  const x1=x-.085,x2=x-.237
  katlar([
    [p.siyah,.181,x-.119,L-.133,L-.133],[t,.347,x-.042,L-.034,L-.034],
    [p.siyah,.393,x-.021,L,L],[p.krom,.422,x-.021,L,L],
    [m,.531,x-.014,L-.051,L-.051],[m,.747,x,L-.062,L-.062],
    [m,y,x1,L-.229,L-.226,.173]
  ])
  katlar([
    [p.siyah,y-.016,x1,f,b,.089],[p.cam,h-.067,x2,u,a,.102],
    [m,h-.022,x2-.039,u-.042,a-.034,.108],[m,h,x2-.103,u-.193,a-.173,.123]
  ],false)
  for(const s of iki){
    for(const z of [taksi?1.393:1.336,taksi?-1.315:-1.343])teker(g,p,s,x,z,taksi?.312:.324)
    // A, B ve C sütunları camın eğimine oturur.
    const pt=(z,v,dx=.008)=>[s*(kar(x1,x2,v)+dx),kar(y-.016,h-.067,v),z]
    const iz=(k,z1,z2,z3,z4,t1=0,t2=1,dx=.008)=>dort(k,pt(z1,t1,dx),pt(z2,t1,dx),pt(z4,t2,dx),pt(z3,t2,dx),-s)
    iz(m,-b+.09,-b+(taksi?.27:.493),-a+.102,-a+.265)
    iz(p.siyah,-.312,-.225,-.329,-.236)
    iz(m,f-.158,f-.089,u-.173,u-.102)
    iz(p.gok,-b+.448,-b+.737,-a+.299,-a+.427,.076,.865)
    iz(p.gok,.251,.543,.387,.469,.063,.864)
    iz(p.krom,-b+.091,f-.091,-b+.131,f-.123,0,.053,.016)
    iz(p.gok,-a+.204,u-.123,-a+.209,u-.127,.843,.966,.01)
    ayna(g,p,s,x1,y+.063,f-.241)
    for(const z of [-.983,-.159]){
      blok(p.krom,s*(x-.016),.795,z,.023,.037,.168)
    }
    yan(p.golge,s,x+.004,-1.021,1.042,.548,.581)
    if(taksi){
      yan(p.siyah,s,x+.002,-1.621,1.724,.665,.733)
      for(let i=0;i<20;i++){
        const z=-1.594+i*.166
        yan(p.sari,s,x+.006,z,z+.087,.666,.702)
        yan(p.sari,s,x+.006,z+.087,z+.166,.703,.732)
      }
    }
    // Far yüzeyleri yoldan seçilecek kadar geniş, kenarları koyu.
    const z=L-.048
    yuz(p.golge,1,z,s*.392,s*.76,.549,.737)
    yuz(p.far,1,z+.012,s*.424,s*.689,.576,.708)
    yuz(p.sinyal,1,z+.015,s*.692,s*.741,.576,.708)
    yuz(p.stop,-1,z+.014,s*.447,s*.758,.562,.746)
    yuz(p.sinyal,-1,z+.02,s*.575,s*.702,.575,.614)
    // Ön ve arka camın üst bölümüne düşen parlak gök şeridi.
    const cam=(q,v)=>{
      const zz=s>0?kar(f,u,v):kar(b,a,v)
      return [q*kar(x1-.093,x2-.104,v),kar(y-.016,h-.067,v),s*(zz+.005)]
    }
    dort(p.gok,cam(-1,.783),cam(1,.783),cam(1,.963),cam(-1,.963),s)
    for(const q of iki)dort(m,cam(q*.921,.026),cam(q,.026),cam(q,.999),cam(q*.933,.999),q*s)
  }
  yuz(p.siyah,1,L-.04,-.364,.364,.524,.739)
  for(let i=0;i<3;i++)yuz(p.krom,1,L-.031,-.344,.344,.557+i*.069,.572+i*.069)
  yuz(p.krom,-1,L-.044,-.337,.337,.556,.662)
  if(taksi){
    blok(p.siyah,0,h+.019,.151,.567,.039,.278)
    blok(p.durak,0,h+.101,.151,.501,.127,.243)
    for(const s of iki)for(let i=0;i<5;i++){
      const x=-.211+i*.087
      yuz(p.siyah,s,.124+s*.151,x,x+.042,h+.079,h+.127)
    }
  }else{
    blok(p.cam,0,h+.003,-.22,.837,.011,.824)
    blok(t,0,.898,-1.917,1.529,.087,.147)
  }
  return g.bitir()
}

function toplu(p,bus){
  const g=sac(),{blok,katlar,dort,yuz,yan}=g
  const m=bus?p.kirmizi:p.mavi,t=bus?p.bordo:p.lacivert
  const x=bus?1.245:1.015,l=bus?5.97:2.865
  const y=bus?1.354:1.148,camUst=bus?2.654:2.091,h=bus?3.057:2.393
  const f=l-(bus?.208:.511),b=l-(bus?.151:.17)
  const x1=x-.041,x2=x-(bus?.078:.124),r=bus?.17:.124
  const a=bus?3.429:1.81,arka=bus?-2.789:-1.563
  katlar([
    [p.siyah,.216,x-.107,l-.183,l-.171,.163],[t,.338,x-.043,l-.048,l-.048,.175],
    [p.golge,.464,x-.039,l,l,.133],[p.krom,.491,x-.034,l,l,.132],
    [m,.625,x,l-.066,l-.066,.139],[m,y-.199,x,l-.068,l-.068,.143],
    [p.ak,y-.115,x-.014,l-.071,l-.071,.142],[m,y-.049,x1,l-.083,l-.083,r],
    [p.siyah,y,x1,l-.089,l-.089,r],[p.cam,camUst,x2,f,b,r],
    [p.ak,camUst+.141,x2-.008,f-.027,b-.027,.162],
    [p.ak,h-.079,x2-.081,f-.125,b-.085,.191],[p.ak,h,x2-.197,f-.211,b-.192,.213]
  ])
  for(const s of iki){
    teker(g,p,s,x,a,bus?.483:.374)
    teker(g,p,s,x,arka,bus?.484:.377)
    // Çerçeveler ve yağmur olukları gövdenin daralan kesitini izler.
    const ko=(z,u,d=.009)=>[s*(kar(x1,x2,u)+d),kar(y,camUst,u),z]
    const yanCam=(c,z1,z2,z3,z4,u=0,v=1,d=.009)=>dort(c,ko(z1,u,d),ko(z2,u,d),ko(z4,v,d),ko(z3,v,d),-s)
    const n=bus?8:4
    const v1=-l+.089+r,v2=l-.089-r
    const t1=-b+r,t2=f-r
    for(let i=0;i<n;i++){
      const a=kar(v1,v2,i/n),b=kar(v1,v2,(i+1)/n)
      const c=kar(t1,t2,i/n),d=kar(t1,t2,(i+1)/n)
      const k=bus?.128:.094
      yanCam(p.ak,a,a+k,c,c+k)
      yanCam(p.gok,kar(a,c,.758)+k,kar(b,d,.758)-.028,c+k,d-.026,.758,.987)
      yanCam(p.siyah,kar(a,c,.719),kar(b,d,.719),kar(a,c,.754),kar(b,d,.754),.719,.758,.014)
      if(i%3!==1)yanCam(p.gok,a+k+.069,a+k+.175,d-.426,d-.277,.053,.707,.012)
    }
    yanCam(p.ak,v2-.114,v2,t2-.103,t2)
    yanCam(p.siyah,v1,v2,v1+.05,v2-.048,0,.058,.011)
    yanCam(p.krom,t1,t2,t1+.012,t2-.009,.951,1,.013)
    const bant=bus?1.112:.901
    yan(t,s,x+.006,-l+.344,l-.314,bant-.044,bant+.02)
    if(bus){
      yan(p.siyah,s,x+.007,-5.582,-4.131,.551,.998)
      for(let j=0;j<6;j++)yan(t,s,x+.012,-5.565,-4.147,.584+.068*j,.607+.068*j)
      for(const z of [-1.614,.22,2.032]){
        yan(p.golge,s,x+.003,z-.878,z+.878,.546,.564)
        yan(p.golge,s,x+.003,z-.874,z-.856,.547,.989)
        yan(p.krom,s,x+.01,z-.124,z+.124,.927,.974)
      }
    }else{
      yan(p.ak,s,x+.006,-2.421,2.349,.781,.821)
      for(const z of [-.612,.773])blok(p.krom,s*x,.894,z,.043,.042,.183)
    }
    if(s<0){
      const kapilar=bus?[[-4.789,1.02],[.01,1.307],[4.771,1.034]]:[[.49,1.024]]
      for(const [z,w] of kapilar){
        const q=z-w/2,u=z+w/2
        yan(p.siyah,s,x+.021,q,u,.351,y)
        yanCam(p.siyah,q,u,q,u,0,.987,.081)
        for(const k of [q+.085,z+.06]){
          yan(p.cam,s,x+.026,k,k+w*.369,.599,y)
          yanCam(p.gok,k,k+w*.369,k,k+w*.369,0,.894,.092)
          yan(p.krom,s,x+.037,k,k+w*.369,.419,.47)
        }
      }
    }
    // İki parçalı ön cam ve arkadaki ince havalandırma ızgarası.
    const pt=(x,u,d=.013)=>[x,kar(y,camUst,u),s*(kar(l-.089,s>0?f:b,u)+d)]
    const panel=(c,a,b,u,v,d=.013)=>dort(c,pt(a,u,d),pt(b,u,d),pt(b,v,d),pt(a,v,d),s)
    panel(p.gok,-x2+r,x2-r,.754,.991)
    panel(p.golge,-.033,.033,0,.995,.019)
    for(const t of iki){
      const a=x1-r-.001,b=x2-r-.001
      dort(p.ak,pt(t*(a-.108),0),pt(t*a,0),pt(t*b,1),pt(t*(b-.094),1),s*t)
      const x=t*(x2-(bus?.412:.293))
      const z=l-.057
      yuz(p.siyah,s,z,x-.223,x+.223,.639,.856)
      yuz(s>0?p.far:p.stop,s,z+.014,x-.154,x+.154,.676,.823)
      yuz(p.sinyal,s,z+.026,x+t*.165,x+t*.207,.68,.832)
    }
    if(s>0){
      panel(p.siyah,-x2+.231,x2-.231,.738,.983,.021)
      const q=bus?.643:.461
      panel(p.durak,-q,.14,.814,.91,.028)
      panel(p.durak,.237,q,.815,.905,.028)
      for(const sx of iki){
        const a=x2+.108
        blok(p.siyah,sx*a,camUst-.068,f+.063,.451,.057,.064)
        blok(t,sx*(a+.162),camUst-.243,f+.061,.161,.342,.14)
        yuz(p.krom,-1,-f+.015,sx*(a+.104),sx*(a+.222),camUst-.371,camUst-.112)
      }
    }
    const z=l-.044
    yuz(p.siyah,s,z,-x*.429,x*.429,.647,.937)
    for(let j=0;j<4;j++)yuz(p.krom,s,z+.009,-x*.411,x*.411,.676+j*.069,.69+j*.069)
    if(bus){
      blok(p.krom,.661*s,h+.067,0,.064,.137,7.676)
      for(const u of [-4.245,-1.612,1.627,4.231])blok(p.golge,x*.68*s,h+.024,u,.123,.052,.616)
    }else{
      blok(p.krom,.609*s,h+.169,-.313,.047,.048,3.622)
      for(const u of [-1.897,-.232,1.308])blok(p.golge,s*.61,h+.083,u,.058,.171,.068)
    }
  }
  if(bus){
    for(const z of [-3.175,2.808]){
      blok(p.ak,0,h+.094,z,1.307,.191,1.462)
      blok(p.jant,0,h+.192,z,1.107,.012,1.206)
      for(let j=0;j<6;j++){
        const q=z-.469+j*.184
        dort(p.golge,[-.489,h+.215,q+.033],[.489,h+.215,q+.033],[.489,h+.215,q-.033],[-.489,h+.215,q-.033])
      }
    }
    blok(p.cam,0,h+.027,-.271,1.082,.061,1.189)
  }else{
    for(let i=0;i<6;i++)blok(p.krom,0,h+.177,-1.887+i*.636,1.293,.047,.056)
    blok(m,0,h+.181,1.885,1.029,.237,.196)
    yuz(p.siyah,1,1.988,-.455,.455,h+.099,h+.268)
    yuz(p.durak,1,1.991,-.36,.206,h+.149,h+.208)
    for(const s of iki)blok(p.krom,s*.372,h+.071,1.885,.033,.149,.096)
  }
  return g.bitir()
}

function uzak(p){
  const g=sac()
  g.katlar([
    [p.siyah,.179,.783,2.106,2.106],[p.ak,.769,.887,2.2,2.2],
    [p.ak,.882,.811,1.976,1.916]
  ])
  g.katlar([[p.ak,.881,.77,1.278,1.534],[p.cam,1.393,.619,.718,1.038],[p.ak,1.462,.548,.62,.917]],false)
  for(const s of iki){
    for(const z of [-1.36,1.36]){
      const pt=i=>[s*.902,.316+.316*cos(PI*i/3),z+.316*sin(PI*i/3)]
      for(let i=2;i<6;i++)g.uc(p.lastik,pt(0),pt(s*(i-1)),pt(s*i))
    }
    g.yuz(p.far,1,2.204,.437*s,.742*s,.529,.707)
    g.yuz(p.stop,-1,2.204,.435*s,.744*s,.537,.713)
  }
  return g.bitir()
}

export function araclar(){
  const p=ton()
  return {taksi:binek(p,true),minibus:toplu(p,false),otobus:toplu(p,true),otomobil:binek(p,false),trafikAz:uzak(p)}
}
