import * as T from 'three'
import {grup,ekle,mal,PI,TAU,yumusak} from './bicim.js'

const {sin,cos}=Math

// Aynı boylamdaki komşu iki kesitten bir kaplama levhası çıkar.
// İki üçgenin kırılma merkezi ortaktır.
function kapla(g,siralar,acik=false){
  const n=siralar[0].p.length,son=siralar.length-1
  const p=siralar.flatMap(s=>s.p.flat()),k=p.slice(),yuzler=new Map()
  function yuz(m,...ix){
    if(!yuzler.has(m))yuzler.set(m,[])
    yuzler.get(m).push(...ix)
  }
  for(let j=0;j<son;j++){
    for(let i=0;i<(acik?n-1:n);i++){
      const a=j*n+i,b=j*n+(i+1)%n,c=b+n,d=a+n
      yuz(siralar[j+1].m,a,b,c,a,c,d)
      for(let u=0;u<3;u++)k[3*a+u]=(p[3*a+u]+p[3*b+u]+p[3*c+u]+p[3*d+u])*.25
    }
  }
  if(!acik)for(const j of [0,son]){
    const h=p.length/3,M=siralar[j]
    p.push(0,M.p[0][1],0)
    k.push(0,M.p[0][1],0)
    for(let i=0;i<n;i++){
      const a=j*n+i,b=j*n+(i+1)%n
      if(j)yuz(M.m,h,a,b)
      else yuz(M.m,h,b,a)
    }
  }
  const ge=new T.BufferGeometry(),f=[],m=[]
  for(const [boya,ix] of yuzler){
    ge.addGroup(f.length,ix.length,m.length)
    m.push(boya);f.push(...ix)
  }
  ge.setAttribute('position',new T.Float32BufferAttribute(p,3))
  ge.setAttribute('kirik',new T.Float32BufferAttribute(k,3))
  ge.setIndex(f)
  ge.computeVertexNormals()
  ekle(g,ge,m)
}

export function verici(){
  const g=grup()
  const sedef=mal(0xe0ebef,.46,.12,'',.39),ak=mal(0xfffbeb,.38,.16,'',.58)
  const cam=mal(0x123247,.22,.37,'plaza'),golge=mal(0x293e4b,.42,.44)
  const sac=mal(0x99a6b0,.43,.47,'',.23),mine=mal(0xb63b29,.54,.09,'',.21)
  const bal=mal(0xffb653,.39,.08,'',3.1),buz=mal(0xa2eaff,.34,.08,'',2.46)
  const ikaz=mal(0xff2e14,.31,.09,'',8.12)
  ikaz.userData.iz=32

  // Batıya bakan yüzde açı sıfır. Her kesitte altındaki yüzeyin malzemesi,
  // kot, iki yarıçap, Z boyunca kayma, eğim ve ön kenarın kavsi var.
  const kesit=[
    [golge,0,22,32],[golge,4,22,32],[cam,8,21,31,-.5],[bal,9.6,21,31,-.5],
    [ak,12.3,19.5,28.2,-.6],[sedef,21.2,13.9,18.1,-1.5],
    [sedef,39,10.6,12.3,-2.9],[sedef,63,8.8,10.1,-4.3],
    [sedef,89,8.6,9.65,-5.4],[sedef,109,9.7,11.3,-4.9,1.3],
    [sedef,126,12.5,16.2,-3.3,3.4,-1.6],[sedef,143,16.4,22.1,.3,5.4,-3.9],
    [sedef,151,18.3,25.3,2.9,7.5,-4.9],[ak,154,18.8,26.3,3.6,8.2,-5.1],
    [bal,155.8,18.9,26.5,3.7,8.2,-5.1],[golge,157.4,17.8,25.2,3.8,8.2,-5.1],
    [cam,167.9,19.1,27.3,5.7,5.6,-4.1],[buz,169.6,19.9,28.1,6.1,5.5,-4],
    [ak,173,20.2,28.7,6.4,5.1,-3.7],[golge,174.5,19.2,27.5,6.6,5.1,-3.7],
    [cam,185.9,19.7,27.8,7.3,2.1,-2.2],[bal,187.9,20.6,28.9,7.5,1.9,-2],
    [ak,190.7,20.1,28.3,7.5,1.6,-1.8],[sedef,199.7,18.1,25.8,7.2,.6,-1.1],
    [sedef,209.5,15.2,21.2,6,-.7],[sedef,220.9,10.8,14.9,3.9,-1.3],
    [sedef,231.4,7.65,9.3,1.5,-.9],[ak,238.3,6.49,7.4,.3],
    [buz,240.3,6.56,7.5,.1],[sac,242.8,5.86,5.86]
  ]
  function nokta([,y,r,w=r,z=0,e=0,k=0],a,h=0){
    const c=cos(a),s=sin(a)
    return [-(r+h)*c,y+e*s+k*c*c,z+(w+h)*s]
  }
  function kabuk(liste,n){
    kapla(g,liste.map(q=>({m:q[0],p:Array.from({length:n},(_,i)=>nokta(q,TAU*i/n))})))
  }
  kabuk(kesit,20)

  // Alttaki yaprak gövdeden sağ omza, üstteki karşı omuzdan antene
  // doğru sarılır. Cam katlar iki kanadın arasında açık kalır.
  function yaprak(bas,son,sag){
    const siralar=[]
    for(let i=bas;i<=son;i++){
      const q=kesit[i],y=q[1],t=(y-kesit[bas][1])/(kesit[son][1]-kesit[bas][1])
      const a=sag?-1.04+2.72*yumusak(79,203,y):-1.84+2.03*yumusak(135,241,y)
      const pay=sin(t*PI),en=.052+.704*pay
      const p=[-1,-.57,-.14,.2,.61,1].map(u=>{
        const h=-.54+(sag?4.94:4.18)*pay*(1-u*u)*(1+.17*u)
        return nokta(q,a+u*en,h)
      })
      siralar.push({m:ak,p})
    }
    kapla(g,siralar,true)
  }
  yaprak(7,24,true)
  yaprak(10,27,false)

  // Kademeli anten, çalışma sahanlıkları ve en üstte mercekli ikaz feneri.
  kabuk([
    [golge,241,5.18],[golge,244.2,7.5],[buz,246.1,7.5],[sac,247.7,5.05],
    [ak,265,4.9],[mine,272.7,4.9],[sac,283.2,4.72],[golge,285.1,6.5],
    [bal,287.2,6.5],[sac,289.3,4.21],[ak,305.6,4.1],[mine,313.8,4.1],
    [sedef,323.8,3.94],[golge,325.5,5.16],[ikaz,328.6,5.16],
    [sac,330.4,3.78],[ak,345.6,3.66],[mine,352.8,3.57],
    [sac,355.9,3.53],[golge,356.8,5.14],[ikaz,363.3,4.92],[ikaz,366,2.79]
  ],8)
  const lamba=new T.OctahedronGeometry(1)
  for(const [y,r] of [[247,6.36],[288.4,5.73]]){
    for(let i=0;i<4;i++){
      const a=TAU*i/4
      ekle(g,lamba,ikaz,-r*cos(a),y,r*sin(a)).scale.set(2.04,2.76,2.04)
    }
  }
  return g
}
