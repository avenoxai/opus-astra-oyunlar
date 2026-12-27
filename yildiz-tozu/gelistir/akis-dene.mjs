import {duzen} from './oyna/duzen.js'
import {Akis} from './oyna/akis.js'
export function dene(W,i,oyna) {
  const a=new Akis(duzen(W,i)),d=a.d
  let zaman=0
  for(let j=0;j<=10*60;j++){
    const t=j/60
    if(!oyna){
      let ikinci=i===4&&j>=161
      let n=j-(ikinci?161:60)
      if(n>=0&&n<=80) {
        const p=(ikinci?d.ikinci:d.kilavuz)(n/80)
        if(!n)a.basla(p.x,p.y)
        else a.uzat(p.x,p.y)
      }
    }else oyna(a,t)
    a.ilerle(1/60)
    if(a.doldu)break
  }
  return [i,W,a.puan,a.toplam,a.doldu?.toFixed(2),a.say,a.yutulan,a.kapidan,a.pay.join(),a.yildiz.map(y=>y.n).join()]
}
if(import.meta.url.endsWith(process.argv[1])) {
 for(let i=0;i<7;i++)for(let w of [2030,1778,1430,1025,712,462])console.log(...dene(w,i))
}
