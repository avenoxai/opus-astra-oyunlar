import * as T from 'three'

// Yarım su hattı. P, karinanın üstünde suyun en son tutunduğu nokta.
// Kıç daha dolgun, baş daha sivri. Kesitin su altında daralmasını da izle.
const hat=[[-1,0],[-.987,.334],[-.931,.598],[-.883,.704],[-.81,.813],
  [-.724,.887],[-.582,.955],[-.395,.99],[-.15,1],[.15,1],[.338,.994],
  [.503,.957],[.633,.864],[.733,.735],[.824,.557],[.899,.352],[.964,.15],[1,0]]
function karina(yan,u,y){
  const derin=Math.max(0,-y-.69)
  const w=5.745-.686*derin-.93*Math.max(0,derin-1.17)
  const l=(u>0?30.37:29.85)-1.12*derin
  let i=1
  while(i<hat.length-1&&u>hat[i][0])i++
  const [a,x]=hat[i-1],[b,z]=hat[i]
  return [yan*w*(x+(z-x)*(u-a)/(b-a)),y,u*l]
}
function ag(g,iz){
  const p=[],n=[],uv=[],c=[],d=[]
  function ekle(k,yol,t,renk,dis){
    p.push(...k)
    uv.push(yol,t)
    n.push(...dis)
    c.push(...renk)
  }
  function kapat(){
    const b=new T.BufferGeometry()
    for(const [ad,k,h] of [['position',p,3],['normal',n,3],['uv',uv,2],['color',c,3]])
      b.setAttribute(ad,new T.Float32BufferAttribute(k,h))
    b.setIndex(d)
    const m=new T.MeshStandardMaterial({color:0xffffff})
    m.userData.iz=iz
    g.add(new T.Mesh(b,m))
  }
  return {ekle,kapat,d,son:()=>p.length/3}
}
export function siglik(){
  const g=new T.Group()
  let tohum=643173
  const ras=()=>((tohum=Math.imul(tohum,1664525)+1013904223>>>0)>>>8)/16777216
  const yuz=ag(g,65),ince=ag(g,66)
  const m=174,h=19
  for(const yan of [1,-1]){
    // İki bordada birer kesintisiz, uzunlamasına yırtılabilen su yüzeyi.
    for(let i=0;i<=m;i++){
      const u=-.97+1.955*i/m
      const k=karina(yan,u,-.69)
      const c=[ras(),ras(),ras()]
      for(let j=0;j<=h;j++){
        const a=yuz.son(),b=a-h-1
        yuz.ekle(k,j/h,0,c,[yan,0,0])
        if(i&&j)yuz.d.push(b-1,a-1,a,a,b,b-1)
      }
    }
    // Kıçtan pruvaya birbiri ardına bırakılan ince akıntıların eksenleri
    // ve bu eksenlerden savrulan damlalar aynı yüzeyi örnekliyor.
    for(let i=0;i<544;i++){
      const ip=i<88
      const u=-.957+1.923*(ip?(i+ras())/88:ras())
      const k=karina(yan,u,-.51-ras()*1.98),c=[ras(),ras(),ras()]
      const halka=ras()*Math.PI*2,a=ince.son()
      if(!ip)ince.ekle(k,0,1,c,[0,1,0])
      for(let j=0;j<=(ip?8:0);j++){
        for(let s=0;s<3;s++){
          const t=halka+s*Math.PI*2/3
          ince.ekle(k,ip?j/8:.54,ip?0:1,c,[Math.cos(t),0,Math.sin(t)])
          if(!ip){
            const b=a+s+1,z=a+1+(s+1)%3
            ince.d.push(a,b,z,a+4,z,b)
          }else if(j){
            const b=a+3*j+s,z=a+3*j+(s+1)%3
            ince.d.push(b-3,z-3,b,b,z-3,z)
          }
        }
      }
      if(!ip)ince.ekle(k,1,1,c,[0,-1,0])
    }
  }
  yuz.kapat()
  ince.kapat()
  return g
}
