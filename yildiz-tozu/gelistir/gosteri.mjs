import fs from 'node:fs'
import {duzen} from './oyna/duzen.js'
const dik=process.argv.includes('--dik'),W=dik?462:16000/9
const girdi=[]
const ekle=(t,eylem)=>girdi.push({t:+t.toFixed(4),...eylem})
function ciz(t0,sure,f) {
  let n=Math.ceil(sure*55)
  for(let i=0;i<=n;i++) {
    let u=i/n,t=t0+u*sure,v=u*u*(3-2*u),p=f(v)
    let q=[+(p.x/W).toFixed(5),+(p.y/1000).toFixed(5)]
    if(!dik&&!i)ekle(t0-.28,{fare:q})
    ekle(t,dik?{dokun:q}:{fare:q})
    if(!i&&!dik) ekle(t+.002,{basili:true})
  }
  ekle(t0+sure+.02,dik?{kaldir:true}:{basili:false})
}
function el(t,x,y) {if(!dik)ekle(t,{fare:[x,y]})}
const ilk=duzen(W)
ciz(1.65,1.52,u=>{const v=ilk.kilavuz(u);v.y+=16*Math.sin(u*7.8);return v})
el(3.74,.87,.38)
ciz(11.38,1.43,duzen(W,1).kilavuz)
el(13.53,.14,.224)
ciz(19.68,.57,u=>({x:W*(.129+.265*u),y:281+55*u+sinpi(u)*11}))
if(dik) {
  ekle(20.75,{dokun:[.781,.058]});ekle(20.85,{kaldir:true})
}else {
  el(20.62,.915,.066)
  ekle(20.72,{basili:true});ekle(20.79,{basili:false})
}
ciz(21.16,1.36,duzen(W,2).kilavuz)
el(22.86,.89,.345)
function sinpi(x){return Math.sin(x*Math.PI)}
ciz(31.35,1.63,duzen(W,3).kilavuz)
el(33.5,.206,.235)
ciz(40.64,1.11,duzen(W,4).kilavuz)
ciz(42.37,1.21,duzen(W,4).ikinci)
el(44.1,.681,.772)
ciz(50.96,1.37,duzen(W,5).kilavuz)
el(52.87,.622,.202)
ciz(59.36,1.67,duzen(W,6).kilavuz)
el(61.81,.68,.823)
el(69.75,.817,.641)
ciz(70.38,3.75,u=>{
  const j=Math.min(4,Math.floor(5*u)),v=u*5-j,k=Math.min(1,v/.842)
  const gec=Math.max(0,(v-.842)/.158)
  const x=.5-(.271-.008*Math.cos(j*4))*Math.cos(k*Math.PI)*(j%2?-1:1)
  const y=374+(j+(j===4?0:gec*gec*(3-2*gec)))*(dik?39:48)-37*(x-.5)+4*Math.sin(x*12)
  return {x:W*x,y}
})
el(74.54,.868,.666)
if(process.argv.includes('--donus')){
  const bas=57.77
  while(girdi.length&&girdi[0].t<bas)girdi.shift()
  for(const e of girdi)e.t=+(e.t-bas).toFixed(4)
  if(!dik){el(17.87,.49,.782);ekle(17.95,{basili:true});ekle(18.01,{basili:false})}
}else if(process.argv.includes('--son')){
  const bas=dik?38.98:39.12
  while(girdi.length&&girdi[0].t<bas)girdi.shift()
  for(const e of girdi)e.t=+(e.t-bas).toFixed(4)
}
fs.writeFileSync('deneme/'+(dik?'mobil':'masa')+(process.argv.includes('--son')?'-son':process.argv.includes('--donus')?'-donus':'')+'.json',JSON.stringify({sure:75,girdi}))
