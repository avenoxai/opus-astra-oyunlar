import {kagit,noktala,yol,yay,isilti} from './kalem.js'
import {textura} from './tabaka.js'
import {rast,kis,yum,sin,cos,pi,tam} from './matematik.js'

export function gecitKur() {
  const c=kagit(280,280,1.5), R=rast(786)
  c.translate(140,140)
  for(let i=0;i<6;i++) {
    const a=tam*i/6
    yay(c,0,0,95+R()*3,a+.092,a+.989,5,.88)
    yay(c,1,-1,90+R()*2,a+.05,a+.72,1.5,.87)
    yay(c,0,.6,107,a,a+.51,2,.75)
    isilti(c,cos(a)*101,sin(a)*101,8,.94,a)
    c.save();c.rotate(a)
    yol(c,'M35 -2 Q33 -34 2 -55 Q-7 -61 -13 -64',2.4,.74)
    c.restore()
  }
  for(let i=0;i<372;i++) {
    const a=R()*tam,r=65+60*R()
    noktala(c,cos(a)*r,sin(a)*r,.55+R()**2*1.66,.3+R()*.61)
  }
  const kap=textura(c)
  return (b,ok,a,t,alfa)=>{
    const d=a.d, g=1-yum(.04,.33,a.t-a.sonKapi)
    for(let i=0;i<2;i++){
      const q=d.kapi[i],faz=t*.77+.54*sin(t*.3),yon=i?-1:1
      b.isik(q.x,q.y,q.r*2.87,0x35ceff,alfa*(.31+.27*g))
      b.kart(kap,q.x,q.y,q.r*2.85,q.r*2.85,0x68efff,alfa*(.91+.07*sin(2*t)),yon*faz,.48)
      b.kart(kap,q.x,q.y,q.r*2.22,q.r*2.22,0x85deff,alfa*(.32+.26*g),-yon*faz*1.24,.38)
      for(let j=0;j<8;j++) {
        const p=((t*.61+j*.123)%1), ang=1.58*j+1.7*yon*p, r=q.r*(i?.12+p*.91:1-p*.92)
        b.isik(q.x+cos(ang)*r,q.y+sin(ang)*r,q.r*(.34+.29*g),0xb0f7ff,alfa*sin(pi*p),1,1,ang)
      }
      const op=alfa*(.8+.18*cos(t*4))*(1-.94*g)
      b.kart(ok,q.x,q.y+d.yon*(i?.31:-.15)*q.r+sin(t*4)*.082*q.r,q.r*.98,.64*q.r,0xc5f8ff,op,d.yon>0?pi:0,.41)
    }
  }
}
