import fs from 'node:fs'
import {duzen} from './oyna/duzen.js'
const dik=process.argv.includes('--dik')
const d=duzen(dik?462:16000/9)
const girdi=[]
const ekle=(t,eylem)=>girdi.push({t:+t.toFixed(4),...eylem})
function ciz(t0,sure,f) {
  let n=Math.ceil(sure*60)
  for(let i=0;i<=n;i++) {
    let u=i/n,t=t0+u*sure,v=u*u*(3-2*u),p=f(v)
    let q=[+(p.x/d.W).toFixed(5),+(p.y/1000).toFixed(5)]
    ekle(t,dik?{dokun:q}:{fare:q})
    if(!i&&!dik) ekle(t+.002,{basili:true})
  }
  ekle(t0+sure+.02,dik?{kaldir:true}:{basili:false})
}
if(!dik)ekle(.6,{fare:[.16,.438]})
ciz(1.65,1.52,d.kilavuz)
if(!dik)ekle(4.3,{fare:[.87,.38]})
fs.writeFileSync('deneme/'+(dik?'dokun':'ilk')+'.json',JSON.stringify({sure:11,girdi}))
