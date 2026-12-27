import {duzen} from './oyna/duzen.js'
import {Akis} from './oyna/akis.js'
import {rast,kis,kar} from './oyna/matematik.js'

const W=+(process.argv[2]??1778),tekrar=+(process.argv[3]??12),sure=+(process.argv[4]??12)
const R=rast(66483)
for(let i=0;i<=6;i++){
  const d=duzen(W,i)
  let gecti=0,yildiz=0,ilk=0,bekle=0,tam=0,bos=0,oran=0
  for(let j=-1;j<tekrar;j++){
    const a=new Akis(d)
    const cek=()=>R()-.5
    const firca=[d.kilavuz,d.ikinci].filter(Boolean).map((f,h)=>{
      const at=1+h*1.66,z=R()*1.23+.36
      const x0=cek()*W*.065,x1=cek()*W*.063,y0=cek()*106,y1=cek()*64,e=cek()*95,dalga=R()*6.28
      return (t)=>{
        if(t<at||t>=at+z+1/60)return
        const u=kis((t-at)/z),v=f(u)
        v.x+=kar(x0,x1,u)
        v.y+=kar(y0,y1,u)+e*Math.sin(u*Math.PI)+6*Math.sin(dalga+12*u)
        if(t<at+.0166)a.basla(v.x,v.y)
        else a.uzat(v.x,v.y)
      }
    })
    for(let kare=0;kare<sure*60;kare++){
      if(j>=0)for(const f of firca)f(kare/60)
      a.ilerle(1/60)
      if(a.doldu)break
    }
    if(j<0){bos=a.doluluk;continue}
    oran+=a.doluluk
    if(a.doldu){gecti++;bekle+=a.t}
    if(a.ilkAy>0)ilk++
    if(a.puan===3)tam++
    yildiz+=a.puan
  }
  console.log([d.ad,W,'boş',Math.round(bos*100),'ulaşan',ilk+'/'+tekrar,'geçen',gecti,'doluluk',Math.round(oran*100/tekrar),'s',+(bekle/(gecti||1)).toFixed(1),'yıldız',+(yildiz/tekrar).toFixed(1),'üç',tam].join(' '))
}
