import {kagit,noktala,isilti} from './kalem.js'
import {textura} from './tabaka.js'
import {kis,yum,kar,rast} from './matematik.js'

// Sağdan veya soldan gidilen en uzun kesintisiz geçişi bul.
// Ayakları, kabloları ve lambaları doğrudan bu vuruşun altına kur.
function tabliye(iz,s) {
  const n=iz.noktalar
  if(n.length<4)return
  let bas=0,tepe=0,yon=0,sol=0,sag=0,uzun=0
  for(let j=1;j<n.length;j++){
    const dx=n[j].x-n[tepe].x
    if(yon*dx< -21*s) {
      bas=tepe;tepe=j;yon=-yon
    }else if(!yon||dx*yon>0){
      if(!yon&&Math.abs(dx)>2*s)yon=Math.sign(dx)
      tepe=j
    }
    if(Math.abs(n[tepe].x-n[bas].x)>uzun){
      uzun=Math.abs(n[tepe].x-n[bas].x)
      sol=bas;sag=tepe
    }
  }
  if(uzun<201*s)return
  const p=n.slice(sol,sag+1)
  if(p[0].x>p.at(-1).x)p.reverse()
  const x0=p[0].x,x1=p.at(-1).x
  const e=[p[0]]
  for(const a of p)if(a.x>e.at(-1).x+.21)e.push(a)
  const y=(x)=>{
    let l=0,h=e.length-1
    while(l+1<h) {
      const i=(l+h)>>1
      if(e[i].x>x)h=i;else l=i
    }
    return kar(e[l].y,e[h].y,kis((x-e[l].x)/(e[h].x-e[l].x)))
  }
  return {x0,x1,en:x1-x0,y}
}
function yap(k,d) {
  const s=d.olcek,{x0,x1,en,y}=k
  const W=d.W
  const R=rast(85)
  const c=kagit(W,1000,kis(2140/W,1,1.68))
  c.globalCompositeOperation='lighter'
  const red='#f50000',yesil='#00ff00',mavi='#0000ff'
  const boy=kis((d.dik?.331:.195)*en,115*s,198*s)
  const acik=kar(.208,.237,R())
  const a=x0+en*acik,b=x1-en*(acik+.012)
  const tek=(x,h,u,g,l,z,t=red)=>{
    c.strokeStyle=t;c.lineWidth=Math.max(.65,l*s);c.globalAlpha=z
    c.beginPath()
    c.moveTo(x,h)
    c.quadraticCurveTo((x+u)*.5+(R()-.5)*s*1.3,(h+g)*.5+(R()-.5)*s*1.32,u,g)
    c.stroke()
  }
  const iz=(x,h,u,g,l,z=1)=>{
    tek(x,h,u,g,l,z*.72)
    tek(x-1*s,h+.1,u-.44*s,g+.2,.72*l,.32*z)
  }
  const isik=(x,h,r=1)=>{
    c.fillStyle=mavi
    noktala(c,x,h,2.5*s*r,1)
    noktala(c,x,h,4.1*s*r,.35)
    isilti(c,x,h,9*s*r,.75)
    noktala(c,x,h,12*s*r,.17)
  }
  const ya=y(a),yb=y(b)
  const hA=Math.min(ya-41*s,Math.max(276,ya-boy)),hB=Math.min(yb-41*s,Math.max(276,yb-boy))
  function ayak(x,h,ust) {
    const z=s*kar(.86,1.08,R()),w=z*12.5
    const su=Math.min(911,Math.max(h+44*z,884+R()*13))
    const olcek=1-yum(678,890,h)
    for(let i=-1;i<=1;i+=2){
      const u=x+i*w*.47,v=x+i*w*.97
      iz(u,ust-9*z,v,su,3.1,.92)
      iz(u+i*z*2.9,ust-9*z,v+i*z*3.2,su,1.45,.78)
      iz(u,ust-9*z,u+i*z*2.9,ust-9*z,2.1,.91)
      c.fillStyle=yesil
      for(let j=1;j<=21;j++){
        const p=j/21,g=kar(ust,su,p)
        noktala(c,kar(u,v,p),g,1.1*z,.35+R()*.59)
      }
      isik(u,ust-9*z,.84)
    }
    for(const m of [ust+4*z,kar(ust,h,.47),h+24*z,su-18*z]) {
      const v=kar(6,11,(m-ust)/(su-ust))*z
      iz(x-v,m,x+v,m,2)
      iz(x-v,m+4*z,x+v,m+4*z,1.4,.81)
    }
    const v=z*21
    for(let i=-1;i<=1;i+=2){
      iz(x+i*v,su-9*z,x+i*v,su+4*z,2.4,olcek)
      iz(x+i*v*.42,su-18*z,x+i*v,su-9*z,2.6,olcek)
    }
    iz(x-v,su+4*z,x+v,su+4*z,2.7,olcek)
    iz(x-v,su-9*z,x+v,su-9*z,2,.78*olcek)
    for(let j=0;j<18;j++){
      const r=R(),g=su+(7+35*r)*z,u=x+(R()-.5)*87*z
      iz(u,g,u+z*(6+R()*39),g+z*(R()-1),1+R(),olcek*.39)
    }
  }
  function tel(x) {
    if(x<a){
      const u=(a-x)/(a-x0)
      return kar(hA,y(x0),Math.pow(u,.635))
    }
    if(x>b) {
      const u=(x-b)/(x1-b)
      return kar(hB,y(x1),Math.pow(u,.69))
    }
    const u=(x-a)/(b-a)
    return kar(hA,hB,u)+4*u*(1-u)*boy*.72
  }
  const say=Math.round(en/(21*s))
  for(let j=0;j<say;j++){
    const x=x0+en*j/say,u=x0+en*(j+1)/say,h=y(x),g=y(u)
    if(h>858||g>858||h<110||g<110)continue
    iz(x,h+12*s,u,g+12*s,2.4,.91)
    iz(x,h+17*s,u,g+17*s,1.3,.63)
    iz(x,h+7*s,u,g+17*s,1.32,.72)
    iz(x,h+7*s,x,h+17*s,1.5,.69)
    if(j&&x>x0+4*s&&x<x1-3*s){
      const ty=Math.min(h,tel(x))
      if(ty<h-9*s)iz(x,ty,x,h-5*s,1.6,.77)
      isik(x,h+11*s,.54+R()*.48)
      if(j%3===1)isik(x,ty,.68)
    }
    let px=x,py=Math.min(h,tel(x))
    for(let i=1;i<=3;i++){
      const xx=kar(x,u,i/3),yy=Math.min(y(xx),tel(xx))
      iz(px,py,xx,yy,2.51,1)
      tek(px,py-4*s,xx,yy-4*s,.94,.67)
      px=xx;py=yy
    }
  }
  ayak(a,ya,hA);ayak(b,yb,hB)
  return textura(c)
}
export class Kopru {
  ciz(b,m,alfa,basili){
    const d=m.d
    if(m.doluluk<.034||!m.izler.length)return
    const kademe=Math.floor(m.doluluk*5)
    if((this.kare!==m.kare||this.son!==m||this.w!==d.W||kademe!==this.kademe)&&(!basili||m.doldu)){
      let sec=null,asil=null
      for(const iz of m.izler){
        if(iz.giden<12)continue
        const kat=tabliye(iz,d.olcek)
        if(kat&&kat.en>=d.W*.17&&(!sec||iz.giden>asil.giden||iz.giden===asil.giden&&kat.en>sec.en)){sec=kat;asil=iz}
      }
      if(this.w!==d.W||asil!==this.asil||asil?.noktalar.length!==this.adet||asil?.bukum!==this.bukum){
        this.doku?.dispose()
        this.doku=sec&&yap(sec,d)
        this.bas=m.t
        this.asil=asil;this.adet=asil?.noktalar.length;this.bukum=asil?.bukum
      }
      this.kare=m.kare;this.son=m;this.w=d.W;this.kademe=kademe
    }
    if(!this.doku||this.son!==m||this.asil?.bukum!==this.bukum)return
    const g=kis(m.doluluk+.015),p=kis((m.t-this.bas)*.837)
    const r=kis(p*.82+g*.66)
    b.kart(this.doku,d.W*.5,500,d.W,1000,0xffefca,.77*alfa,0,.47,false,r,0xffab38,4)
  }
}

