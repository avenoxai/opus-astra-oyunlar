import {gezegenKur} from '../gezegen/index.js'
import {delikKur} from '../delik/index.js'
import {hatiraKur} from '../delik/hatira.js'
import {kis,yum,kar,sin,cos,yum5} from './matematik.js'

// İki ölçek birbirine bağlanıyor. Kamera, toz girdabını izleyerek aynı
// gezegenin halkasına dalıyor. Mercek, göğün o karedeki halini büküyor.
export function yildizlarKur(r,sema,esik) {
  const gezegen=gezegenKur(r)
  const delik=delikKur(r)
  const hatira=hatiraKur(r)
  const kon={x:0,y:0,r:1,don:0}
  let yut=0,t0=0,onceX=.505,onceY=.637
  function gok(t,x,y,{alt=false,hiz=0,donus=0,gecis=1,soluk=.03}={}) {
    sema.ciz({t,x,y,hedef:alt?esik.once:null,gecis,hiz,donus,soluk})
  }
  function halka(t,d,k=1,ucus=0,izler=null){
    const q=d.devi
    const x=kar(.575,q.x/d.W,k),y=kar(.352,q.y*.001,k)
    const yaricap=q.r*.001*kar(.035,1,k)
    gezegen.ciz({t:t-t0,x,y,yaricap,gece:d.gece,don:(d.gece?.489:-.316)+.055*sin((t-t0)*.256),egim:(d.gece?.26:.34)+.09*sin((t-t0)*.175),alfa:yum(.015,.21,k),ucus,izler})
  }
  function mercek(t,m,o=1,giris=1,cikis=0,hedef=null){
    const d=m.d,q=d.kara,u=m.yuttu,W=d.W
    if(u)delik.carp({t,...u})
    yut+=((u?kis(m.sesYut*.106):0)-yut)*.125
    const buyu=yum5(cikis)
    const gec=yum(.0,1,giris)
    if(d.gece&&d.i===5){onceX=q.x/d.W;onceY=q.y*.001}
    const x=kar(kar(d.gece?onceX:.341,.5,o),.5,buyu),y=kar(kar(d.gece?onceY:.763,d.gece?.477:.513,o),.5,buyu)
    const don=(d.gece?-.41:.14)+.14*sin(t*.17)-.32*o+.84*buyu
    const egim=kar(.032+.05*sin(t*.3),.696+.072*sin(t*.43),o)+.242*buyu
    const yaricap=(d.gece?kar(95,110,o):kar(104,123,o))*d.olcek*.001*kar(.005,1,gec)
    const mesafe=Math.max(1.53,.63*Math.hypot(1,W*.001))
    kon.x=x;kon.y=y;kon.don=don;kon.r=yaricap+mesafe*cikis**4
    delik.ciz({t,arka:esik.once.texture,hedef,x,y,don,egim,alfa:yum(.03,.22,giris),yaricap:kon.r,yut,
      cikis,oda:cikis>0?esik.sonra.texture:null})
  }
  function isit(){
    gok(0,0,0,{alt:true})
    gezegen.ciz({t:0,yaricap:.15,hedef:esik.sonra})
    delik.ciz({t:0,arka:esik.once.texture,hedef:esik.sonra})
  }
  return {gok,halka,mercek,basla(t){t0=t},al:hatira.al,hatirla(t,w,h){hatira.ciz(t,w,h,kon)},hazir:Promise.all([delik.hazir,hatira.hazir]),isit}
}
