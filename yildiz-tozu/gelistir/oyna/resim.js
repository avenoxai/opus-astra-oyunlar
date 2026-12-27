import {Kopru} from './kopru.js'
import {Parca} from './parca.js'
import {Yardim} from './yardim.js'
import {Yolculuk} from './yolculuk.js'
import firtina from '../varlik/firtina.webp'
import estrella from '../varlik/yildiz1.webp'
import kiyi from '../varlik/kiyi.webp'
import b0 from '../varlik/bulut0.webp'
import b1 from '../varlik/bulut2.webp'
import b2 from '../varlik/bulut3.webp'
import yildiz from '../varlik/yildiz0.webp'
import pusula from '../varlik/yildiz2.webp'
import ay from '../varlik/ay.webp'
import dolunay from '../varlik/dolunay.webp'
import {Ressam,resimler,textura} from './tabaka.js'
import {Isik,Izler} from './isik.js'
import {yazi,noktala,yol,kagit,isilti,yay,tus} from './kalem.js'
import {sin,cos,tam,pi,kis,rast,yum,kar} from './matematik.js'
export const yukle=()=>resimler({kiyi,b0,b1,b2,yildiz,pusula,ay,dolunay,estrella,firtina})
const ak=0xfff6dd, sari=0xffc459
function kapla(c){return textura(c)}
function baslik(gece=false) {
  const c=kagit(1040,360,1.55)
  c.save(); c.translate(520,171);c.rotate(-.045)
  const e=yazi(c,gece?'Gece dersi':'Yıldız tozu',0,-4,{boy:86,kalin:.132,en:899,tohum:51})
  c.globalAlpha=.86
  yol(c,`M ${-e*.41} 109 Q -88 78 ${e*.44} 97`,4.5)
  yol(c,`M ${-e*.426} 106 Q -86 81 ${e*.423} 96`,1.6)
  yol(c,'M-254 117 Q-144 105 -51 104',2.3,.85)
  isilti(c,e*.46,96,15,.96)
  c.restore()
  return kapla(c)
}
function rehber(d) {
  const {W,olcek:s,uc,son,dik,kilavuz}=d
  const c=kagit(W,1000,kis(1980/W,1,1.8))
  const L=Math.hypot(son.x-uc.x,son.y-uc.y)
  const n=Math.round(L/(31*s)),R=rast(342)
  for(let j=2;j<n-1;j++) {
    const a=kilavuz(j/n),b=kilavuz((j+.32+R()*.16)/n)
    yol(c,`M ${a.x} ${a.y} L ${b.x} ${b.y+R()*.9}`,(2.5+R())*s,.71+R()*.27)
  }
  const b=kilavuz(1),a=kilavuz(.98)
  c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(b.y-a.y,b.x-a.x));c.scale(s,s)
  yol(c,'M-23 -14 Q-14 -9 0 0 Q-12 2 -24 12',4.1,.9)
  c.restore()
  yay(c,uc.x,uc.y,24*s,.4,tam+.11,2.7*s,.9)
  yay(c,uc.x-2,uc.y+1,26*s,pi*.6,pi*1.42,1.5*s,.82)
  const p=d.kilavuz(dik?.57:.49)
  yazi(c,'Bir yol çiz',p.x+(dik?133*s:0),p.y-(dik?131:68)*s,{boy:(dik?31:27)*s,en:W*.385,don:dik?-.074:.061,kalin:.138,tohum:6})
  return kapla(c)
}
function gogunIzi(d,imza) {
  const {W,olcek:s,kaynak:q,ay:a}=d
  const c=kagit(W,1000,kis(1880/W,1,1.8)), R=rast(24)
  const say=Math.round(130*W/1720)
  for(let i=0;i<say;i++) {
    const x=W*(.035+.93*R()),y=100+670*R()
    if(Math.hypot(x-q.x,y-q.y)<q.r*1.4 || Math.hypot(x-a.x,y-a.y)<a.r*1.22)continue
    if(x>W*.26 && x<W*.735 && y<313)continue
    if(y>342&&y<735&&x>W*.23&&x<W*.72&&R()>.25) continue
    if(R()<.22) isilti(c,x,y,(3+R()*8)*s,.62+.33*R(),-.2+.4*R())
    else noktala(c,x,y,(.6+R()**2*2.3)*s,.48+.5*R())
  }
  // Kırık bir takımyıldız. Küçük noktalar mat bir çizgiyle bağlanır.
  if(imza)return kapla(c)
  const aralik=d.dik?.64:1
  for(const [x,y,pts] of [
    [W*.382,748,[[-118,1],[-73,13],[-31,-21],[-1,-6],[33,-28],[60,9],[102,-11]]]
  ]) {
    let pre
    for(const [i,[dx,dy]] of pts.entries()) {
      const a=x+dx*aralik*s,b=y+dy*aralik*s
      if(pre)yol(c,`M ${pre[0]} ${pre[1]} L ${a} ${b}`,1.5*s,.53)
      noktala(c,a,b,(i===1||i===4?4:2.4)*s,.9)
      if(i===1||i===4) isilti(c,a,b,11*s,.86,-.15)
      pre=[a,b]
    }
  }
  return kapla(c)
}
function dugme(ad) {
  const c=kagit(74,74,2)
  tus(c,ad,37,37,52)
  return kapla(c)
}
export function tuslar(d) {
  const {W,dik,olcek:s}=d
  const boy=(dik?100:64)*s
  const y=boy*.83+(d.i?(dik?18:6):68)
  const a=[{ad:'ses',x:W-boy*.95,y,boy},{ad:'geri',x:W-boy*2.14,y,boy}]
  if(d.tek||d.gece)a.push({ad:'tahta',x:boy*.95,y,boy})
  return a
}
export class Resim {
  constructor(r,depo,d) {
    this.r=r;this.f=depo;this.dunya=new Yolculuk()
    this.b=new Ressam(r,d.W)
    this.isik=new Isik(r);this.izler=new Izler(r)
    this.ad=[baslik(),baslik(true)];this.yardim=new Yardim();this.kopru=new Kopru()
    this.parca=new Parca()
    const al=kagit(2,2);al.fillRect(0,0,2,2);this.duz=kapla(al)
    this.e={ses:dugme('ses'),sus:dugme('sus'),geri:dugme('geri'),tahta:dugme('tahta')}
    this.boyut(d)
  }
  boyut(d) {
    this.d=d
    this.b.boyut(d.W)
    this.gok?.dispose(); this.ipucu?.dispose()
    if(!d.i){this.gok=gogunIzi(d,this.ozel);this.ipucu=rehber(d)}
    const R=rast(103)
    this.piril=Array.from({length:26},()=>[R(),R()*tam,R(),R()])
  }
  perdele(W,alfa) {
    const b=this.b
    b.basla();b.konum()
    b.kart(this.duz,W*.5,500,W+2,1002,0x000000,alfa,0,0)
    b.bitir()
  }
  ciz(a,{t,sus,el,k=1,x=0,y=0,alfa=1,tuslarAcik=true}){
    const {W,olcek:s,ay,kaynak:q,dik}=a.d
    const b=this.b,f=this.f
    const dol=a.doluluk,son=a.doldu?a.t-a.doldu:0
    const isik=yum(.02,1,dol)
    b.basla();b.konum(k,x,y)
    // Tozlu kıyı çizimi ve bulutlar.
    if(!a.d.i) {
    const kiyiW=Math.max(865,W*1.03),kiyiH=kiyiW*.182
    this.kopru.ciz(b,a,alfa,el.basili)
    b.kart(f.kiyi,W*.5,924-kiyiH*.459,kiyiW,kiyiH,0xe9eddf,alfa*(.47+.2*isik),0,.32)
    b.kart(this.gok,W*.5,500,W,1000,ak,.7*alfa,0,.45)
    b.kart(f.b0,W*.054+6*sin(t*.24),187,s*294,s*127,ak,.52*alfa,.01,.42)
    b.kart(f.b1,W*.921+4*cos(t*.16),457,s*351,s*146,ak,.5*alfa,-.027,.38)
    b.kart(f.b2,W*.1+4*sin(t*.15),580,s*174,s*94,ak,.31*alfa,-.012,.44)
    const titleW=Math.min(849,W*(dik?.86:.52))*(a.d.gece?.86:1)
    b.kart(this.ad[a.d.gece?1:0],W*.5,dik?(a.d.gece?194:181):207,titleW,titleW*.346,a.d.gece?0xd3f6ff:ak,1.24*alfa,0,.5)
    if(a.d.gece)this.dunya.arkada(b,f,a,t,alfa)
    } else {
      this.dunya.arkada(b,f,a,t,alfa)
    }
    const gs=1+.038*sin(t*3.3),sr=q.r*2.926*gs
    b.isik(q.x,q.y,s*243,0xffab37,.49*alfa)
    b.isik(q.x,q.y,s*100,0xffb42e,.82*alfa)
    b.kart(f.yildiz,q.x,q.y,sr,sr,0xffd879,1.45*alfa,sin(t*1.25)*.047,.21)
    b.isik(q.x,q.y,s*86,0xffed8a,.98*alfa,1,.94)
    for(let u=0;u<a.d.aylar.length;u++) {
      const ay=a.d.aylar[u], dol=a.oran(u)
      const ar=ay.r*(1+.015*sin(t*3.2)*dol+.101*Math.exp(-son*4)*sin(son*12))
      b.isik(ay.x,ay.y,ar*3.1,sari,(.13+.69*dol)*alfa)
      b.kart(f.ay,ay.x,ay.y,ar*2.44,ar*2.44,0xffdf8e,1.19*alfa*(1-yum(.01,.74,dol)),.32,.2)
      b.kart(f.dolunay,ay.x,ay.y,ar*2.06,ar*2.06,0xffd277,alfa*yum(0,.24,dol),0,.11,false,dol,0xffedc9,2)
      b.isik(ay.x+ar*.34,ay.y+ar*.19,ar*1.44,sari,(.13+dol*.13)*alfa)
    }
    for(let j=0;j<this.piril.length;j++){
      const [x0,u,r,e]=this.piril[j]
      const l=j<13?q:(a.d.es&&j%2?a.d.es:ay),an=u+t*(j%2?1:-1)*.26
      const rr=(.92+x0*.68)*l.r
      const v=(.5+.5*sin(t*(1.9+e)+u))**3
      b.isik(l.x+rr*cos(an),l.y+rr*sin(an),s*(11+24*r),0xffe4a1,v*(j<13?.85:.58+.62*dol)*alfa,1,.82)
    }
    const guide=!a.d.i&&!a.d.gece?((!a.izler.length?1:1-yum(0,.27,a.ilk===null?0:a.t-a.ilk))+(a.izler.length&&!a.doldu&&!el.basili?.68*yum(4.6,6,a.t-Math.max(a.sonCizgi,a.sonBasari)):0))*alfa:0
    if(guide>.001) {
      b.kart(this.ipucu,W/2,500,W,1000,ak,guide*(.83+.09*sin(t*2.3)),0,.48)
      const g=this.d.kilavuz(kis((t%3.25-.5)/1.84))
      b.isik(g.x,g.y,42*s,0xffdd92,.79*guide,1)
      b.isik(this.d.uc.x,this.d.uc.y,(62+15*sin(4*t))*s,0xffd97b,.47*guide)
    }
    b.bitir()
    this.izler.ciz(a,W,k,x,y,alfa)
    this.isik.ciz(a,W,k,x,y,alfa)
    b.basla();b.konum()
    if(tuslarAcik) for(const p of tuslar(a.d)) {
      if(p.ad==='geri'&&!a.izler.length)continue
      const tint=Math.hypot(p.x-el.x*W,p.y-el.y*1000)<p.boy*.6
      b.kart(this.e[p.ad==='ses'&&sus?'sus':p.ad],p.x,p.y,p.boy,p.boy,ak,alfa*(tint?1:.73),-.032,.45)
    }
    if(tuslarAcik&&a.d.gece)this.parca.ciz(b,a,el,t,alfa*yum(.82,.986,k))
    if(tuslarAcik)this.yardim.ciz(b,a,el,t,tuslar(a.d))
    if(son>0)for(const ay of a.d.aylar)b.isik(ay.x*k+x,ay.y*k+y,ay.r*(1.5+son*5),0xffde7c,alfa*1.45*(1-yum(.1,1.24,son)))
    b.bitir()
  }
}
