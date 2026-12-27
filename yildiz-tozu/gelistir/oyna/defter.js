import {kagit,yazi,tus,yol,isilti,noktala} from './kalem.js'
import {kis,yum,sin,kar} from './matematik.js'
import {textura} from './tabaka.js'
import {isim} from './duzen.js'
import {geceler} from './gece.js'
import {anaIz} from './izle.js'

export function ilkCizgi(c,W,a) {
  if(!a||!a.izler.length)return
  const p=anaIz(a.izler)
  const n=p.noktalar
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity
  for(const p of n) {
    x0=Math.min(x0,p.x);x1=Math.max(x1,p.x)
    y0=Math.min(y0,p.y);y1=Math.max(y1,p.y)
  }
  if(x1-x0<1)return
  const boy=Math.min(W*.407,675)
  const sx=boy/(x1-x0||1),sy=Math.min(sx,46/(y1-y0||1))
  c.save()
  c.translate(W*.5,555)
  c.rotate(-.056)
  c.lineWidth=kis(W/721,1.46,2.6)
  c.beginPath()
  for(let i=0;i<n.length;i++){
    const p=n[i]
    const x=(p.x-x0)*sx-boy*.5,y=(p.y-(y0+y1)*.5)*sy
    if(!i)c.moveTo(x,y)
    else c.lineTo(x,y)
    if(!i||i===n.length-1){
      c.save()
      c.fillRect(x-1,y-1,3.1,3.1)
      c.restore()
    }
  }
  c.globalAlpha=.74
  c.stroke()
  for(let i=0;i<=4;i++){
    const p=n[Math.floor(i*(n.length-1)/4)]
    const x=(p.x-x0)*sx-boy*.5,y=(p.y-(y0+y1)*.5)*sy
    noktala(c,x,y,i===4?3.4:2.5)
    if(i===0||i===3)isilti(c,x,y,W<1080?5:10,.94)
  }
  c.restore()
}
function baslik(yazi0) {
  const c=kagit(550,120,1.4)
  yazi(c,yazi0,275,60,{boy:38,en:505,tohum:148,kalin:.125,don:-.025})
  return textura(c)
}
// Hızlı ve yavaş çizilen vuruşları, tahtada kapladıkları mesafeye
// göre örnekle. Kalem kalktığında aradaki boşluk da korunur.
export function izleKur(a,w,h) {
  const sx=w/a.d.W,sy=h/1000
  const p=[],yildiz=[]
  let boy=0
  for(const iz of a.izler) {
    let once
    for(const v of iz.noktalar){
      const x=v.x*sx-w*.5,y=v.y*sy-h*.5
      if(once)boy+=Math.hypot(x-once.x,y-once.y)
      p.push(once={x,y,s:boy})
    }
  }
  const yol=[]
  if(boy>0)for(let i=0,j=1;i<128;i++){
    const s=i*boy/127
    while(j<p.length-1&&p[j].s<s)j++
    const v=p[j-1],u=p[j],k=kis((s-v.s)/(u.s-v.s||1))
    yol.push({x:kar(v.x,u.x,k),y:kar(v.y,u.y,k)})
  }
  a.d.yildizlar.forEach((v,i)=>yildiz.push({x:v.x*sx-w*.5,y:v.y*sy-h*.5,dolu:!!a.yildiz[i].t}))
  return {yol,yildiz}
}
export function defterKur() {
  const etiket=[isim.map(baslik),geceler.map(baslik)]
  const c=kagit(98,98,1.42)
  tus(c,'yenile',49,49,63)
  const yin=textura(c)
  const s=kagit(460,136,1.4)
  yol(s,'M19 60 C92 43 233 29 429 36 M29 64 Q184 44 261 40',3.1,.84)
  const cizgi=textura(s)
  return function(b,W,t,kayit,vurgulu,sure,el,gece){
    const alfa=yum(.2,1.16,sure)
    const s=kis(W/1260,.43,1)
    for(const q of kayit) {
      const z=q===vurgulu
      const k=z?1:(q.eksik?.64:.22)
      const e=Math.min(q.w*W,284)
      const x=q.x*W,y=q.y*1000
      const gecen=sure-.12-(q.i-1)*.234
      const f=z?(t*.65)%1:gecen/.984
      if(q.yol.length&&f>=0&&f<1) {
        const sol=yum(0,.15,f)*(1-yum(.73,1,f))
        for(let j=0;j<=6;j++){
          const p=q.yol[Math.round(kis(f-.024*j)*127)]
          b.isik(x+p.x,y+p.y,s*(j?23-2*j:57),j?0xffc45d:0xffecb5,sol*(j?.49-j*.063:1.82),j?0:1)
        }
      }
      for(const [j,p] of q.yildiz.entries()){
        const bas=gecen-.29*j
        const g=p.dolu?yum(0,.2,bas)*(1-yum(.23,.85,bas)):.36+.245*sin(t*4.13+q.i)
        if(g>0)b.isik(x+p.x,y+p.y,s*(p.dolu?39:54),p.dolu?0xffca6f:0xffac53,g*(p.dolu?.92:.84),0)
      }
      if(z||q.eksik) {
        const v=(.73+.25*sin(3.5*t+q.i))*k*alfa
        b.isik(x,y,e*.49,0xffd392,v*.34,0,1.58)
        b.kart(yin,x+.395*e,y-.09*e,e*.18,e*.18,0xffd986,k*alfa,-.1,.31)
      }
      if(z) {
        const u=kis(e*1.03,113,270)
        b.kart(etiket[+gece][q.i],x,y+q.h*448,u,u*.219,0xfff2d2,alfa,.0,.39)
        b.kart(cizgi,x,y+q.h*448+u*.156,u*.67,u*.18,0xffcd7c,.8*alfa,.0,.4)
      }
    }
  }
}
