// Geometrik el yazısını ve kısa resim vuruşlarını tek kanallı tebeşir izine döker.
import {diz} from '../../referans/tebesir/src/yazi/yazi.js'
import {tam,sin,cos,kis,rast} from './matematik.js'

const harfler=new Map()
function yaziBul(metin,tohum) {
  const key=metin+'#'+tohum
  if(harfler.has(key))return harfler.get(key)
  const yazi=diz(metin,{boy:1,egim:.158,titreme:.85,tohum,hizala:'orta'})
  if(harfler.size>150) harfler.clear()
  harfler.set(key,yazi)
  return yazi
}
export function kagit(w,h,oran=1) {
  const el=document.createElement('canvas')
  el.width=Math.ceil(w*oran);el.height=Math.ceil(h*oran)
  const c=el.getContext('2d')
  c.scale(el.width/w,el.height/h)
  c.fillStyle='#000'; c.fillRect(0,0,w,h)
  c.fillStyle=c.strokeStyle='#fff';c.lineCap=c.lineJoin='round'
  return c
}
export function yol(c,d,w=1,a=1) {
  c.save(); c.globalAlpha*=kis(a); c.lineWidth=w
  const p=new Path2D(d)
  c.stroke(p)
  c.restore()
}
export function noktala(c,x,y,r,a=1) {
  c.save();c.globalAlpha*=kis(a);c.beginPath();c.arc(x,y,r,0,tam);c.fill();c.restore()
}
// Vuruşun içi yoğun, kenarında fırçadan kaçan kuru taneler.
export function ciz(c,x,y,a,b,w=5,k=1,R=Math.random,toz=1) {
  const dx=a-x,dy=b-y,l=Math.hypot(dx,dy)
  const f=w*.5
  c.globalAlpha=kis(k*.81)
  c.beginPath(); c.moveTo(x,y); c.lineTo(a,b); c.lineWidth=w; c.stroke()
  if(!toz||l<.05)return
  const u=-dy/l,v=dx/l
  const n=toz*Math.ceil(l*w*.24)
  for(let j=0;j<n;j++) {
    const t=R(),m=(R()<.5?1:-1)*f*(.58+R()**2*.97+(R()<.07?2.1*R():0))
    const s=.3+Math.sqrt(w)*.4*R()
    c.globalAlpha=kis(k*(R()*.74+.23))
    c.fillRect(x+t*dx+u*m-s*.5,y+t*dy+v*m-s*.5,s,s)
  }
  if(R()>.51) {
    const z=(R()-.5)*w*1.24
    c.globalAlpha=k*.35
    c.lineWidth=.28+f*R()*.34
    c.beginPath();c.moveTo(x+u*z,y+v*z);c.lineTo(a+u*z,b+v*z);c.stroke()
  }
}
export function yazi(c,metin,x,y,{boy=24,en=Infinity,kalin=.111,don=0,tohum=15,alfa=1,toz=1,oran=1,zamanli=false}={}) {
  const {kutu:k,vurus,en:e,sure,uc}=yaziBul(metin,tohum)
  let olcek=Math.min(boy,en/e)
  c.save();c.translate(x,y); c.rotate(don)
  const x0=(k.x0+k.x1)/2, y0=(k.y0+k.y1)/2
  const R=rast(tohum*301)
  for(const v of vurus) {
    for(let j=1;j<v.x.length;j++) {
      if(v.t[j]>sure*oran) break
      const w=Math.max(1,olcek*kalin*(v.k[j]+v.k[j-1])*.5)
      if(zamanli){
        const adim=Math.round(8+240*(v.t[j]+v.t[j-1])/(2*sure))
        c.strokeStyle=c.fillStyle='rgb(255,0,'+adim+')'
      }
      ciz(c,(v.x[j-1]-x0)*olcek,(y0-v.y[j-1])*olcek,(v.x[j]-x0)*olcek,(y0-v.y[j])*olcek,w,alfa*v.p[j],R,toz)
    }
  }
  c.restore()
  if(zamanli)return oran=>{
    const v=uc(kis(oran)*sure)
    const dx=(v.x-x0)*olcek,dy=(y0-v.y)*olcek
    return {x:x+dx*cos(don)-dy*sin(don),y:y+dx*sin(don)+dy*cos(don),basili:!!v.temas,z:v.z,hiz:v.hiz}
  }
  return e*olcek
}
export function isilti(c,x,y,r,a=1,don=0) {
  c.save();c.globalAlpha*=a;c.translate(x,y);c.rotate(don);c.scale(r,r)
  c.beginPath();c.moveTo(0,-1.35)
  c.quadraticCurveTo(.1,-.12,1,0);c.quadraticCurveTo(.1,.07,0,1.35)
  c.quadraticCurveTo(-.09,.13,-1,0);c.quadraticCurveTo(-.14,-.08,0,-1.35)
  c.fill();c.restore()
}
export function yay(c,x,y,r,bas,son,w=1.8,a=1) {
  c.save();c.globalAlpha*=a;c.beginPath();c.arc(x,y,r,bas,son);c.lineWidth=w;c.stroke();c.restore()
}
export function tus(c,ad,x,y,boy) {
  c.save();c.translate(x,y);c.scale(boy/52,boy/52)
  if(ad==='ses'||ad==='sus') {
    yol(c,'M-21 -7 L-12 -7 L-2 -16 Q0 -17 0 -13 L0 16 Q-1 18 -12 7 L-21 7 Z',3.2)
    if(ad==='ses') {
      yol(c,'M8 -8 Q15 0 8 8 M14 -15 Q27 -2 15 15',3.3)
    }else yol(c,'M8 -6 L21 7 M21 -7 L9 7',3.1)
  } else if(ad==='geri') {
    yol(c,'M-5 -20 Q-11 -12 -19 -7 Q-14 -5 -6 3 M-19 -7 C16 -16 30 11 4 16 Q-5 17 -12 12',3.2)
  } else if(ad==='yenile') {
    yol(c,'M18 -18 L19 -3 L5 -6 M19 -3 C12 -24 -17 -21 -17 -1 C-17 19 7 22 16 11',3.1)
  } else if(ad==='tahta') {
    yol(c,'M-5 -15 Q-12 -8 -22 0 L-4 14 M-20 0 Q-4 -1 17 -2 M12 -14 L21 -14 L21 13 L13 13',3.1)
  }
  c.restore()
}
