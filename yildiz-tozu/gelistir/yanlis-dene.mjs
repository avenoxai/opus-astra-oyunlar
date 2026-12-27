import fs from 'node:fs'
import {duzen} from './oyna/duzen.js'
import {kis,kar} from './oyna/matematik.js'
const W=16000/9,d=duzen(W,4,true),girdi=[]
function hat(...p){
  let l=[0]
  for(let i=1;i<p.length;i++)l.push(l.at(-1)+Math.hypot(p[i].x-p[i-1].x,p[i].y-p[i-1].y))
  return t=>{
    const s=t*l.at(-1)
    let j=1
    while(j<l.length-1&&l[j]<s)j++
    const v=kis((s-l[j-1])/(l[j]-l[j-1]))
    return {x:kar(p[j-1].x,p[j].x,v),y:kar(p[j-1].y,p[j].y,v)}
  }
}
function ciz(t0,f) {
  for(let i=0;i<=69;i++){
    const t=t0+i/60,v=i/69,p=f(v*v*(3-2*v)),fare=[p.x/W,p.y*.001]
    if(!i)girdi.push({t:t-.36,fare})
    girdi.push({t,fare})
    if(!i)girdi.push({t:t+.001,basili:true})
  }
  girdi.push({t:t0+1.18,basili:false},{t:t0+1.45,fare:[.84,.416]})
}
const ilk=hat(d.kaynak,d.kapi[0])
ciz(1.45,u=>{const p=ilk(u);p.x-=59.4*Math.sin(Math.PI*u);return p})
ciz(3.2,hat(d.kapi[1],d.yildizlar[1],d.yildizlar[2],d.ay))
for(let t of [14.74,16.5])girdi.push({t:t-.14,fare:[.915,.064]},{t,basili:true},{t:t+.088,basili:false},{t:t+.248,fare:[.833,.361]})
ciz(21.46,d.kilavuz)
ciz(23.35,d.ikinci)
fs.writeFileSync('deneme/yanlis.json',JSON.stringify({sure:30,girdi}))
