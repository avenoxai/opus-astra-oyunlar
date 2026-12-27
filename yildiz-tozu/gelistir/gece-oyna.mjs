import fs from 'node:fs'
import {duzen} from './oyna/duzen.js'

const dik=process.argv.includes('--dik')
const W=dik?462:16000/9
const girdi=[]
const bas=[1.83,11.84,21.06,31.38,42.25,52.67,62.76]
const ekle=(t,e)=>girdi.push({t:+t.toFixed(4),...e})
for(let i=0;i<=6;i++){
  const d=duzen(W,i,true)
  for(const [j,f] of [d.kilavuz,d.ikinci].entries()){
    if(!f)continue
    const t0=bas[i]+1.71*j
    for(let k=0;k<=61;k++){
      const u=k/61,t=t0+1.07*u,p=f(u*u*(3-2*u))
      const q=[+(p.x/W).toFixed(6),+(p.y/1000).toFixed(6)]
      if(!k&&!dik)ekle(t-.26,{fare:q})
      ekle(t,dik?{dokun:q}:{fare:q})
      if(!k&&!dik)ekle(t+.001,{basili:true})
    }
    ekle(t0+1.091,dik?{kaldir:true}:{basili:false})
  }
  if(!dik)ekle(bas[i]+(d.ikinci?3.19:1.51),{fare:[.593,.716]})
}
const ilk=Number(process.argv.find(k=>/^\d$/.test(k))||0)
let gir=girdi
if(ilk){
  const son=bas[ilk]-1.64
  gir=girdi.filter(p=>p.t>son)
  for(const p of gir)p.t-=son
}
fs.writeFileSync('deneme/karanlik'+(dik?'-dik':'')+(ilk?'-'+ilk:'')+'.json',JSON.stringify({sure:75,girdi:gir}))
