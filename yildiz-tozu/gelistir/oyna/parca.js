import {kagit,yazi,yol,noktala,yay} from './kalem.js'
import {kis,sin,yum,rast} from './matematik.js'
import {textura} from './tabaka.js'
import {sozler} from './gece.js'

function yaziKarti(z){
  const c=kagit(750,136,1.15)
  yazi(c,z,375,66,{boy:43,en:708,kalin:.127,don:-.04,tohum:37})
  return textura(c)
}

// Tebeşir gövdesi, kalan çizim mesafesi ile aynı oranda kısalır.
function kalem(dolu) {
  const c=kagit(300,64,1.5),R=rast(297)
  yol(c,'M22 14 Q116 11 277 14 C291 14 294 46 278 48 Q106 50 22 47 C7 45 7 16 22 14 Z',4)
  if(dolu){
    c.globalAlpha=.86
    c.beginPath()
    c.moveTo(23,19);c.lineTo(278,18)
    c.bezierCurveTo(289,18,290,43,277,44);c.lineTo(23,42)
    c.bezierCurveTo(13,40,13,20,23,19)
    c.fill()
    for(let j=0;j<130;j++)noktala(c,16+R()*269,11+39*R(),.98+1.5*R(),R())
  }else {
    for(let i=0;i<3;i++){
      const x=84+i*66
      yol(c,'M'+x+' 6 l-1 11',2.94,.88)
    }
    yay(c,19,30,10,-1.6,1.33,1.52)
  }
  return textura(c)
}
export class Parca {
  constructor(){
    this.soz=sozler.map(yaziKarti)
    this.bitik=yaziKarti('Tebeşir bitti')
    this.yak=yaziKarti('Yıldızları yak')
    this.bos=kalem(false)
    this.dolu=kalem(true)
  }
  ciz(b,a,el,t,alfa=1) {
    const d=a.d,{W,olcek:s,dik}=d
    const x0=(dik?167:118)*s,y=d.i?(dik?58:62):dik?108:128
    const w=(dik?164:194)*s
    const h=w*.213
    const x=x0+w*.5
    const k=a.tebesir
    const son=a.t-Math.max(a.sonCizgi,a.sonBasari,a.sonSil)
    const zaman=1-yum(.27,1.46,a.ilk===null?0:a.t-a.ilk)
    const yok=k<=0&&!el.basili
    const ikaz=1-yum(.41,1.22,a.t-a.uyari)
    const bitti=yok?Math.max(yum(1.51,2.86,son),ikaz):0
    const tit=ikaz*3*sin(t*68)*s
    const renk=k<.13?0xff9c70:k<.31?0xffd484:0xc9f5fe
    b.kart(this.bos,x+tit,y,w,h,renk,.78*alfa,-.043,.48)
    b.kart(this.dolu,x+tit,y,w,h,renk,alfa,-.043,.59,false,k,0,6)
    if(k<.28)b.isik(x0+k*w,y,55*s,renk,alfa*(.41+.27*sin(7*t)))
    let op=alfa*zaman,metin=this.soz[d.i]
    let u=d.i?(dik?524:522)*s:394*s,px=W*.5,py=d.i?137:343
    if(d.i===0){
      if(dik){py=277;px=W*.51}
    }else if(d.i===1||d.i===6){
      u=(dik?382:514)*s
      px=W*(dik?.259:.26);py=dik?163:148
    }else if(d.i===3)px=.465*W
    if(bitti>.003||a.doluluk===1&&a.eksik){
      metin=bitti>.01?this.bitik:this.yak
      op=alfa*(bitti>.01?bitti:1)
      u=(dik?431:485)*s
      px=.5*W;py=d.i===6?728:885
      if(d.i===2)px=.39*W
    }
    if(op>.001)b.kart(metin,px,py,u,u*.181,bitti>.01?0xffc28f:0xd7f7fc,op,0,.52)
    if(a.doluluk===1&&a.eksik){
      for(let i=0;i<a.yildiz.length;i++)if(!a.yildiz[i].t) {
        const q=d.yildizlar[i]
        b.isik(q.x,q.y,q.r*(2.8+.52*sin(5*t)),q.tur?0x44f4ff:0xffbd50,alfa*(.54+.41*sin(5*t)))
      }
    }
  }
}
