import {readFile} from 'node:fs/promises'
import {deflateSync} from 'node:zlib'
const oku=ad=>readFile(new URL('../veri/'+ad,import.meta.url))
const kisa=f=>deflateSync(f,{level:9}).toString('base64')
function arazi(v,adim){
  const a=new Float32Array(v.buffer,v.byteOffset,1025*1025)
  const n=1024/adim+1
  const d=new Uint8Array(n*n)
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const x=j*adim,y=i*adim
    const k=y*1025+x,b=a[k]
    if(b<.6){d[i*n+j]=0;continue}
    let ort=0,s=0
    for(let u=-1;u<=1;u++)for(let w=-1;w<=1;w++){
      if(x+u<0||y+w<0||y+w>1024||x+u>1024)continue
      const l=u||w?1:3
      ort+=l*a[k+u+w*1025];s+=l
    }
    const h=ort/s
    d[i*n+j]=Math.min(255,Math.max(4,Math.round(4+Math.max(0,h-3.3)*.74)))
  }
  return kisa(d)
}
function zarf(n){
  let aci,orta,en,boy,alan=Infinity
  for(let i=0;i<n.length;i++){
    const a=n[i],b=n[(i+1)%n.length],d=Math.atan2(a[1]-b[1],a[0]-b[0]),c=Math.cos(d),s=Math.sin(d)
    let min=Infinity,max=-Infinity,alt=Infinity,ust=-Infinity
    for(const [x,y] of n){
      const u=x*c+y*s,v=y*c-x*s
      if(u<min)min=u;if(u>max)max=u
      if(v<alt)alt=v;if(v>ust)ust=v
    }
    const A=(max-min)*(ust-alt)
    if(A<alan){
      alan=A;en=max-min;boy=ust-alt;aci=d
      orta=[((min+max)*c-(alt+ust)*s)*.5,((min+max)*s+(alt+ust)*c)*.5]
    }
  }
  return [orta[0],orta[1],aci,en,boy]
}
async function izler(){
  const satir=JSON.parse(await oku('binalar.json'))
  const veri=Buffer.alloc(12*satir.length)
  let k=0
  for(const b of satir){
    if(b.n.length<3)continue
    const [x,y,a,w,h]=zarf(b.n)
    if(w<1.6||h<1.6||w*h>6000||Math.hypot(x+3660.2,y+1233.4)<13)continue
    veri.writeInt16LE(Math.round((x+3500)*10),k)
    veri.writeInt16LE(Math.round((y+1800)*10),k+2)
    veri.writeInt16LE(Math.round(a*10000),k+4)
    veri.writeUInt16LE(Math.round(w*10),k+6)
    veri.writeUInt16LE(Math.round(h*10),k+8)
    veri.writeUInt16LE(Math.round((b.yukseklik||b.kat*3.12||0)*10),k+10)
    k+=12
  }
  return kisa(veri.subarray(0,k))
}
export async function bolge(){
  const [d20,d80,bina]=await Promise.all([oku('yukseklik_d20.bin'),oku('yukseklik_d80.bin'),izler()])
  return {yakin:arazi(d20,1),uzak:arazi(d80,4),bina,yer:JSON.parse(await oku('yerler.json'))}
}
