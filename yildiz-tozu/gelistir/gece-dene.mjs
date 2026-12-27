import {duzen} from './oyna/duzen.js'
import {Akis} from './oyna/akis.js'
import {kis,kar,cos,sin,pi,rast} from './oyna/matematik.js'

export function geceDene(i,W,tohum=0,ilerle=1,ters=false,oyna=true){
  const d=duzen(W,i,true),a=new Akis(d)
  const beklenti=d.yildizlar.length
  const r=rast(tohum+18377),hata=tohum>0?1:0, cek=()=>hata*(r()-.5)
  function firca(f,j){
    const x0=cek()*W*.043,x1=cek()*W*.048,y0=cek()*54,y1=cek()*46,esne=cek()*52,kiv=cek()*3.13
    const bas=ilerle+j*1.71, sure=1.07+cek()*.69
    let once=0
    return (t)=>{
      if(t<bas||once===2)return
      const q=kis((t-bas)/sure),u=q*q*(3-2*q),v=ters?1-u:u,p=f(v)
      p.x+=kar(x0,x1,u)+4*hata*sin(u*13+kiv)
      p.y+=kar(y0,y1,u)+esne*sin(u*pi)+4*hata*sin(u*17+kiv)
      if(!once)a.basla(p.x,p.y)
      else a.uzat(p.x,p.y)
      once=q===1?2:1
    }
  }
  const f=[d.kilavuz,d.ikinci].filter(Boolean).map(firca)
  for(let k=0;k<=60*(ilerle+12.5);k++){
    if(d.akis){
      d.akis.x=W*(.515+.009*cos((k/60+30)*.72))
      d.akis.y=628+9*sin((k/60+30)*1.47)
    }
    if(oyna)for(const e of f)e(k/60)
    a.ilerle(1/60)
    if(a.doldu)break
  }
  return {b:i,W,g:!!a.doldu,ad:d.ad,puan:a.puan,n:beklenti,yildiz:a.yildiz.map(q=>q.t?'*':'_').join(''),ay:Math.round(100*a.doluluk),aylar:a.pay.join('/'),girdi:a.kapidan,yuttu:a.yutulan,nefes:a.sicrayan,s:a.doldu?+(a.doldu-ilerle).toFixed(2):null,kalan:Math.round(a.tebesir*100)}
}
if(import.meta.url.endsWith(process.argv[1])){
  let [degerler='0123456',enler='1778,462',adet='1',secenek]=process.argv.slice(2)
  for(const bolum of degerler)for(const en of enler.split(',')){
    const i=+bolum,W=+en
    const sonuc=Array.from({length:+adet},(_,k)=>geceDene(i,W,k,1+1.84*(k%3)/3,secenek==='ters'||k>0&&k%2===0,secenek!=='bos'))
    const r=sonuc[0]
    const olur=sonuc.filter(e=>e.g)
    const hata=sonuc.filter(e=>!e.g)
    console.log(i,W,r.ad,r.g?r.s+'sn':'kaldı',r.yildiz,r.ay+'%',r.aylar,'geçiş',r.girdi,'yutma',r.yuttu,'nefes',r.nefes,'tebeşir',r.kalan+'%',adet>1?[olur.length+'/'+adet,...hata.map(x=>x.yildiz+x.ay)].join(' '):'')
  }
}
