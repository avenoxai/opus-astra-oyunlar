import fs from 'node:fs'
import {duzen} from './oyna/duzen.js'
import {anaIz} from './oyna/izle.js'
import {Akis} from './oyna/akis.js'
const dik=process.argv.includes('--dik')
const W=dik?462:16000/9,d=duzen(W),a=new Akis(d),girdi=[]
let kare=0
const ilerle=t=>{while(kare<60*t){kare++;a.ilerle(1/60)}}
function ciz(t0,sure,f){
  const n=Math.round(sure*60)
  for(let i=0;i<=n;i++){
    const p=i/n,t=t0+p*sure,q=f(p*p*(3-2*p))
    ilerle(t)
    if(!i){
      a.basla(q.x,q.y)
      if(!dik)girdi.push({t:t-.18,fare:[q.x/W,q.y/1000]})
    }
    else a.uzat(q.x,q.y)
    let yer=[q.x/W,q.y/1000]
    girdi.push({t,...(dik?{dokun:yer}:{fare:yer})})
    if(!i&&!dik)girdi.push({t:t+.001,basili:true})
  }
  girdi.push({t:t0+sure+.02,...(dik?{kaldir:true}:{basili:false})})
}
ciz(1.64,1.18,t=>({x:W*(.061+t*.822),y:860+37*Math.sin(16*t)}))
ciz(3.84,1.2,t=>({x:d.kilavuz(t).x,y:d.kilavuz(t).y+17*Math.sin(8*t)}))
ilerle(11)
console.log(a.izler.map(x=>({boy:x.uzunluk,ulasma:x.giden})),a.izler.indexOf(anaIz(a.izler)),a.doluluk)
fs.writeFileSync('deneme/karala'+(dik?'-dik':'')+'.json',JSON.stringify({sure:10.5,girdi}))
