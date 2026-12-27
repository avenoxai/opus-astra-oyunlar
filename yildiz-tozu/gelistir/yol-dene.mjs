import {duzen} from './oyna/duzen.js'
import {Akis} from './oyna/akis.js'
import {yuzucu} from './oyna/izle.js'
import assert from 'node:assert/strict'
for(const W of [1778,462])for(const i of [0,1,2]) {
  const a=new Akis(duzen(W,i))
  let once,max=0,yol=[]
  const el={x:.5,y:.5}
  let bas=a.d.yildizlar
  for(let j=0;j<520;j++){
    const u=(j-80)/80
    if(u>=0&&u<=1) {
      const p=a.d.kilavuz(u)
      if(u===0)a.basla(p.x,p.y)
      else a.uzat(p.x,p.y)
      el.x=p.x/W;el.y=p.y*.001
    }
    a.ilerle(1/60)
    const q=yuzucu(a,a.t,el)
    if(j%30===0&&a.doluluk>0&&q.alfa>.01)yol.push([q.x.toFixed(2),q.y.toFixed(2)].join(','))
    if(once) max=Math.max(max,Math.hypot((q.x-once.x)*W,(q.y-once.y)*1000))
    once=q
  }
  console.log(W,i,yol.join(' '),Math.round(max))
  assert.ok(a.gozlem.yol&&Number.isFinite(max))
}
