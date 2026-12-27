import * as T from 'three'
import {grup,ekle,mal,tohumlu,cubuk,kirp,TAU} from './bicim.js'

const {sin,cos,sqrt}=Math
const V=T.Vector3
export function yaprakDeseni(){
  const c=document.createElement('canvas')
  c.width=c.height=1024
  const ctx=c.getContext('2d'),r=tohumlu(512)
  function yaprak(x,y,b,a,ton){
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(b,b)
    ctx.beginPath()
    ctx.moveTo(0,0)
    for(let i=0;i<18;i++){
      const u=i/17
      const f=(.77+.24*r())*(i%2?.69:.98)
      const x=(2*u-1)*1.99
      const rr=.68*sqrt(Math.max(0,1.-.9*(u*2-1)**2))*f
      ctx.lineTo(rr*sin(x),-.39-rr*cos(x))
    }
    ctx.closePath()
    const g=ctx.createLinearGradient(-.41,-.3,.23,-.62)
    g.addColorStop(0,'rgb('+ton+','+(ton*.78)+',117)')
    g.addColorStop(.6,'rgb('+(ton*.73)+','+(ton*.68)+',95)')
    g.addColorStop(1,'rgb('+(ton*.91)+','+ton+',188)')
    ctx.fillStyle=g;ctx.fill()
    ctx.strokeStyle='rgba(255,255,180,.54)';ctx.lineWidth=.021
    ctx.beginPath();ctx.moveTo(0,.14);ctx.lineTo(.0,-.82)
    ctx.moveTo(0,-.14);ctx.lineTo(.32,-.54)
    ctx.moveTo(0,-.14);ctx.lineTo(-.32,-.54);ctx.stroke()
    ctx.restore()
  }
  function dal(x,y,a,l,d){
    const x2=x+l*sin(a),y2=y-l*cos(a)
    ctx.lineWidth=3.5*d
    ctx.strokeStyle='rgba(128,102,79,.96)'
    ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x2*.37+x*.63+6,y*.47+y2*.53,x2,y2);ctx.stroke()
    if(d>1){
      for(let k=-2;k<=2;k++){
        const t=1.-Math.abs(k)*.21
        dal(x+(x2-x)*t,y+(y2-y)*t,a+k*.63+r()*.17,l*(.51+.16*r()),d-1)
      }
    }else{
      for(let k=-3;k<=3;k++){
        const t=1.-Math.abs(k)*.21
        yaprak(x+(x2-x)*t,y+(y2-y)*t,26+r()*33,a+k*.61+(r()-.5)*.52,119+Math.floor(r()*133))
      }
    }
  }
  for(let k=0;k<4;k++){
    ctx.save();ctx.translate((k%2)*512,Math.floor(k/2)*512)
    ctx.beginPath();ctx.rect(4,4,504,504);ctx.clip()
    dal(257,506,(r()-.5)*.094,204+40*r(),3)
    ctx.restore()
  }
  return ctx.getImageData(0,0,1024,1024).data
}

export function cinar(uzak=false){
  const r=tohumlu(978)
  const g=grup(),bark=mal(0x775942,.9,0,'kabuk')
  const yap=mal(0xffffff,.95,0,'cinar')
  const p=[],uv=[],n=[],c=[],ix=[]
  const ton=[0xa7af36,0x5d8423,0x809f44,0x466b35,0x97a239,0x96ad36,0x4e7526].map(x=>new T.Color(x))
  const ust=new V(0,1,0)
  function demet(o,v,w,b){
    const yat=new V().crossVectors(v,ust)
    if(yat.lengthSq()<.003)yat.set(1,0,0)
    yat.normalize().applyAxisAngle(v,(r()-.5)*2.1)
    const a=new V().crossVectors(yat,v)
    if(a.y<0)a.negate()
    const renk=ton[Math.floor(r()*ton.length)].clone().multiplyScalar(.73+r()*.61)
    const u=Math.floor(r()*2)*.5+.004, y=Math.floor(r()*2)*.5+.004
    const ilk=p.length/3
    for(const [ex,ey] of [[-1,0],[1,0],[-1,1],[1,1]]){
      const t=o.clone().addScaledVector(v,b*ey).addScaledVector(yat,ex*w*.5)
      const N=t.clone().sub(new V(0,3.5,0)).normalize().multiplyScalar(.68).addScaledVector(a,.32)
      N.y+=.35;N.normalize()
      p.push(t.x,t.y,t.z)
      n.push(N.x,N.y,N.z)
      uv.push(u+.246*(1+ex),y+.492*(1-ey))
      const shade=.75+.25*ey
      c.push(renk.r*shade,renk.g*shade,renk.b*shade)
    }
    ix.push(ilk,ilk+1,ilk+2,ilk+2,ilk+1,ilk+3)
  }
  const A=new V(0,-.04,0),B=new V(.08,1.21,.03),C=new V(-.02,2.3,.08),D=new V(.1,3.42,.15)
  cubuk(g,bark,A,B,.218,uzak?5:12,.148)
  cubuk(g,bark,B,C,.15,uzak?5:10,.122)
  cubuk(g,bark,C,D,.124,uzak?5:9,.08)
  if(!uzak)for(let i=0;i<5;i++){
    const a=1.256*i
    cubuk(g,bark,new V(.32*sin(a),.015,.32*cos(a)),new V(.12*sin(a),.34,.12*cos(a)),.091,5,.061)
  }
  for(let i=0;i<10;i++){
    const t=(i+.5)/10,u=2.4*i
    const a=new V(.04,1.65+1.67*t,.073)
    const k=.83-t*.35
    const b=new V(sin(u)*k,2.47+t*1.28,cos(u)*k)
    const x=1.57-.91*t
    const d=new V(sin(u+.28)*x,2.89+t*1.67,cos(u+.28)*x)
    cubuk(g,bark,a,b,.101-.055*t,uzak?4:7,.055)
    cubuk(g,bark,b,d,.061,uzak?4:6,.026)
    for(let j=-1;j<=1;j++){
      const H=u+j*1.36+r()*.26
      const v=new V(.58*sin(H),.17+r()*.43,.58*cos(H))
      const h=d.clone().add(v)
      if(!uzak)cubuk(g,bark,d,h,.031,5,.009)
      const nb=uzak?3:8
      for(let l=0;l<nb;l++){
        const phi=l/nb*TAU+r()*.3
        const o=h.clone().lerp(d,.13+r()*.69)
        const gr=new V(sin(phi),r()*2.-.76,cos(phi)).normalize()
        const gen=uzak?1.55:.96
        demet(o,gr,gen*(.79+.49*r()),gen*(.87+r()*.5))
      }
    }
  }
  const ge=new T.BufferGeometry()
  ge.setAttribute('position',new T.Float32BufferAttribute(p,3))
  ge.setAttribute('normal',new T.Float32BufferAttribute(n,3))
  ge.setAttribute('color',new T.Float32BufferAttribute(c,3))
  ge.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  ge.setIndex(ix)
  ekle(g,ge,yap)
  return g
}
