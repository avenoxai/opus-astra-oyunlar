import {gecitKur} from './gecit.js'
import { kagit,noktala,yol,yazi,isilti,yay } from './kalem.js'
import { textura } from './tabaka.js'
import {sin,cos,tam,pi,kis,rast,yum} from './matematik.js'
const ak=0xfff6db, sari=0xffc655
function bosYildiz(){
  const c=kagit(176,176,1.5)
  const R=rast(402)
  c.translate(88,88)
  c.beginPath()
  for(let i=0;i<10;i++){
    const a=tam*i/10-pi*.5, r=(i%2?24:57)*(1+(R()-.5)*.04)
    c.lineTo(cos(a)*r,sin(a)*r)
  }
  c.closePath();c.lineWidth=5;c.stroke()
  for(let i=0;i<64;i++){
    const a=R()*tam, r=62+R()*12
    noktala(c,cos(a)*r,sin(a)*r,R()*1.6+.55,.51+R()*.43)
  }
  yay(c,1,-2,72,.23,1.73,1.7,.76)
  yay(c,-2,1,70,2.33,3.38,2,.92)
  yay(c,-2,1,72,4.1,5.74,1.8,.86)
  return textura(c)
}
function metin(z){
  const c=kagit(780,130)
  yazi(c,z,390,65,{boy:43,en:726,kalin:.121,don:-.028,tohum:16})
  return textura(c)
}
export class Yolculuk{
  constructor() {
    this.bos=bosYildiz()
    this.gecit=gecitKur()
    this.ilerisi=['İki kapı, iki çizgi','Yukarı düş','İki ayı da doldur'].map(metin)
    this.yazi=metin('Yıldızları yak')
    this.nefes=metin('Nefesiyle yüksel')
    const m=kagit(100,66,1.4)
    yol(m,'M21 47 Q35 38 50 23 Q60 34 77 48',5.3,.9)
    this.ok=textura(m)
    this.bulut=metin('Bulutu dolaş')
  }
  arkada(b,f,a,t,alfa) {
    const d=a.d,{W,olcek:s,dik}=d
    if(d.i===1&&!d.gece) {
      const s0=(dik?545:575)*s
      b.kart(this.yazi,W*.46,dik?149:139,s0,s0/6,ak,alfa*(1-yum(.6,1.6,a.ilk===null?0:a.t-a.ilk)),0,.52)
    }
    if(d.i===3) {
      const h=a.ilk===null?1:1-yum(.04,1.3,a.t-a.ilk)
      const z=(dik?566:534)*s
      if(!d.gece)b.kart(this.nefes,W*.357,132,z,z/6,ak,.96*alfa*h,0,.57)
      const q=d.akis
      const g=alfa*(.42+.21*sin(t*2.7))*(1-yum(0,.3,a.doluluk))
      for(let j=0;j<3;j++){
        const v=(t*.56+.28*j)%1
        b.kart(this.ok,q.x+v*v*56*s,q.y-v*260*s-120*s,62*s,42*s,0x9eeaf8,Math.sin(v*pi)*g,.32*v,.35)
      }
      b.isik(q.x,q.y,129*s,0x66ddf9,.27*alfa)
      b.isik(q.x,q.y,63*s,0x83facd,.68*alfa,1)
    }
    if(d.kapi)this.gecit(b,this.ok,a,t,alfa)
    if(d.i>=4&&!d.gece){
      const en=(dik?584:544)*s
      const x=d.i===4?.319:d.i===6?(dik?.25:.232):.514
      const y=d.i===4?139:d.i===6?(dik?(d.tek?161:60):124):135
      const z=d.i===6&&dik?en*.73:en
      b.kart(this.ilerisi[d.i-4],W*x,y,z,z/6,ak,alfa*(1-yum(.04,1.21,a.ilk===null?0:a.t-a.ilk)),0,.5)
      if(d.i===5){
        const q=d.kaynak
        for(let j=0;j<3;j++){
          const v=(t*.59+.28*j)%1
          b.kart(this.ok,q.x+53*s,q.y-(76+v*172)*s,51*s,34*s,0xffdfa4,.65*alfa*Math.sin(v*pi)*(1-yum(0,.26,a.doluluk)),0,.35)
        }
      }
    }
    for(const e of d.engeller) {
      const tit=sin(t*1.7)
      const oran=a.sesYut?1:0
      const k=1+.02*tit
      const luz=sin(t*3.8+.3)*.5+.5
      const v=luz**7*.38+.22+oran*.26
      const w=e.r*4.18*k,h=e.r*2.24*k
      b.isik(e.x,e.y,e.r*2.58,0xff6239,v*.8*alfa,0,1.74)
      b.kart(f.firtina,e.x,e.y,w,h,0xf1e4f9,alfa,.018*tit,0,false,.1+3*v*v,0xff471d,3)
      b.isik(e.x+32*s,e.y,e.r*1.37,0xfb421e,v*.37*alfa)
      if(!d.gece&&a.yutulan>120&&a.doluluk<.09) b.kart(this.bulut,e.x,e.y-e.r-49*s,400*s,67*s,ak,.9*alfa,0,.45)
    }
    if(d.i>0){
      for(let i=0;i<d.yildizlar.length;i++){
        const y=d.yildizlar[i], z=a.yildiz[i], dt=a.t-z.t
        const p=sin(t*3.1+y.x), r=y.r*(1+.057*p)*(z.t?1+.32*sin(dt*13)*Math.exp(-dt*3.9):1)
        const m=1+.027*sin(t*2.34+4*i)
        if(z.t) {
          b.isik(y.x,y.y,r*4.4,sari,(.47+.17*p)*alfa)
          b.kart(f.estrella,y.x,y.y,r*2.74,r*2.74,0xffdf80,1.42*alfa,.05*p,.2)
          b.isik(y.x,y.y,2.1*r,0xffb332,.69*alfa)
          b.isik(y.x,y.y,(3+dt*14)*r,ak,(1-yum(0,.8,dt))*alfa,1,1.1,-.24)
        }else {
          const kaynak=!!y.tur
          b.isik(y.x,y.y,r*2.76,kaynak?0x44d4ff:0xffc555,(kaynak?.52:.25)*alfa)
          const e=dik?2.65:2.51
          b.kart(this.bos,y.x,y.y+1.8*s*p,r*e*m,r*e,kaynak?0x85faff:0xffe5a4,alfa*(1+.084*p),.12*p,.3,false,0,0,d.i>=3?5:0)
          b.isik(y.x,y.y,r*.71,kaynak?0x34faff:0xffb333,alfa*(.59+.3*p),1)
        }
      }
    }
  }
}
