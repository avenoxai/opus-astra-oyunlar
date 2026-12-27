import fs from 'node:fs'
import {duzen} from './oyna/duzen.js'
import {kar} from './oyna/matematik.js'
const dik=process.argv.includes('--dik')
const W=dik?462:16000/9,d=duzen(W,4),girdi=[]
const [u,v]=d.kapi,[a,b,c]=d.yildizlar
function ciz(t0,p){
  if(process.argv.includes('--ters'))p.reverse()
  const n=[0]
  for(let i=1;i<p.length;i++)n.push(n.at(-1)+Math.hypot(p[i].x-p[i-1].x,p[i].y-p[i-1].y))
  for(let i=0;i<=67;i++){
    const g=i/67,t=t0+1.15*g,h=g*g*(3-2*g)*n.at(-1)
    let j=1
    while(j<n.length-1&&n[j]<h)j++
    const l=(h-n[j-1])/(n[j]-n[j-1]),q=[kar(p[j-1].x,p[j].x,l)/W,kar(p[j-1].y,p[j].y,l)/1000]
    girdi.push(dik?{t,dokun:q}:{t,fare:q})
    if(!i&&!dik)girdi.push({t:t+.002,basili:true})
  }
  const t=t0+1.168
  girdi.push(dik?{t,kaldir:true}:{t,basili:false})
}
ciz(.93,[d.kaynak,a,u])
ciz(3.76,[v,b,c,d.ay])
fs.writeFileSync('deneme/gecit'+(dik?'-dik':'')+'.json',JSON.stringify({sure:9,girdi}))
