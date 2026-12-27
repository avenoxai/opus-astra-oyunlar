import * as T from 'three'
import {ekle,grup,mal,tohumlu,yumusak} from './bicim.js'

// Milimetre. Sol arka köşe tabağın ayağına takılmadan içe döner.
// İki şekerin altındaki yüzey masadan tam iki milimetre yüksekte.
function yuzey(u,v){
  const x=u+Math.max(0,-v-18)*.83*Math.max(0,-u/101.4)+.16*Math.sin(.095*v+.04*u)
  const z=v+.37*Math.sin(.072*u+.023*v)+.21*Math.cos(.162*u-.026*v)
  const baski=Math.max(Math.abs(x-8)/35,Math.abs(z-24)/24)
  const serbest=yumusak(1,1.74,baski)*yumusak(40,62,Math.hypot(x+118.69,z+59.51))
  const iz=q=>Math.exp(-q*q)
  const burusuk=.26*Math.sin(x*.083-z*.047)+.16*Math.cos(x*.125+z*.14)
    +2.31*iz((x+z*.36+53)/9.7)*yumusak(-33,59,z)
    +1.7*iz((x-.24*z-56)/10.4)
    +1.13*iz((z+.175*x+34)/8.7)
    +.87*iz((z-.083*x-56)/5.6)
    +2.64*yumusak(56,95,x)*yumusak(35,82,-z)
    +1.28*yumusak(73,101,-x)*yumusak(61,82,z)
  return [x,Math.max(0,burusuk)*serbest,z]
}

