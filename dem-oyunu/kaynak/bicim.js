import * as T from 'three'

export const PI=Math.PI, TAU=2*PI
export function tohumlu(s=17){
  return ()=>{s=s+0x6D2B79F5|0;let z=s;z=Math.imul(z^z>>>15,z|1);z^=z+Math.imul(z^z>>>7,z|61);return((z^z>>>14)>>>0)/4294967296}
}
export const kirp=(x,a=0,b=1)=>x<a?a:x>b?b:x
export const kaydir=(a,b,t)=>a+(b-a)*t
export const yumusak=(a,b,x)=>{const t=kirp((x-a)/(b-a));return t*t*(3-2*t)}
export const mal=(color,roughness=.7,metalness=0,tip='',emissiveIntensity=0)=>{
  const m=new T.MeshStandardMaterial({color,roughness,metalness,emissive:emissiveIntensity?color:0,emissiveIntensity})
  m.userData.tip=tip
  return m
}
export const grup=()=>new T.Group()
export function ekle(g,geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  const o=geo.isObject3D?geo:new T.Mesh(geo,typeof m==='object'?m:mal(m))
  o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ')
  g.add(o)
  return o
}
export function kutu(g,m,x,y,z,w,h,d,rx,ry,rz){
  return ekle(g,new T.BoxGeometry(w,h,d),m,x,y,z,rx,ry,rz)
}
export function sil(g,m,x,y,z,rt,rb,h,n=12,rx,ry,rz){
  return ekle(g,new T.CylinderGeometry(rt,rb,h,n),m,x,y,z,rx,ry,rz)
}
export function top(g,m,x,y,z,w,h=w,d=w,n=12,rx,ry,rz){
  return ekle(g,new T.SphereGeometry(1,n,Math.max(4,Math.floor(n*.65))).scale(w,h,d),m,x,y,z,rx,ry,rz)
}
export function halka(g,m,x,y,z,r,b,n=32,s=6,rx=PI/2,ry,rz){
  return ekle(g,new T.TorusGeometry(r,b,s,n),m,x,y,z,rx,ry,rz)
}
export function cubuk(g,m,a,b,r,n=6,rt=r){
  const v=new T.Vector3().subVectors(b,a)
  const o=sil(g,m,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,rt,r,v.length(),n)
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
  return o
}
export function boru(g,m,pts,r,n=16,s=6){
  return ekle(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n,r,s,false),m)
}
export const turler={cam:1,cay:2,ahsap:3,tas:4,mermer:5,yaprak:6,deniz:7,kumas:8,zemin:9,kagit:10,hamur:11,baklava:12,ayna:13,cinar:14,kabuk:15,arazi:16,cephe:17,cati:18,akinti:19,iskeleTas:20,kiyiIsik:21,kiremit:22,ay:24,ayIci:25,uzayTasi:26,plaza:27,regolit:28,bulut:29}
const W=19
export function kaynastir(grp){
  grp.updateMatrixWorld(true)
  const liste=[], merkez=new T.Vector3(), box=new T.Box3(), v=new T.Vector3(), nor=new T.Vector3()
  let n=0,cam=false
  grp.traverse(o=>{
    if(!o.isMesh)return
    const g=o.geometry, m=o.material, a=g.attributes
    if(!a.normal)g.computeVertexNormals()
    const ix=g.index?.array, size=ix?ix.length:a.position.count
    const normal=new T.Matrix3().getNormalMatrix(o.matrixWorld)
    const bolum=(s,len,mat)=>{if(mat.userData.tip==='cam')cam=true;liste.push({s,len,mat,a,ix,normal,matrix:o.matrixWorld});n+=len}
    if(Array.isArray(m))g.groups.forEach(({start,count,materialIndex})=>bolum(start,count,m[materialIndex]))
    else bolum(0,size,m)
  })
  const veri=new Float32Array(W*n)
  let k=0
  for(const {s,len,mat,a,ix,normal,matrix} of liste){
    const c=mat.color,tip=turler[mat.userData.tip]||0,e=mat.emissive
    const em=e?.getHex()?mat.emissiveIntensity||0:0
    for(let j=s;j<s+len;j+=3){
      merkez.set(0,0,0)
      for(let b=0;b<3;b++){
        const i=ix?ix[j+b]:j+b
        v.fromBufferAttribute(a.position,i).applyMatrix4(matrix);box.expandByPoint(v);merkez.add(v)
        nor.fromBufferAttribute(a.normal,i).applyMatrix3(normal).normalize()
        veri[k++]=v.x;veri[k++]=v.y;veri[k++]=v.z
        veri[k++]=nor.x;veri[k++]=nor.y;veri[k++]=nor.z
        veri[k++]=c.r*(a.color?a.color.getX(i):1)
        veri[k++]=c.g*(a.color?a.color.getY(i):1)
        veri[k++]=c.b*(a.color?a.color.getZ(i):1)
        veri[k++]=em
        veri[k++]=mat.roughness??.7;veri[k++]=mat.metalness||0;veri[k++]=tip;veri[k++]=mat.userData.iz||0
        k+=3
        veri[k++]=a.uv?a.uv.getX(i):0;veri[k++]=a.uv?a.uv.getY(i):0
      }
      merkez.multiplyScalar(1/3)
      if(a.kirik)merkez.fromBufferAttribute(a.kirik,ix?ix[j]:j).applyMatrix4(matrix)
      for(let b=1;b<=3;b++){const z=k-b*W+14;veri[z]=merkez.x;veri[z+1]=merkez.y;veri[z+2]=merkez.z}
    }
  }
  const boy=box.getSize(new T.Vector3()), odak=box.getCenter(new T.Vector3())
  return {n,veri,boy,odak,r:boy.length()/2,cam}
}
