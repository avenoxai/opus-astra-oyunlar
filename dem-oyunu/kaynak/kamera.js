// Ölçek içinde göz sabit uzaklıkta durur: delik kadrajda gerçekten büyür.
// Eşik aşılınca kadraj bir anda açılır, dünya küçülür.
import {kirp,kaydir,yumusak} from './bicim.js'
import {OLCEK} from './ayar.js'
const {sin,cos,exp,hypot,min,max,PI}=Math
export function kameraKur(s){
  const O=OLCEK[0]
  s.kam={x:s.x,z:s.z,y:s.y,L:O.d0*O.uzak,Lv:0,egim:O.egim,don:0,sx:0,sz:0,sars:0,fov:44,on:0}
}
export function kameraAdim(s,kur,delta,oran,ani=false){
  const k=s.kam,O=OLCEK[s.olcek],dt=min(.05,delta)
  const dik=kirp((1.25-oran)/.75)
  const x=s.cap/s.d0
  // Ölçek boyunca göz yalnız biraz geri çekilir, delik ~3 kat büyür.
  let L=s.d0*O.uzak*(1+.42*kirp((x-1)/3.4))*(1+.42*dik)
  if(s.buyume&&!s.buyume.atladi)L*=1-.34*yumusak(0,.42,s.buyume.yas)
  if(s.sarma)L*=1+.22*sin(PI*s.sarma.u)
  // Koca lokma girerken göz bir adım geri çekilir, bütünü görünsün.
  const dy=s.sure-s.devT
  if(dy>=0&&dy<1.5)L*=1+.24*sin(PI*Math.sqrt(dy/1.5))
  const geri=!!s.buyukSar
  if(s.bitti&&!geri&&!s.dondu)L*=s.bitti.sonuc==='oldu'?.8:1.3
  if(s.dondu)L=.62
  // Boğaz'a varınca göz bir an açılır: köprü de kadraja girer, sonra sana döner.
  const kop=s.olcek===5&&s.buyumeYas<3&&oran>1&&!s.bitti&&!geri&&!s.sarma?kur.hedefler[5][0]:null,ta=.404*oran
  let kq=0
  if(kop&&kop.bas===Infinity){
    kq=yumusak(0,.4,s.buyumeYas)*yumusak(2.9,1.65,s.buyumeYas)*yumusak(1,1.4,oran)
    L*=1+(kirp(.72*Math.abs(kop.x-s.x)/(L*ta),1,3.9)-1)*kq
  }
  const yay=ani?1:1-exp(-dt*(geri?14:kq?8:s.dondu?1.5:s.buyumeYas<1.1||dy>=0&&dy<.6?6.5:3.2))
  // Büyük geri sarmada boy saniyede binlerce kat iner, göz de katlarla izler.
  k.L=geri?kirp(exp(kaydir(Math.log(k.L),Math.log(L),ani?1:1-exp(-dt*18))),L/3.2,L*3.2):kaydir(k.L,L,yay)
  const son=s.bitti?0:1
  // Dar ekranda göz deliği yandan yakın izler, öne bakış da ekranın enine göre kısalır.
  const enlem=kaydir(O.orta??1,max(O.orta??1,.78),dik)
  const ileri=.20*k.L*son*enlem*min(1,oran/1.3)
  // Geçmişin doğarken o da kadrajda olsun: göz ikisinin arasına kayar, biraz açılır.
  let gx=0,gz=0
  if(kq){
    // Delik hep içeride: kayma, gözün o anki açıklığının yarısını geçmez.
    const en=.5*k.L*ta
    gx=kirp((kop.x-s.x)*.5,-en,en)*kq;gz=kirp((kop.z-s.z)*.3,-k.L*.08,k.L*.08)*kq
  }else if(s.esVar&&s.esYas<3.2&&!s.buyume&&!geri){
    const q=yumusak(3.2,1.7,s.esYas),ex=s.esX-s.x,ez=s.esZ-s.z,uz=hypot(ex,ez)||1,en=L*.5*min(1,oran/1.3)
    if(uz>en*.8){const g=min(uz*.4,L*.27)*q;gx=ex/uz*g;gz=ez/uz*g;L*=1+q*kirp((uz/en-.8)*.4,0,.5)}
  }
  const vx=kirp(s.vx/(s.d0*6),-1,1),vz=kirp(s.vz/(s.d0*6),-1,1)
  k.sx=kaydir(k.sx,vx*ileri+gx,ani?1:1-exp(-dt*(gx||gz?4.5:2.4)))
  k.sz=kaydir(k.sz,vz*ileri*.8+gz,ani?1:1-exp(-dt*(gx||gz?4.5:2.4)))
  // Uçuşta yükseklik katlanarak artar: göz sıkı izlemezse delik üst kenardan taşar.
  const ucu=!!s.buyume?.ucus
  const tak=ani||geri?1:1-exp(-dt*(s.dondu?1.6:ucu?42:9)),bardak=s.dondu?kur.bardak:null
  k.x=kaydir(k.x,bardak?bardak.x-.02:s.x*enlem,tak);k.z=kaydir(k.z,bardak?bardak.z:s.z*(O.ortaZ??1),tak);k.y=kaydir(k.y,bardak?.80:s.y,ani||geri?1:1-exp(-dt*(s.dondu?1.6:ucu?42:7)))
  k.egim=kaydir(k.egim,(s.dondu?.26:O.egim)-(s.buyumeYas<1.6?.12*yumusak(1.6,.2,s.buyumeYas):0)+.05*dik,ani?1:1-exp(-dt*3))
  k.don=kaydir(k.don,.035*sin(s.sure*.31)+.05*kirp(k.sx/k.L*3,-1,1),ani?1:1-exp(-dt*2))
  k.sars=max(k.sars*exp(-dt*9),s.vurus*.9)
  const sr=k.sars*k.L*.012
  const t=s.sure*61
  s.kadraj=k.L/6
  s.kamera={
    uzak:k.L/s.cap,don:k.don,egim:k.egim,fov:44+2.2*s.atilma,
    x:k.x+k.sx+sr*sin(t),y:k.y+(s.dondu?0:s.cap*.1)+sr*.8*sin(t*1.37),z:k.z+k.sz-(s.dondu?0:k.L*.03)+sr*.6*cos(t*.83)
  }
}
// Deliğin ekrandaki yeri (0..1) ve yarıçapı (ekran yüksekliğine oranla).
// Çizimden bağımsız: girdi aynı adımda aynı yönü versin.
export function deligiYansit(s,oran){
  const m=s.kamera,l=m.uzak*s.cap,f=m.egim,si=sin(m.don),co=cos(m.don),t=Math.tan(m.fov*PI/360)
  const dx=s.x-m.x,dy=s.y-m.y,dz=s.z-m.z
  // Göz bakış noktasının l kadar gerisinde, f kadar yukarısında.
  const sag=dx*co-dz*si,yatay=dx*si+dz*co
  const yukari=dy*cos(f)-yatay*sin(f),on=l-(yatay*cos(f)+dy*sin(f))
  const o=max(.05*l,on)
  return {u:.5+sag/(o*t*oran)*.5,v:.5-yukari/(o*t)*.5,r:s.cap*.25/(o*t)}
}
