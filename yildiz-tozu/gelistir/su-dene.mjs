import fs from 'node:fs'
import {duzen} from './oyna/duzen.js'
const dik=process.argv.includes('--dik')
const W=dik?462:16000/9,girdi=[]
function ciz(b,s,f){
  const n=Math.round(57*s)
  for(let i=0;i<=n;i++){
    const u=i/n,t=b+u*s,q=f(u*u*(3-2*u))
    if(!i&&!dik)girdi.push({t:t-.2,fare:q})
    girdi.push({t,...(dik?{dokun:q}:{fare:q})})
    if(!i&&!dik)girdi.push({t:t+.002,basili:true})
  }
  girdi.push({t:b+s+.028,...(dik?{kaldir:true}:{basili:false})})
}
function geri(t) {
  if(dik)girdi.push({t,dokun:[.781,.058]},{t:t+.072,kaldir:true})
  else girdi.push({t:t-.13,fare:[.915,.064]},{t,basili:true},{t:t+.068,basili:false})
}
const rehber=i=>u=>{const p=duzen(W,i).kilavuz(u);return [p.x/W,p.y/1000]}
ciz(2.63,1.27,u=>[.236+.259*u,.913+.021*Math.cos(u*Math.PI*2)])
geri(4.31)
ciz(5.43,1.48,rehber(1))
ciz(14.87,1.19,u=>[.588-.213*u,.927-.028*Math.sin(u*Math.PI)])
geri(16.61)
ciz(17.66,1.28,rehber(2))
fs.writeFileSync('deneme/su'+(dik?'-dik':'')+'.json',JSON.stringify({sure:23,girdi}))
