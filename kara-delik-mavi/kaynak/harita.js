import {kirp,kaydir,yumusak} from './bicim.js'
export const bx=-3480,by=-2324
export const yon=Math.atan2(-3660.2-bx,-1233.4-by)
const c=Math.cos(yon),s=Math.sin(yon)
export const deniz=-1.78
export const dunya=(x,y)=>[(x-bx)*c-(y-by)*s,-(x-bx)*s-(y-by)*c]
export const kuresel=(x,z)=>[bx+x*c-z*s,by-x*s-z*c]
let d20,d80,binalar,noktalar
export const bolgeDurum=()=>({d20,d80,binalar,noktalar})
export function haritaAta(yakin,uzak,izler,yer){
  d20=yakin;d80=uzak
  binalar=new DataView(izler.buffer,izler.byteOffset,izler.byteLength)
  noktalar=Object.fromEntries(Object.entries(yer).map(([k,v])=>[k,dunya(...v)]))
}
export async function haritaAc(){
  const ac=async msj=>{
    const s=atob(msj),u=new Uint8Array(s.length)
    for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i)
    const stream=new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate'))
    return new Uint8Array(await new Response(stream).arrayBuffer())
  }
  const veri=__BOLGE__
  haritaAta(...await Promise.all([ac(veri.yakin),ac(veri.uzak),ac(veri.bina)]),veri.yer)
}
function oku(d,n,x,y){
  const i=kirp(x,0,n-1.001),j=kirp(y,0,n-1.001),u=Math.floor(i),v=Math.floor(j),k=u+v*n
  return kaydir(kaydir(d[k],d[k+1],i-u),kaydir(d[k+n],d[k+n+1],i-u),j-v)
}
export function yukseklik(x,z){
  if(!d20)return 0
  const e=bx+x*c-z*s,k=by-x*s-z*c
  const uzak=Math.max(Math.abs(e),Math.abs(k))
  const d=uzak<10230?oku(d20,1025,512+e*.05,512-k*.05):oku(d80,257,128+e/320,128-k/320)
  let h=(d-4)*1.35
  const a=yumusak(134,205,Math.abs(x)),b=yumusak(96,155,z)
  const u=yumusak(-125,-119,z)
  const yer=kaydir(-5.4,-.08,u)
  h=kaydir(yer,h,Math.max(a,b,1-yumusak(-262,-191,z)))
  if(Math.abs(x-2423.234)<56)h=kaydir(-5.4,h,yumusak(22,55,Math.hypot(x-2423.234,z+253.455)))
  return h
}
export function herBina(f){
  if(!binalar)return
  for(let k=0;k<binalar.byteLength;k+=12){
    const x=binalar.getInt16(k,true)*.1-3500,y=binalar.getInt16(k+2,true)*.1-1800
    const [u,v]=dunya(x,y)
    const a=binalar.getInt16(k+4,true)*.0001+yon
    const w=binalar.getUint16(k+6,true)*.1,h=binalar.getUint16(k+8,true)*.1
    const yk=binalar.getUint16(k+10,true)*.1
    f(u,v,a,w,h,yk,k/12)
  }
}