export function keten(){
  const g=grup(), ag=new T.BufferGeometry(), ras=tohumlu(104)
  const ipler=[0xfaebd5,0x164454,0x288082,0xa12d43,0xe4cfac,0xc1a383].map(c=>{
    const m=mal(c,.91,0,'kumas')
    m.userData.iz=43
    return m
  })
  const p=[],uv=[],f=ipler.map(()=>[])
  function nokta(x,y,z){
    p.push(.001*x,.001*y,.001*z)
    uv.push(.001*x,.001*z)
    return p.length/3-1
  }
  function dik(m,a,b,c,d){
    f[m].push(a,b,d,d,b,c)
  }
  function ust(u,v){
    const [x,y,z]=yuzey(u,v)
    return nokta(x,y+2,z)
  }

  const xs=[-101.4,...Array.from({length:19},(_,i)=>(i-9)*32/3),101.4]
  const zs=[-82.06,-79.35,-76.75,-75,-73.8,-62.2,-61,-53,-41,-30,-18,-9,
    2,13,24,36,47,55,61,62.2,73.8,75,76.75,79.35,82.1]
  const nx=xs.length-1,nz=zs.length-1
  const bez=zs.map(v=>xs.map(u=>ust(u,v)))
  const alt=bez.map(row=>row.map(i=>nokta(p[i*3]*1000,p[i*3+1]*1000-1.98,p[i*3+2]*1000)))
  for(let j=0;j<nz;j++){
    const z=Math.abs((zs[j]+zs[j+1])/2)
    const renk=z>76.75&&z<79.35?1:(z>73.8&&z<75||z>61&&z<62.2)?2:0
    for(let i=0;i<nx;i++){
      dik(4,alt[j][i],alt[j][i+1],alt[j+1][i+1],alt[j+1][i])
      if(z>62.2&&z<73.8&&i>0&&i<nx-1)continue
      dik(renk,bez[j][i],bez[j+1][i],bez[j+1][i+1],bez[j][i+1])
    }
  }

  // Motif doğrudan dokumanın parçası. Her kanat ucunda iki eğri
  // tek bir düğümde buluştuğu için kıvrımda ip kumaştan ayrılmaz.
  const kanat=[
    [1.0,68.3,68.3], [2.9,66.6,70.0,3], [4.8,68.3,68.3,3],
    [6.3,67.8,67.8], [8.8,65.5,67.1,1], [11.1,64.9,66.8,1],
    [13.7,65.1,67.3,1], [16.3,66.4,69.1,1], [19.15,68.5,71.2,1],
    [21.2,66.3,69.1,1], [23.6,64.8,67.4,1], [26.2,64.6,66.9,1],
    [28.9,65.4,67.1,1], [31.5,67.7,67.7,1]
  ]
  for(const yon of [-1,1]){
    const ic=bez[zs.indexOf(yon*62.2)],dis=bez[zs.indexOf(yon*73.8)]
    const uc=(m,a,b,c)=>yon>0?f[m].push(a,b,c):f[m].push(a,c,b)
    for(let i=1;i<nx-1;i+=3){
      let k=i,sol,sag
      for(let j=0;j<kanat.length;j++){
        const [x,v,w,m]=kanat[j]
        const a=ust(xs[i]+x,yon*v),b=w===v?a:ust(xs[i]+x,yon*w)
        if(j===0)uc(0,ic[k],dis[k],a)
        else{
          if(i+Math.round(3*(x+kanat[j-1][0])/64)>k){
            uc(0,ic[k],sol,ic[k+1])
            uc(0,dis[k],dis[k+1],sag)
            k++
          }
          uc(0,ic[k],sol,a)
          uc(0,dis[k],b,sag)
          if(sol!==sag)uc(m,sol,sag,a)
          if(a!==b)uc(m,a,sag,b)
          if(j===kanat.length-1)uc(0,a,dis[k],ic[k])
        }
        sol=a;sag=b
      }
    }
  }

  // Katlanmış kenarın iki katı arasında ince ve koyu bir orta çizgi.
  const cevre=r=>[...r[0].slice(0,-1),...r.slice(0,-1).map(s=>s[nx]),
    ...r[nz].slice(1).reverse(),...r.slice(1).reverse().map(s=>s[0])]
  const dudak=cevre(bez),n=dudak.length
  let once=dudak
  for(const [r,h,m] of [[.88,.46,0],[.21,1,4],[.78,1.53,5],[0,1.98,4]]){
    const kat=r===0?cevre(alt):dudak.map((q,i)=>{
      const a=dudak[(i+n-1)%n]*3,b=dudak[(i+1)%n]*3
      const dx=p[b]-p[a],dz=p[b+2]-p[a+2],l=r/Math.hypot(dx,dz)
      return nokta(p[q*3]*1000+l*dz,p[q*3+1]*1000-h,p[q*3+2]*1000-l*dx)
    })
    for(let i=0;i<n;i++){
      const j=(i+1)%n
      dik(m,once[i],once[j],kat[j],kat[i])
    }
    once=kat
  }

  // Çözgü demetleri kenarda toplanıp uçta incelir.
  const yonler=[]
  for(let i=0;i<48;i++){
    const [x,y,z]=yuzey((i-23.5)*4.22,82.1)
    const dx=1.3*ras()-.65,u=4.76+1.05*ras()
    const a=nokta(x,y+1,z-.66),d=nokta(x+dx,.11+y*.11,z+u)
    const demet=(x,y,z,r,h)=>[nokta(x-r,y,z),nokta(x,y+h,z),nokta(x+r,y,z),nokta(x,y-h,z)]
    const b=demet(x,y+.94,z+1.08,1.12+.22*ras(),.58)
    const c=demet(x+dx*.72,.41+y*.36,z+u*.74,.74+.19*ras(),.37)
    yonler.push([d,.28*dx,-.30-.25*y,.26*u])
    for(const t of [b,c])yonler.push([t[0],-1,0,0],[t[1],0,1,0],[t[2],1,0,0],[t[3],0,-1,0])
    for(let k=0;k<4;k++){
      const j=(k+1)%4
      f[0].push(a,b[k],b[j],d,c[j],c[k])
      dik(k>1?4:0,b[k],c[k],c[j],b[j])
    }
  }
  ag.setAttribute('position',new T.Float32BufferAttribute(p,3))
  ag.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  ag.setIndex(f.flat())
  let bas=0
  f.forEach((d,i)=>{ag.addGroup(bas,d.length,i);bas+=d.length})
  ag.computeVertexNormals()
  for(const q of yonler)ag.attributes.normal.setXYZ(...q)
  ag.normalizeNormals()
  ekle(g,ag,ipler)
  return g
}
